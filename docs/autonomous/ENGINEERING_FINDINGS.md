# ENGINEERING_FINDINGS
- P0 fixed: network/provider_error publish failures -> uncertain, never blind retry; stuck publishing -> uncertain. Manual retry only after owner checks channel.
- P0 fixed: empty channel selection = none selected (was all incl. future).
- P1 fixed: RFC4180 CSV tokenizer (quoted commas/quotes/newlines, CRLF, VI names).
- P1 partial: HEIC detected with clear guidance; JPEG EXIF/GPS stripped. Full HEIC conversion needs vetted decoder dependency.
- Audit child (snapshot 3a61436) P0 remaining: PUB-02 IG creation_id persist, PUB-03 lease/attempts, PUB-05 CAS transitions, OAUTH-01 pending selection, OAUTH-03 token grant group, CONSENT-01..03 ledger/canonical identity, STRIPE-01..02 checkout reservation + webhook identity. PUB-04 fixed in p0b: empty external id = uncertain; post-commit side effects best-effort.
