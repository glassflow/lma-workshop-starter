// The browser's side of the app's API (server/app.js). Under Vitest there is no server: the
// store keeps its data in memory and LMA.ai answers with samples, so tests never need one.
import { LMA } from './lma.js';

async function call(method, path, body) {
  const res = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `${method} ${path} answered ${res.status}`), { status: res.status, code: data.error });
  return data;
}

LMA.api = {
  health: () => call('GET', '/api/health'),
  state: () => call('GET', '/api/state'),
  changes: (changes) => call('POST', '/api/changes', changes),
  reset: () => call('POST', '/api/reset'),
  ai: (kind, params) => call('POST', `/api/ai/${kind}`, params),
  settings: () => call('GET', '/api/settings'),
  saveKey: (key) => call('PUT', '/api/settings/key', { key }),
  removeKey: () => call('DELETE', '/api/settings/key'),
};
