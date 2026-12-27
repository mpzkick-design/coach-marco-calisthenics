# Backend Coach Marco Calisthenics — piano e prototipo (tappa 1)

## Mappa endpoint esistenti (server/index.js, arena.js, nutrition-sync.js)
Identità attuale: header `oai-authenticated-user-id` iniettato da ChatGPT Sites.
Database: D1 (`env.DB`), schema in `drizzle/` (14 migrazioni).
Secrets: `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_CLIENT_TOKEN`,
`PADDLE_PREMIUM_PRICE_ID`, `OPENAI_API_KEY`.

| Endpoint | Funzione | Tabelle |
|---|---|---|
| GET/PUT /api/account/training | sync allenamenti (revision, conflitto 409) | account_training |
| GET/PUT /api/account/measurements | misure corpo | account_body_measurements |
| GET/PUT /api/account/nutrition?dataset=diary\|profile | sync nutrizione versionata | account_nutrition_versions |
| GET/PUT /api/smart-workout | programmi Smart Builder | smart_workout_programs |
| GET/PUT /api/nutrition/protein-goal | obiettivo proteine | protein_goals |
| /api/account/arena | Arena: profili, duelli, XP, premi | arena_* |
| /api/premium/status, checkout-config, confirm-purchase, /api/paddle/webhook | Premium Paddle, trial, omaggi | premium_*, account_trials |
| /api/admin/gifts | omaggi admin (solo amministratore) | premium_gifts |
| /api/nutrition/barcode | Open Food Facts (gratis, no chiave) | — |
| /api/nutrition/photo-estimate, translate-food | OpenAI, limiti giornalieri | photo_estimate_limits, food_translation_limits |

Dipende da ChatGPT Sites: identità/login, D1, secrets, gate Premium su nutrition.html.
Il codice server è già stile Cloudflare Workers (fetch handler, env.DB, env.ASSETS).

## Architettura consigliata
Cloudflare Workers + D1 + static assets (stesso codice, quasi zero riscrittura).
- Free: 100.000 richieste/giorno, D1 5 GB, 5M righe lette/giorno, 100k scritte/giorno.
  Limite da conoscere: 10 ms CPU/richiesta sul free (attese rete/DB escluse).
- Pagato se serve: Workers Paid 5 $/mese.
- Login: codice email a 6 cifre (niente password da proteggere/resettare).
  Email transazionale Resend free: 3.000/mese, max 100/giorno (serve dominio
  verificato per mittente proprio; senza dominio si parte limitati).
- Dominio: consigliato uno proprio (~10-15 €/anno) per email, cookie e fiducia;
  si può partire sul sottodominio workers.dev e collegarlo dopo.
- GDPR minimo: privacy policy, export/cancellazione account, dati in UE dove
  possibile (D1 location hint), niente tracker, log minimi.
- Migrazione utenti ChatGPT: identità/password NON esportabili; i dati nel D1
  ChatGPT non sono accessibili da fuori. Gli utenti si registrano con email e
  i dati locali sul telefono si risincronizzano al primo login (merge esistente).
  Premium: verificare acquisti Paddle per email e riagganciarli.

Alternative scartate: Supabase (auth pronta ma riscrittura handler + limiti free
con pausa progetto), VPS (costo e manutenzione), Firebase (lock-in, query diverse).

## Prototipo locale (questa cartella)
`local-server.mjs`: auth codice email (DEV=1 restituisce il codice, solo locale),
tabelle users/login_codes/sessions, shim D1 su SQLite locale, riusa gli handler
di `server/` iniettando l'identità come faceva ChatGPT Sites.
Avvio: `DEV=1 node backend/local-server.mjs` · Test: `node --test backend/backend.test.mjs`

## Tappe
1. ✅ Piano + prototipo locale (auth + sync allenamenti/nutrizione testati).
2. Account Cloudflare gratuito di Marco + deploy Worker/D1 di prova, email Resend.
3. Client: schermata login codice email, cookie sessione, test sul telefono.
4. Arena online + Smart Workout/protein-goal sul nuovo backend.
5. Premium Paddle (chiavi di Marco) + omaggi admin + gate nutrizione.
6. Funzioni OpenAI (foto/traduzione) con chiave e limiti costi, barcode già gratis.
7. Dominio, privacy/GDPR, migrazione utenti, spegnimento ChatGPT Sites.
