import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LMA } from '../src/core/index.js';
import { renderAt } from './helpers.jsx';

afterEach(() => { vi.restoreAllMocks(); LMA.ai._setStatus({ mode: 'sample', reason: 'tests use sample answers' }); });

describe('Settings', () => {
  it('saves a key through the server and shows only its ends', async () => {
    vi.spyOn(LMA.api, 'settings').mockResolvedValue({ ai: false, model: 'claude-opus-5-5', keyHint: null });
    const save = vi.spyOn(LMA.api, 'saveKey').mockResolvedValue({ ai: true, model: 'claude-opus-5-5', keyHint: 'sk-ant-…1234' });
    await renderAt('/settings');
    const input = await screen.findByTestId('settings-key');
    await userEvent.type(input, 'sk-ant-secret-1234');
    await userEvent.click(screen.getByTestId('settings-save'));
    expect(save).toHaveBeenCalledWith('sk-ant-secret-1234');
    expect(await screen.findByTestId('settings-key-hint')).toHaveTextContent('sk-ant-…1234');
    expect(screen.getByTestId('settings-connected')).toBeInTheDocument();
    expect(LMA.ai.status.mode).toBe('claude');
  });

  it('shows why a key was turned down', async () => {
    vi.spyOn(LMA.api, 'settings').mockResolvedValue({ ai: false, model: 'claude-opus-5-5', keyHint: null });
    vi.spyOn(LMA.api, 'saveKey').mockRejectedValue(new Error('Anthropic did not accept this key.'));
    await renderAt('/settings');
    await userEvent.type(await screen.findByTestId('settings-key'), 'sk-ant-wrong');
    await userEvent.click(screen.getByTestId('settings-save'));
    expect(await screen.findByTestId('settings-error')).toHaveTextContent('did not accept');
  });

  it('removes a saved key', async () => {
    vi.spyOn(LMA.api, 'settings').mockResolvedValue({ ai: true, model: 'claude-opus-5-5', keyHint: 'sk-ant-…1234' });
    const remove = vi.spyOn(LMA.api, 'removeKey').mockResolvedValue({ ai: false, model: 'claude-opus-5-5', keyHint: null });
    await renderAt('/settings');
    await userEvent.click(await screen.findByTestId('settings-remove'));
    expect(remove).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByTestId('settings-key')).toBeInTheDocument());
  });
});
