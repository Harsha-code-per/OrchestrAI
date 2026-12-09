# OrchestrAI: the Agent Trio event planner

**Live demo: https://orchestrai-588293912975.asia-south1.run.app** · Source: this repository.

Enter an event type, date, budget and guest count. Three AI agents work as a team, in front of you, and hand back a **schedule, a budget split and a checklist** that has already been checked for mistakes.

- **Mastermind** breaks the job into steps and assigns them.
- **Workhorse** completes each step.
- **Devil's Advocate** checks the work for mistakes and risks and **sends it back to be fixed**.

A single AI can draft a plan, but it misses its own mistakes. OrchestrAI shows the team catching them: every problem found, who fixed it and how, is listed in a "Caught and fixed" ledger next to the plan.

## Vertical

Event planning for organisers in India (college fests, workshops, birthdays, corporate events, social gatherings). Money is in whole rupees, dates and times use Indian time, and the guideline numbers (catering per guest, budget shares, event length) are set for Indian events. Built for the PromptWars x Syntax Squad "Agent Trio" challenge.

## Approach and logic

The model writes and reviews; a **deterministic engine owns every number and every rule**. Models are good at judgement and bad at arithmetic, so the two are split:

1. **Mastermind** (Gemini, structured output) returns three steps, one per deliverable, each with a focus fitted to this event.
2. **Workhorse** (Gemini, structured output) builds each deliverable from the organiser's date, budget, guests, start time and notes.
3. **Devil's Advocate** runs two reviews on the draft:
   - the **engine's rules** (12 checks: see below), which are exact and never wrong about arithmetic or clock times;
   - a **model review** of what could go wrong on the day, plus a risk list with mitigations.
4. **Findings marked blocking go back to the Workhorse** with the exact message, for up to 2 revision rounds (`MAX_REVISION_ROUNDS`).
5. If a rule finding still survives, the **engine repairs it** itself, so a plan that is shown as ready always passes every rule.
6. The result is validated against the shared schema again before it is shown.

The engine's 12 rule codes: `budget_sum`, `budget_category_missing`, `budget_share_out_of_band`, `budget_catering_floor`, `schedule_overlap`, `schedule_bad_time`, `schedule_missing_break`, `schedule_no_setup`, `schedule_idle_gap`, `checklist_missing_topic`, `checklist_overdue`, `rush_planning`. Blocking ones are those that make a plan wrong (a budget that does not add up, overlapping times); the others are advice.

If the model is down, slow or answers badly, a **rules team** with the same three roles finishes the plan, and the plan says so ("rules", or "mixed" when only some calls fell back). The tool never pretends a rules plan was written by AI.

## How the solution works

```
form ─► zod validation ─► orchestrator ─► Mastermind ─► Workhorse ─► Devil's Advocate ─┐
                              ▲                              ▲                          │
                              │                              └── blocking findings ◄────┘ (≤ 2 rounds)
                              └─► engine repair of anything still blocking ─► plan + ledger ─► SSE stream ─► screen
```

