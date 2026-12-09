# Efficiency

- **Few model calls, in the right order.** A plan is one Mastermind call, three Workhorse calls and one Devil's Advocate call. A revision round adds only the deliverables that were sent back. The engine does all arithmetic and clock checks, so no model call is spent on them. Models are `gemini-3.1-flash-lite` first, with thinking set to minimal and temperature 0.3.
- **Bounded.** A model call times out at 20 s, a whole model run at 75 s, after which the rules team finishes the plan. A client request times out at 100 s. Revision rounds are capped at 2.
- **Cached.** Finished plans are kept in an LRU cache (200 plans, one hour), keyed by a hash of the request and today's date, so a repeat costs nothing.
- **Streamed.** Turns reach the screen as the agents finish, so the first result shows in a few seconds instead of after the whole run.
- **Small client.** One JavaScript bundle (about 330 kB before compression, React included), one CSS file (about 10 kB), a self-hosted variable font subset, no third-party requests, no images. Animation is CSS only. Hashed assets are served with a one-year immutable cache.
- **Cheap to host.** Cloud Run scales to zero with a single instance cap; the Node process holds only the cache and the rate-limit buckets, which are both size-capped.
- **Rate limiter memory** is bounded (10,000 buckets) so a flood of addresses cannot grow it without limit.
