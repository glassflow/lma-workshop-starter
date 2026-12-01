// The API the browser talks to. Every route is under /api.
import express from 'express';
import { applyChanges, clearAnswers, readState, seed } from './db.js';
import { AIError, MODEL, answer, ask, hasKey } from './ai.js';

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true, ai: hasKey(), model: MODEL }));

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
