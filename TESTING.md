# Testing

| Layer                         | Tool                             | What it proves                                                                                                                                                                                                                                             |
| ----------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engine, agents, service, HTTP | Vitest                           | Every rule in the engine, the orchestrator's catch-and-fix, never-fixed and risk-area scenarios, the cache, the deadline, the Gemini client (mocked), and the real HTTP app: streaming, 400, 403, 413, 429, 404, 500, headers and static serving           |
| Client                        | Vitest + Testing Library (jsdom) | Form validation and error summary with focus, the brief-to-plan flow, saved plan and ticked tasks across a reload, exports, the streaming client, the run state machine                                                                                    |
| Whole app                     | Playwright                       | The production build served by the real server: example to plan, reload persistence, calendar download, keyboard-only flow, axe WCAG 2.2 AA on desktop and Pixel 7, no horizontal overflow, zero CSP violations, cross-site and malformed requests refused |

- 113 unit, component and HTTP test cases in 19 files (121 runs once table-driven cases are expanded); 12 end-to-end test runs (7 specs on 2 devices; the 2 keyboard and form-refusal specs run on desktop only).
- Coverage thresholds in `vitest.config.ts`: statements, functions and lines 95%, branches 90%. Measured: 99.5%, 100%, 99.9%, 94.1%.
- A property test checks that the budget allocator and repair always produce whole rupees that add up exactly, for every event type and several budgets. It found a real rounding bug before release.
- The agents are tested without any network: the rules team and small test teams stand in for the model, and `@google/genai` is mocked.
- Run everything with `npm run verify`, then `npm run build && npm run test:e2e`. CI runs both on every push.
