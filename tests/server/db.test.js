import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyChanges, findRow, openDb, readState, seed } from '../../server/db.js';

const tmpFile = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lma-')), 'lma.db');

describe('the database', () => {
  it('fills itself with the sample data on first open', () => {
    const s = readState(openDb(':memory:'));
    expect(s.leads).toHaveLength(152);
    expect(s.opportunities).toHaveLength(50);
    expect(s.calls.length).toBeGreaterThan(0);
    expect(s.persona).toBe('cdr');
    expect(s.leads[0].id).toBe('L-001');
  });

  it('keeps changes in the file across restarts, and does not seed again', () => {
    const file = tmpFile();
    const db = openDb(file);
    const s = readState(db);
    const leads = s.leads.map((l) => (l.id === 'L-001' ? { ...l, status: 'dismissed' } : l));
    applyChanges(db, { lists: { leads }, settings: { persona: 'glis', ext: { 'follow-ups': { done: ['L-003'] } } } });
    db.close();

    const again = readState(openDb(file));
    expect(again.leads.find((l) => l.id === 'L-001').status).toBe('dismissed');
    expect(again.persona).toBe('glis');
    expect(again.ext).toEqual({ 'follow-ups': { done: ['L-003'] } });
  });

  it('deletes rows that left a list and keeps its order', () => {
    const db = openDb(':memory:');
    const log = [{ id: 'a2', leadId: 'L-001', text: 'second' }, { id: 'a1', leadId: 'L-001', text: 'first' }];
    applyChanges(db, { lists: { activityLog: log } });
    expect(readState(db).activityLog.map((a) => a.id)).toEqual(['a2', 'a1']);
    applyChanges(db, { lists: { activityLog: log.slice(1) } });
    expect(readState(db).activityLog.map((a) => a.id)).toEqual(['a1']);
  });

  it('refuses an unknown list or an internal setting', () => {
    const db = openDb(':memory:');
    expect(() => applyChanges(db, { lists: { nope: [] } })).toThrow(/unknown list/);
    expect(() => applyChanges(db, { settings: { _schema: 9 } })).toThrow(/not a setting/);
  });

  it('reset puts the sample data back', () => {
    const db = openDb(':memory:');
    applyChanges(db, { settings: { persona: 'glis' } });
    seed(db);
    expect(readState(db).persona).toBe('cdr');
    expect(findRow(db, 'leads', 'L-001').name).toBe('Dana Whitfield');
  });
});
