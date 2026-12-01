import React from 'react';
import { LMA } from './lma.js';
import { LISTS } from './lists.js';
import './api.js';

const OPEN = ['active', 're-engaged'];
const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));

const fp = (d) => JSON.stringify(d);
function seedExt(s) { // (re)seed every registered namespace whose seed is new or changed
  s.ext = s.ext || {}; s.extSeeds = s.extSeeds || {};
  for (const [ns, d] of Object.entries(LMA._dataSeeds)) if (!(ns in s.ext) || s.extSeeds[ns] !== fp(d)) { s.ext[ns] = clone(d); s.extSeeds[ns] = fp(d); }
  return s;
}
// Under Vitest there is no server: the data is built in memory, fresh for every test.
const remote = !LMA.testMode;
function fresh() { return seedExt(LMA.data.buildMockData()); }

// ---- saving: after each change, send the server the lists and settings that changed ----
let saved = {}; // key -> JSON as last saved
function remember(s) { saved = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, fp(v)])); }
let queue = Promise.resolve();
function save(s) {
  if (!remote) return;
  const lists = {}, settings = {};
  for (const [k, v] of Object.entries(s)) {
    const j = fp(v);
    if (saved[k] === j) continue;
    saved[k] = j;
    if (LISTS[k]) lists[k] = v; else settings[k] = v;
  }
  if (!Object.keys(lists).length && !Object.keys(settings).length) return;
  queue = queue.then(() => LMA.api.changes({ lists, settings })).catch((e) => {
    saved = {}; // send everything next time
    LMA.toast && LMA.toast({ title: 'Could not save to the database', text: e.message, tone: 'error' });
  });
}

// ---- core reducer: mutates a draft clone, returns true when something changed ----
let actSeq = 0;
function log(d, entry) { d.activityLog.unshift({ id: `act-${Date.now()}-${++actSeq}`, ts: Date.now(), actor: 'human', ...entry }); }
function addSync(d, item) {
  if (d.syncQueue.some((i) => i.id === item.id)) return false;
  d.syncQueue.unshift({ status: 'approved', createdBy: 'human', ts: Date.now(), diff: [], ...item });
  return true;
}
const leadOf = (d, id) => d.leads.find((l) => l.id === id);
const accOf = (d, id) => d.accounts.find((a) => a.id === id);

function decideEnrichment(d, lead, field, decision) {
  const e = lead && lead.enrichment.find((x) => x.field === field);
  if (!e || e.decision === decision) return false;
  e.decision = decision;
  log(d, { type: 'enrichment', leadId: lead.id, ref: field, text: `${decision === 'accepted' ? 'Accepted' : 'Rejected'} AI enrichment · ${e.label}: ${e.suggested}` });
  if (decision === 'accepted') {
    if (field === 'title' || field === 'phone') lead[field] = e.suggested;
    addSync(d, { id: `sync-enrich-${lead.id}-${field}`, kind: 'field-update', leadId: lead.id, summary: `Update ${e.label.toLowerCase()} on ${lead.name}`, diff: [{ field: e.label, from: e.current, to: e.suggested }] });
  }
  return true;
}

