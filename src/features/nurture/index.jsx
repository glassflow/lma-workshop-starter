import React from 'react';
import { LMA } from '../../core/index.js';

const { useState } = React;
const { Card, Button, Select, Modal, AIBlock, Badge, PageHeader, SourceBadge, Avatar } = LMA.ui;
const Icon = LMA.Icon, cx = LMA.fmt.cx;

const suggestJourney = (account, journeys) => (/manufactur|automotive/i.test(account.industry) ? journeys[1] : /chemical|life|utilit/i.test(account.industry) ? journeys[2] : journeys[0]);

function LeadCard({ lead, state, onEnroll }) {
  const acc = LMA.select.accountById(state, lead.accountId);
  const sig = LMA.select.signalsFor(state, lead.id)[0];
  const journey = lead.journeyId && state.journeys.find((j) => j.id === lead.journeyId);
  return (
    <div data-testid={`nurture-card-${lead.id}`} className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-card">
      <div className="flex items-start gap-2.5">
        <Avatar name={acc.name} size={30} />
        <div className="min-w-0 flex-1"><a href={`#/lead/${lead.id}`} className="text-sm font-semibold text-navy hover:text-accent">{acc.name}</a><div className="text-xs text-slate-500 truncate">{lead.name} · {lead.title}</div></div>
      </div>
      <div className="mt-2.5 space-y-1 text-xs text-slate-500">
        <div className="flex items-center gap-1.5"><Icon name="clock" size={12} />Last touch {LMA.fmt.daysAgo(lead.lastTouchDays)}</div>
        {lead.reengageWindow && <div className="flex items-center gap-1.5"><Icon name="calendar" size={12} />Re-engage: <span className="text-navy">{lead.reengageWindow}</span></div>}
        {sig && <div className="flex items-center gap-1.5"><Icon name="zap" size={12} />Trigger: <SourceBadge source={sig.source} /> <span className="truncate">{sig.label}</span></div>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        {journey ? <Badge tone="violet"><Icon name="check" size={11} />In Marketo · {journey.name}</Badge>
          : lead.status === 're-engaged' ? <><Button size="sm" variant="primary" icon="mail" onClick={() => LMA.navigate(`/outreach?lead=${lead.id}`)}>Draft re-engagement</Button><Button size="sm" variant="ghost" onClick={() => LMA.navigate(`/lead/${lead.id}`)}>Open</Button></>
          : <Button size="sm" testid={`enroll-${lead.id}`} icon="refresh" onClick={() => onEnroll(lead)}>Enroll in journey</Button>}
      </div>
    </div>
  );
}

function Nurture() {
  const state = LMA.useStore();
  const [enroll, setEnroll] = useState(null);
  const [journeyId, setJourneyId] = useState('');
  const cols = [
    { key: 'inactive', title: 'Inactive', hint: 'No engagement for 90+ days', leads: state.leads.filter((l) => l.status === 'nurture' && l.nurtureReason === 'inactive') },
    { key: 'future', title: 'Future interest', hint: 'Asked to reconnect later', leads: state.leads.filter((l) => l.status === 'nurture' && l.nurtureReason === 'future') },
    { key: 'reengaged', title: 'Re-engaged', hint: 'Came back: act while warm', leads: state.leads.filter((l) => l.status === 're-engaged') },
  ];
  const openEnroll = (lead) => { setEnroll(lead); setJourneyId(suggestJourney(LMA.select.accountById(state, lead.accountId), state.journeys).id); };
  const acc = enroll && LMA.select.accountById(state, enroll.accountId);
  const suggested = acc && suggestJourney(acc, state.journeys);
  return (
    <div>
      <PageHeader eyebrow="Capability 05 · Nurture & re-engagement" title="Nurture journeys" subtitle="LMA watches inactive and future-interest leads and suggests the right journey and timing. Programs run in Marketo." />
      <div className="grid lg:grid-cols-3 gap-5">
        {cols.map((c) => (
          <div key={c.key} data-testid={`nurture-col-${c.key}`} className="rounded-2xl bg-slate-100/70 p-3">
            <div className="flex items-center justify-between px-1.5 pb-3">
              <div><div className="text-sm font-bold text-navy">{c.title}</div><div className="text-[11px] text-slate-500">{c.hint}</div></div>
              <span data-testid={`nurture-count-${c.key}`} className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold', c.key === 'reengaged' ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-600')}>{c.leads.length}</span>
            </div>
            <div className="space-y-2.5 max-h-[560px] overflow-y-auto scrollbar-thin pr-0.5">{c.leads.map((l) => <LeadCard key={l.id} lead={l} state={state} onEnroll={openEnroll} />)}</div>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <div className="text-[13px] font-bold tracking-[.06em] uppercase text-navy mb-3">Journeys</div>
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          {state.journeys.map((j) => (
            <Card key={j.id} className="p-4">
              <div className="flex items-center justify-between"><div className="font-semibold text-navy text-sm">{j.name}</div><Badge tone="violet">Marketo</Badge></div>
              <div className="text-xs text-slate-500 mt-1">{j.cadence} · {j.program}</div>
              <div className="flex items-center gap-1 mt-3 flex-wrap">{j.stages.map((s, i) => <React.Fragment key={s}><span className="text-[11px] rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600">{s}</span>{i < j.stages.length - 1 && <Icon name="chevronRight" size={11} className="text-slate-300" />}</React.Fragment>)}</div>
              <div className="text-xs text-slate-500 mt-3"><b className="text-navy">{state.leads.filter((l) => l.journeyId === j.id).length}</b> enrolled this session</div>
            </Card>
          ))}
        </div>
      </div>
      <Modal open={!!enroll} onClose={() => setEnroll(null)} title={enroll ? `Enroll ${enroll.name}` : ''} testid="enroll-modal"
        footer={<><Button onClick={() => setEnroll(null)}>Cancel</Button><Button variant="primary" testid="handoff-marketo" onClick={() => { LMA.dispatch({ type: 'nurture/enroll', leadId: enroll.id, journeyId }); LMA.toast({ title: 'Handed off to Marketo', text: 'Marketo runs the program; LMA keeps watching for re-engagement signals.' }); setEnroll(null); }}>Hand off to Marketo</Button></>}>
        {enroll && <div className="space-y-4">
          <AIBlock title="Recommended journey">
            <p className="text-sm text-navy"><b>{suggested.name}</b> fits {acc.name} ({acc.industry}). Re-engagement window: <b>{enroll.reengageWindow || 'next 4 weeks'}</b>. First touch should reference “{acc.pains[0]}”.</p>
          </AIBlock>
          <label className="block text-xs text-slate-500 space-y-1"><span>Journey</span><Select testid="enroll-journey" value={journeyId} onChange={setJourneyId} options={state.journeys.map((j) => ({ value: j.id, label: `${j.name} · ${j.cadence}` }))} className="w-full" /></label>
          <div className="rounded-lg bg-amber-50 text-amber-800 text-xs px-3 py-2 flex gap-2"><Icon name="alert" size={14} className="shrink-0 mt-0.5" />The program is executed in Marketo, not in LMA. LMA hands the lead off and watches for re-engagement signals.</div>
        </div>}
      </Modal>
    </div>
  );
}

LMA.registerFeature({ id: 'nurture', label: 'Nurture journeys', icon: 'refresh', route: '/nurture', capability: '05', order: 40, component: Nurture });
