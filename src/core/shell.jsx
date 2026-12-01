import React from 'react';
import { LMA } from './lma.js';

const { useState, useEffect, useRef } = React;
const { Button, Select, Modal, Drawer, SourceBadge, Toaster, Avatar } = LMA.ui;
const Icon = LMA.Icon;
const cx = LMA.fmt.cx;

function Sidebar({ path }) {
  const reg = LMA.useRegistry();
  const [confirm, setConfirm] = useState(false);
  const items = reg.features.filter((f) => f.nav);
  const activeId = (LMA.matchRoute(path) || {}).feature?.id;
  return (
    <aside data-testid="sidebar" className="w-[248px] shrink-0 bg-navy rounded-[22px] text-white flex flex-col px-4 py-6 sticky top-4 h-[calc(100vh-2rem)]">
      <div className="px-3">
        <div className="text-[28px] font-extrabold tracking-tight leading-none">LMA</div>
        <div className="text-[11px] text-white/50 mt-1.5">Lead Management Assistant</div>
      </div>
      <div className="mx-3 my-5 h-px bg-white/15" />
      <nav className="space-y-1 overflow-y-auto scrollbar-thin -mx-1 px-1">
        {items.map((f) => (
          <a key={f.id} href={'#' + f.route.replace(/\/:.*$/, '')} data-testid={`nav-${f.id}`}
            className={cx('group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition', activeId === f.id ? 'bg-[#25466E] text-white font-semibold shadow-inner' : 'text-white/75 hover:bg-white/5 hover:text-white')}>
            <Icon name={f.icon} size={17} className={activeId === f.id ? 'text-white' : 'text-white/60'} />
            <span className="flex-1 truncate">{f.label}</span>
            {f.capability && <span className="text-[10px] font-semibold text-white/35 tabular-nums">{f.capability}</span>}
          </a>
        ))}
      </nav>
      <div className="mt-auto pt-4">
        <div className="rounded-xl bg-white/5 px-3 py-3 mb-3">
          <div className="text-[10px] font-semibold tracking-[.12em] text-white/40 uppercase mb-2">Signals live from</div>
          <div className="flex flex-wrap gap-1">{['CDP', 'BDM', 'Marketo', 'Outreach', 'Sales Cloud V2'].map((s) => <span key={s} className="text-[10px] rounded bg-white/10 px-1.5 py-0.5 text-white/70">{s}</span>)}</div>
        </div>
        <button data-testid="demo-reset" onClick={() => setConfirm(true)} className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/50 hover:text-white hover:bg-white/5"><Icon name="rotate" size={14} />Reset demo</button>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?" testid="demo-reset-modal"
        footer={<><Button onClick={() => setConfirm(false)}>Cancel</Button><Button variant="primary" testid="demo-reset-confirm" onClick={() => { LMA.dispatch({ type: 'demo/reset' }); setConfirm(false); LMA.toast({ title: 'Demo reset', text: 'All leads, approvals and drafts are back to the starting point.', tone: 'info' }); }}>Reset</Button></>}>
        <p className="text-sm text-slate-600">All approvals, sends and dismissals from this session are discarded and the mock data is restored.</p>
      </Modal>
    </aside>
  );
}

