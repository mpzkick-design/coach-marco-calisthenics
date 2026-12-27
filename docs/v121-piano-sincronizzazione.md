# Coach Marco V121 — Piano tecnico per la Fase 2

## Stato verificato nel sorgente

| Dati | Persistenza | Riferimento |
|---|---|---|
| Allenamenti standard, cronologia e preferenze di allenamento | D1 con revisione per utente autenticato. Copia locale associata all’account con salvataggi in attesa. Dati ospite nel browser. | `account_training`, `/api/account/training`, `dist/client/account-training.js` |
| Misure | D1 per account con chiave composta da utente e identificativo della misura. Inserimento idempotente. Ospite nel browser. | `account_body_measurements`, `/api/account/measurements`, `dist/client/body-profile.js` |
| Smart Builder e cronologia del programma | D1 per account. Controllo della revisione e confronto fra copia locale e copia del conto. | `smart_workout_programs`, `/api/smart-workout`, `dist/client/smart-builder.js` |
| Diario, profilo nutrizionale e preferenze del browser | Chiavi condivise nell’origine. L’obiettivo proteico usa una tabella D1 per conto o identità anonima firmata. | `coachMarcoFoodTrackerV1`, `coachMarcoNutritionV1`, `protein_goals` |

Riferimenti schema: `drizzle/0008_smart_workout_programs.sql`, `drizzle/0009_protein_goals.sql`, `drizzle/0010_account_training.sql`. Il manifest dichiara il binding D1 `DB`. La verifica riguarda codice, migrazioni e test del repository.

## Piano di lavoro

1. **Identità e autorizzazione.** Verificare in staging che esclusivamente il gateway Sites possa valorizzare l’header di identità e che i percorsi dati derivino sempre il proprietario dalla sessione. Provare cambio account, sessione scaduta, logout durante un salvataggio, richieste incrociate e due dispositivi. Verificare il percorso di Smart Builder durante il cambio di sessione, dato che oggi il PUT invia revisione e programmi senza ribadire il proprietario atteso.
2. **Ospiti e migrazione.** Tenere separato il profilo ospite nel browser. Per un futuro trasferimento al conto, mostrare origine, destinazione e anteprima e chiedere conferma dopo l’accesso. Non attribuire automaticamente dati legacy o condivisi del browser al primo utente autenticato. Definire un’identità ospite dedicata prima di valutare una sincronizzazione ospite.
3. **Concorrenza e cronologia.** Conservare un ID stabile per ogni misura, allenamento completato e sessione. Concordare una regola di deduplicazione prima della migrazione. Accodare aggiornamenti con un ID operazione e la revisione di partenza. Applicare in modo idempotente gli inserimenti indipendenti. Per due modifiche allo stesso programma, conservare entrambe le versioni e chiedere all’utente quale mantenere. Per salvataggi rifiutati non confermare il completamento fino all’esito del nuovo invio.
4. **Ripristino del conto.** Progettare una singola operazione D1 per i dati cloud inclusi nel backup, vincolata al proprietario di sessione e alle revisioni viste in anteprima. Usare una transazione con vincoli sui conflitti, conservare le versioni precedenti e rendere idempotente la riconciliazione dopo una risposta persa. Verificare la strategia con cui finalizzare lo stato del browser dopo l’esito D1. Offrire due conferme se non è possibile garantire che un unico ripristino tra browser e server abbia un esito verificabile.
5. **Verifica prima dell’attivazione.** Provare profili con dati legacy, migrazione ripetuta, offline e riconnessione, uso simultaneo su due dispositivi, conflitti, retry dopo timeout e isolamento tra account. Usare staging con dati fittizi, controllare le migrazioni D1 effettive e preparare il ripristino prima del rilascio.
