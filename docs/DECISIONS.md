# Decisions

## 1. The engine owns the numbers; the model owns the judgement

**Chose**: a deterministic engine computes the budget split, checks times and sums, and repairs what survives; the model drafts and reviews.
**Over**: letting the model do everything. Models misadd and mis-order times, and the whole point of the product is catching mistakes, so the check must not share the generator's blind spots.
**Cost**: guideline tables must be maintained (`event-profiles.ts`).

## 2. One port, two teams

**Chose**: `AgentTeam` implemented by Gemini and by rules, with a decorator that falls back per call and records authorship (ai, mixed, rules).
**Over**: a try/catch around the model in the route. The orchestrator stays identical and testable offline, and the user is told honestly who wrote the plan.

## 3. Bounded revision loop, then engine repair

**Chose**: at most 2 rounds (`MAX_REVISION_ROUNDS`), then the engine repairs unresolved rule findings.
**Over**: loop until clean. Unbounded loops cost money and can run forever; a plan marked ready must still always pass the rules.
Model opinions that are not rule findings are never "repaired": they stay open and the verdict says "Ready, with notes". A model finding in the risk area is advice, because there is nothing to send back.

## 4. Server-sent events over a single JSON response

**Chose**: stream each agent turn from `POST /api/plan`.
**Over**: waiting 8 to 17 seconds on a spinner. The collaboration is the product, so it is shown as it happens. SSE needs no extra dependency and works through Cloud Run.

## 5. Schema from one source

**Chose**: zod schemas are the contract for the request, the plan, the agent outputs and the events; the model's JSON schema is generated from them, with the keys Gemini rejects (limits, patterns, formats) stripped, and the answer is validated against the full schema.

## 6. No inline code or styles

**Chose**: a strict CSP (`'self'` only), zod's no-eval mode, CSS files only, and `<meter>` for bars, so no inline style is needed.
**Over**: a looser CSP with `unsafe-inline`. The tests fail on any CSP violation.

## 7. No server-side storage

**Chose**: browser `localStorage` for the last plan and ticks, validated on load.
**Over**: a database. There are no accounts, nothing personal is kept, and the free-tier deployment stays free and stateless.

## 8. Rate limiting on the last forwarded hop

**Chose**: the last `X-Forwarded-For` entry, which the platform proxy appended.
**Over**: the first entry, which a caller can forge to get unlimited buckets.

## 9. A small router over a router library

**Chose**: about forty lines on the History API (`useRoute`, `PageLink`), with the page list in `src/shared/routes.ts` so the server answers exactly those paths with the app shell and returns a real 404 for anything else.
**Over**: adding a routing dependency for five static pages. The behaviour that matters is tested directly: the address follows the page, back works, a modified click opens a new tab, focus and the tab title move on navigation.
