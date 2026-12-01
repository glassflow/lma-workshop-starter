import React from 'react';
import { LMA } from '../../core/index.js';

const { useEffect, useState } = React;
const { Card, Button, Badge, PageHeader, Icon } = LMA.ui;

// Settings: the Anthropic API key the app's AI uses. The key goes to the app's server, which
// checks it with Anthropic, saves it in .env on this computer, and only ever shows its last 4
// characters back.
function Settings() {
  const [info, setInfo] = useState(null); // { ai, model, keyHint }
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    LMA.api.settings().then(setInfo, () => setError('The app\'s server did not answer. Start the app with npm run dev.'));
  }, []);

  const connected = (s) => {
    setInfo(s); setEditing(false); setKey(''); setError(null);
    LMA.ai._setStatus(s.ai ? { mode: 'claude', model: s.model, reason: '' } : { mode: 'sample', reason: 'no Anthropic API key yet' });
  };

  async function save(e) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      connected(await LMA.api.saveKey(key));
      LMA.toast({ title: 'API key saved', text: 'The AI in the app now runs on Claude.' });
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    try { connected(await LMA.api.removeKey()); LMA.toast({ title: 'API key removed', tone: 'info' }); } catch (err) { setError(err.message); }
    setBusy(false);
  }

  const showForm = info && (!info.ai || editing);
  return (
    <div data-testid="settings-page" className="space-y-5 max-w-3xl">
      <PageHeader title="Settings" subtitle="How the app's AI connects to Claude." />
      <Card className="p-6 space-y-5">
        <div className="flex items-start gap-3">
          <span className="h-9 w-9 rounded-xl ai-glow text-white flex items-center justify-center shrink-0"><Icon name="sparkles" size={18} /></span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-navy">Anthropic API key</h2>
              {info && (info.ai ? <Badge tone="green" data-testid="settings-connected">Connected</Badge> : <Badge tone="amber">Not set</Badge>)}
            </div>
            <p className="text-sm text-slate-500 mt-1">
              The pre-call briefs, email drafts, summaries and Ask LMA are written by Claude. They use your own key,
              from <a className="text-accent underline underline-offset-2" href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">console.anthropic.com</a>.
              Without one, the app shows sample answers.
            </p>
          </div>
        </div>

        {!info && !error && <div className="text-sm text-slate-400">Loading…</div>}

        {info && info.ai && !editing && (
          <div className="rounded-xl bg-slate-50 px-4 py-3 flex flex-wrap items-center gap-3">
            <div className="text-sm">
              <div className="font-mono text-navy" data-testid="settings-key-hint">{info.keyHint}</div>
              <div className="text-xs text-slate-500 mt-0.5">Answers come from {info.model}. The key is saved on this computer only.</div>
            </div>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="secondary" testid="settings-replace" onClick={() => { setEditing(true); setError(null); }}>Replace</Button>
              <Button size="sm" variant="ghost" testid="settings-remove" disabled={busy} onClick={remove}>Remove</Button>
            </div>
          </div>
        )}

        {showForm && (
          <form onSubmit={save} className="space-y-2" data-testid="settings-form">
            <label className="block text-sm font-medium text-navy" htmlFor="settings-key">Paste your API key</label>
            <div className="flex gap-2">
              <input
                id="settings-key" data-testid="settings-key" type="password" autoComplete="off" spellCheck={false}
                value={key} onChange={(e) => setKey(e.target.value)} placeholder="sk-ant-…"
                className="flex-1 h-10 rounded-lg border border-slate-200 px-3 text-sm font-mono text-navy focus:outline-none focus:ring-2 focus:ring-accent/25"
              />
              <Button type="submit" variant="primary" testid="settings-save" disabled={busy || !key.trim()}>{busy ? 'Checking the key…' : 'Save'}</Button>
              {editing && <Button type="button" variant="ghost" onClick={() => { setEditing(false); setKey(''); setError(null); }}>Cancel</Button>}
            </div>
            <p className="text-xs text-slate-500">The app checks the key with Anthropic before saving it. It is kept in the file .env in the app's folder, and never shown again in full.</p>
          </form>
        )}

        {error && <div data-testid="settings-error" className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-800">{error}</div>}
      </Card>
    </div>
  );
}

LMA.registerFeature({ id: 'settings', label: 'Settings', icon: 'settings', route: '/settings', order: 90, component: Settings });
