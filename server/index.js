// Starts the app: the API and the web app on one port (http://localhost:5173).
// `npm run dev` runs it with Vite inside, so a saved file shows up in the browser right away;
// `npm start` serves the built app from dist/ (after `npm run build`).
import express from 'express';
import path from 'node:path';
import { openDb } from './db.js';
import { createApp } from './app.js';
import { MODEL, hasKey } from './ai.js';

const PORT = Number(process.env.PORT) || 5173;
const HOST = process.env.HOST || '127.0.0.1'; // this machine only: the app and your API key stay off the network
const dev = process.env.NODE_ENV !== 'production';

const db = openDb();
const app = createApp(db);

if (dev) {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  const dist = path.resolve('dist');
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, HOST, () => {
  console.log(`\n  Lead Management Assistant: http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
  console.log(`  Data:  ${process.env.LMA_DB || 'data/lma.db'}`);
  console.log(hasKey()
    ? `  AI:    ${MODEL} through the Anthropic API\n`
    : '  AI:    sample answers. Put ANTHROPIC_API_KEY in .env and restart for real AI\n');
});
