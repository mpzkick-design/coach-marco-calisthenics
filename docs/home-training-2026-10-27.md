# Home Training integration

Original project: appgprj_6ab2860a32dc8191b810ea6b0a7aea36.
Checkpoint: 8e1c87f008203916becb48ec0a2b466a8ff4f4c0.

Approved artwork unchanged. Added real mode, level and A/B controls below the artwork; artwork training hotspots scroll to these controls. Shared existing choose/chooseTrainingMode/Premium guards. Start resumes active workouts without resetting sets. Removed colored navigation emoji. Server, nutrition, atlas and payment implementation untouched.

Validation: 29 existing regression tests passed (training modes, atlas, biomechanics, micronutrients, photo/barcode APIs). Five other test files could not load because jsdom is not installed in the environment; not claimed as passed.
Browser QA at 390x844 iframe viewport (375px content with desktop scrollbar): Home start/Hybrid hotspots, modes, session B, actual gym and mixed plan start, Premium gating, Italian/English rendering, return Home and resume with completed set retained. All nine new controls measured 48px high; no horizontal overflow. Not a physical iPhone/Safari test. Local preview does not serve production Premium APIs; entitlement unavailable follows existing safe paywall behavior.
