import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { openDb } from '../../server/db.js';
import { createApp } from '../../server/app.js';
import { _setClient } from '../../server/ai.js';

// A stand-in for the Anthropic client: records each request, answers what the test says.
function fakeClaude(reply) {
  const calls = [];
  const respond = async (params) => { calls.push(params); return reply(params); };
  return { calls, beta: { messages: { parse: respond, create: respond } } };
}
const parsed = (out) => () => ({ stop_reason: 'end_turn', model: 'claude-opus-5-5', parsed_output: out, content: [{ type: 'text', text: JSON.stringify(out) }] });

let server, base, db;
beforeAll(async () => {
  db = openDb(':memory:');
  server = createApp(db).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterAll(() => server.close());
beforeEach(() => { process.env.ANTHROPIC_API_KEY = 'test-key'; });
afterEach(() => { delete process.env.ANTHROPIC_API_KEY; _setClient(undefined); });

const post = (path, body) => fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

describe('the API', () => {
  it('serves the state and saves changes', async () => {
    const s = await (await fetch(`${base}/api/state`)).json();
    expect(s.leads).toHaveLength(152);
    const res = await post('/api/changes', { settings: { persona: 'glis' } });
    expect(res.status).toBe(200);
    expect((await (await fetch(`${base}/api/state`)).json()).persona).toBe('glis');
    await post('/api/reset', {});
    expect((await (await fetch(`${base}/api/state`)).json()).persona).toBe('cdr');
  });

  it('says whether real AI is on', async () => {
    expect(await (await fetch(`${base}/api/health`)).json()).toMatchObject({ ok: true, ai: true });
    delete process.env.ANTHROPIC_API_KEY;
    expect(await (await fetch(`${base}/api/health`)).json()).toMatchObject({ ai: false });
  });

  it('answers 503 no_key without an API key', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const res = await post('/api/ai/brief', { leadId: 'L-001' });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe('no_key');
  });

  it('asks Claude for a brief with the lead\'s data, and keeps the answer', async () => {
    const claude = fakeClaude(parsed({ summary: 'Dana is ready.', talkTrack: ['a', 'b', 'c', 'd'] }));
    _setClient(claude);
    const first = await (await post('/api/ai/brief', { leadId: 'L-002' })).json();
    expect(first).toMatchObject({ summary: 'Dana is ready.', model: 'claude-opus-5-5' });
    expect(claude.calls).toHaveLength(1);
    const req = claude.calls[0];
    expect(req.model).toBe('claude-opus-5-5');
    expect(req.fallbacks).toBe('default');
    expect(req.messages[0].content).toContain('Marta Kowalski');
    expect(req.messages[0].content).toContain('Salesforce'); // her call notes go along
    expect(req.messages[0].content).not.toContain('Marta Kowalski: '); // but not the transcripts

    const second = await (await post('/api/ai/brief', { leadId: 'L-002' })).json();
    expect(second.saved).toBe(true);
    expect(claude.calls).toHaveLength(1);

    await post('/api/ai/brief', { leadId: 'L-002', fresh: true });
    expect(claude.calls).toHaveLength(2);
  });

  it('turns a refusal and an unknown lead into clear errors', async () => {
    _setClient(fakeClaude(() => ({ stop_reason: 'refusal', content: [] })));
    expect((await post('/api/ai/rankExplain', { leadId: 'L-001', fresh: true })).status).toBe(422);
    expect((await post('/api/ai/rankExplain', { leadId: 'L-999' })).status).toBe(404);
    expect((await post('/api/ai/nope', {})).status).toBe(404);
  });

  it('answers a feature\'s own question, as text or in its JSON shape', async () => {
    _setClient(fakeClaude((p) => (p.output_config.format
      ? { stop_reason: 'end_turn', model: 'claude-opus-5-5', content: [{ type: 'text', text: '{"steps":["call Markus"]}' }] }
      : { stop_reason: 'end_turn', model: 'claude-opus-5-5', content: [{ type: 'text', text: 'Three lines.' }] })));
    expect(await (await post('/api/ai/ask', { task: 'Summarise', input: { notes: 'x' } })).json()).toMatchObject({ text: 'Three lines.' });
    const schema = { type: 'object', properties: { steps: { type: 'array', items: { type: 'string' } } }, required: ['steps'], additionalProperties: false };
    expect(await (await post('/api/ai/ask', { task: 'Next steps', input: {}, schema })).json()).toMatchObject({ steps: ['call Markus'] });
    expect((await post('/api/ai/ask', {})).status).toBe(400);
  });
});
