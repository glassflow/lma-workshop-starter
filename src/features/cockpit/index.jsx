import React from 'react';
import { LMA } from '../../core/index.js';

const { Card, PriorityPill, SourceBadge, Button, AIBlock, SectionLabel, Avatar } = LMA.ui;
const Icon = LMA.Icon, cx = LMA.fmt.cx;

const KPI = [
  { key: 'active', label: 'Active leads', hint: 'Open in your territory' },
  { key: 'high', label: 'High priority', hint: 'Act on these today', accent: true },
  { key: 'followUp', label: 'Need follow-up', hint: 'Promised or overdue' },
  { key: 'reengaged', label: 'Re-engaged', hint: 'Came back this month' },
];
const NBA_ICON = { call: 'phone', email: 'mail', review: 'target', nurture: 'refresh' };
const nbaHref = (l) => (l.nextBestAction.type === 'email' ? `#/outreach?lead=${l.id}` : `#/lead/${l.id}`);

function Cockpit() {
  const state = LMA.useStore();
  const reg = LMA.useRegistry();
  const persona = LMA.select.persona(state);
  const k = LMA.select.kpis(state);
  const cols = reg.columns.filter((c) => c.table === 'worklist');
  const acc = (l) => LMA.select.accountById(state, l.accountId);
  let rows = LMA.select.queue(state, { kpi: 'active', pageSize: 500 }).rows;
  if (persona.id === 'glis') rows = [...rows].sort((a, b) => (b.source === 'Inbound MAQL') - (a.source === 'Inbound MAQL') || a.rank - b.rank);
  if (persona.id === 'sde') rows = [...rows].sort((a, b) => (acc(b).segment === 'Enterprise') - (acc(a).segment === 'Enterprise') || a.rank - b.rank);
  const worklist = rows.slice(0, 6);
  const plan = rows.filter((l) => l.nextBestAction.type === 'call' || l.nextBestAction.type === 'email').slice(0, 5);
  const signals = [...state.signals].sort((a, b) => a.minutesAgo - b.minutesAgo).slice(0, 6);
  const proposed = state.syncQueue.filter((i) => i.status === 'proposed').length;
  const dupes = state.duplicates.filter((d) => !d.resolution).length;
  const changes = state.companyChanges.filter((c) => c.status === 'detected').length;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 data-testid="greeting" className="text-[32px] font-bold text-navy tracking-tight leading-tight">Good morning, {persona.first}</h1>
          <p className="text-slate-500 mt-1 text-[15px]">Your highest-impact actions today · <span className="text-slate-400">{persona.role}</span></p>
        </div>
        <div className="flex gap-2">
          <Button icon="target" onClick={() => LMA.navigate('/queue')}>Priority queue</Button>
          <Button variant="primary" icon="mail" onClick={() => LMA.navigate('/outreach')}>Start outreach</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI.map((c) => (
          <button key={c.key} data-testid={`kpi-${c.key}`} onClick={() => LMA.navigate(`/queue?kpi=${c.key}`)}
            className="group text-left bg-white rounded-2xl border border-slate-200/80 shadow-card px-5 py-4 hover:border-accent/40 hover:shadow-md transition">
            <div className="flex items-start justify-between gap-3">
              <span data-testid={`kpi-${c.key}-value`} className={cx('text-[34px] font-semibold leading-none tabular-nums', c.accent ? 'text-accent' : 'text-navy')}>{k[c.key]}</span>
              <span className="text-sm text-slate-500 mt-1 text-right">{c.label}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400"><span>{c.hint}</span><Icon name="arrowRight" size={13} className="opacity-0 group-hover:opacity-100 text-accent transition" /></div>
          </button>
        ))}
      </div>

      <AIBlock title="Your morning briefing" testid="briefing">
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <a href="#/lead/L-001" className="rounded-xl bg-slate-50 px-3 py-2.5 hover:bg-accent-50"><div className="font-semibold text-navy">{k.high} leads need action today</div><div className="text-xs text-slate-500 mt-0.5">Ranked on intent, fit and timing. Northstar is #1.</div></a>
          <a href="#/salescloud" className="rounded-xl bg-slate-50 px-3 py-2.5 hover:bg-accent-50"><div className="font-semibold text-navy">{proposed} Sales Cloud V2 updates prepared</div><div className="text-xs text-slate-500 mt-0.5">Activities and fields ready for your approval</div></a>
          <a href="#/lead/L-005" className="rounded-xl bg-slate-50 px-3 py-2.5 hover:bg-accent-50"><div className="font-semibold text-navy">{dupes} duplicates · {changes} company changes</div><div className="text-xs text-slate-500 mt-0.5">Detected overnight by identity and account checks</div></a>
        </div>
      </AIBlock>

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 2xl:col-span-8 p-5">
          <SectionLabel right={<a href="#/queue" className="text-xs font-medium text-accent hover:underline">View all {k.active} →</a>}>AI-prioritized worklist</SectionLabel>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[12.5px] text-slate-500 border-b border-slate-200">
                <th className="font-semibold py-2.5 px-3">Account / Lead</th><th className="font-semibold py-2.5 px-3">Signal</th><th className="font-semibold py-2.5 px-3">Next best action</th>
                {cols.map((c) => <th key={c.id} className="font-semibold py-2.5 px-3">{c.label}</th>)}<th className="py-2.5 px-3" />
              </tr></thead>
              <tbody>
                {worklist.map((l, i) => (
                  <tr key={l.id} data-testid={`worklist-row-${l.id}`} className={cx('group cursor-pointer', i === 0 ? 'bg-accent-50/70' : 'hover:bg-slate-50')} onClick={() => LMA.navigate(`/lead/${l.id}`)}>
                    <td className={cx('py-3 px-3', i === 0 && 'rounded-l-xl')}><div className="font-semibold text-navy text-[15px]">{acc(l).name}</div><div className="text-xs text-slate-500">{l.name} · {l.title}</div></td>
                    <td className="py-3 px-3 text-slate-600">{l.signalSummary}</td>
                    <td className="py-3 px-3"><a data-testid={`nba-${l.id}`} href={nbaHref(l)} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"><Icon name={NBA_ICON[l.nextBestAction.type]} size={14} />{l.nextBestAction.label}</a><div className="text-[11px] text-slate-400 mt-0.5">{l.nextBestAction.bestTime}</div></td>
                    {cols.map((c) => <td key={c.id} data-testid={`col-${c.id}-${l.id}`} className="py-3 px-3 text-slate-600"><LMA.SafeCell column={c} lead={l} state={state} /></td>)}
                    <td className={cx('py-3 px-3 text-right', i === 0 && 'rounded-r-xl')}><PriorityPill priority={l.priority} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="col-span-12 2xl:col-span-4 grid md:grid-cols-2 2xl:grid-cols-1 gap-6 content-start">
          <Card className="p-5">
            <SectionLabel>Today’s plan</SectionLabel>
            <ol className="relative border-l border-slate-200 ml-2 space-y-4">
              {plan.map((l) => (
                <li key={l.id} className="ml-4">
                  <span className={cx('absolute -left-[7px] mt-1 h-3.5 w-3.5 rounded-full border-2 border-white', l.priority === 'HIGH' ? 'bg-emerald-500' : 'bg-amber-400')} />
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{l.nextBestAction.bestTime}</div>
                  <a href={nbaHref(l)} className="text-sm font-medium text-navy hover:text-accent">{l.nextBestAction.label} · {acc(l).name}</a>
                  <div className="text-xs text-slate-500">{l.nextBestAction.channelReason}</div>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="p-5">
            <SectionLabel right={<a href="#/signals" className="text-xs text-accent hover:underline">Sources</a>}>New signals</SectionLabel>
            <div className="space-y-3">
              {signals.map((s) => { const l = LMA.select.leadById(state, s.leadId); return (
                <a key={s.id} href={`#/lead/${l.id}`} className="flex gap-3 group">
                  <Avatar name={acc(l).name} size={30} />
                  <div className="min-w-0"><div className="text-sm text-navy leading-snug"><span className="font-medium group-hover:text-accent">{acc(l).name}</span> · {s.label}</div><div className="flex items-center gap-2 mt-1"><SourceBadge source={s.source} /><span className="text-[11px] text-slate-400">{LMA.fmt.minsAgo(s.minutesAgo)}</span></div></div>
                </a>); })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

LMA.registerFeature({ id: 'cockpit', label: 'My Lead Cockpit', icon: 'grid', route: '/cockpit', capability: '02', order: 10, component: Cockpit });
