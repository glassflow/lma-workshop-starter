import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { openDb } from '../../server/db.js';
import { createApp } from '../../server/app.js';
import { _setClient } from '../../server/ai.js';

const KEY = 'sk-ant-api03-test-key-abcd1234';
let server, port, envFile;
beforeAll(async () => {
  envFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lma-env-')), '.env');
  process.env.LMA_ENV_FILE = envFile;
  server = createApp(openDb(':memory:')).listen(0);
  await new Promise((r) => server.once('listening', r));
  port = server.address().port;
});
afterAll(() => { server.close(); delete process.env.LMA_ENV_FILE; });
afterEach(() => { delete process.env.ANTHROPIC_API_KEY; _setClient(undefined); });

// node:http, so the test can set Host and Origin as another website would.
function request(method, p, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port, method, path: p, headers: { host: `127.0.0.1:${port}`, ...(data ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } : {}), ...headers } }, (res) => {
      let text = ''; res.on('data', (c) => (text += c)); res.on('end', () => resolve({ status: res.statusCode, body: text ? JSON.parse(text) : null }));
    });
    req.on('error', reject); if (data) req.write(data); req.end();
  });
}
const models = (retrieve) => ({ models: { retrieve }, beta: { messages: {} } });

describe('the API key in Settings', () => {
  it('checks the key with Anthropic, saves it in .env and shows only its ends', async () => {
    fs.writeFileSync(envFile, '# my settings\nLMA_MODEL=claude-opus-5-5\n');
    _setClient(models(async () => ({ id: 'claude-opus-5-5' })));
    const res = await request('PUT', '/api/settings/key', { key: `  ${KEY}  ` });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ai: true, model: 'claude-opus-5-5', keyHint: 'sk-ant-…1234' });
    expect(JSON.stringify(res.body)).not.toContain('test-key');
    expect(fs.readFileSync(envFile, 'utf8')).toBe(`# my settings\nLMA_MODEL=claude-opus-5-5\nANTHROPIC_API_KEY=${KEY}\n`);
    // Windows has no Unix file modes.
    if (process.platform !== 'win32') expect(fs.statSync(envFile).mode & 0o777).toBe(0o600);
    expect((await request('GET', '/api/settings')).body).toMatchObject({ ai: true, keyHint: 'sk-ant-…1234' });
    expect((await request('GET', '/api/health')).body.ai).toBe(true);
  });

  it('replaces the key in place and removes it', async () => {
    fs.writeFileSync(envFile, `ANTHROPIC_API_KEY=sk-ant-old\nLMA_DB=data/x.db\n`);
    _setClient(models(async () => ({})));
    await request('PUT', '/api/settings/key', { key: KEY });
    expect(fs.readFileSync(envFile, 'utf8')).toBe(`LMA_DB=data/x.db\nANTHROPIC_API_KEY=${KEY}\n`);
    const res = await request('DELETE', '/api/settings/key');
    expect(res.body).toMatchObject({ ai: false, keyHint: null });
    expect(fs.readFileSync(envFile, 'utf8')).toBe('LMA_DB=data/x.db\n');
  });

  it('turns down a key that is not one, or that Anthropic rejects, and saves nothing', async () => {
    fs.writeFileSync(envFile, '');
    expect((await request('PUT', '/api/settings/key', { key: 'hello' })).body.message).toMatch(/sk-ant-/);
    expect((await request('PUT', '/api/settings/key', { key: 'sk-ant-a b' })).body.message).toMatch(/spaces/);
    _setClient(models(async () => { throw Object.create(Anthropic.AuthenticationError.prototype); }));
    const res = await request('PUT', '/api/settings/key', { key: KEY });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/did not accept this key/);
    expect(fs.readFileSync(envFile, 'utf8')).toBe('');
    expect(process.env.ANTHROPIC_API_KEY).toBeUndefined();
  });

  it('answers only requests to localhost, and changes only from the app\'s own page', async () => {
    _setClient(models(async () => ({})));
    expect((await request('GET', '/api/settings', undefined, { host: 'evil.example:5173' })).status).toBe(403);
    expect((await request('PUT', '/api/settings/key', { key: KEY }, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await request('DELETE', '/api/settings/key', undefined, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await request('PUT', '/api/settings/key', { key: KEY }, { origin: `http://localhost:${port}` })).status).toBe(200);
  });
});
