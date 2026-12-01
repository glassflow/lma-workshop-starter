// The four ways to add a feature, each proven end to end. If one of these fails,
// a new feature built on that extension point cannot work.
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderAt, screen, waitFor, LMA } from './helpers.jsx';

const added = [];
const track = (kind, id) => added.push([kind, id]);
afterEach(() => { while (added.length) LMA._unregister(...added.pop()); });

describe('extension points', () => {
  it('registerFeature adds a page and a sidebar item', async () => {
    LMA.registerFeature({ id: 'test-page', label: 'Test page', icon: 'trend', route: '/test-page', order: 99, component: () => <div data-testid="test-page">hello</div> });
    track('features', 'test-page');
    await renderAt('/test-page');
    expect(screen.getByTestId('nav-test-page')).toBeInTheDocument();
    expect(screen.getByTestId('test-page')).toHaveTextContent('hello');
  });

  it('registerLeadPanel adds a tab on the lead page', async () => {
    LMA.registerLeadPanel({ id: 'test-panel', label: 'Test panel', component: ({ lead, account }) => <div data-testid="test-panel">{lead.name} at {account.name}</div> });
    track('leadPanels', 'test-panel');
    await renderAt('/lead/L-002');
    await userEvent.click(screen.getByTestId('tab-test-panel'));
    expect(screen.getByTestId('test-panel')).toHaveTextContent('Marta Kowalski at Helix Retail Group');
  });

  it('registerColumn adds a column to the worklist and the queue', async () => {
    LMA.registerColumn({ id: 'test-wl', label: 'Test WL', table: 'worklist', render: (l) => `wl-${l.id}` });
    LMA.registerColumn({ id: 'test-q', label: 'Test Q', table: 'queue', render: (l) => `q-${l.id}` });
    track('columns', 'test-wl'); track('columns', 'test-q');
    const { unmount } = await renderAt('/cockpit');
    expect(screen.getByText('Test WL')).toBeInTheDocument();
    expect(screen.getByTestId('col-test-wl-L-001')).toHaveTextContent('wl-L-001');
    unmount();
    await renderAt('/queue');
    expect(screen.getByTestId('col-test-q-L-001')).toHaveTextContent('q-L-001');
  });

  it('registerAIAction adds an action to the lead page menu', async () => {
    LMA.registerAIAction({ id: 'test-action', label: 'Test action', scope: 'lead', run: async ({ lead }) => ({ title: 'Test', body: `Done for ${lead.name}` }) });
    track('aiActions', 'test-action');
    await renderAt('/lead/L-001');
    await userEvent.click(screen.getByTestId('ai-actions-menu'));
    await userEvent.click(screen.getByTestId('ai-action-test-action'));
    await waitFor(() => expect(screen.getByTestId('ai-result')).toHaveTextContent('Done for Dana Whitfield'));
  });

  it('registerData and registerReducer keep a feature\'s own state', () => {
    LMA.registerData('test-ns', { count: 0 });
    LMA.registerReducer('test-ns', (s, a) => (a.type === 'test-ns/inc' ? { ...s, count: s.count + 1 } : s));
    LMA.dispatch({ type: 'test-ns/inc' });
    expect(LMA.store.getState().ext['test-ns'].count).toBe(1);
  });
});
