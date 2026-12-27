# Smart Workout Builder 2.0 — 17 November 2026

Pre-change checkpoint: published Sites version 99, commit `04a0d9c64d5069145400f6b386790cbb520695bc`, local tag `checkpoint-smart-builder-2-before-20261117`.

Scope: original project appgprj_6ab2860a32dc8191b810ea6b0a7aea36. No database migrations or user-record mutations were run against production. Payment and Premium handlers are unchanged. The Smart Workout GET response adds the authenticated account key for account-scoped recovery of local unsynced drafts.

Changes: reviewed exercise equipment/muscle metadata; calisthenics, bodybuilding and hybrid generation; flat/incline/decline bench, barbells, dumbbells, cables, machines and weighted movements; muscle-preserving replacement across equipment; per-day prescription and set logging; dated alternate/manual calendars; versioned legacy normalization; active/paused/completed sessions and persistent recovery deadlines; account autosave with local recovery and optimistic revision conflicts; duplicate generation guard.

Validation: 27 automated tests passed across smart-builder-v2, smart-calendar, smart-builder-api, premium-gifts, premium-ownership, training-modes and reliability-v85. Coverage includes equipment/levels/exclusions, dates/DST/weekends, idempotent legacy normalization, duplicates, independent day changes, reloading, finish idempotency, failure recovery, account isolation, CSRF and stale writes, existing Premium and baseline workouts.

Browser QA in Chrome at 390px and 340px: Home entry, Advanced generation (no knee push-ups), replacement with incline dumbbell press, 2 sets × 10 at 20kg with 60s rest, Start/Pause/Resume/Finish, logged set and elapsed time restored after reload, independent Thursday workout, adding a Wednesday workout, Tuesday/Saturday/Sunday manual schedule, Italian/German/English, no horizontal Builder overflow at 340px. Used only local QA accounts.

Verification limit: actual iOS Safari/device behavior has not been tested. Existing schede and history are retained; identical-looking saved programs remain separate records with distinct numbered labels. Generation prevents an additional identical unstarted program.
