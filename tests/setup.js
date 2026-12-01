import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { LMA } from '../src/core/index.js';
import '../src/features/index.js';

if (typeof window !== 'undefined') window.scrollTo = () => {}; // not in jsdom

// Every test starts from fresh sample data, in memory (tests need no server).
beforeEach(() => LMA.initStore());
afterEach(() => cleanup());
