// The AI behind the app: every answer comes from Claude through the Anthropic API, with the
// key from .env (ANTHROPIC_API_KEY). The browser never sees the key; it asks this server.
// Answers are kept in the database (table ai_answers), so a lead opens instantly the second
// time; `fresh: true` asks Claude again (the Regenerate buttons).
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { findRow, rowsFor, readState, savedAnswer, saveAnswer } from './db.js';

export const MODEL = process.env.LMA_MODEL || 'claude-opus-5-5';

export const hasKey = () => !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

const SYSTEM = `You are the AI assistant inside the Lead Management Assistant (LMA), a sales tool used by
SAP sales reps to decide which leads to work today and to prepare calls and emails. The rep is
reading your answer in the app, between calls, so be brief, concrete and practical.

Use only the facts in the data you are given: the lead, their company, buying signals, the rep's
call notes, past deals and the competitor list. Never invent people, numbers, prices or events. If
the data does not say something, do not guess it. All the data is fictional sample data.
Write in plain English, no markdown headings, no emojis.`;

export class AIError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

/** Everything the app knows about one lead, as the model gets it. */
const withoutTranscript = ({ transcript: _transcript, ...call }) => call;

function leadContext(db, leadId) {
  const lead = findRow(db, 'leads', leadId);
  if (!lead) throw new AIError(404, 'unknown_lead', `no lead ${leadId}`);
  const account = findRow(db, 'accounts', lead.accountId);
  const { enrichment: _enrichment, ...leadFacts } = lead; // pending AI suggestions are not facts yet
  return {
    lead: leadFacts,
    account,
    signals: rowsFor(db, 'signals', 'lead_id', leadId).sort((a, b) => a.minutesAgo - b.minutesAgo),
    // the rep's notes only: a feature that needs a transcript sends it itself (they are long)
    calls: rowsFor(db, 'calls', 'lead_id', leadId).sort((a, b) => a.daysAgo - b.daysAgo).map(withoutTranscript),
    pastDeals: rowsFor(db, 'opportunities', 'account_id', lead.accountId),
    competitors: readState(db).competitors.map(({ id, name, products }) => ({ id, name, products })),
  };
}

const data = (label, value) => `<${label}>\n${JSON.stringify(value, null, 2)}\n</${label}>`;

