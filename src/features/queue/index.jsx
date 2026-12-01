import React from 'react';
import { LMA } from '../../core/index.js';

const { useState, useEffect } = React;
const { Card, PriorityPill, SourceBadge, Button, Select, Modal, ScoreBar, Badge, PageHeader, EmptyState } = LMA.ui;
const Icon = LMA.Icon, cx = LMA.fmt.cx;

const PRESETS = [{ key: '', label: 'All open' }, { key: 'high', label: 'High priority' }, { key: 'followUp', label: 'Need follow-up' }, { key: 'reengaged', label: 'Re-engaged' }];
const METHOD = { call: ['phone', 'Call'], email: ['mail', 'Email'], review: ['target', 'Review'], nurture: ['refresh', 'Nurture'] };
const REASONS = ['Not a fit', 'Duplicate lead', 'No budget', 'Wrong contact', 'Already in sales cycle'];

function WhyPanel({ lead, account }) {
  const [text, setText] = useState(null);
  useEffect(() => { let on = true; LMA.ai.generate('rankExplain', { lead, account }).then((r) => on && setText(r.text)); return () => { on = false; }; }, [lead.id]);
  const max = Math.max(...lead.scoreFactors.map((f) => Math.abs(f.weight)), 1);
  return (
    <div data-testid={`why-panel-${lead.id}`} className="grid md:grid-cols-2 gap-5 px-4 py-4 bg-slate-50/80 rounded-xl">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">Score contributions</div>
        <div className="space-y-2">{lead.scoreFactors.map((f) => (
          <div key={f.label} className="flex items-center gap-3 text-xs"><span className="w-56 truncate text-slate-600">{f.label}</span>
            <div className="flex-1 h-2 bg-white rounded-full overflow-hidden ring-1 ring-slate-200"><div className={cx('h-full rounded-full', f.weight < 0 ? 'bg-rose-400' : 'bg-accent')} style={{ width: `${(Math.abs(f.weight) / max) * 100}%` }} /></div>
            <span className={cx('w-8 text-right tabular-nums font-semibold', f.weight < 0 ? 'text-rose-600' : 'text-navy')}>{f.weight > 0 ? '+' : ''}{f.weight}</span></div>))}</div>
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2 flex items-center gap-1.5"><Icon name="sparkles" size={12} className="text-violet-500" />Why this rank</div>
        {text ? <p className="text-sm text-navy leading-relaxed">{text}</p> : <LMA.ui.Skeleton lines={3} />}
      </div>
    </div>
  );
}

