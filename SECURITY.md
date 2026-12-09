# Security

## Threats considered and what stops them

| Threat                                   | Control                                                                                                                                                                                                                                           | Test                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Cross-site request to the API            | Same-origin check on state-changing requests; a different or malformed `Origin` gets 403                                                                                                                                                          | `tests/server/app.test.ts`, `e2e/planner.spec.ts` |
| Script injection                         | CSP: `default-src 'self'`, no inline script or style, no `eval`, no third-party hosts, `frame-ancestors 'none'`. The UI uses no inline styles; the zod build runs in no-eval mode                                                                 | e2e fails on any CSP violation                    |
| Prompt injection through the notes field | Notes are length-limited (500), have `<` and `>` escaped, sit inside a fenced tag, and every system prompt says the tag holds data, not instructions. Model output is schema-validated and then checked by the engine, so it cannot change a rule | `tests/server/agents/gemini.test.ts`, live probe  |
| Oversized or malformed input             | Body limit 4,096 bytes (413), JSON and schema validation on the server (400), never a 5xx for bad input                                                                                                                                           | `tests/server/app.test.ts`                        |
| Abuse and cost                           | Rate limit of 12 plan requests per minute per client, keyed on the last `X-Forwarded-For` hop (the one the platform proxy added, which callers cannot forge); result cache; a 75 s ceiling on a model run                                         | `tests/server/middleware/rate-limit.test.ts`      |
| Leaking internals                        | Errors return a code and a safe message; the cause is logged only                                                                                                                                                                                 | `tests/server/app.test.ts`                        |
| Secrets                                  | The Gemini key is read from the environment, supplied by Secret Manager in production. Nothing secret is in the repo or the image                                                                                                                 | `.env.example` has no value                       |
| Vulnerable dependencies                  | `npm audit --omit=dev` in CI (0 found), CodeQL on every push and weekly                                                                                                                                                                           | `.github/workflows`                               |

## Headers on every response

`Content-Security-Policy`, `Strict-Transport-Security` (2 years), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera, microphone, geolocation, payment off), `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy` same-origin.

## Data

No accounts and no server-side storage. The plan and ticked tasks are kept in the browser's `localStorage` and re-validated when loaded. The container runs as a non-root user.
