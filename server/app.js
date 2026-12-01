// The API the browser talks to. Every route is under /api.
import express from 'express';
import { applyChanges, clearAnswers, readState, seed } from './db.js';
import { AIError, MODEL, answer, ask, hasKey, testKey } from './ai.js';
import { checkShape, keyHint, removeKey, saveKey } from './settings.js';

// Only this app's own page may use the API: the request must be addressed to localhost, and a
// browser request that changes something must come from the app's page, not another website.
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
function sameMachineOnly(req, res, next) {
  if (!LOCAL.test(req.headers.host || '')) return res.status(403).json({ error: 'forbidden', message: 'the app answers on localhost only' });
  const origin = req.headers.origin;
  if (req.method !== 'GET' && origin && !LOCAL.test(origin.replace(/^https?:\/\//, ''))) {
    return res.status(403).json({ error: 'forbidden', message: 'requests from other websites are not allowed' });
  }
  // A body must be JSON: an HTML form on another website cannot send that without the browser asking first.
  if (req.method !== 'GET' && Number(req.headers['content-length'] || 0) > 0 && !req.is('application/json')) {
    return res.status(415).json({ error: 'json_only', message: 'send JSON' });
  }
  next();
}

export function createApp(db) {
  const app = express();
  app.use('/api', sameMachineOnly);
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true, ai: hasKey(), model: MODEL }));

  // Settings: the Anthropic API key. The browser only ever gets its last 4 characters.
  app.get('/api/settings', (req, res) => res.json({ ai: hasKey(), model: MODEL, keyHint: keyHint() }));
  app.put('/api/settings/key', async (req, res, next) => {
    try {
      const problem = checkShape(req.body?.key);
      if (problem) return res.status(400).json({ error: 'bad_key', message: problem });
      const key = req.body.key.trim();
      const test = await testKey(key);
      if (!test.ok) return res.status(400).json({ error: 'bad_key', message: test.message });
      saveKey(key);
      res.json({ ai: true, model: MODEL, keyHint: keyHint() });
    } catch (e) { next(e); }
  });
  app.delete('/api/settings/key', (req, res) => { removeKey(); res.json({ ai: hasKey(), model: MODEL, keyHint: keyHint() }); });

  // The whole state, as the app holds it in the browser.
  app.get('/api/state', (req, res) => res.json(readState(db)));

  // What an action changed: whole lists and settings, written in one transaction.
  app.post('/api/changes', (req, res) => { applyChanges(db, req.body); res.json({ ok: true }); });

  // Reset demo: the sample data again, and no saved AI answers.
  app.post('/api/reset', (req, res) => { seed(db); clearAnswers(db); res.json(readState(db)); });

  // A feature's own question to Claude (LMA.ai.ask in the browser).
  app.post('/api/ai/ask', async (req, res, next) => { try { res.json(await ask(db, req.body)); } catch (e) { next(e); } });

  // The app's built-in AI answers: brief, rankExplain, summary, email, callScript, chat.
  app.post('/api/ai/:kind', async (req, res, next) => { try { res.json(await answer(db, req.params.kind, req.body)); } catch (e) { next(e); } });

  app.use('/api', (req, res) => res.status(404).json({ error: 'not_found', message: `no route ${req.method} ${req.originalUrl}` }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof AIError) return res.status(err.status).json({ error: err.code, message: err.message });
    if (err.status && err.status < 500) return res.status(err.status).json({ error: 'bad_request', message: err.message });
    console.error(err);
    res.status(500).json({ error: 'server_error', message: 'something went wrong on the server; see its terminal' });
  });
  return app;
}
