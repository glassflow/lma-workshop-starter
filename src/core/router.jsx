import React from 'react';
import { LMA } from './lma.js';

function parseHash() {
  const raw = (location.hash || '#/cockpit').slice(1) || '/cockpit';
  const [path, qs = ''] = raw.split('?');
  return { path: path || '/cockpit', query: Object.fromEntries(new URLSearchParams(qs)) };
}
let current = parseHash();
const subs = new Set();
window.addEventListener('hashchange', () => { current = parseHash(); subs.forEach((f) => f()); });
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

function match(pattern, path) {
  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}
LMA.matchRoute = (path) => {
  for (const f of LMA.registries.features) { const params = match(f.route, path); if (params) return { feature: f, params }; }
  return null;
};
LMA.useRoute = () => {
  const r = React.useSyncExternalStore(subscribe, () => current);
  return r;
};
LMA.useRegistry = () => { React.useSyncExternalStore(LMA._subscribeRegistry, () => LMA._regVersion); return LMA.registries; };

class ErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.warn(`[LMA] feature "${this.props.name}" crashed:`, error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div data-testid={`feature-error-${this.props.name}`} className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 text-sm">
        <div className="font-semibold text-rose-700 flex items-center gap-2"><LMA.Icon name="alert" />Feature “{this.props.name}” failed to render</div>
        <pre className="mt-2 text-xs text-rose-700/80 whitespace-pre-wrap">{String(this.state.error && this.state.error.message)}</pre>
        <button className="mt-3 text-xs font-medium text-rose-700 underline" onClick={() => this.setState({ error: null })}>Retry</button>
      </div>
    );
  }
}
LMA.ErrorBoundary = ErrorBoundary;

// Contains a crashing table cell (e.g. a registered column) to that cell only.
class CellBoundary extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.warn(`[LMA] column "${this.props.name}" failed:`, error && error.message); }
  render() { return this.state.error ? <span className="text-rose-500 text-xs" title={String(this.state.error.message)}>⚠ {this.props.name}</span> : this.props.children; }
}
const CellInner = ({ column, lead, state }) => column.render(lead, state);
LMA.SafeCell = ({ column, lead, state }) => <CellBoundary name={column.id}><CellInner column={column} lead={lead} state={state} /></CellBoundary>;
