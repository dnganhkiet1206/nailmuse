# DECISION_LOG
- Uncertain publish outcome never auto-retried (duplicate risk > delay).
- Empty channel selection = none; owner must explicitly pick destinations.
- HEIC: vetted `heic-decode` 2.1.0 (ISC) + `libheif-js` WASM (LGPL-3.0, unmodified library) + `jpeg-js` 0.4.4 (BSD-3). Rejected sharp (prebuilds cannot decode HEVC-HEIC), heic2any (browser-only, unmaintained since 2023), system ffmpeg/heif-convert (not in deploy image, native attack surface). Decode only in disposable worker thread (512 MB heap cap, 20 s timeout, max 2 concurrent) after magic-byte + `ispe` dimension caps (8 MB / 50 MP / 12000px side); output re-encoded from pixels so EXIF/GPS never carries over; photo never sent to a third-party converter.
- CSV import is two-step: preview (default mode) writes nothing; owner confirms; confirm re-parses server-side and inserts in one transaction.