// One entry per kind of answer the app asks for: what to send, and the shape that comes back.
const KINDS = {
  brief: {
    schema: z.object({
      summary: z.string().describe('2 to 3 sentences: who this is, how strong and recent their intent is, and why now'),
      talkTrack: z.array(z.string()).describe('exactly 4 short lines the rep can say or do on the call, in order: opener, connect to their priority, proof point, ask'),
    }),
    prompt: (db, p) => `Write the pre-call brief for this lead.\n\n${data('lead_data', leadContext(db, p.leadId))}`,
  },
  rankExplain: {
    schema: z.object({ text: z.string().describe('2 to 3 sentences: why this lead has this rank, using the score factors, and the recommended next action with its timing') }),
    prompt: (db, p) => `Explain why this lead is ranked where it is in the rep's queue.\n\n${data('lead_data', leadContext(db, p.leadId))}`,
  },
  summary: {
    schema: z.object({ title: z.string().describe('"Summary · <company name>"'), body: z.string().describe('4 to 6 sentences on the account: relationship and installed base, where the deal stands, competitors in play, and the next best action') }),
    prompt: (db, p) => `Summarise this account for the rep.\n\n${data('lead_data', leadContext(db, p.leadId))}`,
  },
  email: {
    schema: z.object({ subject: z.string(), body: z.string().describe('the email body, greeting to sign-off, ending with the line {{sender}} where the rep\'s name goes') }),
    prompt: (db, p) => {
      const ctx = leadContext(db, p.leadId);
      const content = (readState(db).contentLibrary || []).filter((c) => (p.contentIds || []).includes(c.id));
      return `Draft a first-touch outreach email from the rep to this lead.
Tone: ${p.tone || 'Consultative'}. The reader is a ${p.persona || 'business leader'}${p.industry ? ` in ${p.industry}` : ''}.
Under 140 words. Refer to what they have been looking at (signals) and their company's priorities. One clear ask.
${content.length ? `Mention the attached material by its title: ${content.map((c) => `"${c.title}"`).join(', ')}.` : 'No attachments.'}
${p.variant ? `This is alternative number ${p.variant}: word it differently from a standard first draft.` : ''}

${data('lead_data', ctx)}`;
    },
  },
  callScript: {
    schema: z.object({ lines: z.array(z.string()).describe('exactly 5 lines, each starting with its label: "Opener:", "Relevance:", "Discovery:", "Next step:", "Objection:"') }),
    prompt: (db, p) => `Write a short cold-call script for this lead.\n\n${data('lead_data', leadContext(db, p.leadId))}`,
  },
  chat: {
    cache: false,
    schema: z.object({
      text: z.string().describe('the answer, a few short lines; a numbered list when listing leads'),
      leadIds: z.array(z.string()).describe('ids (L-...) of the leads the answer is about, most relevant first, at most 3; empty if none'),
    }),
    prompt: (db, p) => {
      const s = readState(db);
      const open = s.leads.filter((l) => ['active', 're-engaged'].includes(l.status)).sort((a, b) => a.rank - b.rank).slice(0, 25);
      const acc = Object.fromEntries(s.accounts.map((a) => [a.id, a]));
      const leads = open.map((l) => ({ id: l.id, name: l.name, title: l.title, company: acc[l.accountId]?.name, industry: acc[l.accountId]?.industry, priority: l.priority, rank: l.rank, score: l.score, signal: l.signalSummary, nextBestAction: l.nextBestAction, lastTouchDays: l.lastTouchDays, followUpDue: l.followUpDue }));
      return `The rep asks: ${JSON.stringify(String(p.prompt || '').slice(0, 2000))}

Answer from the rep's open leads below (the top 25 by rank) and the call notes. If the question is
about something the data does not cover, say what you can help with instead.

${data('open_leads', leads)}

${data('call_notes', s.calls.map(withoutTranscript))}`;
    },
  },
};

let client, clientKey;
let fakeClient; // tests
const anthropic = () => {
  if (fakeClient) return fakeClient;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!client || clientKey !== key) { client = new Anthropic(); clientKey = key; } // a new key from Settings
  return client;
};
export const _setClient = (c) => { fakeClient = c; };

/** Check a key before it is saved: one free request (the model's details), no tokens used. */
export async function testKey(key) {
  const c = fakeClient || new Anthropic({ apiKey: key });
  try {
    await c.models.retrieve(MODEL);
    return { ok: true, model: MODEL };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return { ok: false, message: 'Anthropic did not accept this key. Check that you copied all of it, and that it has not been revoked.' };
    if (e instanceof Anthropic.PermissionDeniedError) return { ok: false, message: 'This key has no access to the API. Check the key\'s workspace and billing in the Claude Console.' };
    if (e instanceof Anthropic.NotFoundError) return { ok: false, message: `This key has no access to ${MODEL}.` };
    if (e instanceof Anthropic.APIConnectionError) return { ok: false, message: 'Could not reach the Anthropic API. Check your internet connection or proxy.' };
    if (e instanceof Anthropic.APIError) return { ok: false, message: `The Anthropic API answered ${e.status}. Try again in a minute.` };
    throw e;
  }
}

