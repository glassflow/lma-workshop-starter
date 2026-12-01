import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { LMA } from '../src/core/index.js';
import '../src/features/index.js';

window.scrollTo = () => {}; // not in jsdom

// Every test starts from fresh mock data.
beforeEach(() => { sessionStorage.clear(); LMA.initStore(); });
afterEach(() => cleanup());
