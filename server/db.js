// The app's database: one SQLite file on this machine (data/lma.db by default).
// The first time the server starts it fills the file with the sample data; after that it only
// reads it and writes what changes. `node:sqlite` is built into Node 22, so nothing to install.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { LMA } from '../src/core/lma.js';
import '../src/core/data.js';

// Every list in the app state is a table: one row per record, the record as JSON in `data`,
// with the ids most often filtered on as their own columns. Everything else (the current
// persona, the data-foundation numbers, a feature's own state under `ext`) is a row in `settings`.
export { LISTS as TABLES } from '../src/core/lists.js';
import { LISTS as TABLES } from '../src/core/lists.js';

const SCHEMA_VERSION = 1;

export function openDb(file = process.env.LMA_DB || 'data/lma.db') {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  for (const table of Object.values(TABLES)) {
    db.exec(`CREATE TABLE IF NOT EXISTS ${table} (
      id TEXT PRIMARY KEY,
      position INTEGER NOT NULL,
      lead_id TEXT,
      account_id TEXT,
      data TEXT NOT NULL
    )`);
    db.exec(`CREATE INDEX IF NOT EXISTS ${table}_lead ON ${table} (lead_id)`);
  }
  db.exec(`CREATE TABLE IF NOT EXISTS ai_answers (
    key TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    answer TEXT NOT NULL,
    model TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
  const seeded = getSetting(db, '_schema');
  if (seeded !== SCHEMA_VERSION || getSetting(db, '_dataVersion') !== LMA.data.VERSION) seed(db);
  return db;
}

function getSetting(db, key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? JSON.parse(row.value) : undefined;
}

function tx(db, fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}

function writeRows(db, key, rows) {
  const table = TABLES[key];
  const up = db.prepare(`INSERT INTO ${table} (id, position, lead_id, account_id, data) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET position = excluded.position, lead_id = excluded.lead_id, account_id = excluded.account_id, data = excluded.data`);
  for (const [position, row] of rows) up.run(String(row.id), position, row.leadId ?? null, row.accountId ?? null, JSON.stringify(row));
}

function writeSetting(db, key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));
}

/** Empty every table and fill it with the sample data: the first start, and Reset demo. */
export function seed(db) {
  const state = LMA.data.buildMockData();
  tx(db, () => {
    for (const table of Object.values(TABLES)) db.exec(`DELETE FROM ${table}`);
    db.exec('DELETE FROM settings');
    for (const [key, value] of Object.entries(state)) {
      if (TABLES[key]) writeRows(db, key, value.map((row, i) => [i, row]));
      else writeSetting(db, key, value);
    }
    writeSetting(db, '_schema', SCHEMA_VERSION);
    writeSetting(db, '_dataVersion', LMA.data.VERSION);
  });
}

/** The whole app state, as the browser holds it. */
export function readState(db) {
  const state = {};
  for (const { key, value } of db.prepare("SELECT key, value FROM settings WHERE key NOT LIKE '\\_%' ESCAPE '\\'").all()) state[key] = JSON.parse(value);
  for (const [key, table] of Object.entries(TABLES)) {
    state[key] = db.prepare(`SELECT data FROM ${table} ORDER BY position`).all().map((r) => JSON.parse(r.data));
  }
  return state;
}

/**
 * Write what changed. `changes` is what the browser's store sends after an action:
 *   { lists: { leads: [rows...] , ... }, settings: { persona: 'glis', ext: {...} } }
 * A list arrives whole (in its new order), so a removed row is deleted.
 */
export function applyChanges(db, { lists = {}, settings = {} } = {}) {
  tx(db, () => {
    for (const [key, rows] of Object.entries(lists)) {
      if (!TABLES[key] || !Array.isArray(rows)) throw Object.assign(new Error(`unknown list "${key}"`), { status: 400 });
      const table = TABLES[key];
      const ids = rows.map((r) => String(r.id));
      const existing = db.prepare(`SELECT id FROM ${table}`).all().map((r) => r.id);
      const del = db.prepare(`DELETE FROM ${table} WHERE id = ?`);
      for (const id of existing) if (!ids.includes(id)) del.run(id);
      writeRows(db, key, rows.map((row, i) => [i, row]));
    }
    for (const [key, value] of Object.entries(settings)) {
      if (key.startsWith('_') || TABLES[key]) throw Object.assign(new Error(`not a setting: "${key}"`), { status: 400 });
      writeSetting(db, key, value);
    }
  });
}

/** A record by id, straight from its table. */
export function findRow(db, key, id) {
  const row = db.prepare(`SELECT data FROM ${TABLES[key]} WHERE id = ?`).get(String(id));
  return row ? JSON.parse(row.data) : null;
}

export function rowsFor(db, key, column, value) {
  return db.prepare(`SELECT data FROM ${TABLES[key]} WHERE ${column} = ? ORDER BY position`).all(value).map((r) => JSON.parse(r.data));
}

export function savedAnswer(db, key) {
  const row = db.prepare('SELECT answer, model FROM ai_answers WHERE key = ?').get(key);
  return row ? { ...JSON.parse(row.answer), model: row.model } : null;
}

export function saveAnswer(db, key, kind, answer, model) {
  db.prepare(`INSERT INTO ai_answers (key, kind, answer, model) VALUES (?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET answer = excluded.answer, model = excluded.model, created_at = datetime('now')`).run(key, kind, JSON.stringify(answer), model);
}

export function clearAnswers(db) { db.exec('DELETE FROM ai_answers'); }
