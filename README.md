# Coach Marco · Calisthenics — copia GitHub (export v129, versione snella)

Copia di prova ricavata il 27/12/2026 dall'export ufficiale ChatGPT Sites v129.
L'app live su ChatGPT Sites non è stata toccata.

## Struttura

- Radice: client dell'app (HTML/CSS/JS, atlanti, media usati a runtime).
- `server/`: codice Worker (Arena, sync nutrizione, endpoint `/api`) — **non gira su GitHub Pages**.
- `drizzle/`: migrazioni SQL del database ospitato.
- `tests/`, `docs/`: test e documentazione dell'export.

## Cosa è stato tolto rispetto all'export (resta tutto nell'export originale)

- `node_modules/` (si reinstalla con `npm install`, serve solo ai test).
- `assets/biomechanics-3d/*.png`: render sorgente grandi, esclusi anche dal `.gitignore` originale.
- Varianti media non usate a runtime: GIF/MP4 biomechanics (il player usa `movementVideos`, oggi vuoto, e alterna i frame WebP `model-v*`), frame 2D plain sovrascritti da `modelVisuals`, PNG `*-clean` (fallback disattivato: `approvedCleanFrames = {}`), video `atlante/video/` non agganciati, `bronzi_home_approvata.webp` non referenziata.
- `scripts/preview.mjs` (QA locale con valori di test) e `.openai/hosting.json` (config ChatGPT Sites).

## Adattamenti per GitHub Pages (sottocartella del repo)

- Percorsi assoluti degli asset resi relativi; manifest e service worker relativi.
- Campi `gif`/`video` rimossi da catalogo biomechanics e training-atlas (puntavano ai file tolti).
- Percorsi nei test aggiornati (`dist/client` → radice, `dist/server` → `server/`).
  Nota: `tests/biomechanics-integration.test.mjs` verifica la conservazione delle varianti media rimosse: fallirà finché non viene aggiornato.

## Cosa NON funziona su GitHub Pages (serve il backend)

Login/account, sync cloud (allenamenti, misure, nutrizione), Arena online,
Smart Workout server, barcode/foto/traduzione alimenti, Premium/Paddle,
accessi omaggio admin. Le chiamate `/api/...` e `/signin-with-chatgpt`
daranno errore: l'app gira con i dati locali del dispositivo.

## Versioning (correzione 7)
Unica versione per tutta l'app: `version.js` (`APP_VERSION`, ora **131**). Tutte le query `?v=` e il nome cache del service worker (`coach-marco-workout-v131`) coincidono con quel numero.
Nuova release in un passo: `node tests/bump-version.mjs <numero>`, poi `node --test tests/versioning.test.cjs`, commit e Run workflow in Actions. Il test fallisce se una query o la cache differiscono.
L'app aperta mostra "Nuova versione disponibile · Tocca per aggiornare" (IT/DE/EN) quando il service worker nuovo è pronto; la versione è visibile nell'intestazione (CALISTHENICS · v131).
