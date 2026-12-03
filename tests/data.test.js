import { describe, expect, it } from 'vitest';
import { LMA } from '../src/core/index.js';

describe('mock data', () => {
  const s = () => LMA.store.getState();

  it('has the documented totals', () => {
    expect(LMA.select.kpis(s())).toEqual({ active: 128, high: 18, followUp: 12, reengaged: 7 });
  });

  it('is deterministic', () => {
    expect(JSON.stringify(LMA.data.buildMockData())).toEqual(JSON.stringify(LMA.data.buildMockData()));
  });

  it('links every lead, signal and call to records that exist', () => {
    const st = s();
    for (const l of st.leads) expect(LMA.select.accountById(st, l.accountId)).not.toBeNull();
    for (const x of st.signals) expect(LMA.select.leadById(st, x.leadId)).not.toBeNull();
    for (const c of st.calls) expect(LMA.select.leadById(st, c.leadId)).not.toBeNull();
  });

  it('has calls, newest first, with a last connected call', () => {
    const st = s();
    const calls = LMA.select.callsFor(st, 'L-001');
    expect(calls.length).toBe(3);
    expect(calls.map((c) => c.daysAgo)).toEqual([6, 13, 34]);
    expect(LMA.select.lastCall(st, 'L-001').notes).toMatch(/Oracle offered a 30% first-year discount/);
    expect(LMA.select.lastCall(st, 'L-009')).toBeNull(); // only a missed call
  });

  it('gives every connected call a transcript, and no missed call one', () => {
    const st = s();
    for (const c of st.calls) {
      if (c.outcome === 'connected') expect(c.transcript, c.id).toMatch(/^[^:\n]+: /);
      else expect(c.transcript, c.id).toBeUndefined();
    }
    expect(LMA.select.lastCall(st, 'L-001').transcript).toMatch(/30% first-year discount/);
  });

  it('has closed won and lost deals on real accounts with known competitors', () => {
    const st = s();
    expect(st.opportunities.length).toBe(50);
    const stages = new Set(st.opportunities.map((o) => o.stage));
    expect([...stages].sort()).toEqual(['closed-lost', 'closed-won']);
    for (const o of st.opportunities) {
      expect(LMA.select.accountById(st, o.accountId)).not.toBeNull();
      if (o.competitorId) expect(LMA.select.competitorById(st, o.competitorId)).not.toBeNull();
      expect(o.amount).toBeGreaterThan(0);
    }
    expect(LMA.select.opportunitiesFor(st, 'A-010')[0]).toMatchObject({ stage: 'closed-lost', reason: 'Timing', competitorId: 'coupa' });
  });
});