function Queue({ query }) {
  const state = LMA.useStore();
  const reg = LMA.useRegistry();
  const kpi = query.kpi || '';
  const [f, setF] = useState({ priority: '', source: '', segment: '', sort: 'rank', status: 'open' });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [dismiss, setDismiss] = useState(null);
  const [reason, setReason] = useState(REASONS[0]);
  useEffect(() => setPage(1), [kpi, f.priority, f.source, f.segment, f.sort, f.status]);
  const cols = reg.columns.filter((c) => c.table === 'queue');
  const res = LMA.select.queue(state, { kpi: kpi || undefined, ...f, priority: f.priority || undefined, source: f.source || undefined, segment: f.segment || undefined, page });
  const acc = (l) => LMA.select.accountById(state, l.accountId);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));

  return (
    <div>
      <PageHeader eyebrow="Capability 02 · Lead prioritization & next-best-action" title="Priority queue" subtitle="Every open lead, ranked by AI with the reasoning, contact method and timing." />
      <Card className="p-4 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button key={p.key} data-testid={`queue-preset-${p.key || 'all'}`} onClick={() => LMA.navigate(p.key ? `/queue?kpi=${p.key}` : '/queue')}
              className={cx('h-8 rounded-full px-3.5 text-xs font-medium transition', kpi === p.key ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>{p.label}</button>
          ))}
          <div className="flex-1" />
          <Select testid="queue-priority" value={f.priority} onChange={set('priority')} options={[{ value: '', label: 'Any priority' }, 'HIGH', 'MEDIUM', 'LOW']} />
          <Select testid="queue-source" value={f.source} onChange={set('source')} options={[{ value: '', label: 'Any source' }, 'Inbound MAQL', 'Event', 'Web', 'Marketing nurture', 'Outbound', 'Partner', 'Account Brain signal']} />
          <Select testid="queue-segment" value={f.segment} onChange={set('segment')} options={[{ value: '', label: 'Any segment' }, 'Enterprise', 'Midmarket']} />
          {!kpi && <Select testid="queue-status" value={f.status} onChange={set('status')} options={[{ value: 'open', label: 'Open' }, { value: 'nurture', label: 'Nurture' }, { value: 'dismissed', label: 'Dismissed' }, { value: 'converted', label: 'Converted' }, { value: 'all', label: 'All statuses' }]} />}
          <Select testid="queue-sort" value={f.sort} onChange={set('sort')} options={[{ value: 'rank', label: 'Sort: AI rank' }, { value: 'score', label: 'Sort: score' }, { value: 'lastTouch', label: 'Sort: last touch' }, { value: 'name', label: 'Sort: name' }]} />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 text-sm">
          <div><span data-testid="queue-total" className="font-semibold text-navy">{res.total}</span> <span className="text-slate-500">leads</span></div>
          <div className="text-xs text-slate-400">AI recommendations remain reviewable · click a row to open the lead</div>
        </div>
        {res.total === 0 ? <EmptyState title="No leads match these filters" text="Try another preset or clear a filter." /> : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-slate-500 bg-slate-50/60">
                <th className="font-semibold py-2.5 pl-5 pr-2 w-10">#</th><th className="font-semibold py-2.5 px-3">Account / Lead</th><th className="font-semibold py-2.5 px-3">Signal</th><th className="font-semibold py-2.5 px-3">Score</th><th className="font-semibold py-2.5 px-3">Next best action</th>
                {cols.map((c) => <th key={c.id} className="font-semibold py-2.5 px-3">{c.label}</th>)}<th className="font-semibold py-2.5 px-3">Priority</th><th className="py-2.5 pr-5" />
              </tr></thead>
              <tbody>
                {res.rows.map((l) => {
                  const [mi, ml] = METHOD[l.nextBestAction.type] || METHOD.review;
                  const sig = LMA.select.signalsFor(state, l.id)[0];
                  return (
                    <React.Fragment key={l.id}>
                      <tr data-testid={`queue-row-${l.id}`} onClick={() => LMA.navigate(`/lead/${l.id}`)} className="border-t border-slate-100 hover:bg-slate-50/70 cursor-pointer">
                        <td className="py-3 pl-5 pr-2 text-xs text-slate-400 tabular-nums">{l.rank < 900 ? l.rank : '—'}</td>
                        <td className="py-3 px-3"><div className="font-semibold text-navy">{acc(l).name}</div><div className="text-xs text-slate-500">{l.name} · {l.title} · {acc(l).segment}</div></td>
                        <td className="py-3 px-3"><div className="text-slate-700">{l.signalSummary}</div>{sig && <div className="mt-1 flex items-center gap-1.5"><SourceBadge source={sig.source} /><span className="text-[11px] text-slate-400">{LMA.fmt.minsAgo(sig.minutesAgo)}</span></div>}</td>
                        <td className="py-3 px-3"><ScoreBar value={l.score} /></td>
                        <td className="py-3 px-3"><div className="flex items-center gap-1.5 font-medium text-accent"><Icon name={mi} size={14} />{l.nextBestAction.label}</div><div className="text-[11px] text-slate-400 mt-0.5">{ml} · {l.nextBestAction.bestTime}</div></td>
                        {cols.map((c) => <td key={c.id} data-testid={`col-${c.id}-${l.id}`} className="py-3 px-3 text-slate-600"><LMA.SafeCell column={c} lead={l} state={state} /></td>)}
                        <td className="py-3 px-3"><div className="flex flex-col items-start gap-1"><PriorityPill priority={l.priority} />{l.snoozedUntil && <Badge tone="violet">Snoozed · {l.snoozedUntil}</Badge>}{l.status === 're-engaged' && <Badge tone="blue">Re-engaged</Badge>}</div></td>
                        <td className="py-3 pr-5" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" variant="ghost" testid={`why-${l.id}`} icon="sparkles" onClick={() => setOpen(open === l.id ? null : l.id)}>Why</Button>
                            <Button size="sm" variant="ghost" testid={`snooze-${l.id}`} icon="clock" title="Snooze until tomorrow" onClick={() => { LMA.dispatch({ type: 'lead/snooze', id: l.id, until: 'tomorrow' }); LMA.toast({ title: `Snoozed ${acc(l).name}`, text: 'It will come back tomorrow morning.', tone: 'info' }); }} />
                            <Button size="sm" variant="ghost" testid={`dismiss-${l.id}`} icon="x" title="Dismiss" onClick={() => setDismiss(l)} />
                          </div>
                        </td>
                      </tr>
                      {open === l.id && <tr><td colSpan={8 + cols.length} className="px-5 pb-4"><WhyPanel lead={l} account={acc(l)} /></td></tr>}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
          <span data-testid="queue-page-label" className="text-xs text-slate-500">Page {res.page} of {res.pages}</span>
          <div className="flex gap-2">
            <Button size="sm" testid="queue-page-prev" icon="chevronLeft" disabled={res.page <= 1} onClick={() => setPage(res.page - 1)}>Prev</Button>
            <Button size="sm" testid="queue-page-next" disabled={res.page >= res.pages} onClick={() => setPage(res.page + 1)}>Next<Icon name="chevronRight" size={14} /></Button>
          </div>
        </div>
      </Card>

      <Modal open={!!dismiss} onClose={() => setDismiss(null)} title={dismiss ? `Dismiss ${acc(dismiss).name}?` : ''} testid="dismiss-modal"
        footer={<><Button onClick={() => setDismiss(null)}>Cancel</Button><Button variant="danger" testid="dismiss-confirm" onClick={() => { LMA.dispatch({ type: 'lead/dismiss', id: dismiss.id, reason }); LMA.toast({ title: 'Lead dismissed', text: `${reason}. The feedback improves future ranking.` }); setDismiss(null); }}>Dismiss lead</Button></>}>
        <label className="text-sm text-slate-600 block mb-2">Why is this lead not actionable? Your feedback trains the ranking.</label>
        <Select testid="dismiss-reason" value={reason} onChange={setReason} options={REASONS} className="w-full" />
      </Modal>
    </div>
  );
}

LMA.registerFeature({ id: 'queue', label: 'Priority queue', icon: 'target', route: '/queue', capability: '02', order: 20, component: Queue });
