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

## The Sixth Car and Fake Ticket
Open the monthly dossier from the home screen. The server unlocks days by Belgrade date starting December 2026. Each monthly seed produces a new set of clues and a solution using the same story. Seven recurring tasks include visual memory, witnesses and radio tuning. Solved days are separate D1 run rows linked to the anonymous agent cookie. The finale requires all receipts. Local scratchpads do not sync. The integration test simulates a full month in SQLite and tests access controls and rollover.

Fake Ticket is a casual 60-second browser sprint. Its dated challenge link carries the target score in the URL fragment. Scores are self-reported, locally stored and unranked. No schema changes are required.

## Google profiles
Apply migration 0002. Bind GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET as Worker secrets only. Never commit a Google client file. Preserve secret_text bindings if deploying via Workers API. Login uses Arctic with a single-use state and PKCE, verified Google ID tokens and nonce, anonymous aliases and 30-day D1 sessions. Callback path is /api/auth/callback/google on the dev origin. Configure a separate client and origin for another deployment. Existing profile runs take precedence over conflicting guest runs. Browser-only items remain local. Test with npm test (Google responses mocked).

## Agency dashboard
Apply 0003 and 0004 before deploying the Worker. No new Cloudflare product bindings. The desktop view has three columns and collapses at 1100 and 790px. XP uses the most recent 1500 non-training finishes (daily score, other activities 100 each). Streak counts daily cases and looks back up to 366 days. Weekly rankings use a rolling seven days. Public score sharing is opt-in. Agent tags let signed-in players follow up to 50 profiles. This is a following list, not a mutual request system.

Case desk has five short missions. DUO uses complementary clues derived from a shared URL code, is meant for voice calls, and awards XP once. No voice, live presence or role enforcement. Saboteur uses two-hour rooms with signed-in nicknames and manual refresh. Reopen the invite after sign-in. Four to eight players, simultaneous votes protected by revision checks. Slow players must finish voting. Protocol 17 runs in fixed 72h cycles, three personal tasks per player, nine total to uncover the full message. Daily waiting room has one generated lock per Belgrade date. Training lab uses device-only records.

For higher traffic, measure D1 rows read by rankings and replace full aggregations with materialized standings. The index page is served by Worker code and counts toward requests. No subscription, automatic scaling of plan, or payment integration is configured.

Authenticated 1v1 duels use a separate key prefix in salons and expire after 24 hours. The two contestants start independently, play the same five puzzles and break ties by elapsed time. Start is explicit. Scores are casual and do not affect Elo or XP. Refresh to see the other result. The most recent duel link is stored in the browser.

## Jezik sajta

Sav tekst na srpskom pišemo latinicom i ekavicom. Ovo važi za interfejs, opise igara, uputstva, priče, tragove, poruke o greškama i administraciju. Engleski prevod ostaje zaseban. Za nove oblike dopuni rečnik u packages/ekavica.ts i pokreni npm test.
