# Code quality

How the code is kept readable, and the numbers measured on this repo at the time of writing.

## Structure

- `src/shared/` is the one contract (zod schemas, limits, catalogue, dates). Client and server both import it, so a rule cannot differ between them.
- `src/server/features/` is split by what the code is for: `agents/` (the three agents and how they collaborate), `plan/` (schedule, budget, checklist and the rules that check them), `planning/` (validation, cache and deadline in front of the orchestrator).
- `src/client/` separates `components/`, `hooks/` (state), `lib/` (pure helpers), `config/` and `styles/`.
- The composition root is `src/server/main.ts`: it is the only place that reads the environment and decides whether the Gemini team or the rules team is used.

## Rules the tooling enforces (zero warnings allowed)

| Rule                                    | Limit                                  |
| --------------------------------------- | -------------------------------------- |
| ESLint `strictTypeChecked` plus SonarJS | no warnings                            |
| Cyclomatic complexity                   | 8 per function                         |
| Parameters                              | 3 per function                         |
| Lines per function                      | 30 (60 for React components)           |
| Lines per file                          | 200                                    |
| TypeScript                              | `strict`, no `any` leaks               |
| Dead code and unused exports (knip)     | zero                                   |
| Formatting (Prettier)                   | enforced in the pre-commit hook and CI |

## Measured

- 92 source files (TypeScript and TSX), 4,494 lines, plus 1,289 lines of CSS.
- 21 unit, component and HTTP test files with 127 test cases (135 test runs once the table-driven ones are expanded), and 1 end-to-end spec file (13 specs) run on two device profiles.
- Coverage: 99.4% statements, 93.7% branches, 100% functions, 99.8% lines (thresholds in `vitest.config.ts`: 95/90/95/95).
- `npm audit --omit=dev`: 0 vulnerabilities.
- `python3 cq-audit.py`: 0 findings.

## Patterns, and why

- **Port with two implementations**: `AgentTeam` (Gemini and rules). The orchestrator and tests use the port; a decorator (`withFallback`) swaps in the rules team per call and tracks who wrote the plan.
- **Pure engine**: `features/plan/` has no I/O, so every rule is a plain function with a table-driven test.
- **Contract first**: the model's JSON schema is generated from the same zod schemas that validate its answer.
- **One error type** (`AppError`) carries a safe message and a status from a named map; internals are logged, never returned.

Decisions and their alternatives are in [docs/DECISIONS.md](docs/DECISIONS.md).
