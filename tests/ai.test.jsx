import { describe, expect, it, vi } from 'vitest';
import { LMA } from '../src/core/index.js';

describe('LMA.ai in tests', () => {
  it('answers with samples, never calling Claude', async () => {
    expect(LMA.ai.status.mode).toBe('sample');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const a = await LMA.ai.ask({ task: 'Summarise', input: { notes: 'x' } });
    expect(a.sample).toBe(true);
    const s = LMA.store.getState();
    const lead = LMA.select.leadById(s, 'L-001');
    const brief = await LMA.ai.generate('brief', { lead, account: LMA.select.accountById(s, lead.accountId), signals: [] });
    expect(brief.talkTrack).toHaveLength(4);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('can be stubbed in a feature test', async () => {
    const spy = vi.spyOn(LMA.ai, 'ask').mockResolvedValue({ text: 'Oracle came up twice.' });
    expect((await LMA.ai.ask({ task: 'x' })).text).toBe('Oracle came up twice.');
    spy.mockRestore();
  });
});