const core = {
  'demo/reset': () => 'replace',
  'persona/set': (d, a) => { if (!d.personas[a.persona] || d.persona === a.persona) return false; d.persona = a.persona; return true; },
  'lead/dismiss': (d, a) => {
    const l = leadOf(d, a.id); if (!l || l.status === 'dismissed') return false;
    l.status = 'dismissed'; l.dismissReason = a.reason || 'Not specified';
    log(d, { type: 'dismiss', leadId: l.id, text: `Dismissed lead · ${l.dismissReason}` }); return true;
  },
  'lead/snooze': (d, a) => { const l = leadOf(d, a.id); if (!l || l.snoozedUntil === a.until) return false; l.snoozedUntil = a.until; log(d, { type: 'snooze', leadId: l.id, text: `Snoozed until ${a.until}` }); return true; },
  'lead/enrichmentDecide': (d, a) => decideEnrichment(d, leadOf(d, a.id), a.field, a.decision),
  'lead/enrichmentDecideAll': (d, a) => { const l = leadOf(d, a.id); if (!l) return false; let c = false; for (const e of l.enrichment) if (!e.decision) c = decideEnrichment(d, l, e.field, a.decision) || c; return c; },
  'duplicate/resolve': (d, a) => {
    const x = d.duplicates.find((y) => y.id === a.id); if (!x || x.resolution) return false;
    x.resolution = a.resolution;
    const acc = accOf(d, x.accountId);
    const label = { merge: 'Merged into', 'link-child': 'Linked as child of', 'not-duplicate': 'Marked not a duplicate of' }[a.resolution];
    log(d, { type: 'duplicate', leadId: x.leadId, ref: x.id, text: `${label} ${acc.name}: ${x.candidate.name}` });
    if (a.resolution !== 'not-duplicate') addSync(d, { id: `sync-dup-${x.id}`, kind: a.resolution === 'merge' ? 'merge' : 'hierarchy', leadId: x.leadId, accountId: x.accountId, summary: `${label} ${acc.name}: ${x.candidate.name}`, diff: [{ field: a.resolution === 'merge' ? 'Account merge' : 'Parent account', from: x.candidate.name, to: acc.name }] });
    return true;
  },
  'companyChange/approve': (d, a) => {
    const c = d.companyChanges.find((y) => y.id === a.id); if (!c || c.status !== 'detected') return false;
    c.status = 'approved';
    const acc = accOf(d, c.accountId);
    if (c.type === 'rename') acc.name = c.proposal[0].to;
    log(d, { type: 'company-change', leadId: c.leadId, ref: c.id, text: `Approved account update · ${c.headline}` });
    addSync(d, { id: `sync-change-${c.id}`, kind: 'hierarchy', leadId: c.leadId, accountId: c.accountId, summary: c.headline, diff: c.proposal });
    return true;
  },
  'companyChange/dismiss': (d, a) => { const c = d.companyChanges.find((y) => y.id === a.id); if (!c || c.status !== 'detected') return false; c.status = 'dismissed'; log(d, { type: 'company-change', leadId: c.leadId, ref: c.id, text: 'Dismissed detected company change' }); return true; },
  'outreach/send': (d, a) => {
    const l = leadOf(d, a.leadId); if (!l || l.contactedAt) return false;
    l.contactedAt = Date.now(); l.lastTouchDays = 0; l.followUpDue = false;
    const what = a.channel === 'call' ? 'Call logged' : `Email sent · "${a.subject}"`;
    log(d, { type: 'outreach', leadId: l.id, text: what });
    addSync(d, { id: `sync-outreach-${l.id}`, kind: 'activity', leadId: l.id, summary: `${what} → ${l.name}`, diff: [{ field: 'Activity', from: '—', to: what }] });
    return true;
  },
  'nurture/enroll': (d, a) => {
    const l = leadOf(d, a.leadId); const j = d.journeys.find((x) => x.id === a.journeyId);
    if (!l || !j || l.journeyId === j.id) return false;
    l.journeyId = j.id;
    log(d, { type: 'nurture', leadId: l.id, ref: j.id, text: `Handed off to Marketo · ${j.name} (${j.program})` });
    addSync(d, { id: `sync-journey-${l.id}`, kind: 'journey-handoff', leadId: l.id, summary: `Enroll ${l.name} in Marketo program ${j.program}`, diff: [{ field: 'Marketo program', from: '—', to: `${j.name} (${j.program})` }] });
    return true;
  },
  'sync/propose': (d, a) => addSync(d, { status: 'proposed', createdBy: 'ai', ...a.item }),
  'sync/approve': (d, a) => {
    const i = d.syncQueue.find((x) => x.id === a.id); if (!i || i.status !== 'proposed') return false;
    i.status = 'approved'; log(d, { type: 'sync-approve', leadId: i.leadId, ref: i.id, text: `Approved for Sales Cloud V2 · ${i.summary}` }); return true;
  },
  'sync/approveMany': (d, a) => a.ids.map((id) => core['sync/approve'](d, { id })).some(Boolean),
  'sync/reject': (d, a) => {
    const i = d.syncQueue.find((x) => x.id === a.id); if (!i || i.status !== 'proposed') return false;
    i.status = 'rejected'; log(d, { type: 'sync-reject', leadId: i.leadId, ref: i.id, text: `Rejected AI update · ${i.summary}` }); return true;
  },
  'sync/advance': (d, a) => {
    const i = d.syncQueue.find((x) => x.id === a.id); if (!i) return false;
    if (i.status === 'approved') { i.status = 'syncing'; return true; }
    if (i.status === 'syncing') { i.status = 'synced'; i.syncedAt = Date.now(); return true; }
    return false;
  },
  'activity/log': (d, a) => { log(d, a.entry); return true; },
  'signal/markSeen': (d) => { const n = d.signals.filter((s) => s.isNew); n.forEach((s) => (s.isNew = false)); return n.length > 0; },
};

function reduce(state, action) {
  let next = state;
  const fn = core[action.type];
  if (fn) {
    const draft = clone(state);
    const r = fn(draft, action);
    if (r === 'replace') return fresh();
    if (r) next = draft;
  }
  const ns = String(action.type).split('/')[0];
  if (LMA._reducers[ns]) {
    const slice = next.ext[ns];
    const out = LMA._reducers[ns](slice, action);
    if (out !== slice) next = { ...next, ext: { ...next.ext, [ns]: out } };
  }
  return next;
}

