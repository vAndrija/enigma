# ENIGMA • Posljednji voz

[Development deployment](https://enigma-dev.enigma-lab-47262174.workers.dev)

Node 24, npm. Run `npm ci`, `npm test`, `npx wrangler d1 migrations apply DB --local`, then `npm run dev`. Open the address Wrangler prints. After frontend edits rerun the build. Vite is embedded into a single Worker via build.mjs. No external frontend dependencies at runtime.

Deploy to **dev** only with `npm run build && npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`. Wrangler login or scoped CI credentials required. The first migration is idempotent since the development database was bootstrapped through the API. Cron prepares tomorrow at 03:00 UTC. First access fills missed days using a unique date key.

## Play
Four puzzles drawn from 15 logic templates, then a vault that combines their answers. Scores start at zero, +200 per solve, −50 per hint, −10 per error, floored at zero. Ties use finish time. The daily top ten is anonymous. Daily progress follows the browser cookie and resets at Belgrade midnight. Practice is independent and can be replayed. SR and EN share the same solutions.

## Development boundaries
Anonymous sessions are disposable. Users can start over by clearing cookies. Rankings are casual. Do not use for paid competitions. API revisions prevent double scoring on stale submissions. No paid services or billing enabled.

## Remaining release scope
- Interactive clue tools and media, stories and campaigns, review queue, editor and moderation.
- Auth, email, achievements, streaks, friends, clans and account controls.
- Durable Object matchmaking, private rooms, 1v1, 2v2, reconnect, Elo and tournaments.
- Queues, Workflows, Workers AI, R2, KV, Turnstile, abuse controls, admin and monitoring.
- Payment provider, ads, subscriptions and entitlements.
- Terraform environments, deployment automation, load tests and recovery exercises.

## Expert (default)
Five-train ordering, hidden cargo, interactive light grid, control lock and a final extraction using all four answers. Daily and practice sessions use separate keys from Classic. Local notes remain in the browser. Run python3 generate.py > packages/templates.ts to regenerate the fixed constraint bank for a future version. Version the game keys before changing any published template order. Tests exhaust the template solution spaces and all switch configurations.
