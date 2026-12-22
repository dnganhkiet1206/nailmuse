# TEST_RESULTS
- npm run verify: pass (lint + typecheck + 160 tests + build + smoke 27/27), 2026-12-22 p0c
- tests/p0c-hardening.test.ts: 31 fault-injection tests (lease fencing/reclaim, IG resume/reconcile, batch isolation, pending selection, grant disconnect guards, consent ledger/per-channel unsubscribe, checkout reservations, webhook identity, signature rotation)
- pentest (prod build, port 3200, tmp DB): 35/35 PASS
- contrast audit (port 3100 copy): 0 violations, 0 light surfaces (desktop+mobile)
