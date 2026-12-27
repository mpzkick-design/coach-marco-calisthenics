# Automatic session alternatives

Original project appgprj_6ab2860a32dc8191b810ea6b0a7aea36. Baseline ef1f4fc7dcb80791c9e4d0b12fc9f44b45ad4542.

Changed only alternatives adapter/style, corresponding asset cache keys and regression tests. Removed search, equipment selector and show-more checkbox. Rank usable catalog alternatives by movement family/curated relationship, muscle overlap and equipment match; cap at five. Fewer than three are deliberately returned for sparse families (e.g. calf raise) rather than adding irrelevant exercises. No draft-only options and no strength/mobility cross-fill. Keep original session replacement, dosage and timer handling; restore focus after selection. Home artwork, engine/session storage, APIs and other components unchanged.

Validation: all 42 regression tests pass with jsdom. Coverage includes all 100 exercise candidates in IT/DE/EN, every mode/level/session, usable options only, ordering, no manual controls, session-only mutation, original plan/dose preservation, completed sets, running timer, restore/reload/end/switch and Premium restrictions.

Browser at 390x844 internal viewport: immediate dialog display, gold 52px replacement buttons, no horizontal overflow or search keyboard, selecting Goblet Squat for Leg Press, existing confirmation, modal closes and returns focus to workout. Completed set and 2 sets / 10–12 reps / 75s rest retained; timer continues. Physical iPhone/Safari not available. Temporary viewport wrapper removed before packaging.