function Search() {
  const state = LMA.useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const results = q.length < 2 ? [] : state.leads.filter((l) => {
    const a = LMA.select.accountById(state, l.accountId);
    const t = q.toLowerCase();
    return l.name.toLowerCase().includes(t) || a.name.toLowerCase().includes(t);
  }).slice(0, 8);
  const go = (l) => { LMA.navigate(`/lead/${l.id}`); setQ(''); setOpen(false); };
  return (
    <div className="relative flex-1 max-w-md">
      <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input data-testid="search-input" value={q} placeholder="Search leads and accounts…" onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }} onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) go(results[0]); if (e.key === 'Escape') { setQ(''); e.target.blur(); } }}
        className="w-full h-10 rounded-xl bg-white border border-slate-200 pl-9 pr-12 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-accent/25" />
      <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 border border-slate-200 rounded px-1.5 py-0.5">↵</kbd>
      {(open || q) && results.length > 0 && (
        <div className="absolute z-30 mt-1.5 w-full bg-white rounded-xl shadow-pop border border-slate-100 py-1.5 fade-in">
          {results.map((l) => { const a = LMA.select.accountById(state, l.accountId); return (
            <button key={l.id} data-testid={`search-result-${l.id}`} onMouseDown={(e) => e.preventDefault()} onClick={() => go(l)} className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-3">
              <Avatar name={l.name} size={28} />
              <div className="min-w-0 flex-1"><div className="text-sm font-medium text-navy truncate">{a.name}</div><div className="text-xs text-slate-500 truncate">{l.name} · {l.title}</div></div>
              <LMA.ui.PriorityPill priority={l.priority} />
            </button>); })}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const state = LMA.useStore();
  const [open, setOpen] = useState(false);
  const fresh = state.signals.filter((s) => s.isNew);
  const recent = [...state.signals].sort((a, b) => a.minutesAgo - b.minutesAgo).slice(0, 6);
  return (
    <div className="relative">
      <button data-testid="notif-bell" onClick={() => { setOpen(!open); if (!open) setTimeout(() => LMA.dispatch({ type: 'signal/markSeen' }), 1500); }} className="relative h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
        <Icon name="bell" size={17} />
        {fresh.length > 0 && <span data-testid="notif-count" className="absolute -top-1 -right-1 h-[18px] min-w-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">{fresh.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-[360px] bg-white rounded-xl shadow-pop border border-slate-100 fade-in" onMouseLeave={() => setOpen(false)}>
          <div className="px-4 py-3 border-b border-slate-100 text-sm font-semibold text-navy">New buying signals</div>
          {recent.map((s) => { const l = LMA.select.leadById(state, s.leadId); const a = LMA.select.accountById(state, l.accountId); return (
            <a key={s.id} href={`#/lead/${l.id}`} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-2.5 hover:bg-slate-50">
              <span className={cx('mt-1.5 h-2 w-2 rounded-full shrink-0', s.isNew ? 'bg-rose-500' : 'bg-slate-200')} />
              <div className="min-w-0"><div className="text-sm text-navy"><span className="font-medium">{a.name}</span> · {s.label}</div><div className="flex items-center gap-2 mt-1"><SourceBadge source={s.source} /><span className="text-[11px] text-slate-400">{LMA.fmt.minsAgo(s.minutesAgo)}</span></div></div>
            </a>); })}
        </div>
      )}
    </div>
  );
}

const SUGGESTIONS = ['What are my actions for today?', 'Summarize Northstar Manufacturing', 'Draft a follow-up for Helix Retail Group'];
function AskLMA({ open, onClose }) {
  const reg = LMA.useRegistry();
  const [msgs, setMsgs] = useState([{ from: 'ai', text: `Hi ${LMA.select.persona(LMA.store.getState()).first}, I'm your Lead Management Assistant. Ask me about your leads, accounts or next actions.` }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current && end.current.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);
  async function ask(text) {
    if (!text.trim() || busy) return;
    setMsgs((m) => [...m, { from: 'me', text }]); setInput(''); setBusy(true);
    const r = await LMA.ai.generate('chat', { prompt: text, state: LMA.store.getState() });
    setMsgs((m) => [...m, { from: 'ai', ...r }]); setBusy(false);
  }
  async function runAction(a) {
    setMsgs((m) => [...m, { from: 'me', text: a.label }]); setBusy(true);
    try { const r = await a.run({ state: LMA.store.getState(), dispatch: LMA.dispatch }); setMsgs((m) => [...m, { from: 'ai', text: `${r.title ? r.title + '\n' : ''}${r.body || ''}` }]); }
    catch (e) { setMsgs((m) => [...m, { from: 'ai', text: `Action failed: ${e.message}` }]); }
    setBusy(false);
  }
  const globals = reg.aiActions.filter((a) => a.scope === 'global');
  return (
    <Drawer open={open} onClose={onClose} testid="ask-drawer" title={
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5"><span className="h-8 w-8 rounded-lg ai-glow text-white flex items-center justify-center"><Icon name="sparkles" size={16} /></span><div><div className="font-semibold text-navy text-sm">Ask LMA</div><div className="text-[11px] text-slate-400">Answers use mock data · always verify</div></div></div>
        <button data-testid="ask-close" onClick={onClose} className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100"><Icon name="x" /></button>
      </div>}>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 scrollbar-thin">
        {msgs.map((m, i) => (
          <div key={i} data-testid="ask-msg" className={cx('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}>
            <div className={cx('max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line', m.from === 'me' ? 'bg-accent text-white rounded-br-md' : 'bg-slate-100 text-navy rounded-bl-md')}>
              {m.text}
              {m.links && <div className="mt-2 flex flex-wrap gap-1.5">{m.links.map((l, k) => <a key={k} data-testid={`ask-link-${k}`} href={l.hash} onClick={onClose} className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-medium text-accent ring-1 ring-slate-200 hover:ring-accent/40">{l.label}<Icon name="arrowRight" size={12} /></a>)}</div>}
            </div>
          </div>
        ))}
        {busy && <div className="flex"><div className="bg-slate-100 rounded-2xl rounded-bl-md px-4 py-3 text-slate-400 text-sm"><span className="dot-pulse">●</span> <span className="dot-pulse" style={{ animationDelay: '.2s' }}>●</span> <span className="dot-pulse" style={{ animationDelay: '.4s' }}>●</span></div></div>}
        <div ref={end} />
      </div>
      <div className="px-5 pb-4 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {SUGGESTIONS.map((s, i) => <button key={s} data-testid={`ask-suggest-${i}`} onClick={() => ask(s)} className="text-xs rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-accent/40 hover:text-accent">{s}</button>)}
          {globals.map((a) => <button key={a.id} data-testid={`ask-action-${a.id}`} onClick={() => runAction(a)} className="text-xs rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-violet-700 hover:border-violet-300 inline-flex items-center gap-1"><Icon name="zap" size={11} />{a.label}</button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2">
          <input data-testid="ask-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about leads, accounts, next steps…" className="flex-1 h-10 rounded-xl border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/25" />
          <Button testid="ask-send" variant="ai" icon="send" type="submit" disabled={busy}>Send</Button>
        </form>
      </div>
    </Drawer>
  );
}

function Topbar({ onAsk }) {
  const state = LMA.useStore();
  const persona = LMA.select.persona(state);
  return (
    <header data-testid="topbar" className="flex items-center gap-3 mb-5">
      <Search />
      <div className="flex-1" />
      <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 pl-1.5 pr-1 h-10">
        <Avatar name={persona.name} size={28} />
        <div className="leading-tight hidden xl:block"><div className="text-xs font-semibold text-navy">{persona.name}</div><div className="text-[10.5px] text-slate-400">{persona.team}</div></div>
        <Select testid="persona-select" value={state.persona} onChange={(v) => LMA.dispatch({ type: 'persona/set', persona: v })} className="h-8 border-0 bg-slate-50 text-xs font-medium"
          options={Object.values(state.personas).map((p) => ({ value: p.id, label: p.id.toUpperCase() + ' view' }))} />
      </div>
      <Notifications />
      <Button testid="ask-open" variant="ai" icon="sparkles" size="lg" className="h-10 rounded-xl" onClick={onAsk}>Ask LMA</Button>
    </header>
  );
}

function NotFound() {
  return <LMA.ui.Card data-testid="route-not-found" className="p-10"><LMA.ui.EmptyState icon="alert" title="Page not found" text={`Nothing is registered for “${location.hash}”.`}><a href="#/cockpit" className="mt-4 text-sm font-medium text-accent">Back to My Lead Cockpit</a></LMA.ui.EmptyState></LMA.ui.Card>;
}

function App() {
  const route = LMA.useRoute();
  LMA.useRegistry();
  const [ask, setAsk] = useState(false);
  const m = LMA.matchRoute(route.path);
  useEffect(() => { window.scrollTo(0, 0); }, [route.path]);
  const Page = m && m.feature.component;
  return (
    <div className="min-h-screen flex gap-4 p-4">
      <Sidebar path={route.path} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar onAsk={() => setAsk(true)} />
        <AIStatusBar />
        <main data-testid="main" className="flex-1 min-w-0">
          {m ? <LMA.ErrorBoundary key={m.feature.id} name={m.feature.id}><Page params={m.params} query={route.query} /></LMA.ErrorBoundary> : <NotFound />}
        </main>
        <footer className="mt-8 mb-1 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>AI recommendations remain reviewable · Sales Cloud V2 is the system of record</span>
          <span className="font-semibold tracking-[.08em] uppercase">Illustrative concept · mock data</span>
        </footer>
      </div>
      <AskLMA open={ask} onClose={() => setAsk(false)} />
      <Toaster />
    </div>
  );
}
LMA.App = App;

// Says so when AI answers are samples: no API key on the server, or Claude can't be reached.
function AIStatusBar() {
  const ai = LMA.useAIStatus();
  if (ai.mode !== 'sample' || LMA.testMode) return null;
  return (
    <div data-testid="ai-status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 flex items-center gap-2">
      <Icon name="sparkles" size={15} className="text-amber-600" />
      <span><span className="font-semibold">AI answers are samples:</span> {ai.reason}. Put your key in <code className="font-mono text-[13px]">.env</code> as <code className="font-mono text-[13px]">ANTHROPIC_API_KEY=...</code> and restart <code className="font-mono text-[13px]">npm run dev</code>.</span>
    </div>
  );
}
