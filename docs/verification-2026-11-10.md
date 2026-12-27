# Correzioni del controllo 10 novembre 2026

Progetto originale: appgprj_6ab2860a32dc8191b810ea6b0a7aea36.
Checkpoint precedente alle modifiche: versione Sites 84, commit fa58991440375cbed88f6dea6cb5cdc1a45b6282, tag locale checkpoint-20261110-v84 e bundle completo conservato nel workspace di audit.

## Correzioni

- Proprietario unico delle transazioni Premium, controllo server Paddle di ID, stato, valuta e prezzo; identità Sites obbligatoria per nuovi checkout e ripristini. L'email inserita nel modulo non autorizza più l'acquisto. Restore concorrenti non possono assegnare la stessa transazione a due account. I record precedenti restano: i casi con associazioni multiple non risolvibili sono bloccati e richiedono assistenza; nessun acquisto viene assegnato arbitrariamente.
- Salvataggio allenamento preparato separatamente e confermato con scrittura e rilettura. In caso di errore la sessione resta aperta, con serie e alternative intatte; il cambio programma non prosegue se non può salvare. Nessun messaggio di successo falso. Il profilo usa lo stesso risultato di persistenza.
- Recupero con durata, residuo, stato e scadenza assoluta persistenti. Ripresa dopo ricaricamento, cambio sezione e ritorno in primo piano; timer in pausa conservato, timer scaduto non riavviato.
- Lingua della libreria derivata dal parametro della pagina; nomi alternative, controlli accessibili Home, ripristino acquisti, messaggi Premium, campi ripetizioni e titolo micronutrienti coerenti IT/DE/EN. Locale inoltrato al checkout Paddle.
- Alternative escludono esercizi occupati e originali riservati al ripristino. Aggiunta e sostituzione manuale impediscono nuovi duplicati; piani preesistenti non riscritti.
- Ripristinato il pulsante installazione nel contenitore Home attuale, con istruzioni tradotte.

## Verifiche prima della pubblicazione

52 test automatici superati, 0 falliti. Inclusi: 18 piani × 3 lingue; 100 esercizi e media; salvataggi, sostituzioni, ordinamento e piani; nutrienti e diario; misure; API foto/barcode simulate; concessione, revoca, account normale e controlli amministrativi; unicità transazione anche concorrente; identità diversa con stessa ricevuta; prezzo errato e pagamento non completato; compatibilità delle associazioni precedenti; guasto storage e nuovo tentativo; timer attivo/in pausa/scaduto dopo ricaricamento.

Browser Chromium, anteprima locale con Worker reale e database SQLite fittizio: account omaggio e normale. Viewport interna 390 × 844 e 1200 × 844. Verificati livelli, cambio sessione, alternativa/ripristino, salvataggio e rilettura storico, timer da 150 secondi ripreso dopo reload, lingua DE della libreria e IT della nutrizione, blocco Premium dell'account normale. La sessione omaggio non chiama Paddle. Le fixture vivono esclusivamente nello script di preview, non nel Worker pubblicato.

## Limiti e conservazione

Nessun pagamento reale; nessun account, allenamento o storico eliminato. Home Bronzi originale e prezzi invariati. Il nuovo accesso obbligatorio prima del checkout è intenzionale per associare gli acquisti.
Safari su iPhone fisico, notifiche/vibrazione a schermo bloccato, fotocamera reale, completamento di un pagamento e callback reale Paddle dopo pagamento non sono verificati in questo ambiente. Il layout responsive Chromium non certifica le performance di Safari.
Le scritte inglesi incorporate nell'immagine approvata Home restano inalterate; i controlli dell'app sono tradotti. L'atlante contiene ancora le avvertenze anatomiche di revisione preesistenti.
I dati restano locali al browser come prima: questa correzione non introduce sincronizzazione cloud. Se lo storage è indisponibile i dati non salvati restano nella pagina aperta, non possono essere garantiti dopo la chiusura forzata.