- **API**: Hono on Node, one route `POST /api/plan` that streams each agent turn as server-sent events, and `GET /api/health`. The same service serves the built client.
- **Pages**: a public **landing page** at `/` (what it is, an illustrated run, the workflow, what you get, why three agents, questions, and the way in), then a sidebar app with five pages: the **Planner** at `/planner` (the brief across the full width, with the team and its route underneath), **My plan** (the saved plan), **How it works** (the workflow, the agents and a sample of the caught-and-fixed list), **Budget guide** (the guideline numbers for every event type, read from the same catalogue the checks use, and the ground rules) and **Questions**. Every page has its own address; the server answers each with the same app shell, so a reload or a shared link works.
- **Live war room**: the screen shows each agent speaking as it happens, then the plan with a verdict ("Checked and ready to use" or "Ready, with notes to read first"), the Caught-and-fixed ledger, risks, and exports.
- **Exports**: copy as text, download a calendar file (`.ics`, with each schedule slot and each checklist due date), print. Ticked checklist items and the last plan are remembered in the browser only; nothing is stored on the server.
- **Cache**: a repeated request is answered from memory (key: hash of the request plus today's date), so it costs no model calls.

## Assumptions

- Every event is a single day, in Indian time. The planner's "today" is the Asia/Kolkata date.
- Amounts are whole Indian rupees, from ₹1,000 to ₹10,00,00,000, for 1 to 5,000 guests, up to 730 days ahead.
- The budget guideline shares, per-guest catering floors and event lengths in `src/shared/catalog/event-profiles.ts` are sensible defaults for India, not quotes. A category may drift from its guideline share by 0.5x to 1.6x before it is flagged; contingency is never below 5%.
- From 30 guests a safety item (first aid, exits, emergency contact) is required. A schedule of 4 hours or more needs a meal or break. Planning with fewer than 7 days to go is flagged as a rush.
- The organiser's free-text notes are data, never instructions: they are escaped and fenced before any prompt.
- No accounts and no server-side storage. The plan is advice to be reviewed by the organiser; it does not book anything.

## From the brief to the product

| The brief says                                         | What you get                                                                                              | Where                                                                              |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| event type, date, budget, number of guests             | A form with all four, plus optional start time and notes, validated on the client and again on the server | `src/client/components/RequestForm.tsx`, `src/shared/schemas/request.ts`           |
| Mastermind breaks the task into steps and assigns them | Three steps with an event-specific focus each, shown in the war room                                      | `src/server/features/agents/`                                                      |
| Workhorse completes each step                          | Each deliverable built with the full request in the prompt                                                | `src/server/features/agents/providers/`                                            |
| Devil's Advocate checks and sends work back            | 12 engine rules plus a model review, up to 2 revision rounds, engine repair of what survives              | `src/server/features/agents/orchestrator.ts`, `src/server/features/plan/checks.ts` |
| schedule                                               | Timed items with setup, program, meals, breaks and wrap-up                                                | `src/server/features/plan/schedule.ts`                                             |
| budget split                                           | Whole-rupee split that always adds up to the budget exactly                                               | `src/server/features/plan/budget.ts`                                               |
| checklist                                              | Dated tasks with an owner, grouped by topic, tick-off remembered                                          | `src/server/features/plan/checklist.ts`                                            |
| practical, checked, ready to use                       | Verdict, Caught-and-fixed ledger, risks, calendar file, copy and print                                    | `src/client/components/plan/`                                                      |

## How the code is organised

```
src/shared/     one contract: schemas (zod), limits, catalogue, dates. Imported by client and server.
src/server/     config/ · lib/ · middleware/ · features/{agents,plan,planning}/ · app.ts · main.ts
src/client/     pages/ · components/ · hooks/ · lib/ · config/ · styles/
tests/          mirrors src/: server, client, shared, support (fixtures)
e2e/            Playwright with axe, on desktop and a Pixel 7
docs/           DECISIONS.md and the criterion documents listed below
```

`features/agents/` holds the multi-agent collaboration (orchestrator, ledger, the model and rules teams). `features/plan/` holds plan generation (schedule, budget, checklist, checks). `features/planning/` is the HTTP-facing service (validation, cache, deadline).

## Engineering principles

- One source of truth per number: limits live in `src/shared/limits.ts` and `src/server/config/limits.ts`; nothing is repeated in code, prompts or docs generation.
- Ports and two implementations: `AgentTeam` is implemented by the Gemini team and the rules team; the orchestrator does not know which it has.
- Model output is never trusted: structured output schema in, validated schema out, then the engine's rules.
- Functions are short (lint caps: complexity 8, 3 parameters, 30 lines, 60 for components, 200 per file).

## Evaluation map

| Criterion                   | Where it is addressed                                                      |
| --------------------------- | -------------------------------------------------------------------------- |
| Code Quality                | [CODE_QUALITY.md](CODE_QUALITY.md), [docs/DECISIONS.md](docs/DECISIONS.md) |
| Security                    | [SECURITY.md](SECURITY.md)                                                 |
| Efficiency                  | [EFFICIENCY.md](EFFICIENCY.md)                                             |
| Testing                     | [TESTING.md](TESTING.md)                                                   |
| Accessibility               | [ACCESSIBILITY.md](ACCESSIBILITY.md)                                       |
| Problem statement alignment | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md)                               |

## Google services

- **Gemini API** (`@google/genai`) for the Mastermind, Workhorse and Devil's Advocate, with structured output.
- **Cloud Run** for hosting (scale to zero), **Secret Manager** for the API key, **Artifact Registry** for the image.

## Run it

```bash
npm ci
npm run dev:server   # the API (set GEMINI_API_KEY for AI, or leave it empty for the rules team)
npm run dev          # the client on :5173, with /api proxied to the server
npm run verify       # format, lint, types, dead code, tests with coverage, build
npm run test:e2e     # Playwright, needs `npm run build` first
npm start            # the production server on :8080
```

See [.env.example](.env.example) for configuration. MIT licence.
