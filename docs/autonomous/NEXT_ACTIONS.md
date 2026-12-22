# NEXT_ACTIONS
1. ~~P0 publishing lease/fencing + IG container resume~~ — done p0c
2. ~~P0 OAuth pending channel selection + grant/token_fp disconnect~~ — done p0c
3. ~~P0 consent ledger domain separation~~ — done p0c
4. ~~P0 Stripe checkout reservations + webhook identity/transaction~~ — done p0c
5. ~~P1 HEIC full conversion + CSV import preview~~ — done p1 (heic-decode/libheif-js WASM in isolated worker, jpeg-js encode; preview/confirm import). SMS provider + 10DLC still external
6. ~~P1-2 Daily Growth Brief + shortened onboarding~~ — done p1-2
7. Meta/Google app review + live-key end-to-end test on owner's salon (owner boundary: no deploy/spend yet)
8. ~~Visual regression baseline + AI quality evals~~ — done p1-3 (scripts/visual-regression.mjs, tests/visual/baseline.json, src/lib/contentGuard.ts, tests/ai-evals.test.ts). Competitor intelligence done in competitor-intelligence slice (docs/autonomous/COMPETITOR_INTELLIGENCE.md fact/secondary/inference + 2 comparison pages + segment presets)
9. Legacy rows: connected_accounts without grant_id/token_fp and clients without unsubscribe_token_hash are handled by fallbacks; backfill opportunistically on reconnect/unsubscribe
10. Win-back exit-on-return + frequency cap when a real SMS provider/10DLC exists; re-check competitor prices before any ads (checked 2026-12-22)
11. ~~Uncertain-publish reconciliation UX~~ — done 22/12/2026 (PR #129): owner confirms live (CAS uncertain->published, never re-sends) or missing (explicit retry) in PublishingPanel + /reconcile route; provider lookup still external
12. ~~Attribution trung thực + brand memory + smart weekly plan + backup/restore drill/alert/CAPTCHA readiness~~ — done attribution-brand-weekly-ops (env-gated, no live keys). Remaining external: Turnstile widget site key in signup/waitlist forms BEFORE setting TURNSTILE_SECRET_KEY at deploy; alert webhook URL + backup cron/off-server copy at deploy; attribution click counts are aggregate-only by design (no per-person tracking)
