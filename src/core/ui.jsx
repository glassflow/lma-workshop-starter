import React from 'react';
import ReactDOM from 'react-dom';
import { LMA } from './lma.js';

const { useEffect } = React;
const cx = (...a) => a.filter(Boolean).join(' ');

// ---- icons (24×24 stroke paths) ----
const P = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6', refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6', database: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5', sparkles: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3', bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0', chat: 'M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.4A8 8 0 1 1 21 12z',
  x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10', alert: 'M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', arrowRight: 'M5 12h14M13 6l6 6-6 6', chevronDown: 'M6 9l6 6 6-6', chevronRight: 'M9 6l6 6-6 6', chevronLeft: 'M15 6l-6 6 6 6',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  building: 'M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M3 21h18', link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z', zap: 'M13 2L3 14h9l-1 8 10-12h-9z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  flag: 'M4 22V4M4 4h13l-2 4 2 4H4', trend: 'M3 17l6-6 4 4 8-8M15 7h6v6', calendar: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4', merge: 'M6 3v6a6 6 0 0 0 6 6h6M18 15l-3-3M18 15l-3 3M6 21v-6',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', more: 'M5 12h.01M12 12h.01M19 12h.01', play: 'M6 4l14 8-14 8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z', rotate: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
};
const Icon = ({ name, size = 18, className = '', strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={P[name] || P.grid} />
  </svg>
);
LMA.icons = new Proxy({}, { get: (_, name) => (props) => <Icon name={name} {...props} /> });
LMA.Icon = Icon;

// ---- formatters ----
LMA.fmt = {
  daysAgo: (d) => (d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d}d ago`),
  minsAgo: (m) => (m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`),
  time: (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  initials: (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase(),
  cx,
};

// ---- primitives ----
const Card = ({ className, children, ...p }) => <div className={cx('bg-white rounded-2xl border border-slate-200/80 shadow-card', className)} {...p}>{children}</div>;

const TONE = { slate: 'bg-slate-100 text-slate-600', blue: 'bg-accent-50 text-accent-700', green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', red: 'bg-rose-50 text-rose-700', violet: 'bg-violet-50 text-violet-700', navy: 'bg-navy text-white' };
const Badge = ({ tone = 'slate', className, children, ...p }) => <span className={cx('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium', TONE[tone], className)} {...p}>{children}</span>;

const PILL = { HIGH: 'bg-emerald-50 text-emerald-700 ring-emerald-200', MEDIUM: 'bg-amber-50 text-amber-700 ring-amber-200', LOW: 'bg-slate-100 text-slate-500 ring-slate-200' };
const PriorityPill = ({ priority }) => <span className={cx('inline-flex items-center justify-center rounded-full px-3 py-1 text-[10.5px] font-bold tracking-[.08em] ring-1 min-w-[72px]', PILL[priority] || PILL.LOW)}>{priority}</span>;

const SRC = { CDP: 'bg-sky-50 text-sky-700 ring-sky-200', BDM: 'bg-indigo-50 text-indigo-700 ring-indigo-200', Marketo: 'bg-violet-50 text-violet-700 ring-violet-200', Outreach: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200', 'SAP.com': 'bg-blue-50 text-blue-700 ring-blue-200',
  'ONE 360': 'bg-teal-50 text-teal-700 ring-teal-200', 'Sales Cloud V2': 'bg-cyan-50 text-cyan-800 ring-cyan-200', 'Account Brain': 'bg-orange-50 text-orange-700 ring-orange-200', CMI: 'bg-lime-50 text-lime-700 ring-lime-200', 'Crystal records': 'bg-pink-50 text-pink-700 ring-pink-200' };
const SourceBadge = ({ source }) => <span className={cx('inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ring-1 whitespace-nowrap', SRC[source] || 'bg-slate-50 text-slate-600 ring-slate-200')}>{source}</span>;

const CONSENT = { granted: ['green', 'Consent granted'], limited: ['amber', 'Limited consent'], unknown: ['red', 'Consent unknown'] };
const ConsentBadge = ({ consent }) => { const [t, l] = CONSENT[consent] || CONSENT.unknown; return <Badge tone={t} title="DPP · personal data processing basis"><Icon name="shield" size={12} />{l}</Badge>; };

const BTN = { primary: 'bg-accent text-white hover:bg-accent-700 shadow-sm', secondary: 'bg-white text-navy ring-1 ring-slate-200 hover:bg-slate-50', ghost: 'text-slate-600 hover:bg-slate-100', danger: 'bg-white text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50', ai: 'ai-glow text-white hover:opacity-95 shadow-sm', dark: 'bg-navy text-white hover:bg-navy-700' };
const SIZE = { sm: 'h-8 px-3 text-xs', md: 'h-9 px-3.5 text-sm', lg: 'h-11 px-5 text-sm' };
const Button = ({ variant = 'secondary', size = 'md', icon, testid, className, children, ...p }) => (
  <button data-testid={testid} className={cx('inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap', BTN[variant], SIZE[size], className)} {...p}>
    {icon && <Icon name={icon} size={size === 'sm' ? 14 : 16} />}{children}
  </button>
);

const Select = ({ value, onChange, options, testid, className, ...p }) => (
  <select data-testid={testid} value={value} onChange={(e) => onChange(e.target.value)} className={cx('h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-accent/30', className)} {...p}>
    {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
  </select>
);

const Tabs = ({ tabs, active, onChange, prefix = 'tab' }) => (
  <div className="flex gap-1 border-b border-slate-200 overflow-x-auto scrollbar-thin">
    {tabs.map((t) => (
      <button key={t.id} data-testid={`${prefix}-${t.id}`} onClick={() => onChange(t.id)}
        className={cx('relative px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition', active === t.id ? 'text-accent' : 'text-slate-500 hover:text-navy')}>
        <span className="inline-flex items-center gap-1.5">{t.label}{t.count != null && <span className={cx('rounded-full px-1.5 text-[10px] font-semibold', active === t.id ? 'bg-accent-50 text-accent' : 'bg-slate-100 text-slate-500')}>{t.count}</span>}</span>
        {active === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-accent" />}
      </button>
    ))}
  </div>
);

const Modal = ({ open, onClose, title, children, footer, testid = 'modal', width = 'max-w-lg' }) => {
  useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open]);
  if (!open) return null;
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-[2px] p-4" onMouseDown={onClose}>
      <div data-testid={testid} className={cx('w-full bg-white rounded-2xl shadow-pop fade-in', width)} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
          <h3 className="font-semibold text-navy">{title}</h3>
          <button data-testid="modal-close" onClick={onClose} className="p-1 rounded-md text-slate-400 hover:bg-slate-100"><Icon name="x" /></button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="px-5 pb-4 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>, document.body);
};

const Drawer = ({ open, onClose, title, children, testid = 'drawer', width = 'w-[420px]' }) => {
  if (!open) return null;
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-40" onMouseDown={onClose}>
      <div className="absolute inset-0 bg-navy/20" />
      <aside data-testid={testid} onMouseDown={(e) => e.stopPropagation()} className={cx('absolute right-3 top-3 bottom-3 bg-white rounded-2xl shadow-pop flex flex-col slide-in max-w-[calc(100vw-24px)]', width)}>
        {title}
        {children}
      </aside>
    </div>, document.body);
};

const EmptyState = ({ icon = 'check', title, text, children }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6">
    <div className="h-11 w-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon name={icon} /></div>
    <div className="font-medium text-navy">{title}</div>
    {text && <div className="text-sm text-slate-500 mt-1 max-w-sm">{text}</div>}
    {children}
  </div>
);

const Skeleton = ({ lines = 3 }) => <div className="space-y-2">{Array.from({ length: lines }).map((_, i) => <div key={i} className="h-3 rounded shimmer" style={{ width: `${92 - i * 13}%` }} />)}</div>;

const ScoreBar = ({ value, className }) => (
  <div className={cx('flex items-center gap-2', className)}>
    <div className="h-1.5 w-20 rounded-full bg-slate-100 overflow-hidden"><div className={cx('h-full rounded-full', value >= 80 ? 'bg-emerald-500' : value >= 60 ? 'bg-accent' : value >= 40 ? 'bg-amber-400' : 'bg-slate-300')} style={{ width: `${value}%` }} /></div>
    <span className="text-xs font-semibold tabular-nums text-navy">{value}</span>
  </div>
);

const Avatar = ({ name, size = 36, className }) => {
  const hues = ['bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700', 'bg-indigo-100 text-indigo-700'];
  const h = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return <div className={cx('rounded-full flex items-center justify-center font-semibold shrink-0', h, className)} style={{ width: size, height: size, fontSize: size * 0.36 }}>{LMA.fmt.initials(name)}</div>;
};

const AIBlock = ({ title = 'AI suggestion', loading, children, onApprove, onEdit, onDismiss, approveLabel = 'Approve', actions, testid = 'ai-block', className }) => (
  <div data-testid={testid} className={cx('rounded-2xl ai-border p-4', className)}>
    <div className="flex items-center justify-between mb-2.5">
      <div className="flex items-center gap-2">
        <span className="h-6 w-6 rounded-md ai-glow text-white flex items-center justify-center"><Icon name="sparkles" size={14} /></span>
        <span className="text-sm font-semibold text-navy">{title}</span>
      </div>
      {actions}
    </div>
    {loading ? <div data-testid={`${testid}-loading`} className="py-1"><div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2"><span className="dot-pulse">●</span>LMA is thinking…</div><Skeleton lines={3} /></div> : children}
    {!loading && (onApprove || onEdit || onDismiss) && (
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
        {onApprove && <Button size="sm" variant="primary" icon="check" onClick={onApprove} testid={`${testid}-approve`}>{approveLabel}</Button>}
        {onEdit && <Button size="sm" icon="edit" onClick={onEdit} testid={`${testid}-edit`}>Edit</Button>}
        {onDismiss && <Button size="sm" variant="ghost" onClick={onDismiss} testid={`${testid}-dismiss`}>Dismiss</Button>}
      </div>
    )}
    {!loading && <div className="mt-2 text-[10.5px] text-slate-400">AI-generated · review before use</div>}
  </div>
);

const PageHeader = ({ title, subtitle, actions, eyebrow }) => (
  <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
    <div>
      {eyebrow && <div className="text-[11px] font-semibold tracking-[.14em] text-accent uppercase mb-1">{eyebrow}</div>}
      <h1 className="text-[28px] leading-tight font-bold text-navy tracking-tight">{title}</h1>
      {subtitle && <p className="text-slate-500 mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);

const SectionLabel = ({ children, right }) => <div className="flex items-center justify-between mb-3"><h2 className="text-[13px] font-bold tracking-[.06em] text-navy uppercase">{children}</h2>{right}</div>;

// ---- toasts ----
const toastSubs = new Set(); let toasts = []; let tid = 0;
const setToasts = (t) => { toasts = t; toastSubs.forEach((f) => f()); };
LMA.toast = ({ title, text, tone = 'success', ms = 3200 }) => {
  const id = ++tid; setToasts([...toasts, { id, title, text, tone }]);
  setTimeout(() => setToasts(toasts.filter((t) => t.id !== id)), ms);
};
const useToast = () => LMA.toast;
const Toaster = () => {
  const list = React.useSyncExternalStore((f) => { toastSubs.add(f); return () => toastSubs.delete(f); }, () => toasts);
  return ReactDOM.createPortal(
    <div className="fixed bottom-5 right-5 z-[60] space-y-2 w-80">
      {list.map((t) => (
        <div key={t.id} data-testid="toast" className="fade-in bg-navy text-white rounded-xl shadow-pop px-4 py-3 flex gap-3">
          <span className={cx('mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0', t.tone === 'error' ? 'bg-rose-500' : t.tone === 'info' ? 'bg-accent' : 'bg-emerald-500')}><Icon name={t.tone === 'error' ? 'alert' : 'check'} size={12} strokeWidth={2.5} /></span>
          <div><div className="text-sm font-medium">{t.title}</div>{t.text && <div className="text-xs text-white/70 mt-0.5">{t.text}</div>}</div>
        </div>
      ))}
    </div>, document.body);
};

LMA.ui = { Card, Badge, PriorityPill, SourceBadge, ConsentBadge, Button, Select, Tabs, Modal, Drawer, EmptyState, Skeleton, ScoreBar, Avatar, AIBlock, PageHeader, SectionLabel, Toaster, useToast, Icon };
