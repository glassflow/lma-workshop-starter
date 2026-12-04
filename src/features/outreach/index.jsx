import React from 'react';
import { LMA } from '../../core/index.js';

const { useState, useEffect } = React;
const { Card, PriorityPill, Button, Select, Tabs, AIBlock, Badge, PageHeader, EmptyState, Avatar } = LMA.ui;
const Icon = LMA.Icon, cx = LMA.fmt.cx;

const PERSONAS = ['Business leader', 'IT leader', 'Finance leader', 'Operations leader'];
const TONES = ['Consultative', 'Concise', 'Executive'];
const INDUSTRIES = ['Industrial Manufacturing', 'Retail', 'Transportation & Logistics', 'Life Sciences', 'Utilities', 'Financial Services', 'Consumer Products', 'Automotive', 'Healthcare', 'Telecommunications', 'Chemicals', 'Travel & Hospitality', 'High Tech'];
const personaFor = (title) => (/cio|it |architect|digital|technology/i.test(title) ? 'IT leader' : /cfo|finance|controller/i.test(title) ? 'Finance leader' : /operations|supply|plant|fleet|asset|coo/i.test(title) ? 'Operations leader' : 'Business leader');


function Composer({ lead, account, persona: me, channel }) {
  const [tab, setTab] = useState(channel === 'call' ? 'call' : 'email');
  const [persona, setPersona] = useState(personaFor(lead.title));
  const [industry, setIndustry] = useState(account.industry);
  const [tone, setTone] = useState('Consultative');
  const [attached, setAttached] = useState([]);
  const [draft, setDraft] = useState(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [variant, setVariant] = useState(0);
  const [script, setScript] = useState(null);
  const content = LMA.store.getState().contentLibrary;
  const recommended = [...content.filter((c) => c.industries.includes(industry)), ...content.filter((c) => !c.industries.includes(industry))].slice(0, 3);

  async function generate(v = variant) {
    setLoading(true);
    const r = await LMA.ai.generate('email', { lead, account: { ...account, industry }, tone, persona, variant: v, content: content.filter((c) => attached.includes(c.id)) });
    const fill = (s) => s.replace('{{sender}}', `${me.name}\n${me.role}, SAP`);
    setDraft(r); setSubject(r.subject); setBody(fill(r.body)); setLoading(false);
  }
  useEffect(() => { setPersona(personaFor(lead.title)); setIndustry(account.industry); setTone('Consultative'); setAttached([]); setVariant(0); setScript(null); }, [lead.id]);
  useEffect(() => { generate(0); }, [lead.id]);
  // the script says "it's {{sender}} from SAP": the rep's own name goes there, as in the email
  useEffect(() => { if (tab === 'call' && !script) LMA.ai.generate('callScript', { lead, account }).then((s) => setScript({ ...s, lines: s.lines.map((l) => l.replaceAll('{{sender}}', me.name)) })); }, [tab, lead.id]);

  const send = () => {
    if (LMA.select.leadById(LMA.store.getState(), lead.id).contactedAt) return;
    LMA.dispatch({ type: 'outreach/send', leadId: lead.id, subject, body, channel: 'email' });
    LMA.toast({ title: `Email sent to ${lead.name}`, text: 'Logged as an activity in Sales Cloud V2.' });
  };

  return (
    <Card className="p-5">
      <div className="flex items-start gap-3 mb-4">
        <Avatar name={lead.name} size={40} />
        <div className="flex-1"><div className="font-semibold text-navy">{lead.name} <span className="font-normal text-slate-500">· {lead.title}</span></div><div className="text-sm text-slate-500">{account.name} · {lead.email}</div></div>
        <a href={`#/lead/${lead.id}`} className="text-xs text-accent hover:underline">Open lead →</a>
      </div>
      <Tabs prefix="outreach-tab" active={tab} onChange={setTab} tabs={[{ id: 'email', label: 'Personalized email' }, { id: 'call', label: 'Call script' }]} />
      {tab === 'email' ? (
        <div className="pt-4 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <label className="text-xs text-slate-500 space-y-1"><span>Target persona</span><Select testid="persona-select-outreach" value={persona} onChange={setPersona} options={PERSONAS} className="w-full" /></label>
            <label className="text-xs text-slate-500 space-y-1"><span>Industry messaging</span><Select testid="industry-select" value={industry} onChange={setIndustry} options={INDUSTRIES} className="w-full" /></label>
            <label className="text-xs text-slate-500 space-y-1"><span>Tone</span><Select testid="tone-select" value={tone} onChange={setTone} options={TONES} className="w-full" /></label>
          </div>
          <AIBlock title="Draft · personalized from signals and account context" loading={loading} testid="email-draft"
            actions={<Button size="sm" variant="ghost" icon="refresh" testid="email-regenerate" disabled={loading} onClick={() => { const v = variant + 1; setVariant(v); generate(v); }}>Regenerate</Button>}>
            <div className="space-y-2.5">
              <input data-testid="email-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full h-10 rounded-lg border border-slate-200 px-3 text-sm font-medium text-navy focus:outline-none focus:ring-2 focus:ring-accent/25" />
              <textarea data-testid="email-body" value={body} onChange={(e) => setBody(e.target.value)} rows={12} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-navy leading-relaxed focus:outline-none focus:ring-2 focus:ring-accent/25 scrollbar-thin" />
              {draft && <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">Personalized with: {draft.tokens.map((t) => <mark key={t} className="tok text-[11px]">{t}</mark>)}</div>}
            </div>
          </AIBlock>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">Recommended SAP content · {industry}</div>
            <div className="grid md:grid-cols-3 gap-2">
              {recommended.map((c) => { const on = attached.includes(c.id); return (
                <button key={c.id} data-testid={`content-${c.id}`} onClick={() => setAttached(on ? attached.filter((x) => x !== c.id) : [...attached, c.id])}
                  className={cx('text-left rounded-xl border p-3 transition', on ? 'border-accent bg-accent-50/60' : 'border-slate-200 hover:border-slate-300')}>
                  <div className="flex items-center justify-between"><Badge tone={on ? 'blue' : 'slate'}>{c.type}</Badge>{on && <Icon name="check" size={14} className="text-accent" />}</div>
                  <div className="text-sm font-medium text-navy mt-1.5 leading-snug">{c.title}</div>
                </button>); })}
            </div>
            {attached.length > 0 && <div className="text-xs text-slate-500 mt-2">Click Regenerate to weave attached content into the draft.</div>}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-wrap gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-600"><Icon name="clock" size={15} className="text-violet-500" />Best send time: <b className="text-navy">{lead.nextBestAction.bestTime}</b><span className="text-xs text-slate-400">· {lead.nextBestAction.channelReason}</span></div>
            <Button variant="primary" icon="send" testid="email-send" disabled={loading || !!lead.contactedAt} onClick={send}>{lead.contactedAt ? 'Sent' : 'Approve & send'}</Button>
          </div>
        </div>
      ) : (
        <div className="pt-4">
          <AIBlock title="Call script" loading={!script} testid="call-script">
            {script && <ol className="space-y-2.5 text-sm text-navy list-decimal ml-4">{script.lines.map((l) => <li key={l}>{l}</li>)}</ol>}
          </AIBlock>
          <div className="flex justify-end mt-4"><Button variant="primary" icon="phone" testid="call-log" disabled={!!lead.contactedAt} onClick={() => { LMA.dispatch({ type: 'outreach/send', leadId: lead.id, channel: 'call' }); LMA.toast({ title: 'Call logged', text: 'Activity queued to Sales Cloud V2.' }); }}>{lead.contactedAt ? 'Contacted' : 'Log call'}</Button></div>
        </div>
      )}
    </Card>
  );
}

function Outreach({ query }) {
  const state = LMA.useStore();
  const me = LMA.select.persona(state);
  const acc = (l) => LMA.select.accountById(state, l.accountId);
  const ready = LMA.select.queue(state, { kpi: 'active', pageSize: 500 }).rows.filter((l) => !l.contactedAt && (l.nextBestAction.type === 'email' || l.nextBestAction.type === 'call')).slice(0, 14);
  const sent = state.leads.filter((l) => l.contactedAt).sort((a, b) => b.contactedAt - a.contactedAt);
  const selectedId = query.lead || (ready[0] && ready[0].id);
  const lead = selectedId && LMA.select.leadById(state, selectedId);
  return (
    <div>
      <PageHeader eyebrow="Capability 03 · Personalized outreach" title="Outreach" subtitle="Persona- and industry-specific drafts built from live signals. Nothing is sent without your approval." />
      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-12 lg:col-span-4 p-3 h-fit">
          <div className="px-2 py-2 text-[12px] font-bold tracking-[.06em] uppercase text-navy">Ready to contact <span className="text-slate-400 font-medium">· {ready.length}</span></div>
          <div className="space-y-1">
            {ready.map((l) => (
              <a key={l.id} data-testid={`outreach-lead-${l.id}`} href={`#/outreach?lead=${l.id}`} className={cx('flex items-center gap-3 rounded-xl px-2.5 py-2.5', l.id === selectedId ? 'bg-accent-50 ring-1 ring-accent/20' : 'hover:bg-slate-50')}>
                <Icon name={l.nextBestAction.type === 'call' ? 'phone' : 'mail'} size={15} className="text-slate-400" />
                <div className="min-w-0 flex-1"><div className="text-sm font-medium text-navy truncate">{acc(l).name}</div><div className="text-xs text-slate-500 truncate">{l.name} · {l.signalSummary}</div></div>
                <PriorityPill priority={l.priority} />
              </a>
            ))}
          </div>
          {sent.length > 0 && <>
            <div className="px-2 pt-4 pb-2 text-[12px] font-bold tracking-[.06em] uppercase text-navy">Sent this session <span className="text-slate-400 font-medium">· {sent.length}</span></div>
            {sent.map((l) => <a key={l.id} href={`#/lead/${l.id}`} className="flex items-center gap-2 px-2.5 py-1.5 text-sm text-slate-600 hover:text-accent"><Icon name="check" size={14} className="text-emerald-500" />{acc(l).name}</a>)}
          </>}
        </Card>
        <div className="col-span-12 lg:col-span-8">
          {lead ? <Composer key={`${lead.id}-${query.channel || ''}`} lead={lead} account={acc(lead)} persona={me} channel={query.channel} /> : <Card><EmptyState title="Inbox zero" text="Every recommended lead has been contacted. Nice work." /></Card>}
        </div>
      </div>
    </div>
  );
}

LMA.registerFeature({ id: 'outreach', label: 'Outreach', icon: 'mail', route: '/outreach', capability: '03', order: 30, component: Outreach });
