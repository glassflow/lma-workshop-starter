// Starts the app: the API and the web app on one port (http://localhost:5173).
// `npm run dev` runs it with Vite inside, so a saved file shows up in the browser right away;
// `npm start` serves the built app from dist/ (after `npm run build`).
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`\n  This app needs Node.js 22.13 or later (it uses Node's built-in SQLite); this is ${process.version}.\n  Install the current LTS from https://nodejs.org and open a new terminal.\n`);
  process.exit(1);
}

// Settings from .env (your ANTHROPIC_API_KEY); the file is optional.
try { process.loadEnvFile('.env'); } catch { /* no .env: sample AI answers */ }
// Node marks its built-in SQLite as experimental; that notice is not for the app's users.
process.removeAllListeners('warning');
process.on('warning', (w) => { if (w.name !== 'ExperimentalWarning') console.warn(w); });

const { default: express } = await import('express');
const { default: path } = await import('node:path');
const { openDb } = await import('./db.js');
const { createApp } = await import('./app.js');
const { MODEL, hasKey } = await import('./ai.js');

const PORT = Number(process.env.PORT) || 5173;
const HOST = process.env.HOST || '127.0.0.1'; // this machine only: the app and your API key stay off the network
const dev = !process.argv.includes('--production') && process.env.NODE_ENV !== 'production';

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
    : '  AI:    sample answers. Add your Anthropic API key in the app: Settings\n');
});
