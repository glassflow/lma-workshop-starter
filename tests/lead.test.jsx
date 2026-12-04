import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderAt, screen, waitFor, LMA } from './helpers.jsx';

describe('lead page', () => {
  it('shows the lead and every built-in tab', async () => {
    await renderAt('/lead/L-001');
    expect(screen.getByTestId('lead-header')).toHaveTextContent('Northstar Manufacturing');
    for (const t of ['brief', 'enrichment', 'duplicates', 'changes', 'signals', 'calls', 'activity']) expect(screen.getByTestId(`tab-${t}`)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('brief')).toHaveTextContent('Talk track'));
  });

  it('Prepare call opens the call script for this lead', async () => {
    await renderAt('/lead/L-001');
    expect(screen.getByTestId('lead-nba')).toHaveTextContent('Prepare call');
    await userEvent.click(screen.getByTestId('lead-nba'));
    await waitFor(() => expect(screen.getByTestId('call-script')).toBeInTheDocument());
    expect(screen.queryByTestId('email-draft')).toBeNull();
    await waitFor(() => expect(screen.getByTestId('call-script')).toHaveTextContent("it's Alex Morgan from SAP"));
    expect(screen.getByTestId('call-script')).not.toHaveTextContent('{{sender}}');
  });

  it('lists calls newest first', async () => {
    await renderAt('/lead/L-001?tab=calls');
    const items = screen.getByTestId('calls-list').querySelectorAll('li');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('6d ago');
    expect(items[0]).toHaveTextContent('Oracle offered a 30% first-year discount');
    expect(screen.getByTestId('call-transcript-CALL-003')).toHaveTextContent('Dana Whitfield:');
  });

  it('runs a built-in AI action', async () => {
    await renderAt('/lead/L-001');
    await userEvent.click(screen.getByTestId('ai-actions-menu'));
    await userEvent.click(screen.getByTestId('ai-action-explain-rank'));
    await waitFor(() => expect(screen.getByTestId('ai-result')).toHaveTextContent('Ranked #1'));
  });

  it('accepting an enrichment queues a Sales Cloud V2 update', async () => {
    await renderAt('/lead/L-001?tab=enrichment');
    await userEvent.click(screen.getByTestId('enrich-accept-title'));
    const st = LMA.store.getState();
    expect(LMA.select.leadById(st, 'L-001').title).toBe('VP Operations');
    expect(st.syncQueue.some((i) => i.id === 'sync-enrich-L-001-title')).toBe(true);
  });

  it('shows not found for an unknown lead', async () => {
    await renderAt('/lead/L-999');
    expect(screen.getByTestId('lead-not-found')).toBeInTheDocument();
  });
});
