# Demonstration controls — 10 November 2026

Checkpoint: checkpoint-20261110-v85-videos at c5685fb21583bb42c439cb31f66750ecc4c5d9aa.

Shared controls added to workout cards, atlas and biomechanics viewer: 0.5/0.75/1x playback rate, paused restart, paused +/-0.1-second seeking, localized failure notice and explicit two-pose limitation. Existing native playback controls remain available. Hidden/removed/background videos pause; starting another clip pauses other registered demos. Atlas play label now follows actual play/pause events and image-alternation instructions are hidden in video mode.

No media motion generated or anatomical certification claimed. Existing clips are two static poses; true continuous demonstrations still require validated recordings or animation sources. No user-video analysis added. No payment, account, workout persistence or pricing source changes.

Browser QA in Chrome: atlas push-up loads and plays; speed readback 0.5 and 0.75; paused seek readback 0.1 seconds; restart readback zero; resume readback playing. Controls inspected at iframe widths 340, 390 and 1200 px. IT/DE/EN labels checked. Biomechanics viewer loads shared controls; main workout demo rate/pause and END image switching verified with local gift fixture. Physical iPhone Safari not tested.

The local preview server now supports byte-range requests for realistic video seeking and allows existing atlas/lab pages in its responsive QA frame. Regression harness closes jsdom only after pending mocked fetches settle and ignores observer callbacks after window teardown; test assertions unchanged.

Automated suite: 55 tests passed, including rate/seek clamping, mutual playback exclusion, removal cleanup, fallback error visibility and language switching. Existing Premium, save, timer, alternatives, nutrition and media catalog tests included. No real payment performed.
