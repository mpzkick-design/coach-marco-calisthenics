# V27 integration — 26 October 2026

Original project appgprj_6ab2860a32dc8191b810ea6b0a7aea36, Sites version 78.
Checkpoint: 062595640d65c50aaf3ba2fee8ea67fe2721603f (local branch checkpoint/pre-v27-20261026; existing remote history retained).

Integrated only V27 catalog and pure engine, with a new adapter for actual Sites state. Explicit 100-entry identity mapping corrects different V27 and live numbering. No V26 demonstration plans imported.

All 18 default programs have eight exercises and at most three sets. Original entries and order retained; complements appended. Explicitly personalized programs and doses are preserved, including their chosen length.

Session replacements persist with active workout data, preserve dose and timer, never modify customPlans, and clear on finish/cancel/workout switch. Completed sets retain their exercise identity. Restore supported. All 51 new candidates remain unavailable drafts without new media. Existing anatomy review labels retained.

Validation:
- Existing 38 tests passed (scanner, nutrition, diary, profile, anatomy assets, mode switching).
- Three new integration tests passed: 18 programs × IT/DE/EN; all slot buttons; replacements, restore, reload, timer, completed sets, history, filters, drafts and Premium gating with mocked entitlement responses.
- Supplied pure-engine tests passed: 100 catalog exercises, 300 suggestions, 51 drafts.
- Browser: actual session replacement; mobile viewport 390 × 844; dialog layout and existing Bronze home.
- No server, payment configuration, nutrition, anatomical media, home assets, user database or credentials changed.

Limits: physical iPhone camera and real Paddle purchase were not exercised. Premium access tested with mocked responses; no live purchase initiated. Anatomical drafts remain unapproved. No claim of real-device performance measurement.