// The SDK's typed errors, as a message the rep can act on.
function plainError(e) {
  if (e instanceof Anthropic.AuthenticationError) return new AIError(401, 'bad_key', 'the Anthropic API key in .env was not accepted');
  if (e instanceof Anthropic.RateLimitError) return new AIError(429, 'rate_limited', 'the Anthropic API is rate limiting this key; try again in a minute');
  if (e instanceof Anthropic.BadRequestError) return new AIError(400, 'bad_request', `the Anthropic API did not accept the request: ${e.message}`);
  if (e instanceof Anthropic.APIConnectionError) return new AIError(502, 'no_connection', 'could not reach the Anthropic API');
  if (e instanceof Anthropic.APIError) return new AIError(502, 'api_error', `the Anthropic API answered ${e.status}`);
  return e;
}

async function callClaude({ system, user, schema }) {
  const params = {
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default', // if a safety check declines, the API retries on another model by itself
    system,
    messages: [{ role: 'user', content: user }],
    output_config: { effort: 'low', ...(schema ? { format: betaZodOutputFormat(schema) } : {}) },
  };
  let res;
  try {
    res = schema ? await anthropic().beta.messages.parse(params) : await anthropic().beta.messages.create(params);
  } catch (e) { throw plainError(e); }
  if (res.stop_reason === 'refusal') throw new AIError(422, 'refusal', 'Claude declined to answer this one');
  if (schema) {
    if (!res.parsed_output) throw new AIError(502, 'bad_answer', 'the answer did not have the expected shape');
    return { answer: res.parsed_output, model: res.model };
  }
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  return { answer: { text }, model: res.model };
}

const cacheKey = (kind, params) => `${kind}:${JSON.stringify(Object.keys(params).sort().map((k) => [k, params[k]]))}`;

/** One answer of a built-in kind (brief, email, ...). */
export async function answer(db, kind, { fresh = false, ...params } = {}) {
  const def = KINDS[kind];
  if (!def) throw new AIError(404, 'unknown_kind', `no AI answer of kind "${kind}"`);
  if (!hasKey()) throw new AIError(503, 'no_key', 'no ANTHROPIC_API_KEY in .env');
  const key = cacheKey(kind, params);
  if (def.cache !== false && !fresh) {
    const saved = savedAnswer(db, key);
    if (saved) return { ...saved, saved: true };
  }
  const { answer: out, model } = await callClaude({ system: SYSTEM, user: def.prompt(db, params), schema: def.schema });
  if (def.cache !== false) saveAnswer(db, key, kind, out, model);
  return { ...out, model };
}

/**
 * A feature's own question: `task` says what to do, `input` is the data to do it on (any JSON),
 * `schema` (optional) is a JSON Schema the answer must follow; without it the answer is { text }.
 * Answers are kept like the others unless `fresh` is set.
 */
export async function ask(db, { task, input, schema, fresh = false } = {}) {
  if (!task || typeof task !== 'string') throw new AIError(400, 'no_task', 'ask needs a "task" string');
  if (!hasKey()) throw new AIError(503, 'no_key', 'no ANTHROPIC_API_KEY in .env');
  const key = cacheKey('ask', { task, input, schema });
  if (!fresh) {
    const saved = savedAnswer(db, key);
    if (saved) return { ...saved, saved: true };
  }
  const user = `${task}\n\n${data('input', input ?? null)}`;
  const { answer: out, model } = schema
    ? await callClaudeJson(user, schema)
    : await callClaude({ system: SYSTEM, user });
  saveAnswer(db, key, 'ask', out, model);
  return { ...out, model };
}

async function callClaudeJson(user, schema) {
  // A JSON Schema from a feature: ask for JSON in exactly that shape.
  let res;
  try {
    res = await anthropic().beta.messages.create({
      model: MODEL, max_tokens: 16000, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      system: SYSTEM, messages: [{ role: 'user', content: user }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema } },
    });
  } catch (e) { throw plainError(e); }
  if (res.stop_reason === 'refusal') throw new AIError(422, 'refusal', 'Claude declined to answer this one');
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  try { return { answer: JSON.parse(text), model: res.model }; } catch { throw new AIError(502, 'bad_answer', 'the answer was not valid JSON'); }
}
