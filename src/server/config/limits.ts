// Server-side numbers with a meaning, defined once. Planning-domain limits live in src/shared/limits.ts.

/** A planning request is a small JSON object; anything bigger is refused before parsing. */
export const BODY_LIMIT_BYTES = 4096;

/** Requests per client per minute on the planning route: each one can cost several model calls. */
export const RATE_LIMIT_PER_MINUTE = 12;
export const RATE_WINDOW_MS = 60_000;

/** Finished plans kept in memory so a repeated request costs no model calls. */
export const PLAN_CACHE_MAX = 200;
export const PLAN_CACHE_TTL_MS = 60 * 60_000;

/** One model call may take this long before the rules team answers instead. */
export const AI_CALL_TIMEOUT_MS = 20_000;

/** The whole AI run may take this long; after it the rules team finishes the plan. */
export const AI_RUN_DEADLINE_MS = 75_000;

/** Model sampling: low, so the same request gives nearly the same plan. */
export const AI_TEMPERATURE = 0.3;

/** Trailing bucket cap for the rate limiter, so a flood of addresses cannot grow memory without bound. */
export const RATE_BUCKETS_MAX = 10_000;

/** Static asset cache: hashed files never change. */
export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