let state = remote ? null : fresh(); // in the browser: filled by LMA.initStore() from the server
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const store = {
  getState: () => state,
  subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
  dispatch(action) {
    if (!action || !action.type) throw new Error('LMA.store.dispatch: action needs a "type"');
    if (action.type === 'demo/reset' && remote) { // the server fills the database again
      queue = queue.then(() => LMA.api.reset()).then((s) => store._replace(seedExt(s), true));
      return action;
    }
    const next = reduce(state, action);
    if (next !== state) { state = next; save(state); emit(); }
    return action;
  },
  _replace(s, fromServer = false) { state = s; if (fromServer) { remember(s); save(s); } else save(s); emit(); },
  _seedExt(ns, data) {
    if (!state) return; // seeded when the state arrives
    const seeds = state.extSeeds || {};
    if (ns in state.ext && seeds[ns] === fp(data)) return;
    state = { ...state, ext: { ...state.ext, [ns]: clone(data) }, extSeeds: { ...seeds, [ns]: fp(data) } }; save(state); emit();
  },
};
LMA.store = store;
/** Load the state: from the server in the browser (a promise), fresh sample data under Vitest. */
LMA.initStore = () => {
  if (!remote) { store._replace(fresh()); return Promise.resolve(); }
  return LMA.api.state().then((s) => store._replace(seedExt(s), true));
};
LMA.useStore = (selector) => {
  const s = React.useSyncExternalStore(store.subscribe, store.getState);
  return selector ? selector(s) : s;
};
LMA.dispatch = (a) => store.dispatch(a);

// ---- sync engine: approved → syncing → synced ----
const timers = new Map();
function pump() {
  if (!state) return;
  for (const i of state.syncQueue) {
    if ((i.status === 'approved' || i.status === 'syncing') && !timers.has(i.id + i.status)) {
      const key = i.id + i.status;
      timers.set(key, setTimeout(() => { timers.delete(key); store.dispatch({ type: 'sync/advance', id: i.id }); }, LMA.testMode ? 20 : i.status === 'approved' ? 700 : 1100));
    }
  }
}
store.subscribe(pump); pump();

// ---- selectors ----
const sorters = {
  rank: (a, b) => a.rank - b.rank,
  score: (a, b) => b.score - a.score,
  lastTouch: (a, b) => a.lastTouchDays - b.lastTouchDays,
  name: (a, b) => a.name.localeCompare(b.name),
};
LMA.select = {
  OPEN,
  isOpen: (l) => OPEN.includes(l.status),
  kpis(s) {
    const open = s.leads.filter((l) => OPEN.includes(l.status));
    return { active: open.length, high: open.filter((l) => l.priority === 'HIGH').length, followUp: open.filter((l) => l.followUpDue).length, reengaged: s.leads.filter((l) => l.status === 're-engaged').length };
  },
  queue(s, { kpi, priority, status = 'open', source, segment, q, sort = 'rank', page = 1, pageSize = 25 } = {}) {
    let rows = s.leads;
    if (kpi === 'active') rows = rows.filter((l) => OPEN.includes(l.status));
    else if (kpi === 'high') rows = rows.filter((l) => OPEN.includes(l.status) && l.priority === 'HIGH');
    else if (kpi === 'followUp') rows = rows.filter((l) => OPEN.includes(l.status) && l.followUpDue);
    else if (kpi === 'reengaged') rows = rows.filter((l) => l.status === 're-engaged');
    else if (status === 'open') rows = rows.filter((l) => OPEN.includes(l.status));
    else if (status !== 'all') rows = rows.filter((l) => l.status === status);
    if (priority) rows = rows.filter((l) => l.priority === priority);
    if (source) rows = rows.filter((l) => l.source === source);
    if (segment) rows = rows.filter((l) => (LMA.select.accountById(s, l.accountId) || {}).segment === segment);
    if (q) { const t = q.toLowerCase(); rows = rows.filter((l) => l.name.toLowerCase().includes(t) || (LMA.select.accountById(s, l.accountId) || {}).name.toLowerCase().includes(t)); }
    rows = [...rows].sort(sorters[sort] || sorters.rank);
    const total = rows.length, pages = Math.max(1, Math.ceil(total / pageSize)), p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * pageSize, p * pageSize), total, page: p, pages };
  },
  leadById: (s, id) => s.leads.find((l) => l.id === id) || null,
  accountById: (s, id) => s.accounts.find((a) => a.id === id) || null,
  signalsFor: (s, leadId) => s.signals.filter((x) => x.leadId === leadId).sort((a, b) => a.minutesAgo - b.minutesAgo),
  activityFor: (s, leadId) => s.activityLog.filter((a) => a.leadId === leadId),
  syncByStatus: (s, ...st) => s.syncQueue.filter((i) => st.includes(i.status)),
  persona: (s) => s.personas[s.persona],
  callsFor: (s, leadId) => s.calls.filter((c) => c.leadId === leadId).sort((a, b) => a.daysAgo - b.daysAgo),
  lastCall: (s, leadId) => LMA.select.callsFor(s, leadId).find((c) => c.outcome === 'connected') || null,
  opportunitiesFor: (s, accountId) => s.opportunities.filter((o) => o.accountId === accountId),
  competitorById: (s, id) => s.competitors.find((c) => c.id === id) || null,
};
