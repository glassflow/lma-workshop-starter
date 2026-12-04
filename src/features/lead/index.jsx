import React from 'react';
import { LMA } from '../../core/index.js';

const { useState, useEffect } = React;
const { Card, PriorityPill, SourceBadge, ConsentBadge, Button, Tabs, Modal, AIBlock, ScoreBar, Badge, EmptyState, Avatar } = LMA.ui;
const Icon = LMA.Icon;

// ---- built-in AI actions on a lead ----
LMA.registerAIAction({ id: 'explain-rank', label: 'Explain this ranking', scope: 'lead', order: 10, run: async ({ lead, account }) => ({ title: 'Why this lead is ranked here', body: (await LMA.ai.generate('rankExplain', { lead, account })).text }) });
LMA.registerAIAction({ id: 'account-summary', label: 'Summarise account', scope: 'lead', order: 20, run: async ({ lead, account }) => LMA.ai.generate('summary', { lead, account }) });

const Section = ({ title, icon, children }) => (
  <div className="rounded-xl bg-slate-50/70 p-4">
    <div className="text-[11px] font-semibold uppercase tracking-[.08em] text-slate-400 mb-2 flex items-center gap-1.5"><Icon name={icon} size={13} />{title}</div>
    {children}
  </div>
);

function BriefPanel({ lead, account, state }) {
  const [brief, setBrief] = useState(null);
  const [n, setN] = useState(0);
  useEffect(() => { let on = true; setBrief(null); LMA.ai.generate('brief', { lead, account, signals: LMA.select.signalsFor(state, lead.id), fresh: n > 0 }).then((b) => on && setBrief(b)); return () => { on = false; }; }, [lead.id, n]);
  const copy = () => { try { navigator.clipboard.writeText(`Pre-call brief: ${account.name}\n\n${brief.summary}\n\nPositioning: ${brief.positioning}\n\n${brief.talkTrack.join('\n')}`); } catch (e) {} LMA.toast({ title: 'Brief copied to clipboard' }); };
  return (
    <AIBlock title={`Pre-Call Brief · ${account.name}`} loading={!brief} testid="brief"
      actions={brief && <div className="flex gap-1"><Button size="sm" variant="ghost" icon="copy" testid="brief-copy" onClick={copy}>Copy</Button><Button size="sm" variant="ghost" icon="refresh" testid="brief-regenerate" onClick={() => setN(n + 1)}>Regenerate</Button></div>}>
      {brief && (
        <div className="space-y-4">
          <p className="text-[15px] text-navy leading-relaxed">{brief.summary}</p>
          <div className="grid lg:grid-cols-2 gap-3">
            <Section title="Engagement summary" icon="trend"><ul className="space-y-1.5 text-sm text-slate-700">{brief.engagement.map((e) => <li key={e} className="flex gap-2"><span className="text-accent">•</span>{e}</li>)}</ul></Section>
            <Section title="SAP relationship & installed base" icon="building"><ul className="space-y-1.5 text-sm text-slate-700">{brief.relationship.map((e) => <li key={e} className="flex gap-2"><span className="text-accent">•</span>{e}</li>)}</ul></Section>
            <Section title="Buying signals" icon="zap"><div className="flex flex-wrap gap-1.5">{brief.signals.map((s) => <Badge key={s} tone="green">{s}</Badge>)}</div></Section>
            <Section title="Buying committee" icon="users"><div className="space-y-2">{brief.committee.map((c) => <div key={c.name} className="flex items-center gap-2.5"><Avatar name={c.name} size={28} /><div className="text-sm"><span className="font-medium text-navy">{c.name}</span> <span className="text-slate-500">· {c.title}</span></div><Badge tone="violet" className="ml-auto">{c.role}</Badge></div>)}</div></Section>
          </div>
          <Section title="Suggested positioning" icon="flag"><p className="text-sm text-navy">{brief.positioning}</p></Section>
          <Section title="Talk track" icon="phone"><ol className="space-y-1.5 text-sm text-slate-700 list-decimal ml-4">{brief.talkTrack.map((t) => <li key={t}>{t}</li>)}</ol></Section>
        </div>
      )}
    </AIBlock>
  );
}

