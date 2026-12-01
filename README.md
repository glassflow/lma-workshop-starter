# lma-workshop-starter

The Lead Management Assistant (LMA): a small React app for sales lead agents. It shows a ranked
worklist, a priority queue, a lead page with a pre-call brief, calls and signals, AI actions, outreach
drafts, nurture journeys and an approval inbox for Sales Cloud V2 updates. All data is fictional mock
data, generated in the browser; nothing is sent anywhere.

It is the starter for the Tares software factory workshop: you make your own copy, plan one feature
with Tares, and watch a factory crew build it to pull requests merged on main.

## Run

Needs Node.js 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:5173. Changes show up in the browser as soon as a file is saved. The app keeps
your clicks (approvals, sends, dismissals) for the browser tab; **Reset demo** in the sidebar brings
back the starting data.

## Test

```bash
npm test         # Vitest + Testing Library, no browser needed
npm run lint     # ESLint
npm run build    # production build
npm run check    # all three, what CI runs
```

## How the app is built

```
src/
  core/            the app itself: data, store, AI simulation, UI kit, router, shell
    lma.js         the LMA namespace and the extension API (register*)
    data.js        mock data: leads, accounts, signals, calls, closed deals, competitors
    store.js       state, actions, and the selectors in LMA.select
    ai.js          LMA.simulateAI: the canned AI answers
    ui.jsx         LMA.ui: Card, Badge, Button, Tabs, Modal, AIBlock, ...
    router.jsx     hash routes (#/cockpit, #/lead/L-001)
    shell.jsx      sidebar, top bar, search, Ask LMA
  features/        one folder per feature, each registers itself
    index.js       imports every feature
tests/             one test file per area; extension-points.test.jsx proves each way to add a feature
```

Every screen is a feature that registers itself with the extension API. A new feature works the
same way: it is a new folder under `src/features/`, one import line in `src/features/index.js`, and
its tests in `tests/`. It does not need to change `src/core/`.

## Adding a feature

Pick a kebab-case feature id, for example `win-loss`, and use it for everything the feature adds:
the folder (`src/features/win-loss/`), routes (`/win-loss`), ids, data namespace, action types
(`win-loss/markRead`) and `data-testid` values (`win-loss-page`).

There are four ways to add something:

| You want | Call | Where it shows |
|---|---|---|
| A new page | `LMA.registerFeature({ id, label, icon, route, component, order })` | a sidebar item and a route |
| A new tab on the lead page | `LMA.registerLeadPanel({ id, label, component, count })` | a tab next to Pre-Call Brief, Calls, Activity |
| A new column | `LMA.registerColumn({ id, label, table: 'worklist' \| 'queue', render })` | the cockpit worklist or the priority queue |
| A new AI action | `LMA.registerAIAction({ id, label, scope: 'lead' \| 'global', run })` | the **AI actions** menu on the lead page, or a chip in Ask LMA |

- A page component gets `{ params, query }`. A lead tab gets `{ lead, account, state }`. A column's
  `render(lead, state)` returns what goes in the cell; the cell's testid is `col-<id>-<leadId>`.
- An AI action's `run(ctx)` returns a promise of `{ title, body }`; `body` is plain text and keeps
  line breaks. `ctx` is `{ lead, account, state, dispatch }` on a lead.
- A feature that keeps its own state calls `LMA.registerData('<id>', initial)` and
  `LMA.registerReducer('<id>', (slice, action) => newSlice)`, then dispatches
  `LMA.dispatch({ type: '<id>/verb', ... })`. The slice is at `state.ext['<id>']`.
- An AI suggestion that changes a record never writes it directly: it proposes it for approval with
  `LMA.dispatch({ type: 'sync/propose', item: { id: '<id>-<unique>', kind: 'field-update', leadId, summary, diff: [{ field, from, to }] } })`.
  It shows up in the Sales Cloud V2 inbox. Every AI write needs an explicit human approve.

A page, as a whole feature:

```jsx
// src/features/win-loss/index.jsx
import React from 'react';
import { LMA } from '../../core/index.js';

const { Card, PageHeader } = LMA.ui;

function WinLoss() {
  const state = LMA.useStore();
  const won = state.opportunities.filter((o) => o.stage === 'closed-won').length;
  return (
    <div data-testid="win-loss-page">
      <PageHeader title="Win/loss insights" subtitle="Closed deals, last 12 months" />
      <Card className="p-5">{won} deals won</Card>
    </div>
  );
}

LMA.registerFeature({ id: 'win-loss', label: 'Win/loss insights', icon: 'trend', route: '/win-loss', order: 70, component: WinLoss });
```

Then add `import './win-loss/index.jsx';` to `src/features/index.js`, and a test in
`tests/win-loss.test.jsx` (see `tests/helpers.jsx`: `renderAt('/win-loss')` renders the app on a route).

## The data

Read state with `const state = LMA.useStore()` in a component (it re-renders on every change) or
`LMA.store.getState()` elsewhere. The selectors in `LMA.select`:

- `leadById(state, id)`, `accountById(state, id)`, `queue(state, { kpi, priority, sort, page })`, `kpis(state)`
- `signalsFor(state, leadId)`: buying signals, newest first
- `callsFor(state, leadId)`: calls with the rep's notes, newest first; `lastCall(state, leadId)`: the latest connected call or `null`
- `opportunitiesFor(state, accountId)`: closed deals; `competitorById(state, id)`
- `activityFor(state, leadId)`: the audit trail of this session

What is in `state`:

- **leads** (152): `id, name, title, email, accountId, priority (HIGH | MEDIUM | LOW), score, rank, status, signalSummary, nextBestAction, scoreFactors, source, lastTouchDays, consent`. L-001 to L-015 are the rich demo leads (L-001 Northstar Manufacturing, L-002 Helix Retail Group, ...); L-016 and up are generated.
- **accounts**: `id, name, industry, segment, country, employees, installedBase, committee, pains, positioning`
- **signals**: `leadId, source, label, minutesAgo, isNew`
- **calls**: `id, leadId, daysAgo, minutes, outcome (connected | voicemail | no-answer), rep, notes`. Notes are free text and mention competitors by name.
- **opportunities** (50 closed deals): `id, accountId, name, product, amount (EUR), stage (closed-won | closed-lost), closedDaysAgo, reason, competitorId, owner`
- **competitors**: `id, name, products, aliases`: the names to look for in call notes and deals
- **syncQueue**: updates waiting for approval to Sales Cloud V2; **activityLog**: what happened this session

`LMA.simulateAI(kind, input)` returns canned AI answers built from the data (kinds: `brief`, `email`,
`callScript`, `rankExplain`, `summary`, `chat`). It is the one place to swap in a real model later.

## Style

Tailwind utilities. Colors: `navy` (#0F2238), `accent` (#1D4ED8), `canvas`. Cards are
`LMA.ui.Card` (rounded-2xl, white, slate border). AI output goes in `LMA.ui.AIBlock`. Every
interactive element gets a `data-testid`. Icons: `<LMA.Icon name="trend" />`, names in `src/core/ui.jsx`.

## Feature ideas for the workshop

- **Win/loss insights:** a new page with won and lost deals, the top loss reasons and which competitors we lose to.
- **Competitor mentions:** a new tab on the lead page listing every competitor named in this lead's calls and deals.
- **Last call column:** a new column on the worklist showing when the last call was and how it went.
- **Summarize the last call:** a new AI action on the lead page that turns the last call's notes into a summary and next steps.
