// The Anthropic API key, set from the app's Settings page. It is written to .env in the app
// folder (the same file you could edit by hand) and to this process's environment, so it works
// right away. The key is never sent back to the browser: only its last 4 characters.
import fs from 'node:fs';
import path from 'node:path';

const VAR = 'ANTHROPIC_API_KEY';
const envFile = () => path.resolve(process.env.LMA_ENV_FILE || '.env');

export const currentKey = () => process.env[VAR] || '';

export function keyHint(key = currentKey()) {
  if (!key) return null;
  return `${key.slice(0, 7)}…${key.slice(-4)}`;
}

/** .env with ANTHROPIC_API_KEY set to `key` (or removed when key is null); other lines kept. */
function rewrite(text, key) {
  const lines = text.split('\n').filter((l) => !new RegExp(`^\\s*(export\\s+)?${VAR}\\s*=`).test(l));
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  if (key) lines.push(`${VAR}=${key}`);
  return lines.length ? lines.join('\n') + '\n' : '';
}

export function saveKey(key) {
  const file = envFile();
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  fs.writeFileSync(file, rewrite(before, key), { mode: 0o600 });
  fs.chmodSync(file, 0o600); // only you can read it
  process.env[VAR] = key;
}

export function removeKey() {
  const file = envFile();
  if (fs.existsSync(file)) fs.writeFileSync(file, rewrite(fs.readFileSync(file, 'utf8'), null), { mode: 0o600 });
  delete process.env[VAR];
}

/** A key looks like one: one line, no spaces, the usual sk-ant- start. */
export function checkShape(key) {
  if (typeof key !== 'string' || !key.trim()) return 'Paste your API key first.';
  const k = key.trim();
  if (/\s/.test(k)) return 'The key has spaces or line breaks in it. Copy it again, in one piece.';
  if (!k.startsWith('sk-ant-')) return 'This does not look like an Anthropic API key: those start with "sk-ant-".';
  return null;
}
