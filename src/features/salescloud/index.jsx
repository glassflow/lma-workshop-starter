import React from 'react';
import { LMA } from '../../core/index.js';

const { useState } = React;
const { Card, Button, Tabs, Badge, PageHeader, EmptyState } = LMA.ui;
const Icon = LMA.Icon, cx = LMA.fmt.cx;
const KIND = { 'field-update': ['edit', 'Field update', 'blue'], activity: ['clock', 'Activity', 'slate'], merge: ['merge', 'Account merge', 'amber'], hierarchy: ['layers', 'Hierarchy', 'violet'], 'journey-handoff': ['refresh', 'Marketo hand-off', 'violet'] };
const STATUS = { approved: ['Queued', 'bg-slate-300'], syncing: ['Syncing…', 'bg-amber-400 dot-pulse'], synced: ['Synced', 'bg-emerald-500'], rejected: ['Rejected', 'bg-rose-400'] };

function Item({ item, state, selectable, selected, onToggle }) {
  const lead = item.leadId && LMA.select.leadById(state, item.leadId);
  const [icon, label, tone] = KIND[item.kind] || KIND['field-update'];
  const st = STATUS[item.status];
  return (
    <div data-testid={`sc-item-${item.id}`} className="flex gap-4 px-5 py-4 border-t border-slate-100 first:border-t-0">
      {selectable && <input type="checkbox" data-testid={`sc-select-${item.id}`} checked={selected} onChange={onToggle} className="mt-1 h-4 w-4 accent-[#1D4ED8]" />}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap"><Badge tone={tone}><Icon name={icon} size={12} />{label}</Badge>{item.createdBy === 'ai' ? <Badge tone="violet"><Icon name="sparkles" size={11} />Prepared by LMA</Badge> : <Badge>Approved by you</Badge>}{lead && <a href={`#/lead/${lead.id}`} className="text-xs text-slate-500 hover:text-accent">{LMA.select.accountById(state, lead.accountId).name}</a>}</div>
        <div className="text-sm font-medium text-navy mt-1.5">{item.summary}</div>
        {item.diff.length > 0 && <div className="mt-2 grid gap-1">{item.diff.map((d, i) => <div key={i} className="text-xs flex items-center gap-2 flex-wrap"><span className="text-slate-500 w-32 shrink-0">{d.field}</span><span className="text-slate-400 line-through">{d.from}</span><Icon name="arrowRight" size={11} className="text-slate-300" /><span className="text-emerald-700 font-medium">{d.to}</span></div>)}</div>}
      </div>
      <div className="shrink-0 flex items-start gap-2">
        {item.status === 'proposed' ? <>
          <Button size="sm" variant="primary" icon="check" testid={`sc-approve-${item.id}`} onClick={() => LMA.dispatch({ type: 'sync/approve', id: item.id })}>Approve</Button>
          <Button size="sm" variant="ghost" testid={`sc-reject-${item.id}`} onClick={() => LMA.dispatch({ type: 'sync/reject', id: item.id })}>Reject</Button>
        </> : <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><span className={cx('h-2 w-2 rounded-full', st[1])} />{st[0]}</span>}
      </div>
    </div>
  );
}