function EnrichmentPanel({ lead }) {
  const pending = lead.enrichment.filter((e) => !e.decision);
  if (!lead.enrichment.length) return <EmptyState icon="check" title="Contact data looks complete" text="CDP and Account Brain found nothing to enrich for this lead." />;
  const decide = (field, decision) => LMA.dispatch({ type: 'lead/enrichmentDecide', id: lead.id, field, decision });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600 max-w-2xl">LMA validated employer, title, phone and account association against CDP, BDM identity stitching and Account Brain <b>before outreach</b>. Accepted values go to Sales Cloud V2.</p>
        <Button variant="primary" icon="check" testid="enrich-accept-all" disabled={!pending.length} onClick={() => { LMA.dispatch({ type: 'lead/enrichmentDecideAll', id: lead.id, decision: 'accepted' }); LMA.toast({ title: `${pending.length} field update${pending.length > 1 ? 's' : ''} sent to Sales Cloud V2` }); }}>Accept all ({pending.length})</Button>
      </div>
      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-left text-xs text-slate-500"><th className="py-2.5 px-4 font-semibold">Field</th><th className="py-2.5 px-4 font-semibold">Sales Cloud V2 today</th><th className="py-2.5 px-4 font-semibold">AI suggestion</th><th className="py-2.5 px-4 font-semibold">Source · confidence</th><th className="py-2.5 px-4" /></tr></thead>
          <tbody>{lead.enrichment.map((e) => (
            <tr key={e.field} className="border-t border-slate-100">
              <td className="py-3 px-4 font-medium text-navy">{e.label}</td>
              <td className="py-3 px-4 text-slate-500 line-through decoration-slate-300">{e.current}</td>
              <td className="py-3 px-4 font-medium text-emerald-700">{e.suggested}</td>
              <td className="py-3 px-4"><div className="flex items-center gap-2"><SourceBadge source={e.source.startsWith('BDM') ? 'BDM' : e.source} /><span className="text-xs text-slate-500">{e.confidence}%</span></div></td>
              <td className="py-3 px-4 text-right">{e.decision ? <Badge tone={e.decision === 'accepted' ? 'green' : 'slate'}>{e.decision === 'accepted' ? 'Accepted · syncing' : 'Rejected'}</Badge> : (
                <div className="flex justify-end gap-1.5"><Button size="sm" variant="primary" testid={`enrich-accept-${e.field}`} onClick={() => decide(e.field, 'accepted')}>Accept</Button><Button size="sm" variant="ghost" testid={`enrich-reject-${e.field}`} onClick={() => decide(e.field, 'rejected')}>Reject</Button></div>)}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}

function DuplicatesPanel({ lead, account, state }) {
  const dups = state.duplicates.filter((d) => d.leadId === lead.id);
  if (!dups.length) return <EmptyState icon="check" title="No duplicates detected" text="No other Sales Cloud V2 accounts share this domain, address or company identity." />;
  const LABEL = { merge: 'Merged', 'link-child': 'Linked as child account', 'not-duplicate': 'Not a duplicate' };
  const resolve = (d, resolution) => { LMA.dispatch({ type: 'duplicate/resolve', id: d.id, resolution }); LMA.toast({ title: LABEL[resolution], text: resolution === 'not-duplicate' ? 'Feedback recorded.' : 'Change queued to Sales Cloud V2.' }); };
  return (
    <div className="space-y-4">
      {dups.map((d) => (
        <div key={d.id} className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><Badge tone="amber"><Icon name="link" size={12} />Possible duplicate · {d.confidence}% match</Badge><span className="text-xs text-slate-500">AI recommends: <b className="text-navy">{d.suggestion === 'merge' ? 'Merge into primary account' : 'Link as child account'}</b></span></div>
            {d.resolution && <Badge tone="green">{LABEL[d.resolution]}</Badge>}
          </div>
          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
            <div className="rounded-lg bg-accent-50/60 p-3"><div className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1">Primary account</div><div className="font-semibold text-navy">{account.name}</div><div className="text-xs text-slate-500">{account.domain} · {account.city}, {account.country}</div></div>
            <div className="flex items-center justify-center text-slate-300"><Icon name="merge" size={22} /></div>
            <div className="rounded-lg bg-slate-50 p-3"><div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">Candidate record</div><div className="font-semibold text-navy">{d.candidate.name}</div><div className="text-xs text-slate-500">{d.candidate.domain} · {d.candidate.address} · owner: {d.candidate.owner}</div></div>
          </div>
          <ul className="mt-3 flex flex-wrap gap-1.5">{d.matchReasons.map((r) => <li key={r}><Badge>{r}</Badge></li>)}</ul>
          {!d.resolution && <div className="mt-4 flex gap-2">
            <Button size="sm" variant={d.suggestion === 'merge' ? 'primary' : 'secondary'} icon="merge" testid={`dup-merge-${d.id}`} onClick={() => resolve(d, 'merge')}>Merge</Button>
            <Button size="sm" variant={d.suggestion === 'link-child' ? 'primary' : 'secondary'} icon="link" testid={`dup-link-${d.id}`} onClick={() => resolve(d, 'link-child')}>Link as child</Button>
            <Button size="sm" variant="ghost" testid={`dup-notdup-${d.id}`} onClick={() => resolve(d, 'not-duplicate')}>Not a duplicate</Button>
          </div>}
        </div>
      ))}
    </div>
  );
}

function ChangesPanel({ lead, state }) {
  const changes = state.companyChanges.filter((c) => c.leadId === lead.id);
  if (!changes.length) return <EmptyState icon="check" title="No company changes detected" text="Account Brain monitors name changes, mergers, acquisitions and restructurings." />;
  const TYPE = { acquisition: 'Acquisition', rename: 'Name change', merger: 'Merger', restructure: 'Restructuring' };
  return (
    <div className="space-y-4">
      {changes.map((c) => (
        <div key={c.id} className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <div><div className="flex items-center gap-2 mb-1"><Badge tone="red">{TYPE[c.type]}</Badge><SourceBadge source={c.source} /><span className="text-xs text-slate-400">detected {c.detected}</span></div><div className="font-semibold text-navy text-[15px]">{c.headline}</div></div>
            {c.status !== 'detected' && <Badge tone={c.status === 'approved' ? 'green' : 'slate'}>{c.status === 'approved' ? 'Approved · queued to Sales Cloud V2' : 'Dismissed'}</Badge>}
          </div>
          <div className="grid lg:grid-cols-3 gap-3 mt-3">
            <Section title="Evidence" icon="search"><ul className="space-y-1 text-sm text-slate-700">{c.evidence.map((e) => <li key={e}>• {e}</li>)}</ul></Section>
            <Section title="Affected records" icon="layers"><ul className="space-y-1 text-sm text-slate-700">{c.affected.map((e) => <li key={e}>• {e}</li>)}</ul></Section>
            <Section title="Proposed update" icon="edit"><div className="space-y-1.5 text-sm">{c.proposal.map((p) => <div key={p.field}><div className="text-xs text-slate-500">{p.field}</div><div><span className="text-slate-400 line-through">{p.from}</span> <span className="text-slate-300">→</span> <span className="font-medium text-emerald-700">{p.to}</span></div></div>)}</div></Section>
          </div>
          {c.status === 'detected' && <div className="mt-4 flex gap-2"><Button size="sm" variant="primary" icon="check" testid={`change-approve-${c.id}`} onClick={() => { LMA.dispatch({ type: 'companyChange/approve', id: c.id }); LMA.toast({ title: 'Account update approved', text: 'Hierarchy change queued to Sales Cloud V2.' }); }}>Approve update</Button><Button size="sm" variant="ghost" testid={`change-dismiss-${c.id}`} onClick={() => LMA.dispatch({ type: 'companyChange/dismiss', id: c.id })}>Dismiss</Button></div>}
        </div>
      ))}
    </div>
  );
}

function SignalsPanel({ lead, state }) {
  const signals = LMA.select.signalsFor(state, lead.id);
  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-5">
      <ol className="relative border-l border-slate-200 ml-2 space-y-5">
        {signals.map((s) => (
          <li key={s.id} className="ml-5"><span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-white" />
            <div className="flex items-center gap-2"><SourceBadge source={s.source} /><span className="text-xs text-slate-400">{LMA.fmt.minsAgo(s.minutesAgo)}</span>{s.isNew && <Badge tone="red">New</Badge>}</div>
            <div className="text-sm text-navy mt-1">{s.label}</div></li>
        ))}
      </ol>
      <div className="rounded-xl bg-slate-50 p-4 text-sm space-y-2 h-fit">
        <div className="font-semibold text-navy flex items-center gap-1.5"><Icon name="shield" size={15} />Data privacy</div>
        <ConsentBadge consent={lead.consent} />
        <p className="text-xs text-slate-500">Signals are processed under the DPP privacy baseline enforced in CDP. Personal data stays in governed BDM data products.</p>
      </div>
    </div>
  );
}

function ActivityPanel({ lead, state }) {
  const items = LMA.select.activityFor(state, lead.id);
  if (!items.length) return <EmptyState icon="clock" title="No activity yet this session" text="Approvals, sends and AI-prepared updates for this lead appear here as an audit trail." />;
  return (
    <ul className="divide-y divide-slate-100">{items.map((a) => (
      <li key={a.id} className="py-3 flex items-center gap-3 text-sm"><span className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><Icon name={a.actor === 'ai' ? 'sparkles' : 'check'} size={14} /></span><span className="flex-1 text-navy">{a.text}</span><span className="text-xs text-slate-400">{LMA.fmt.time(a.ts)} · {a.actor === 'ai' ? 'LMA' : 'You'}</span></li>
    ))}</ul>
  );
}

const CALL_OUTCOME = { connected: ['green', 'Connected'], voicemail: ['amber', 'Voicemail'], 'no-answer': ['slate', 'No answer'] };

function CallsPanel({ lead, state }) {
  const calls = LMA.select.callsFor(state, lead.id);
  if (!calls.length) return <EmptyState icon="phone" title="No calls logged" text="Calls with this lead, the rep's notes and the call transcripts appear here." />;
  return (
    <ul data-testid="calls-list" className="space-y-3">{calls.map((c) => {
      const [tone, label] = CALL_OUTCOME[c.outcome] || CALL_OUTCOME.connected;
      return (
        <li key={c.id} data-testid={`call-${c.id}`} className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Icon name="phone" size={13} />
            <span className="font-medium text-navy">{LMA.fmt.daysAgo(c.daysAgo)}</span>
            {c.minutes > 0 && <span>· {c.minutes} min</span>}
            <span>· {state.personas[c.rep] ? state.personas[c.rep].name : c.rep}</span>
            <Badge tone={tone} className="ml-auto">{label}</Badge>
          </div>
          <p className="text-sm text-navy mt-2 leading-relaxed">{c.notes}</p>
          {c.transcript && (
            <details data-testid={`call-transcript-${c.id}`} className="mt-2 text-sm">
              <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-navy">Transcript · {c.transcript.split('\n').length} lines</summary>
              <div className="mt-2 space-y-1.5 rounded-lg bg-slate-50 p-3 max-h-80 overflow-y-auto">
                {c.transcript.split('\n').map((line, i) => {
                  const at = line.indexOf(': ');
                  return (
                    <p key={i} className="leading-relaxed text-navy">
                      {at > 0 ? <><span className="font-medium">{line.slice(0, at)}:</span>{line.slice(at + 1)}</> : line}
                    </p>
                  );
                })}
              </div>
            </details>
          )}
        </li>
      );
    })}</ul>
  );
}

function AIActionsMenu({ lead, account }) {
  const reg = LMA.useRegistry();
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const actions = reg.aiActions.filter((a) => a.scope === 'lead' || a.scope === 'account');
  async function run(a) {
    setOpen(false); setBusy(true); setResult({ title: a.label });
    try { const r = await a.run({ lead, account, state: LMA.store.getState(), dispatch: LMA.dispatch }); setResult({ title: r.title || a.label, body: r.body }); }
    catch (e) { setResult({ title: a.label, body: `This action failed: ${e.message}` }); }
    setBusy(false);
  }
  return (
    <div className="relative">
      <Button variant="ai" icon="sparkles" testid="ai-actions-menu" onClick={() => setOpen(!open)}>AI actions<Icon name="chevronDown" size={14} /></Button>
      {open && <div className="absolute right-0 z-20 mt-1.5 w-64 bg-white rounded-xl shadow-pop border border-slate-100 py-1.5 fade-in" onMouseLeave={() => setOpen(false)}>
        {actions.map((a) => <button key={a.id} data-testid={`ai-action-${a.id}`} onClick={() => run(a)} className="w-full text-left px-3.5 py-2 text-sm text-navy hover:bg-slate-50 flex items-center gap-2"><Icon name="zap" size={14} className="text-violet-500" />{a.label}</button>)}
      </div>}
      <Modal open={!!result} onClose={() => setResult(null)} title={account.name} testid="ai-result-modal" width="max-w-xl">
        <AIBlock title={result && result.title} loading={busy} testid="ai-result-block">
          <div data-testid="ai-result" className="text-sm text-navy leading-relaxed whitespace-pre-line">{result && result.body}</div>
        </AIBlock>
      </Modal>
    </div>
  );
}

const BUILTIN = [
  { id: 'brief', label: 'Pre-Call Brief', component: BriefPanel },
  { id: 'enrichment', label: 'Enrichment', component: EnrichmentPanel, count: (l) => l.enrichment.filter((e) => !e.decision).length },
  { id: 'duplicates', label: 'Identity & duplicates', component: DuplicatesPanel, count: (l, s) => s.duplicates.filter((d) => d.leadId === l.id && !d.resolution).length },
  { id: 'changes', label: 'Account changes', component: ChangesPanel, count: (l, s) => s.companyChanges.filter((c) => c.leadId === l.id && c.status === 'detected').length },
  { id: 'signals', label: 'Signals', component: SignalsPanel, count: (l, s) => LMA.select.signalsFor(s, l.id).length },
  { id: 'calls', label: 'Calls', component: CallsPanel, count: (l, s) => LMA.select.callsFor(s, l.id).length },
  { id: 'activity', label: 'Activity', component: ActivityPanel },
];

function Lead({ params, query }) {
  const state = LMA.useStore();
  const reg = LMA.useRegistry();
  const lead = LMA.select.leadById(state, params.id);
  const [tab, setTab] = useState(query.tab || 'brief');
  useEffect(() => setTab(query.tab || 'brief'), [params.id]);
  if (!lead) return (
    <Card data-testid="lead-not-found" className="p-10"><EmptyState icon="alert" title="Lead not found" text={`There is no lead with id “${params.id}”. It may have been merged or removed.`}>
      <a data-testid="lead-not-found-back" href="#/queue" className="mt-4 text-sm font-medium text-accent">Back to Priority queue</a></EmptyState></Card>
  );
  const account = LMA.select.accountById(state, lead.accountId);
  const panels = [...BUILTIN, ...reg.leadPanels];
  const active = panels.find((p) => p.id === tab) || panels[0];
  const P = active.component;
  const nbaType = lead.nextBestAction.type;
  return (
    <div className="space-y-5">
      <a href="#/queue" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-accent"><Icon name="chevronLeft" size={14} />Priority queue</a>
      <Card data-testid="lead-header" className="p-5">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar name={account.name} size={52} />
          <div className="flex-1 min-w-[260px]">
            <div className="flex items-center gap-2 flex-wrap"><h1 className="text-2xl font-bold text-navy tracking-tight">{account.name}</h1><PriorityPill priority={lead.priority} />{lead.status !== 'active' && <Badge tone={lead.status === 'dismissed' ? 'red' : 'blue'}>{lead.status}</Badge>}</div>
            <div className="text-sm text-slate-500 mt-1">{lead.name} · {lead.title} · {lead.email}</div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Icon name="building" size={13} />{account.industry} · {account.segment}</span>
              <span>{account.city ? `${account.city}, ` : ''}{account.country}</span><span>{account.employees.toLocaleString()} employees</span>
              <span>Source: {lead.source}</span><ConsentBadge consent={lead.consent} />
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">AI score <ScoreBar value={lead.score} /> <span className="text-slate-300">|</span> Rank #{lead.rank < 900 ? lead.rank : '—'}</div>
            <div className="flex gap-2">
              <Button icon="mail" testid="lead-draft-email" onClick={() => LMA.navigate(`/outreach?lead=${lead.id}`)}>Draft email</Button>
              <Button icon="phone" testid="lead-log-call" disabled={!!lead.contactedAt} onClick={() => { LMA.dispatch({ type: 'outreach/send', leadId: lead.id, channel: 'call' }); LMA.toast({ title: 'Call logged', text: 'Activity queued to Sales Cloud V2.' }); }}>{lead.contactedAt ? 'Contacted' : 'Log call'}</Button>
              <AIActionsMenu lead={lead} account={account} />
            </div>
          </div>
        </div>
        <div className="mt-5 rounded-xl ai-border px-4 py-3 flex items-center gap-3 flex-wrap">
          <span className="h-7 w-7 rounded-md ai-glow text-white flex items-center justify-center"><Icon name="sparkles" size={14} /></span>
          <div className="flex-1 min-w-[200px]"><div className="text-[11px] uppercase tracking-wide font-semibold text-violet-600">Next best action</div><div className="text-sm text-navy"><b>{lead.nextBestAction.label}</b> · {lead.nextBestAction.bestTime} · <span className="text-slate-500">{lead.nextBestAction.channelReason}</span></div></div>
          <Button size="sm" variant="primary" testid="lead-nba" onClick={() => (nbaType === 'email' ? LMA.navigate(`/outreach?lead=${lead.id}`) : nbaType === 'call' ? LMA.navigate(`/outreach?lead=${lead.id}&channel=call`) : nbaType === 'nurture' ? LMA.navigate('/nurture') : setTab(nbaType === 'review' ? 'enrichment' : 'brief'))}>{nbaType === 'call' ? 'Prepare call' : nbaType === 'email' ? 'Open draft' : nbaType === 'nurture' ? 'Open nurture' : 'Review now'}</Button>
        </div>
      </Card>
      <Card className="px-5 pb-5">
        <Tabs active={active.id} onChange={setTab} tabs={panels.map((p) => ({ id: p.id, label: p.label, count: p.count ? p.count(lead, state) || null : null }))} />
        <div className="pt-5" data-testid={`panel-${active.id}`}>
          <LMA.ErrorBoundary key={active.id + lead.id} name={active.id}><P lead={lead} account={account} state={state} /></LMA.ErrorBoundary>
        </div>
      </Card>
    </div>
  );
}

LMA.registerFeature({ id: 'lead', label: 'Lead', route: '/lead/:id', nav: false, component: Lead });
