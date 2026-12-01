import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import './index.css';
import { LMA } from './core/index.js';
import './features/index.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LMA.App />
  </React.StrictMode>,
);
