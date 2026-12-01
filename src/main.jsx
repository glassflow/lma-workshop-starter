import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import './index.css';
import { LMA } from './core/index.js';
import './features/index.js';

const root = ReactDOM.createRoot(document.getElementById('root'));

// The data comes from the app's server (its SQLite database); render once it is here.
LMA.initStore().then(
  () => root.render(<React.StrictMode><LMA.App /></React.StrictMode>),
  (e) => root.render(
    <div style={{ fontFamily: 'Inter Variable, sans-serif', maxWidth: 560, margin: '15vh auto', padding: 24 }}>
      <h1 style={{ fontSize: 20, fontWeight: 600 }}>The app's server did not answer</h1>
      <p style={{ marginTop: 8, color: '#475569' }}>Start the app with <code>npm run dev</code> and open the address it prints. ({e.message})</p>
    </div>,
  ),
);
