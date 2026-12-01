import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { LMA } from '../src/core/index.js';

// Go to a hash route, e.g. goto('/lead/L-001?tab=calls'), and wait for the router to see it.
export async function goto(path) {
  await act(async () => {
    const seen = new Promise((r) => window.addEventListener('hashchange', r, { once: true }));
    const target = '#' + path;
    if (location.hash === target) return;
    location.hash = target;
    await seen;
  });
}

// Render the whole app on a route. Returns the testing-library result.
export async function renderAt(path) {
  await goto(path);
  return render(<LMA.App />);
}

export { LMA, screen, waitFor, act };
