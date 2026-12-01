import React from 'react';
import { LMA } from './lma.js';

const wait = (ms) => new Promise((r) => setTimeout(r, LMA.testMode ? 0 : ms));
const firstName = (n) => n.split(' ')[0];

const TONES = {
  Consultative: { open: (f) => `Hi ${f},`, close: 'Would a 20-minute conversation next week be useful? Happy to work around your calendar.', sign: 'Best regards,' },
  Concise: { open: (f) => `Hi ${f},`, close: 'Worth a quick 15-minute call this week?', sign: 'Thanks,' },
  Executive: { open: (f) => `Dear ${f},`, close: 'If this is a priority for your leadership team, I would welcome a brief executive conversation to align on outcomes and timing.', sign: 'Kind regards,' },
};

const gen = {
  brief({ lead, account, signals }) {
    return {
      summary: `${lead.name} (${lead.title}) at ${account.name} shows ${lead.priority === 'HIGH' ? 'strong, recent' : 'moderate'} buying intent: ${lead.signalSummary.toLowerCase()}. Last touch ${lead.lastTouchDays} days ago via ${lead.source}.`,
      engagement: signals.slice(0, 4).map((s) => `${s.label} (${s.source})`),
      relationship: [account.relationship, ...account.installedBase.map((b) => `Installed: ${b}`)],
      signals: lead.scoreFactors.filter((f) => f.weight > 0).map((f) => f.label),
      committee: account.committee,
      positioning: account.positioning,
      talkTrack: [
        `Open with what they've been looking at: "${signals[0] ? signals[0].label : lead.signalSummary}".`,
        `Connect to their priority: ${account.pains[0]}.`,
        `Proof point: peers in ${account.industry} with ${account.installedBase[0].includes('None') ? 'a fast-start cloud ERP' : 'a phased move from ' + account.installedBase[0]}.`,
        `Ask: who else should join a discovery session? (${account.committee.map((c) => c.role).join(', ')})`,
      ],
    };
  },
  email({ lead, account, tone = 'Consultative', persona = 'Business leader', content = [], variant = 0 }) {
    const t = TONES[tone] || TONES.Consultative;
    const f = firstName(lead.name);
    const pain = account.pains[0];
    const ref = content[0] ? `\n\nI've attached "${content[0].title}", which shows how a peer approached this.` : '';
    const subjects = { Consultative: `${account.name}: ideas on ${pain}`, Concise: `Quick idea for ${account.name}`, Executive: `${account.name} · ${account.industry} outcomes for your leadership team` };
    const body = tone === 'Concise'
      ? `${t.open(f)}\n\n${variant % 2 ? 'Quick one: ' : ''}Noticed ${account.name} is exploring ${lead.signalSummary.toLowerCase()}. Teams like yours in ${account.industry} use SAP to tackle ${pain}.${ref}\n\n${t.close}\n\n${t.sign}\n{{sender}}`
      : tone === 'Executive'
        ? `${t.open(f)}\n\n${variant % 2 ? 'I am reaching out personally. ' : ''}As ${lead.title} at ${account.name}, you are likely weighing how to address ${pain} while keeping the business running. ${account.positioning}\n\nOrganisations in ${account.industry} that took this path reported faster decision cycles and measurable cost reduction within the first year.${ref}\n\n${t.close}\n\n${t.sign}\n{{sender}}`
        : `${t.open(f)}\n\n${['Thank you for your recent interest.', 'I hope your week is going well.', 'Following up on your recent research on SAP.com.'][variant % 3]} I saw that ${account.name} has been looking into ${lead.signalSummary.toLowerCase()}, and as a ${persona.toLowerCase()} you are probably balancing ${pain} with ${account.pains[1] || 'day-to-day priorities'}.\n\n${account.positioning}${ref}\n\n${t.close}\n\n${t.sign}\n{{sender}}`;
    return { subject: subjects[tone] || subjects.Consultative, body, tokens: [f, account.name, account.industry, pain, lead.title], sendTime: lead.nextBestAction.bestTime };
  },
  callScript({ lead, account }) {
    return { lines: [
      `Opener: "Hi ${firstName(lead.name)}, it's {{sender}} from SAP. I'm calling because of your interest in ${lead.signalSummary.toLowerCase()}. Is now a bad time?"`,
      `Relevance: "Many ${account.industry} teams we work with are dealing with ${account.pains[0]}. How is that showing up for you?"`,
      `Discovery: timeline · who else is involved (${account.committee.map((c) => c.title).join(', ')}) · current systems (${account.installedBase.join(', ')})`,
      `Next step: propose a 30-min discovery with a solution advisor this week.`,
      `Objection, "we're not ready": offer the ${account.industry} benchmark and agree a check-in date.`,
    ] };
  },
  rankExplain({ lead, account }) {
    const top = [...lead.scoreFactors].sort((a, b) => b.weight - a.weight)[0];
    return { text: `Ranked #${lead.rank} because ${top ? top.label.toLowerCase() : 'recent engagement'} carries the most weight, and ${account.name} fits the ${account.segment} ICP for ${account.industry}. Recommended: ${lead.nextBestAction.label.toLowerCase()}, ${lead.nextBestAction.bestTime}. ${lead.nextBestAction.channelReason}.` };
  },
  summary({ lead, account }) {
    return { title: `Summary · ${account.name}`, body: `${lead.name} (${lead.title}) · ${lead.priority} priority, score ${lead.score}. Signal: ${lead.signalSummary}. Next best action: ${lead.nextBestAction.label} (${lead.nextBestAction.bestTime}). ${account.relationship}.` };
  },
  chat({ prompt, state }) {
    const p = prompt.toLowerCase();
    const S = LMA.select;
    const findAcc = () => state.accounts.find((a) => p.includes(a.name.toLowerCase().split(' ')[0]));
    if (p.includes('action') || p.includes('today')) {
      const top = S.queue(state, { kpi: 'active' }).rows.slice(0, 3);
      return { text: `You have ${S.kpis(state).high} high-priority leads. Start with these three:\n` + top.map((l, i) => `${i + 1}. ${S.accountById(state, l.accountId).name}: ${l.nextBestAction.label} (${l.nextBestAction.bestTime})`).join('\n'),
        links: top.map((l) => ({ label: `Open ${S.accountById(state, l.accountId).name}`, hash: `#/lead/${l.id}` })) };
    }
    const acc = findAcc();
    const lead = acc && state.leads.find((l) => l.accountId === acc.id);
    if (lead && (p.includes('draft') || p.includes('email') || p.includes('follow'))) return { text: `I drafted a follow-up for ${lead.name} at ${acc.name}, referencing "${lead.signalSummary}". Review it in Outreach before sending.`, links: [{ label: 'Review draft in Outreach', hash: `#/outreach?lead=${lead.id}` }] };
    if (lead) return { text: gen.summary({ lead, account: acc }).body, links: [{ label: `Open pre-call brief`, hash: `#/lead/${lead.id}` }] };
    return { text: 'I can rank your leads, summarise an account, draft outreach or explain a recommendation. Try "Summarize Northstar Manufacturing".', links: [{ label: 'Open priority queue', hash: '#/queue' }] };
  },
};

LMA.simulateAI = async (kind, input = {}) => {
  if (!gen[kind]) throw new Error(`simulateAI: unknown kind "${kind}"`);
  await wait(600 + Math.random() * 900);
  return gen[kind](input);
};
