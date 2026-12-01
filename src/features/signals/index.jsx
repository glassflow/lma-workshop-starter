import React from 'react';
import { LMA } from '../../core/index.js';

const { Card, Badge, PageHeader } = LMA.ui;
const Icon = LMA.Icon, cx = LMA.fmt.cx;

function Foundation() {
  const state = LMA.useStore();
  const f = state.foundation;
  const max = Math.max(...state.dataSources.map((d) => d.signals24h));
  const metrics = [
    { label: 'Identity stitch rate', value: `${f.identityStitchRate}%`, hint: 'Contacts resolved to one Customer / Account 360' },
    { label: 'Contact data health', value: `${f.contactHealth}/100`, hint: 'Completeness · validity · freshness' },
    { label: 'Data contracts enforced', value: `${f.contractsEnforced}/${f.contractsTotal}`, hint: 'Schemas governed in BDM' },
    { label: 'Privacy baseline', value: f.privacyBaseline, hint: 'Consent & DPP checks applied to every signal' },
  ];
  return (
    <div>
      <PageHeader eyebrow="Data foundation" title="Where LMA’s signals come from" subtitle="A governed Behavioral Data Model and the enterprise CDP turn scattered interactions into one canonical Customer / Account 360." />
      <div className="rounded-2xl bg-navy text-white p-6 mb-5 relative overflow-hidden">
        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />
        <div className="relative grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="text-[11px] font-semibold tracking-[.14em] uppercase text-white/50">From → To</div>
            <p className="mt-2 text-white/70 text-sm leading-relaxed"><b className="text-white">From</b> disconnected CRM, CPQ, billing, telemetry, web and marketing-automation systems plus manual spreadsheets, with identity gaps and inconsistent schemas.</p>
            <p className="mt-2 text-white/90 text-sm leading-relaxed"><b className="text-white">To</b> a governed BDM plus CDP that ingests and normalizes behavioural signals, stitches identities, enforces data contracts and privacy baselines, and exposes productized data products to agents like LMA.</p>
          </div>
          <div className="space-y-2 text-sm">
            <div className="rounded-xl bg-white/10 p-3"><div className="text-[11px] uppercase tracking-wide text-white/50">2026 · Core MVP</div><div className="text-white/90">Priority data, contracts, identity stitching, privacy baselines across CDP, BDC, Marketo, Databricks</div></div>
            <div className="rounded-xl bg-white/5 p-3"><div className="text-[11px] uppercase tracking-wide text-white/50">2027+ · Scale</div><div className="text-white/70">Full BDC catalogue, real-time personalization, attribution & forecasting</div></div>
          </div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {metrics.map((m) => <Card key={m.label} className="p-4"><div className="text-xs text-slate-500">{m.label}</div><div className="text-2xl font-semibold text-navy mt-1 tabular-nums">{m.value}</div><div className="text-[11px] text-slate-400 mt-1">{m.hint}</div></Card>)}
      </div>
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 xl:col-span-8 grid md:grid-cols-2 gap-4 content-start">
          {state.dataSources.map((d) => (
            <Card key={d.id} data-testid={`ds-tile-${d.id}`} className="p-4">
              <div className="flex items-start justify-between gap-2"><div><div className="font-semibold text-navy text-sm">{d.name}</div><div className="text-xs text-slate-500 mt-0.5">{d.role}</div></div>
                <Badge tone={d.status === 'healthy' ? 'green' : 'amber'}><span className={cx('h-1.5 w-1.5 rounded-full', d.status === 'healthy' ? 'bg-emerald-500' : 'bg-amber-500')} />{d.status}</Badge></div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div><div className="text-slate-400">Freshness</div><div className="font-semibold text-navy">{d.freshness}</div></div>
                <div><div className="text-slate-400">Coverage</div><div className="font-semibold text-navy">{d.coverage}%</div></div>
                <div><div className="text-slate-400">Signals 24h</div><div className="font-semibold text-navy tabular-nums">{d.signals24h.toLocaleString()}</div></div>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className={cx('h-full rounded-full', d.coverage >= 85 ? 'bg-emerald-500' : 'bg-amber-400')} style={{ width: `${d.coverage}%` }} /></div>
            </Card>
          ))}
        </div>
        <Card className="col-span-12 xl:col-span-4 p-5 h-fit">
          <div className="text-[13px] font-bold tracking-[.06em] uppercase text-navy mb-4">Signals feeding LMA · 24h</div>
          <div className="space-y-3">{[...state.dataSources].sort((a, b) => b.signals24h - a.signals24h).map((d) => (
            <div key={d.id}><div className="flex justify-between text-xs mb-1"><span className="text-slate-600">{d.short}</span><span className="font-semibold text-navy tabular-nums">{d.signals24h.toLocaleString()}</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-accent" style={{ width: `${(d.signals24h / max) * 100}%` }} /></div></div>
          ))}</div>
          <div className="mt-5 text-xs text-slate-500 flex gap-2"><Icon name="alert" size={14} className="text-amber-500 shrink-0" />Account Brain is degraded (1h freshness). Company-change detection may lag.</div>
        </Card>
      </div>
    </div>
  );
}

LMA.registerFeature({ id: 'signals', label: 'Data foundation', icon: 'layers', route: '/signals', order: 60, component: Foundation });