function SalesCloud() {
  const state = LMA.useStore();
  const [tab, setTab] = useState('inbox');
  const [sel, setSel] = useState([]);
  const inbox = state.syncQueue.filter((i) => i.status === 'proposed');
  const flowing = state.syncQueue.filter((i) => ['approved', 'syncing', 'synced'].includes(i.status));
  const rejected = state.syncQueue.filter((i) => i.status === 'rejected');
  const list = tab === 'inbox' ? inbox : tab === 'synced' ? flowing : rejected;
  const selIds = sel.filter((id) => inbox.some((i) => i.id === id));
  const toggle = (id) => setSel(selIds.includes(id) ? selIds.filter((x) => x !== id) : [...selIds, id]);
  const allOn = inbox.length > 0 && selIds.length === inbox.length;
  const synced = state.syncQueue.filter((i) => i.status === 'synced');
  const lastSync = synced.reduce((m, i) => Math.max(m, i.syncedAt || 0), 0);
  const open = state.leads.filter(LMA.select.isOpen);
  const complete = Math.round((open.filter((l) => l.phone && !l.enrichment.some((e) => !e.decision)).length / open.length) * 100);
  return (
    <div>
      <PageHeader eyebrow="Capability 04 · Automated data entry" title="Sales Cloud V2" subtitle="LMA prepares activities, field updates and account changes. You approve, and LMA writes them to the system of record." />
      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-12 xl:col-span-9 overflow-hidden">
          <div className="px-5"><Tabs prefix="sc-tab" active={tab} onChange={setTab} tabs={[{ id: 'inbox', label: 'Inbox', count: inbox.length }, { id: 'synced', label: 'Syncing / synced', count: flowing.length }, { id: 'rejected', label: 'Rejected', count: rejected.length }]} /></div>
          {tab === 'inbox' && inbox.length > 0 && (
            <div className="flex items-center gap-3 px-5 py-3 bg-slate-50/70 border-b border-slate-100">
              <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" data-testid="sc-select-all" checked={allOn} onChange={() => setSel(allOn ? [] : inbox.map((i) => i.id))} className="h-4 w-4 accent-[#1D4ED8]" />Select all</label>
              <span data-testid="sc-inbox-count" className="text-xs text-slate-400">{inbox.length} awaiting approval</span>
              <div className="flex-1" />
              <Button size="sm" variant="primary" icon="check" testid="sc-bulk-approve" disabled={!selIds.length} onClick={() => { LMA.dispatch({ type: 'sync/approveMany', ids: selIds }); LMA.toast({ title: `${selIds.length} updates approved`, text: 'Writing to Sales Cloud V2…' }); setSel([]); }}>Approve selected ({selIds.length})</Button>
            </div>
          )}
          {list.length === 0 ? <EmptyState icon="check" title={tab === 'inbox' ? 'Inbox clear' : 'Nothing here yet'} text={tab === 'inbox' ? 'Every AI-prepared update has been reviewed.' : 'Approved items appear here while they sync.'} />
            : <div>{list.map((i) => <Item key={i.id} item={i} state={state} selectable={tab === 'inbox'} selected={selIds.includes(i.id)} onToggle={() => toggle(i.id)} />)}</div>}
        </Card>
        <div className="col-span-12 xl:col-span-3 space-y-4">
          <Card className="p-5">
            <div className="text-[13px] font-bold tracking-[.06em] uppercase text-navy mb-4">Data health</div>
            <div className="space-y-4 text-sm">
              <div><div className="flex justify-between text-slate-600"><span>Lead record completeness</span><b className="text-navy">{complete}%</b></div><div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-accent" style={{ width: `${complete}%` }} /></div></div>
              <div className="flex justify-between text-slate-600"><span>Open duplicates</span><b className="text-navy">{state.duplicates.filter((d) => !d.resolution).length}</b></div>
              <div className="flex justify-between text-slate-600"><span>Pending account changes</span><b className="text-navy">{state.companyChanges.filter((c) => c.status === 'detected').length}</b></div>
              <div className="flex justify-between text-slate-600"><span>Synced this session</span><b className="text-navy">{synced.length}</b></div>
              <div className="flex justify-between text-slate-600"><span>Last sync</span><b className="text-navy">{lastSync ? LMA.fmt.time(lastSync) : '—'}</b></div>
            </div>
          </Card>
          <Card className="p-5 text-xs text-slate-500 leading-relaxed"><div className="font-semibold text-navy text-sm mb-1 flex items-center gap-1.5"><Icon name="shield" size={14} />Human in the loop</div>LMA never writes to Sales Cloud V2 without approval. Changes you approve elsewhere in LMA (enrichment, merges, account updates, sends) skip this inbox and go straight to sync.</Card>
        </div>
      </div>
    </div>
  );
}

LMA.registerFeature({ id: 'salescloud', label: 'Sales Cloud V2', icon: 'database', route: '/salescloud', capability: '04', order: 50, component: SalesCloud });
