# ENGINEERING_FINDINGS
- P0 fixed: network/provider_error publish failures -> uncertain, never blind retry; stuck publishing -> uncertain. Manual retry only after owner checks channel.
- P0 fixed: empty channel selection = none selected (was all incl. future).
- P1 fixed: RFC4180 CSV tokenizer (quoted commas/quotes/newlines, CRLF, VI names).
- P1 partial: HEIC detected with clear guidance; JPEG EXIF/GPS stripped. Full HEIC conversion needs vetted decoder dependency.
