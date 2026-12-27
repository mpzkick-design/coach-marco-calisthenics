/* Coach Marco · Biomechanics Lab — isolated read-only test experience. */
(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const grid = byId("exercise-grid");
  const viewer = byId("viewer");
  const image = byId("viewer-image");
  const video = byId("viewer-video");
  // Previously approved 2D files are preserved as immutable fallback assets.
  // The new 3D preview uses ordinary translated overlays for all 100 cards.
  const legacyApprovedCleanFrames = {};
  const approvedCleanFrames = {};
  // Non-destructive 3D illustration replacements. Original media remain in
  // catalog.json and on disk; these entries are still provisional until a
  // full anatomical and exercise-mechanics review is completed.
  const modelVisuals = {
    "001": {
      frame_a: "media/001-0-model-v1.webp", frame_b: "media/001-1-model-v1.webp",
      status: "da-validare",
      description: "Nuovo modello 3D provvisorio: pettorali in rosso e deltoidi anteriori in verde. La versione 2D approvata resta salvata.",
      alt: "Chest press 3D, braccia flesse e distese"
    },
    "002": {
      frame_a: "media/002-0-model-v1.webp", frame_b: "media/002-1-model-v1.webp",
      status: "da-validare",
      description: "Nuovo modello 3D provvisorio: gran dorsale in rosso e flessori del gomito in verde. La versione 2D approvata resta salvata.",
      alt: "Lat machine 3D, presa alta e trazione della barra"
    },
    "003": {
      frame_a: "media/003-0-model-v1.webp", frame_b: "media/003-1-model-v1.webp",
      status: "da-validare",
      description: "Nuovo modello 3D provvisorio: quadricipiti in rosso e glutei in verde. La versione 2D approvata resta salvata.",
      alt: "Leg press 3D, ginocchia flesse ed estese"
    },
    "004": {
      frame_a: "media/004-0-model-v1.webp", frame_b: "media/004-1-model-v1.webp",
      status: "da-validare",
      description: "Nuovo modello 3D provvisorio del push-up: pettorali e tricipiti in rosso, addominali stabilizzatori in verde. La versione 2D approvata resta salvata.",
      alt: "Push-up 3D, fase bassa e fase alta"
    },
    "005": {
      frame_a: "media/005-0-model-v1.webp",
      frame_b: "media/005-1-model-v1.webp",
      description: "Modello 3D provvisorio della leg extension: quadricipiti in rosso e ischiocrurali in verde. Le colorazioni indicano gruppi muscolari, non livelli misurati di attività.",
      alt: "Modello 3D di leg extension seduto: ginocchia flesse ed estese",
    },
    "006": {
      frame_a: "media/006-0-model-v1.webp",
      frame_b: "media/006-1-model-v1.webp",
      description: "Modello 3D provvisorio di leg curl prono: ischiocrurali in rosso e quadricipiti in verde. Le colorazioni sono illustrative.",
      alt: "Modello 3D del leg curl da prono: ginocchia distese e flesse",
    },
    "007": {
      frame_a: "media/007-0-model-v2.webp",
      frame_b: "media/007-1-model-v2.webp",
      description: "Modello anatomico 3D in revisione: deltoidi e tricipiti sono i principali muscoli interessati. Le aree verdi illustrano stabilizzatori, non muscoli necessariamente rilassati.",
      alt: "Modello anatomico 3D dello shoulder press alla macchina: posa iniziale e finale, muscoli principali e stabilizzatori evidenziati"
    },
    "008": {
      frame_a: "media/008-0-model-v1.webp", frame_b: "media/008-1-model-v1.webp",
      description: "Modello 3D provvisorio del pushdown al cavo: tricipiti in rosso e muscoli dell'avambraccio in verde.",
      alt: "Modello 3D del pushdown tricipiti al cavo, posizione iniziale e finale",
    },
    "009": {
      frame_a: "media/009-0-model-v1.webp", frame_b: "media/009-1-model-v1.webp",
      description: "Modello 3D provvisorio del curl al cavo: bicipite brachiale in rosso e brachioradiale in verde.",
      alt: "Modello 3D del curl bicipiti al cavo, braccia estese e flesse",
    },
    "010": {
      frame_a: "media/010-0-model-v1.webp", frame_b: "media/010-1-model-v1.webp",
      description: "Modello 3D provvisorio della pec deck: pettorali in rosso e deltoidi anteriori in verde.",
      alt: "Modello 3D della pec deck, braccia aperte e chiuse davanti al torace",
    },
    "011": {
      frame_a: "media/011-0-model-v1.webp", frame_b: "media/011-1-model-v1.webp",
      description: "Modello 3D provvisorio della reverse pec deck: deltoidi posteriori rossi e muscoli interscapolari verdi. Alcuni dettagli della macchina sono da rivedere.",
      alt: "Reverse pec deck 3D, braccia raccolte davanti e aperte lateralmente"
    },
    "012": {
      frame_a: "media/012-0-model-v1.webp", frame_b: "media/012-1-model-v1.webp",
      description: "Modello 3D provvisorio della macchina abduttori: muscoli laterali dell'anca evidenziati in rosso e verde.",
      alt: "Macchina abduttori 3D: cosce vicine e cosce divaricate"
    },
    "013": {
      frame_a: "media/013-0-model-v1.webp", frame_b: "media/013-1-model-v1.webp",
      description: "Modello 3D provvisorio del calf raise: gastrocnemio in rosso e soleo in verde. Le due pose hanno inquadrature diverse, da uniformare.",
      alt: "Calf raise alla macchina 3D: talloni abbassati e sollevati"
    },
    "014": {
      frame_a: "media/014-0-model-v1.webp",
      frame_b: "media/014-1-model-v1.webp",
      description: "Modello 3D provvisorio del pulley basso. Gran dorsale e flessori del gomito sono evidenziati, mentre il verde rappresenta alcuni stabilizzatori: le colorazioni non misurano l'attivazione.",
      alt: "Modello anatomico 3D del pulley basso seduto, posizione a braccia distese e posizione di trazione"
    },
    "015": {
      frame_a: "media/015-0-model-v1.webp", frame_b: "media/015-1-model-v1.webp",
      description: "Modello 3D provvisorio dell'hammer curl con due manubri; braccio e avambraccio evidenziati.",
      alt: "Hammer curl 3D, manubri ai fianchi e manubri sollevati a presa neutra"
    },
    "016": {
      frame_a: "media/016-0-model-v1.webp", frame_b: "media/016-1-model-v1.webp",
      description: "Modello 3D provvisorio delle alzate laterali: deltoidi laterali evidenziati in rosso.",
      alt: "Alzate laterali 3D con manubri, braccia basse e allargate fino alla linea delle spalle"
    },
    "017": {
      frame_a: "media/017-0-model-v1.webp", frame_b: "media/017-1-model-v1.webp",
      description: "Modello 3D provvisorio del curl con manubri, bicipiti e stabilizzatori evidenziati.",
      alt: "Curl con manubri 3D, braccia estese e flesse"
    },
    "019": {
      frame_a: "media/019-0-model-v1.webp",
      frame_b: "media/019-1-model-v1.webp",
      description: "Modello 3D provvisorio del goblet squat: quadricipiti e glutei evidenziati in rosso, stabilizzatori del tronco in verde. I colori sono illustrativi.",
      alt: "Modello anatomico 3D di goblet squat con kettlebell, posizione eretta e accosciata profonda",
      cues: {
        it: {start: "In piedi, tieni il kettlebell vicino al petto", finish: "Accosciata profonda con talloni a terra e schiena neutra"},
        de: {start: "Aufrecht stehen und die Kettlebell vor der Brust halten", finish: "Tief und kontrolliert beugen, Fersen am Boden, Rücken neutral"},
        en: {start: "Stand upright holding a kettlebell close to the chest", finish: "Squat deep with flat heels and a neutral spine"}
      }
    },
    "020": {
      frame_a: "media/020-0-model-v1.webp", frame_b: "media/020-1-model-v1.webp",
      description: "Modello 3D provvisorio dello stacco rumeno: ischiocrurali, glutei e stabilizzatori del dorso evidenziati.",
      alt: "Stacco rumeno 3D con manubri, posizione eretta e anca flessa"
    },
    "021": {
      frame_a:"media/021-0-model-v1.webp",frame_b:"media/021-1-model-v1.webp",description:"Bozza 3D dello squat con bilanciere: quadricipiti e stabilizzatori indicati schematicamente; la posizione di ginocchia e colonna richiede controllo tecnico.",
      alt:"Squat con bilanciere: eretto e accosciata"
    },
    "022": {
      frame_a:"media/022-0-model-v1.webp",frame_b:"media/022-1-model-v1.webp",description:"Bozza 3D dello stacco da terra: glutei e catena posteriore indicati schematicamente; verificare l'allineamento lombare.",
      alt:"Stacco da terra: bilanciere al suolo e in piedi"
    },
    "023": {
      frame_a:"media/023-0-model-v1.webp",frame_b:"media/023-1-model-v1.webp",description:"Bozza 3D della panca piana con manubri: pettorali in rosso e muscoli accessori in verde.",
      alt:"Panca con manubri: pesi al petto e sopra il torace"
    },
    "024": {
      frame_a:"media/024-0-model-v1.webp",frame_b:"media/024-1-model-v1.webp",description:"Bozza 3D della panca piana con bilanciere: pettorali e muscoli accessori in evidenza.",
      alt:"Panca piana: bilanciere basso e alto"
    },
    "025": {
      frame_a:"media/025-0-model-v1.webp",frame_b:"media/025-1-model-v1.webp",description:"Bozza 3D della spinta sopra la testa con manubri, deltoidi e stabilizzatori evidenziati.",
      alt:"Military press con manubri: alle spalle e sopra la testa"
    },
    "026": {
      frame_a:"media/026-0-model-v1.webp",frame_b:"media/026-1-model-v1.webp",description:"Bozza 3D del rematore a un braccio con manubrio e panca, dorsali in evidenza.",
      alt:"Rematore con manubrio: braccio esteso e tirata al fianco"
    },
    "027": {
      frame_a:"media/027-0-model-v1.webp",frame_b:"media/027-1-model-v1.webp",description:"Bozza 3D del rematore con bilanciere: busto inclinato stabile, dorsali evidenziati schematicamente.",
      alt:"Rematore con bilanciere: braccia tese e bilanciere al busto"
    },
    "028": {
      frame_a:"media/028-0-model-v1.webp",frame_b:"media/028-1-model-v1.webp",description:"Bozza 3D dell'affondo con manubri: quadricipiti e stabilizzatori evidenziati.",
      alt:"Affondo con manubri: in piedi e posizione di affondo"
    },
    "029": {
      frame_a:"media/029-0-model-v1.webp",frame_b:"media/029-1-model-v1.webp",description:"Bozza 3D del crunch al cavo alto, addominali evidenziati schematicamente.",
      alt:"Crunch al cavo: in ginocchio eretto e busto flesso"
    },
    "030": {
      frame_a:"media/030-0-model-v1.webp",frame_b:"media/030-1-model-v1.webp",description:"Bozza 3D delle trazioni assistite, dorsali e stabilizzatori indicati. Verificare piattaforma e cinematica.",
      alt:"Trazioni assistite: braccia tese e trazione fino alla sbarra"
    },
    "031": {
      frame_a:"media/031-0-model-v1.webp",frame_b:"media/031-1-model-v1.webp",description:"Bozza 3D delle dip assistite: braccia flesse ed estese con supporto per le ginocchia.",alt:"Dip assistite: posizione bassa e spinta"
    },
    "032": {
      frame_a:"media/032-0-model-v1.webp",frame_b:"media/032-1-model-v1.webp",description:"Bozza 3D del rematore inverso alla sbarra: trazione del corpo e controllo scapolare.",alt:"Rematore inverso: braccia distese e petto alla sbarra"
    },
    "033": {
      frame_a:"media/033-0-model-v1.webp",frame_b:"media/033-1-model-v1.webp",description:"Bozza 3D dello squat a corpo libero: posizione eretta e accosciata controllata.",alt:"Squat a corpo libero: posizione alta e bassa"
    },
    "034": {
      frame_a:"media/034-0-model-v1.webp",frame_b:"media/034-1-model-v1.webp",description:"Bozza 3D dell'affondo indietro: passo all'indietro e flessione delle ginocchia.",alt:"Affondo indietro: posizione eretta e in affondo"
    },
    "035": {
      frame_a:"media/035-0-model-v1.webp",frame_b:"media/035-1-model-v1.webp",description:"Bozza 3D del plank sugli avambracci: partenza facilitata e tenuta completa.",alt:"Plank: ginocchia appoggiate e corpo in linea"
    },
    "036": {
      frame_a:"media/036-0-model-v1.webp",frame_b:"media/036-1-model-v1.webp",description:"Bozza 3D del plank laterale: fianco basso e bacino sollevato.",alt:"Side plank: bacino basso e sollevato"
    },
    "037": {
      frame_a:"media/037-0-model-v1.webp",frame_b:"media/037-1-model-v1.webp",description:"Bozza 3D del dead bug: braccia e gambe a 90 gradi e allungamento controlaterale.",alt:"Dead bug: partenza e distensione opposta"
    },
    "038": {
      frame_a:"media/038-0-model-v1.webp",frame_b:"media/038-1-model-v1.webp",description:"Bozza 3D del sollevamento delle ginocchia appesi alla sbarra.",alt:"Sollevamento ginocchia alla sbarra: sospensione e ginocchia al petto"
    },
    "039": {
      frame_a:"media/039-0-model-v1.webp",frame_b:"media/039-1-model-v1.webp",description:"Bozza 3D del ponte glutei con piedi a terra e bacino esteso.",alt:"Ponte glutei: bacino a terra e sollevato"
    },
    "040": {
      frame_a:"media/040-0-model-v1.webp",frame_b:"media/040-1-model-v1.webp",description:"Bozza 3D dei piegamenti a V: testa vicino al tappetino e spinta delle braccia.",alt:"Piegamenti a V: gomiti flessi ed estesi"
    },
    "041": {
      frame_a:"media/041-0-model-v1.webp",frame_b:"media/041-1-model-v1.webp",description:"Bozza 3D. Piegamenti al muro: posizione vicina alla parete ed estensione delle braccia.",alt:"Piegamenti al muro: piega ed estendi"
    },
    "042": {
      frame_a:"media/042-0-model-v1.webp",frame_b:"media/042-1-model-v1.webp",description:"Bozza 3D. Piegamenti su rialzo: mani sulla panca e corpo allineato.",alt:"Piegamenti su rialzo: basso e alto"
    },
    "043": {
      frame_a:"media/043-0-model-v1.webp",frame_b:"media/043-1-model-v1.webp",description:"Bozza 3D. Piegamenti sulle ginocchia: ginocchia a terra in entrambe le pose.",alt:"Piegamenti sulle ginocchia: basso e alto"
    },
    "044": {
      frame_a:"media/044-0-model-v1.webp",frame_b:"media/044-1-model-v1.webp",description:"Bozza 3D. Piegamenti a presa larga: mani oltre la larghezza delle spalle.",alt:"Piegamenti a presa larga: basso e alto"
    },
    "045": {
      frame_a:"media/045-0-model-v1.webp",frame_b:"media/045-1-model-v1.webp",description:"Bozza 3D. Piegamenti a diamante: mani ravvicinate sotto il torace.",alt:"Piegamenti a diamante: basso e alto"
    },
    "046": {
      frame_a:"media/046-0-model-v1.webp",frame_b:"media/046-1-model-v1.webp",description:"Bozza 3D. Piegamenti con piedi rialzati su panca.",alt:"Piegamenti con piedi rialzati: basso e alto"
    },
    "047": {
      frame_a:"media/047-0-model-v1.webp",frame_b:"media/047-1-model-v1.webp",description:"Bozza 3D. Piegamenti arciere: spostamento del carico su un braccio.",alt:"Piegamenti arciere: corpo alto e discesa laterale"
    },
    "048": {
      frame_a:"media/048-0-model-v1.webp",frame_b:"media/048-1-model-v1.webp",description:"Bozza 3D. Piegamenti pseudo planche: spalle avanzate davanti alle mani.",alt:"Piegamenti pseudo planche: basso e alto"
    },
    "049": {
      frame_a:"media/049-0-model-v1.webp",frame_b:"media/049-1-model-v1.webp",description:"Bozza 3D. Pike con piedi rialzati: bacino alto e piedi sulla panca.",alt:"Pike elevato: gomiti piegati ed estesi"
    },
    "050": {
      frame_a:"media/050-0-model-v1.webp",frame_b:"media/050-1-model-v1.webp",description:"Bozza 3D. Dip su panca: mani dietro il corpo e piedi a terra.",alt:"Dip su panca: gomiti piegati ed estesi"
    },
    "051": {
      frame_a:"media/051-0-model-v1.webp",frame_b:"media/051-1-model-v1.webp",description:"Bozza 3D. Dip alle parallele: sospensione sulle barre e distensione dei gomiti.",alt:"Dip alle parallele: basso e alto"
    },
    "052": {
      frame_a:"media/052-0-model-v1.webp",frame_b:"media/052-1-model-v1.webp",description:"Bozza 3D. Dip alla sbarra: entrambe le mani sulla stessa barra.",alt:"Dip alla sbarra: basso e alto"
    },
    "053": {
      frame_a:"media/053-0-model-v1.webp",frame_b:"media/053-1-model-v1.webp",description:"Bozza 3D. Trazione scapolare: movimento breve delle scapole a gomiti distesi.",alt:"Trazione scapolare: scapole alte e depresse"
    },
    "054": {
      frame_a:"media/054-0-model-v1.webp",frame_b:"media/054-1-model-v1.webp",description:"Bozza 3D. Sospensione alla sbarra: da appoggio dei piedi a carico completo sulle mani.",alt:"Sospensione: piedi a terra e staccati"
    },
    "055": {
      frame_a:"media/055-0-model-v1.webp",frame_b:"media/055-1-model-v1.webp",description:"Bozza 3D. Trazione negativa: discesa controllata dal mento alto alla sospensione.",alt:"Trazione negativa: alto e basso"
    },
    "056": {
      frame_a:"media/056-0-model-v1.webp",frame_b:"media/056-1-model-v1.webp",description:"Bozza 3D. Trazione prona: dai gomiti distesi al mento oltre la sbarra.",alt:"Trazione prona: basso e alto"
    },
    "057": {
      frame_a:"media/057-0-model-v1.webp",frame_b:"media/057-1-model-v1.webp",description:"Bozza 3D. Trazione supina: palmi rivolti verso il viso durante la salita.",alt:"Trazione supina: basso e alto"
    },
    "058": {
      frame_a:"media/058-0-model-v1.webp",frame_b:"media/058-1-model-v1.webp",description:"Bozza 3D. Trazione a presa neutra su maniglie parallele.",alt:"Trazione presa neutra: basso e alto"
    },
    "059": {
      frame_a:"media/059-0-model-v1.webp",frame_b:"media/059-1-model-v1.webp",description:"Bozza 3D. Trazione a presa larga con mani oltre le spalle.",alt:"Trazione a presa larga: basso e alto"
    },
    "060": {
      frame_a:"media/060-0-model-v1.webp",frame_b:"media/060-1-model-v1.webp",description:"Bozza 3D. Rematore inverso con talloni su un rialzo e petto verso la sbarra.",alt:"Rematore piedi rialzati: basso e alto"
    },
    "061": {
      frame_a:"media/061-0-model-v1.webp",frame_b:"media/061-1-model-v1.webp",description:"Bozza 3D. Rematore arciere: posizione iniziale e finale illustrate.",alt:"Rematore arciere: posizione iniziale e finale"
    },
    "062": {
      frame_a:"media/062-0-model-v1.webp",frame_b:"media/062-1-model-v1.webp",description:"Bozza 3D. Squat su box: posizione iniziale e finale illustrate.",alt:"Squat su box: posizione iniziale e finale"
    },
    "063": {
      frame_a:"media/063-0-model-v1.webp",frame_b:"media/063-1-model-v1.webp",description:"Bozza 3D. Squat con salto: posizione iniziale e finale illustrate.",alt:"Squat con salto: posizione iniziale e finale"
    },
    "064": {
      frame_a:"media/064-0-model-v1.webp",frame_b:"media/064-1-model-v1.webp",description:"Bozza 3D. Affondo in avanti: posizione iniziale e finale illustrate.",alt:"Affondo in avanti: posizione iniziale e finale"
    },
    "065": {
      frame_a:"media/065-0-model-v1.webp",frame_b:"media/065-1-model-v1.webp",description:"Bozza 3D. Affondi camminati: posizione iniziale e finale illustrate.",alt:"Affondi camminati: posizione iniziale e finale"
    },
    "066": {
      frame_a:"media/066-0-model-v1.webp",frame_b:"media/066-1-model-v1.webp",description:"Bozza 3D. Split squat: posizione iniziale e finale illustrate.",alt:"Split squat: posizione iniziale e finale"
    },
    "067": {
      frame_a:"media/067-0-model-v1.webp",frame_b:"media/067-1-model-v1.webp",description:"Bozza 3D. Squat bulgaro: posizione iniziale e finale illustrate.",alt:"Squat bulgaro: posizione iniziale e finale"
    },
    "068": {
      frame_a:"media/068-0-model-v1.webp",frame_b:"media/068-1-model-v1.webp",description:"Bozza 3D. Salita su gradino: posizione iniziale e finale illustrate.",alt:"Salita su gradino: posizione iniziale e finale"
    },
    "069": {
      frame_a:"media/069-0-model-v1.webp",frame_b:"media/069-1-model-v1.webp",description:"Bozza 3D. Pistol squat assistito: posizione iniziale e finale illustrate.",alt:"Pistol squat assistito: posizione iniziale e finale"
    },
    "070": {
      frame_a:"media/070-0-model-v1.webp",frame_b:"media/070-1-model-v1.webp",description:"Bozza 3D. Pistol squat: posizione iniziale e finale illustrate.",alt:"Pistol squat: posizione iniziale e finale"
    },
    "071": {
      frame_a:"media/071-0-model-v1.webp",frame_b:"media/071-1-model-v1.webp",description:"Bozza 3D. Ponte glutei a una gamba: posizione iniziale e finale illustrate.",alt:"Ponte glutei a una gamba: posizione iniziale e finale"
    },
    "072": {
      frame_a:"media/072-0-model-v1.webp",frame_b:"media/072-1-model-v1.webp",description:"Bozza 3D. Sollevamento polpacci: posizione iniziale e finale illustrate.",alt:"Sollevamento polpacci: posizione iniziale e finale"
    },
    "073": {
      frame_a:"media/073-0-model-v1.webp",frame_b:"media/073-1-model-v1.webp",description:"Bozza 3D. Plank a braccia tese: posizione iniziale e finale illustrate.",alt:"Plank a braccia tese: posizione iniziale e finale"
    },
    "074": {
      frame_a:"media/074-0-model-v1.webp",frame_b:"media/074-1-model-v1.webp",description:"Bozza 3D. Hollow position raccolta: posizione iniziale e finale illustrate.",alt:"Hollow position raccolta: posizione iniziale e finale"
    },
    "075": {
      frame_a:"media/075-0-model-v1.webp",frame_b:"media/075-1-model-v1.webp",description:"Bozza 3D. Hollow position distesa: posizione iniziale e finale illustrate.",alt:"Hollow position distesa: posizione iniziale e finale"
    },
    "076": {
      frame_a:"media/076-0-model-v1.webp",frame_b:"media/076-1-model-v1.webp",description:"Bozza 3D. Bird dog: posizione iniziale e finale illustrate.",alt:"Bird dog: posizione iniziale e finale"
    },
    "077": {
      frame_a:"media/077-0-model-v1.webp",frame_b:"media/077-1-model-v1.webp",description:"Bozza 3D. Mountain climber: posizione iniziale e finale illustrate.",alt:"Mountain climber: posizione iniziale e finale"
    },
    "078": {
      frame_a:"media/078-0-model-v1.webp",frame_b:"media/078-1-model-v1.webp",description:"Bozza 3D. Crunch inverso: posizione iniziale e finale illustrate.",alt:"Crunch inverso: posizione iniziale e finale"
    },
    "079": {
      frame_a:"media/079-0-model-v1.webp",frame_b:"media/079-1-model-v1.webp",description:"Bozza 3D. Sollevamento gambe alla sbarra: posizione iniziale e finale illustrate.",alt:"Sollevamento gambe alla sbarra: posizione iniziale e finale"
    },
    "080": {
      frame_a:"media/080-0-model-v1.webp",frame_b:"media/080-1-model-v1.webp",description:"Bozza 3D. L-sit raccolta: posizione iniziale e finale illustrate.",alt:"L-sit raccolta: posizione iniziale e finale"
    },
    "018": {
      frame_a:"media/018-0-model-v1.webp",frame_b:"media/018-1-model-v1.webp",description:"Bozza 3D. Estensioni tricipiti sopra testa: posizione iniziale e finale illustrate.",alt:"Estensioni tricipiti sopra testa: posizione iniziale e finale"
    },
    "081": {
      frame_a:"media/081-0-model-v1.webp",frame_b:"media/081-1-model-v1.webp",description:"Bozza 3D. L-sit completa: posizione iniziale e finale illustrate.",alt:"L-sit completa: posizione iniziale e finale"
    },
    "082": {
      frame_a:"media/082-0-model-v1.webp",frame_b:"media/082-1-model-v1.webp",description:"Bozza 3D. Verticale al muro: posizione iniziale e finale illustrate.",alt:"Verticale al muro: posizione iniziale e finale"
    },
    "083": {
      frame_a:"media/083-0-model-v1.webp",frame_b:"media/083-1-model-v1.webp",description:"Bozza 3D. Verticale libera: posizione iniziale e finale illustrate.",alt:"Verticale libera: posizione iniziale e finale"
    },
    "084": {
      frame_a:"media/084-0-model-v1.webp",frame_b:"media/084-1-model-v1.webp",description:"Bozza 3D. Posizione del corvo: posizione iniziale e finale illustrate.",alt:"Posizione del corvo: posizione iniziale e finale"
    },
    "085": {
      frame_a:"media/085-0-model-v1.webp",frame_b:"media/085-1-model-v1.webp",description:"Bozza 3D. Front lever raccolta: posizione iniziale e finale illustrate.",alt:"Front lever raccolta: posizione iniziale e finale"
    },
    "086": {
      frame_a:"media/086-0-model-v1.webp",frame_b:"media/086-1-model-v1.webp",description:"Bozza 3D. Front lever completa: posizione iniziale e finale illustrate.",alt:"Front lever completa: posizione iniziale e finale"
    },
    "087": {
      frame_a:"media/087-0-model-v1.webp",frame_b:"media/087-1-model-v1.webp",description:"Bozza 3D. Back lever raccolta: posizione iniziale e finale illustrate.",alt:"Back lever raccolta: posizione iniziale e finale"
    },
    "088": {
      frame_a:"media/088-0-model-v1.webp",frame_b:"media/088-1-model-v1.webp",description:"Bozza 3D. Back lever completa: posizione iniziale e finale illustrate.",alt:"Back lever completa: posizione iniziale e finale"
    },
    "089": {
      frame_a:"media/089-0-model-v1.webp",frame_b:"media/089-1-model-v1.webp",description:"Bozza 3D. Planche raccolta: posizione iniziale e finale illustrate.",alt:"Planche raccolta: posizione iniziale e finale"
    },
    "090": {
      frame_a:"media/090-0-model-v1.webp",frame_b:"media/090-1-model-v1.webp",description:"Bozza 3D. Circonduzioni dei polsi: posizione iniziale e finale illustrate.",alt:"Circonduzioni dei polsi: posizione iniziale e finale"
    },
    "091": {
      frame_a:"media/091-0-model-v1.webp",frame_b:"media/091-1-model-v1.webp",description:"Bozza 3D. Oscillazioni dei polsi in quadrupedia: posizione iniziale e finale illustrate.",alt:"Oscillazioni dei polsi in quadrupedia: posizione iniziale e finale"
    },
    "092": {
      frame_a:"media/092-0-model-v1.webp",frame_b:"media/092-1-model-v1.webp",description:"Bozza 3D. Circonduzioni scapolari: posizione iniziale e finale illustrate.",alt:"Circonduzioni scapolari: posizione iniziale e finale"
    },
    "093": {
      frame_a:"media/093-0-model-v1.webp",frame_b:"media/093-1-model-v1.webp",description:"Bozza 3D. Passaggio spalle con bastone: posizione iniziale e finale illustrate.",alt:"Passaggio spalle con bastone: posizione iniziale e finale"
    },
    "094": {
      frame_a:"media/094-0-model-v1.webp",frame_b:"media/094-1-model-v1.webp",description:"Bozza 3D. Gatto-mucca: posizione iniziale e finale illustrate.",alt:"Gatto-mucca: posizione iniziale e finale"
    },
    "095": {
      frame_a:"media/095-0-model-v1.webp",frame_b:"media/095-1-model-v1.webp",description:"Bozza 3D. Rotazione toracica in quadrupedia: posizione iniziale e finale illustrate.",alt:"Rotazione toracica in quadrupedia: posizione iniziale e finale"
    },
    "096": {
      frame_a:"media/096-0-model-v1.webp",frame_b:"media/096-1-model-v1.webp",description:"Bozza 3D. Mobilità della caviglia al muro: posizione iniziale e finale illustrate.",alt:"Mobilità della caviglia al muro: posizione iniziale e finale"
    },
    "097": {
      frame_a:"media/097-0-model-v1.webp",frame_b:"media/097-1-model-v1.webp",description:"Bozza 3D. Circonduzioni dell’anca: posizione iniziale e finale illustrate.",alt:"Circonduzioni dell’anca: posizione iniziale e finale"
    },
    "098": {
      frame_a:"media/098-0-model-v1.webp",frame_b:"media/098-1-model-v1.webp",description:"Bozza 3D. Squat profondo assistito: posizione iniziale e finale illustrate.",alt:"Squat profondo assistito: posizione iniziale e finale"
    },
    "099": {
      frame_a:"media/099-0-model-v1.webp",frame_b:"media/099-1-model-v1.webp",description:"Bozza 3D. Mobilità in Cossack squat: posizione iniziale e finale illustrate.",alt:"Mobilità in Cossack squat: posizione iniziale e finale"
    },
    "100": {
      frame_a:"media/100-0-model-v1.webp",frame_b:"media/100-1-model-v1.webp",description:"Bozza 3D. Muscle-up alla sbarra: posizione iniziale e finale illustrate.",alt:"Muscle-up alla sbarra: posizione iniziale e finale"
    }
  };
  // Anchors and label positions were matched to the unedited, approved anatomy.
  // They are overlays on the existing clean copies, never edits to the images.
  const approvedAnatomy = {
    "001": {
      a: [
        {name:"Deltoide anteriore",color:"green",x:.27,y:.42,boxX:.16,boxY:.10},
        {name:"Pettorale maggiore",color:"green",x:.56,y:.44,boxX:.57,boxY:.19},
        {name:"Tricipite brachiale",color:"green",x:.78,y:.50,boxX:.10,boxY:.61},
      ],
      b: [
        {name:"Pettorale maggiore",color:"red",x:.53,y:.41,boxX:.52,boxY:.10},
        {name:"Deltoide anteriore",color:"red",x:.67,y:.42,boxX:.53,boxY:.23},
        {name:"Tricipite brachiale",color:"red",x:.26,y:.47,boxX:.10,boxY:.61},
      ],
    },
    "002": {
      a: [
        {name:"Bicipite brachiale",color:"green",x:.24,y:.38,boxX:.15,boxY:.23},
        {name:"Deltoide posteriore",color:"green",x:.76,y:.39,boxX:.61,boxY:.23},
        {name:"Gran dorsale",color:"green",x:.40,y:.60,boxX:.02,boxY:.54},
      ],
      b: [
        {name:"Bicipite brachiale",color:"red",x:.19,y:.49,boxX:.06,boxY:.34},
        {name:"Deltoide posteriore",color:"red",x:.76,y:.54,boxX:.73,boxY:.29},
        {name:"Gran dorsale",color:"red",x:.36,y:.62,boxX:.06,boxY:.63},
      ],
    },
    "003": {
      a: [
        {name:"Quadricipite",color:"green",x:.41,y:.47,boxX:.46,boxY:.26},
        {name:"Gluteo",color:"green",x:.35,y:.66,boxX:.13,boxY:.60},
      ],
      b: [
        {name:"Quadricipite",color:"red",x:.50,y:.45,boxX:.21,boxY:.26},
        {name:"Gluteo",color:"red",x:.60,y:.73,boxX:.49,boxY:.62},
      ],
    },
    "004": {
      a: [
        {name:"Deltoide anteriore",color:"green",x:.38,y:.41,boxX:.26,boxY:.13},
        {name:"Pettorale maggiore",color:"green",x:.50,y:.40,boxX:.43,boxY:.25},
        {name:"Tricipite brachiale",color:"green",x:.35,y:.52,boxX:.10,boxY:.62},
        {name:"Core",color:"green",x:.49,y:.56,boxX:.38,boxY:.63},
        {name:"Serrato anteriore",color:"green",x:.60,y:.49,boxX:.65,boxY:.55},
      ],
      b: [
        {name:"Deltoide anteriore",color:"red",x:.38,y:.48,boxX:.29,boxY:.21},
        {name:"Pettorale maggiore",color:"red",x:.62,y:.49,boxX:.53,boxY:.22},
        {name:"Tricipite brachiale",color:"red",x:.32,y:.52,boxX:.09,boxY:.62},
        {name:"Core",color:"red",x:.51,y:.58,boxX:.37,boxY:.68},
        {name:"Serrato anteriore",color:"red",x:.63,y:.59,boxX:.66,boxY:.62},
      ],
    },
  };
  // Verified against the provisional 3D artwork, independent from the old
  // bitmap's OCR-derived labels. Names are resolved at runtime by i18n.
  const modelAnnotations = {
    "011": {
      a: [{name:"Deltoide posteriore",color:"red",x:.434,y:.347},{name:"Romboidi",color:"green",x:.563,y:.353}],
      b: [{name:"Deltoide posteriore",color:"red",x:.407,y:.333},{name:"Romboidi",color:"green",x:.542,y:.362}],
    },
    "013": {
      a: [{name:"Gastrocnemio",color:"red",x:.44,y:.678},{name:"Soleo",color:"green",x:.465,y:.744}],
      b: [{name:"Gastrocnemio",color:"red",x:.586,y:.659},{name:"Soleo",color:"green",x:.568,y:.705}],
    },
    "012": {
      a: [{name:"Gluteo medio",color:"red",x:.423,y:.451},{name:"Tensore fascia lata",color:"green",x:.47,y:.468}],
      b: [{name:"Gluteo medio",color:"red",x:.478,y:.422},{name:"Tensore fascia lata",color:"green",x:.489,y:.433}],
    },
    "015": {
      a: [{name:"Brachiale",color:"red",x:.39,y:.359},{name:"Brachioradiale",color:"red",x:.405,y:.422}],
      b: [{name:"Brachiale",color:"red",x:.39,y:.326},{name:"Brachioradiale",color:"green",x:.391,y:.39}],
    },
    "016": {
      a: [{name:"Deltoide laterale",color:"red",x:.391,y:.287},{name:"Trapezio",color:"green",x:.476,y:.245}],
      b: [{name:"Deltoide laterale",color:"red",x:.382,y:.29},{name:"Trapezio",color:"green",x:.482,y:.236}],
    },
    "017": {
      a: [{name:"Bicipite brachiale",color:"red",x:.39,y:.308},{name:"Brachioradiale",color:"green",x:.397,y:.363}],
      b: [{name:"Bicipite brachiale",color:"red",x:.391,y:.299},{name:"Brachioradiale",color:"green",x:.38,y:.366}],
    },
    "020": {
      a: [{name:"Ischiocrurali",color:"red",x:.444,y:.553},{name:"Erettori spinali",color:"green",x:.501,y:.343}],
      b: [{name:"Ischiocrurali",color:"red",x:.391,y:.545},{name:"Erettori spinali",color:"green",x:.69,y:.263}],
    },
    "021": {a:[{name:"Quadricipiti",color:"red",x:.46,y:.53},{name:"Grande gluteo",color:"green",x:.55,y:.48}],b:[{name:"Quadricipiti",color:"red",x:.58,y:.53},{name:"Grande gluteo",color:"green",x:.40,y:.48}]},
    "022": {a:[{name:"Grande gluteo",color:"red",x:.38,y:.45},{name:"Erettori spinali",color:"green",x:.46,y:.30}],b:[{name:"Grande gluteo",color:"red",x:.50,y:.51},{name:"Erettori spinali",color:"green",x:.49,y:.27}]},
    "023": {a:[{name:"Pettorale maggiore",color:"red",x:.55,y:.41},{name:"Tricipite brachiale",color:"green",x:.37,y:.43}],b:[{name:"Pettorale maggiore",color:"red",x:.52,y:.40},{name:"Tricipite brachiale",color:"green",x:.42,y:.33}]},
    "024": {a:[{name:"Pettorale maggiore",color:"red",x:.50,y:.36},{name:"Tricipite brachiale",color:"green",x:.38,y:.39}],b:[{name:"Pettorale maggiore",color:"red",x:.50,y:.35},{name:"Tricipite brachiale",color:"green",x:.37,y:.32}]},
    "025": {a:[{name:"Deltoide anteriore",color:"red",x:.38,y:.29},{name:"Trapezio",color:"green",x:.50,y:.24}],b:[{name:"Deltoide laterale",color:"red",x:.38,y:.25},{name:"Trapezio",color:"green",x:.50,y:.23}]},
    "026": {a:[{name:"Gran dorsale",color:"red",x:.55,y:.31},{name:"Romboidi",color:"green",x:.49,y:.25}],b:[{name:"Gran dorsale",color:"red",x:.53,y:.31},{name:"Romboidi",color:"green",x:.46,y:.23}]},
    "027": {a:[{name:"Gran dorsale",color:"red",x:.48,y:.27},{name:"Romboidi",color:"green",x:.56,y:.23}],b:[{name:"Gran dorsale",color:"red",x:.48,y:.28},{name:"Romboidi",color:"green",x:.56,y:.23}]},
    "028": {a:[{name:"Quadricipiti",color:"red",x:.51,y:.53},{name:"Grande gluteo",color:"green",x:.38,y:.48}],b:[{name:"Quadricipiti",color:"red",x:.55,y:.59},{name:"Grande gluteo",color:"green",x:.46,y:.49}]},
    "029": {a:[{name:"Retto addominale",color:"red",x:.45,y:.42},{name:"Obliqui esterni",color:"green",x:.55,y:.46}],b:[{name:"Retto addominale",color:"red",x:.48,y:.43},{name:"Obliqui esterni",color:"green",x:.56,y:.45}]},
    "030": {a:[{name:"Gran dorsale",color:"red",x:.48,y:.37},{name:"Bicipite brachiale",color:"green",x:.31,y:.27}],b:[{name:"Gran dorsale",color:"red",x:.46,y:.36},{name:"Bicipite brachiale",color:"green",x:.30,y:.27}]},
    "031": {a:[{name:"Tricipite brachiale",color:"red",x:.42,y:.31},{name:"Pettorale maggiore",color:"green",x:.53,y:.33}],b:[{name:"Tricipite brachiale",color:"red",x:.44,y:.30},{name:"Pettorale maggiore",color:"green",x:.53,y:.32}]},
    "032": {a:[{name:"Gran dorsale",color:"red",x:.45,y:.36},{name:"Bicipite brachiale",color:"green",x:.56,y:.35}],b:[{name:"Gran dorsale",color:"red",x:.46,y:.33},{name:"Bicipite brachiale",color:"green",x:.56,y:.32}]},
    "033": {a:[{name:"Quadricipiti",color:"red",x:.45,y:.61},{name:"Grande gluteo",color:"green",x:.55,y:.53}],b:[{name:"Quadricipiti",color:"red",x:.45,y:.61},{name:"Grande gluteo",color:"green",x:.55,y:.53}]},
    "034": {a:[{name:"Quadricipiti",color:"red",x:.47,y:.61},{name:"Grande gluteo",color:"green",x:.53,y:.51}],b:[{name:"Quadricipiti",color:"red",x:.46,y:.59},{name:"Grande gluteo",color:"green",x:.52,y:.51}]},
    "035": {a:[{name:"Retto addominale",color:"red",x:.51,y:.49},{name:"Grande gluteo",color:"green",x:.61,y:.53}],b:[{name:"Retto addominale",color:"red",x:.50,y:.48},{name:"Grande gluteo",color:"green",x:.61,y:.50}]},
    "036": {a:[{name:"Obliqui esterni",color:"red",x:.52,y:.53},{name:"Deltoide laterale",color:"green",x:.76,y:.43}],b:[{name:"Obliqui esterni",color:"red",x:.53,y:.47},{name:"Deltoide laterale",color:"green",x:.77,y:.40}]},
    "037": {a:[{name:"Retto addominale",color:"red",x:.51,y:.52},{name:"Trasverso addominale",color:"green",x:.50,y:.59}],b:[{name:"Retto addominale",color:"red",x:.51,y:.52},{name:"Trasverso addominale",color:"green",x:.50,y:.59}]},
    "038": {a:[{name:"Retto addominale",color:"red",x:.50,y:.38},{name:"Obliqui esterni",color:"green",x:.39,y:.43}],b:[{name:"Retto addominale",color:"red",x:.50,y:.38},{name:"Obliqui esterni",color:"green",x:.39,y:.43}]},
    "039": {a:[{name:"Grande gluteo",color:"red",x:.49,y:.58},{name:"Ischiocrurali",color:"green",x:.60,y:.62}],b:[{name:"Grande gluteo",color:"red",x:.50,y:.52},{name:"Ischiocrurali",color:"green",x:.61,y:.57}]},
    "040": {a:[{name:"Deltoide anteriore",color:"red",x:.55,y:.42},{name:"Tricipite brachiale",color:"green",x:.64,y:.51}],b:[{name:"Deltoide anteriore",color:"red",x:.54,y:.40},{name:"Tricipite brachiale",color:"green",x:.64,y:.47}]},
    "041": {a:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}],b:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}]},
    "042": {a:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}],b:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}]},
    "043": {a:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}],b:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}]},
    "044": {a:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Deltoide anteriore",color:"green",x:0.55,y:0.45}],b:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Deltoide anteriore",color:"green",x:0.55,y:0.45}]},
    "045": {a:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Pettorale maggiore",color:"green",x:0.55,y:0.45}],b:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Pettorale maggiore",color:"green",x:0.55,y:0.45}]},
    "046": {a:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Deltoide anteriore",color:"green",x:0.55,y:0.45}],b:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Deltoide anteriore",color:"green",x:0.55,y:0.45}]},
    "047": {a:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}],b:[{name:"Pettorale maggiore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}]},
    "048": {a:[{name:"Deltoide anteriore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}],b:[{name:"Deltoide anteriore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}]},
    "049": {a:[{name:"Deltoide anteriore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}],b:[{name:"Deltoide anteriore",color:"red",x:0.49,y:0.4},{name:"Tricipite brachiale",color:"green",x:0.55,y:0.45}]},
    "050": {a:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Deltoide anteriore",color:"green",x:0.55,y:0.45}],b:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Deltoide anteriore",color:"green",x:0.55,y:0.45}]},
    "051": {a:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Pettorale maggiore",color:"green",x:0.55,y:0.45}],b:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Pettorale maggiore",color:"green",x:0.55,y:0.45}]},
    "052": {a:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Pettorale maggiore",color:"green",x:0.55,y:0.45}],b:[{name:"Tricipite brachiale",color:"red",x:0.49,y:0.4},{name:"Pettorale maggiore",color:"green",x:0.55,y:0.45}]},
    "053": {a:[{name:"Trapezio inferiore",color:"red",x:0.48,y:0.38},{name:"Romboidi",color:"green",x:0.58,y:0.36}],b:[{name:"Trapezio inferiore",color:"red",x:0.48,y:0.38},{name:"Romboidi",color:"green",x:0.58,y:0.36}]},
    "054": {a:[{name:"Avambracci",color:"red",x:0.49,y:0.4},{name:"Gran dorsale",color:"green",x:0.55,y:0.45}],b:[{name:"Avambracci",color:"red",x:0.49,y:0.4},{name:"Gran dorsale",color:"green",x:0.55,y:0.45}]},
    "055": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Bicipite brachiale",color:"green",x:0.58,y:0.36}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Bicipite brachiale",color:"green",x:0.58,y:0.36}]},
    "056": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Bicipite brachiale",color:"green",x:0.58,y:0.36}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Bicipite brachiale",color:"green",x:0.58,y:0.36}]},
    "057": {a:[{name:"Bicipite brachiale",color:"red",x:0.49,y:0.4},{name:"Gran dorsale",color:"green",x:0.55,y:0.45}],b:[{name:"Bicipite brachiale",color:"red",x:0.49,y:0.4},{name:"Gran dorsale",color:"green",x:0.55,y:0.45}]},
    "058": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Brachiale",color:"green",x:0.58,y:0.36}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Brachiale",color:"green",x:0.58,y:0.36}]},
    "059": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Grande rotondo",color:"green",x:0.58,y:0.36}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Grande rotondo",color:"green",x:0.58,y:0.36}]},
    "060": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Romboidi",color:"green",x:0.58,y:0.36}] ,b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.38},{name:"Romboidi",color:"green",x:0.58,y:0.36}]},
    "061": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Romboidi",color:"green",x:0.59,y:0.49}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Romboidi",color:"green",x:0.59,y:0.49}]},
    "062": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "063": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "064": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "065": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "066": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "067": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "068": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "069": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "070": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "071": {a:[{name:"Grande gluteo",color:"red",x:0.48,y:0.42},{name:"Ischiocrurali",color:"green",x:0.59,y:0.49}],b:[{name:"Grande gluteo",color:"red",x:0.48,y:0.42},{name:"Ischiocrurali",color:"green",x:0.59,y:0.49}]},
    "072": {a:[{name:"Gastrocnemio",color:"red",x:0.48,y:0.42},{name:"Soleo",color:"green",x:0.59,y:0.49}],b:[{name:"Gastrocnemio",color:"red",x:0.48,y:0.42},{name:"Soleo",color:"green",x:0.59,y:0.49}]},
    "073": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}]},
    "074": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}]},
    "075": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}]},
    "076": {a:[{name:"Gluteo massimo",color:"red",x:0.48,y:0.42},{name:"Erettori spinali",color:"green",x:0.59,y:0.49}],b:[{name:"Gluteo massimo",color:"red",x:0.48,y:0.42},{name:"Erettori spinali",color:"green",x:0.59,y:0.49}]},
    "077": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}]},
    "078": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Obliqui esterni",color:"green",x:0.59,y:0.49}]},
    "079": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}]},
    "080": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}]},
    "018": {a:[{name:"Tricipite brachiale",color:"red",x:0.48,y:0.42},{name:"Deltoide anteriore",color:"green",x:0.59,y:0.49}],b:[{name:"Tricipite brachiale",color:"red",x:0.48,y:0.42},{name:"Deltoide anteriore",color:"green",x:0.59,y:0.49}]},
    "081": {a:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}],b:[{name:"Retto addominale",color:"red",x:0.48,y:0.42},{name:"Ileopsoas",color:"green",x:0.59,y:0.49}]},
    "082": {a:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}]},
    "083": {a:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}]},
    "084": {a:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}]},
    "085": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Retto addominale",color:"green",x:0.59,y:0.49}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Retto addominale",color:"green",x:0.59,y:0.49}]},
    "086": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Retto addominale",color:"green",x:0.59,y:0.49}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Retto addominale",color:"green",x:0.59,y:0.49}]},
    "087": {a:[{name:"Deltoide posteriore",color:"red",x:0.48,y:0.42},{name:"Erettori spinali",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide posteriore",color:"red",x:0.48,y:0.42},{name:"Erettori spinali",color:"green",x:0.59,y:0.49}]},
    "088": {a:[{name:"Deltoide posteriore",color:"red",x:0.48,y:0.42},{name:"Gran dorsale",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide posteriore",color:"red",x:0.48,y:0.42},{name:"Gran dorsale",color:"green",x:0.59,y:0.49}]},
    "089": {a:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}]},
    "090": {a:[{name:"Flessori Polso",color:"red",x:0.48,y:0.42},{name:"Flessori Avambraccio",color:"green",x:0.59,y:0.49}],b:[{name:"Flessori Polso",color:"red",x:0.48,y:0.42},{name:"Flessori Avambraccio",color:"green",x:0.59,y:0.49}]},
    "091": {a:[{name:"Flessori Polso",color:"red",x:0.48,y:0.42},{name:"Flessori Avambraccio",color:"green",x:0.59,y:0.49}],b:[{name:"Flessori Polso",color:"red",x:0.48,y:0.42},{name:"Flessori Avambraccio",color:"green",x:0.59,y:0.49}]},
    "092": {a:[{name:"Trapezio",color:"red",x:0.48,y:0.42},{name:"Romboidi",color:"green",x:0.59,y:0.49}],b:[{name:"Trapezio",color:"red",x:0.48,y:0.42},{name:"Romboidi",color:"green",x:0.59,y:0.49}]},
    "093": {a:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Trapezio",color:"green",x:0.59,y:0.49}],b:[{name:"Deltoide anteriore",color:"red",x:0.48,y:0.42},{name:"Trapezio",color:"green",x:0.59,y:0.49}]},
    "094": {a:[{name:"Erettori spinali",color:"red",x:0.48,y:0.42},{name:"Retto addominale",color:"green",x:0.59,y:0.49}],b:[{name:"Erettori spinali",color:"red",x:0.48,y:0.42},{name:"Retto addominale",color:"green",x:0.59,y:0.49}]},
    "095": {a:[{name:"Erettori spinali",color:"red",x:0.48,y:0.42},{name:"Romboidi",color:"green",x:0.59,y:0.49}],b:[{name:"Erettori spinali",color:"red",x:0.48,y:0.42},{name:"Romboidi",color:"green",x:0.59,y:0.49}]},
    "096": {a:[{name:"Gastrocnemio",color:"red",x:0.48,y:0.42},{name:"Tibiale anteriore",color:"green",x:0.59,y:0.49}],b:[{name:"Gastrocnemio",color:"red",x:0.48,y:0.42},{name:"Tibiale anteriore",color:"green",x:0.59,y:0.49}]},
    "097": {a:[{name:"Ileopsoas",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Ileopsoas",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "098": {a:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}],b:[{name:"Quadricipite",color:"red",x:0.48,y:0.42},{name:"Grande gluteo",color:"green",x:0.59,y:0.49}]},
    "099": {a:[{name:"Adduttori",color:"red",x:0.48,y:0.42},{name:"Quadricipite",color:"green",x:0.59,y:0.49}],b:[{name:"Adduttori",color:"red",x:0.48,y:0.42},{name:"Quadricipite",color:"green",x:0.59,y:0.49}]},
    "100": {a:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}],b:[{name:"Gran dorsale",color:"red",x:0.48,y:0.42},{name:"Tricipite brachiale",color:"green",x:0.59,y:0.49}]}
  };
  const state = {items: [], query: "", filter: "all", active: null, phase: 0, mode: "auto", timer: null, returnFocus: null,
    annotations: {}, labelsVisible: false, approvedNamesVisible: true, lang: "it"};
  const i18n = window.CoachI18n;
  const exerciseLocales = window.CoachExerciseLocales;
  if (!i18n || !exerciseLocales) throw new Error("Missing Biomechanics Lab language packs");
  const key = "coach-marco-biomechanics-review-v1";
  const labelKey = "coach-marco-show-muscle-labels-v1";
  const approvedLabelKey = "coach-marco-approved-muscle-names-v1";
  const languageKey = "coach-marco-biomechanics-language-v1";
  let flagged = new Set();

  try { flagged = new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch (_) { flagged = new Set(); }
  try {
    const saved = localStorage.getItem(languageKey);
    state.lang = ["it", "de", "en"].includes(saved) ? saved :
      ["it", "de", "en"].includes((navigator.language || "").slice(0, 2).toLowerCase()) ?
      navigator.language.slice(0, 2).toLowerCase() : "en";
  } catch (_) { state.lang = "it"; }
  const languageLabelKey = (lang) => lang === "it" ? labelKey : `${labelKey}-${lang}`;
  const readLabelPreference = (lang) => {
    try {
      const saved = localStorage.getItem(languageLabelKey(lang));
      return lang === "it" ? saved === "true" : saved !== "false";
    } catch (_) { return lang !== "it"; }
  };
  const approvedLanguageKey = (lang) => lang === "it" ? approvedLabelKey : `${approvedLabelKey}-${lang}`;
  const readApprovedPreference = (lang) => {
    try { return localStorage.getItem(approvedLanguageKey(lang)) !== "false"; }
    catch (_) { return true; }
  };
  state.labelsVisible = readLabelPreference(state.lang);
  state.approvedNamesVisible = readApprovedPreference(state.lang);
  const T = (id) => i18n.ui[state.lang][id] ?? i18n.ui.it[id] ?? id;
  const translatedName = (item) => state.lang === "de" ? item.name_de || item.name :
    state.lang === "en" ? item.name_en || item.name : item.name;
  const translatedMuscles = (item) => i18n.muscleText(item.muscles, state.lang);
  const localizedCue = (item, which) => {
    const modelCue = modelVisuals[item.id]?.cues?.[state.lang]?.[which];
    if (modelCue) return modelCue;
    const translated = exerciseLocales.cues[state.lang]?.[Number(item.id) - 1];
    return translated?.[which === "start" ? 0 : 1] ?? item[which];
  };
  const localizedDescription = (item) => exerciseLocales.notes[state.lang]?.[Number(item.id) - 1] ?? item.description;
  function renderStaticLanguage() {
    document.documentElement.lang = state.lang;
    document.title = state.lang === "de" ? "Coach Marco · Biomechanics Lab — Vorschau" :
      "Coach Marco · Biomechanics Lab";
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T(el.dataset.i18n); });
    // Only local, trusted HTML fragments (hero emphasis and the review notice).
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = T(el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", T(el.dataset.i18nAria)); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = T(el.dataset.i18nPlaceholder); });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => { el.alt = T(el.dataset.i18nAlt); });
    for (const button of document.querySelectorAll("[data-lang]")) {
      const selected = button.dataset.lang === state.lang;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
  }
  function switchLanguage(lang) {
    if (!["it", "de", "en"].includes(lang)) return;
    state.lang = lang;
    state.labelsVisible = readLabelPreference(lang);
    state.approvedNamesVisible = readApprovedPreference(lang);
    try { localStorage.setItem(languageKey, lang); } catch (_) { /* Browser privacy settings. */ }
    renderStaticLanguage();
    if (state.items.length) renderGrid();
    if (state.active) {
      renderViewerText(state.active);
      if (state.mode === "video") {
        byId("phase-state").textContent = T("videoPlayback");
        byId("cue-label").textContent = T(state.phase === 0 ? "initialPose" : "finalPose");
        byId("viewer-cue").textContent = localizedCue(state.active, state.phase === 0 ? "start" : "finish");
      } else renderPhase();
      // VIDEO bypasses renderPhase: refresh the toggle as well as the hints.
      updateLabelToggle();
      renderPoster();
      updateFlagButton();
    }
    else updateLabelToggle();
  }
  function persistFlags() {
    try { localStorage.setItem(key, JSON.stringify([...flagged])); } catch (_) { /* Private-browsing may restrict storage. */ }
  }
  function escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  }
  function folded(value) {
    return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("it-IT");
  }
  function typeLabel(type) {
    return {calisthenics: T("calisthenics"), pesi: T("weightsMachines"), mobilita: T("mobility")}[type] || T("exerciseSingle");
  }
  function selected() {
    const q = folded(state.query).trim();
    return state.items.filter((item) => {
      if (state.filter === "approvati" && item.status !== "approvato") return false;
      if (state.filter === "da-correggere" && !flagged.has(item.id)) return false;
      if (["calisthenics", "pesi", "mobilita"].includes(state.filter) && item.category !== state.filter) return false;
      if (q && !folded([item.name, item.name_de, item.name_en, item.description, item.muscles,
        translatedMuscles(item), localizedDescription(item)].join(" ")).includes(q)) return false;
      return true;
    });
  }
  function posterMarkup(item, phase, compact = false, videoMode = false) {
    const title = escape(translatedName(item));
    const cue = escape(localizedCue(item, phase === 0 ? "start" : "finish"));
    const approved = Boolean(approvedCleanFrames[item.id]);
    // In the review sheets, all three languages use the catalog's actual target
    // muscle list. Automatically detected red/green regions cannot establish
    // contraction, relaxation or reliable anatomical callout coordinates.
    const showMuscles = approved ? state.approvedNamesVisible : (compact || state.labelsVisible);
    let muscles = "";
    if (showMuscles) {
      muscles = `<span class="poster-muscle mixed"><i aria-hidden="true"></i><span>${escape(translatedMuscles(item))}</span></span>`;
    }
    // Sheet 011 has three extra Italian labels embedded beside the athlete,
    // outside the shared lower caption. Cover only that caption region.
    const inlineAnatomy = showMuscles && item.id === "011" ? `<div class="poster-embedded-muscles">${[
      "Deltoide posteriore", "Romboidi", "Trapezio medio"
    ].map((muscle) => `<span>${escape(i18n.muscleText(muscle, state.lang))}</span>`).join("")}</div>` : "";
    return `<div class="poster-top-title">${title}</div>
      ${inlineAnatomy}
      <div class="poster-bottom-info">
        <strong>${videoMode ? T("videoLabel") : T(phase === 0 ? "initialPose" : "finalPose")}</strong>
        ${compact ? "" : `<small class="poster-cue">${videoMode ? T("videoPlayback") : cue}</small>`}
        <div class="poster-muscle-list">${muscles || `<span class="poster-muscle-name-hidden">${T("namesHidden")}</span>`}</div>
        ${compact ? "" : `<small class="poster-schematic">${T("schematic")}</small>`}
      </div>`;
  }
  function renderPoster() {
    const overlay = byId("translated-poster");
    // Draft images embed unverified Italian claims about "CONTRATTO" and
    // "RILASSATO". Cover their caption in *every* language, Italian included.
    // Leave all four approved Italian originals entirely untouched.
    if (!state.active || (state.lang === "it" && approvedCleanFrames[state.active.id])) {
      overlay.hidden = true;
      overlay.replaceChildren();
      return;
    }
    const usingVideo = state.mode === "video";
    overlay.innerHTML = posterMarkup(state.active, state.phase, false, usingVideo);
    overlay.classList.toggle("approved-frame-poster", Boolean(approvedCleanFrames[state.active.id]));
    overlay.dataset.exerciseId = state.active.id;
    overlay.dataset.phase = state.phase === 0 ? "a" : "b";
    overlay.hidden = false;
    const target = usingVideo ? video : image;
    const rect = target.getBoundingClientRect();
    const boxRect = byId("figure-box").getBoundingClientRect();
    const naturalW = usingVideo ? video.videoWidth || 460 : image.naturalWidth || 460;
    const naturalH = usingVideo ? video.videoHeight || 564 : image.naturalHeight || 564;
    const scale = Math.min(rect.width / naturalW, rect.height / naturalH);
    const width = naturalW * scale;
    const height = naturalH * scale;
    overlay.style.width = `${width}px`;
    overlay.style.height = `${height}px`;
    overlay.style.left = `${rect.left - boxRect.left + (rect.width - width) / 2}px`;
    overlay.style.top = `${rect.top - boxRect.top + (rect.height - height) / 2}px`;
  }
  function renderGrid() {
    const visible = selected();
    byId("result-label").textContent = T("visibleCount")(visible.length, state.items.length);
    const globalToggle = byId("approved-grid-toggle");
    globalToggle.hidden = Object.keys(approvedCleanFrames).length === 0;
    globalToggle.setAttribute("aria-pressed", String(state.approvedNamesVisible));
    globalToggle.textContent = T(state.approvedNamesVisible ? "gridHide" : "gridShow");
    byId("no-results").hidden = visible.length !== 0;
    byId("flag-count").textContent = flagged.size;
    const fragment = document.createDocumentFragment();
    for (const item of visible) {
      const card = document.createElement("article");
      card.className = `exercise-card${flagged.has(item.id) ? " flagged-card" : ""}`;
      const hiddenNames = Boolean(approvedCleanFrames[item.id] && !state.approvedNamesVisible);
      const cleanForLanguage = Boolean(approvedCleanFrames[item.id] && state.lang !== "it");
      const cardImage = (hiddenNames || cleanForLanguage) ? approvedCleanFrames[item.id].a : item.frame_a;
      const translatedThumb = state.lang === "it" && approvedCleanFrames[item.id] ? "" :
        `<div class="card-localized-poster${cleanForLanguage ? " approved-frame-poster" : ""}" data-exercise-id="${escape(item.id)}" data-phase="a">${posterMarkup(item, 0, true)}</div>`;
      card.innerHTML = `<button class="card-trigger" type="button" aria-label="${escape(T("openSheet"))} ${escape(translatedName(item))}">
        <div class="card-image"><img loading="lazy" decoding="async" src="${escape(cardImage)}" alt="${escape(translatedName(item))}">${translatedThumb}<span class="card-number">${escape(item.id)} / 100</span><span class="card-status ${item.status === "approvato" ? "approved" : ""}">${T(item.status === "approvato" ? "approved" : "toValidate")}</span>${hiddenNames && state.lang === "it" ? `<span class="card-names-hidden">${T("namesHidden")}</span>` : ""}</div>
        <div class="card-copy"><span class="card-type">${typeLabel(item.category)}</span><h3>${escape(translatedName(item))}</h3></div>
        <div class="card-foot"><span>${T("beginEnd")} ${flagged.has(item.id) ? "· ⚑" : ""}</span><span aria-hidden="true">↗</span></div></button>`;
      card.querySelector("button").addEventListener("click", (event) => openViewer(item, event.currentTarget));
      fragment.appendChild(card);
    }
    grid.replaceChildren(fragment);
  }
  function toggleApprovedNames() {
    state.approvedNamesVisible = !state.approvedNamesVisible;
    try { localStorage.setItem(approvedLanguageKey(state.lang), String(state.approvedNamesVisible)); } catch (_) { /* Private browsing. */ }
    renderGrid();
    if (state.active && approvedCleanFrames[state.active.id]) renderPhase();
    if (state.active && approvedCleanFrames[state.active.id]) renderPoster();
  }
  function stopTimer() {
    if (state.timer !== null) clearInterval(state.timer);
    state.timer = null;
  }
  function stopVideo() {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
    image.hidden = false;
  }
  function updateButtons() {
    const map = {auto: "mode-auto", start: "mode-start", end: "mode-end", video: "mode-video"};
    for (const [mode, id] of Object.entries(map)) {
      const active = state.mode === mode;
      if(mode==="video")byId(id).hidden=!movementVideos[state.active?.id];
      const button = byId(id);
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  }
  function renderPhase() {
    if (!state.active || state.mode === "video") return;
    const second = state.phase === 1;
    const clean = approvedCleanFrames[state.active.id];
    const hideApprovedNames = Boolean(clean && !state.approvedNamesVisible);
    image.src = (hideApprovedNames || (clean && state.lang !== "it")) ? clean[second ? "b" : "a"] :
      second ? state.active.frame_b : state.active.frame_a;
    byId("viewer-description").hidden = hideApprovedNames;
    byId("viewer-muscles").hidden = hideApprovedNames;
    image.alt = `${translatedName(state.active)} — ${T("figureAlt")} ${second ? T("end") : T("start")}`;
    byId("phase-state").textContent = `${T(state.mode === "auto" ? "automatic" : "still")} · ${T(second ? "end" : "start")}`;
    byId("cue-label").textContent = T(second ? "finalPose" : "initialPose");
    byId("viewer-cue").textContent = localizedCue(state.active, second ? "finish" : "start");
    renderMuscleLabels();
    renderPoster();
  }
  function activeLabels() {
    if (!state.active) return [];
    if (modelAnnotations[state.active.id]) {
      return modelAnnotations[state.active.id]?.[state.phase === 0 ? "a" : "b"] || [];
    }
    if (approvedCleanFrames[state.active.id]) {
      return approvedAnatomy[state.active.id]?.[state.phase === 0 ? "a" : "b"] || [];
    }
    const annotations = state.annotations[state.active.id];
    return annotations?.[state.phase === 0 ? "a" : "b"] || [];
  }
  function updateLabelToggle() {
    const button = byId("labels-toggle");
    if (state.active && approvedCleanFrames[state.active.id]) {
      button.disabled = false;
      button.setAttribute("aria-pressed", String(state.approvedNamesVisible));
      button.textContent = T(state.approvedNamesVisible ? "approvedToggleHide" : "approvedToggleShow");
      return;
    }
    const available = state.active && ["a", "b"].some((phase) =>
      (modelAnnotations[state.active.id]?.[phase] || state.annotations[state.active.id]?.[phase] || []).length);
    button.disabled = !available;
    button.setAttribute("aria-pressed", String(state.labelsVisible && !!available));
    button.textContent = T(!available ? "labelsUnavailable" : state.labelsVisible ? "labelsHide" : "labelsShow");
  }
  function renderMuscleLabels() {
    const layer = byId("anatomy-label-layer");
    const labelsRoot = byId("anatomy-labels");
    const svg = byId("anatomy-leader-lines");
    labelsRoot.replaceChildren();
    svg.replaceChildren();
    updateLabelToggle();
    const approved = Boolean(state.active && approvedCleanFrames[state.active.id]);
    const showLabels = approved ? state.lang !== "it" && state.approvedNamesVisible : state.labelsVisible;
    layer.classList.toggle("approved-active", approved);
    if (!showLabels || state.mode === "video" || !state.active || !activeLabels().length) {
      layer.hidden = true;
      return;
    }
    layer.hidden = false;
    const width = layer.clientWidth;
    const height = layer.clientHeight;
    if (!width || !height || !image.naturalWidth || !image.naturalHeight) return;
    // The anatomical image may be taller than its clipped figure container.
    // Anchor points must follow the *rendered image*, not the overlay's height.
    const imageRect = image.getBoundingClientRect();
    const layerRect = layer.getBoundingClientRect();
    const scale = Math.min(imageRect.width / image.naturalWidth, imageRect.height / image.naturalHeight);
    const drawnWidth = image.naturalWidth * scale;
    const drawnHeight = image.naturalHeight * scale;
    const xOffset = imageRect.left - layerRect.left + (imageRect.width - drawnWidth) / 2;
    const yOffset = imageRect.top - layerRect.top + (imageRect.height - drawnHeight) / 2;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("aria-hidden", "true");
    const ns = "http://www.w3.org/2000/svg";
    for (const [index, marker] of activeLabels().entries()) {
      const anchorX = xOffset + Number(marker.x) * drawnWidth;
      const anchorY = yOffset + Number(marker.y) * drawnHeight;
      if (!Number.isFinite(anchorX) || !Number.isFinite(anchorY)) continue;
      const label = document.createElement("div");
      label.className = approved ? "anatomy-callout approved-muscle-callout" : "anatomy-callout";
      label.dataset.color = marker.color;
      label.textContent = i18n.muscleText(marker.name, state.lang);
      if (approved) {
        label.style.maxWidth = `${Math.max(76, Math.min(156, drawnWidth * .33))}px`;
        label.style.left = `${xOffset + marker.boxX * drawnWidth}px`;
        label.style.top = `${yOffset + marker.boxY * drawnHeight}px`;
      } else {
        label.style.left = marker.color === "red" ? "8px" : "auto";
        label.style.right = marker.color === "green" ? "8px" : "auto";
        label.style.top = `${Math.max(7, Math.min(height - 43, anchorY - (index ? -12 : 31)))}px`;
      }
      labelsRoot.append(label);
      const labelWidth = label.offsetWidth;
      const labelHeight = label.offsetHeight;
      const labelLeft = approved ? Math.max(4, Math.min(width - labelWidth - 4, parseFloat(label.style.left))) :
        marker.color === "red" ? 8 : width - labelWidth - 8;
      if (approved) {
        label.style.left = `${labelLeft}px`;
        label.style.top = `${Math.max(4, Math.min(height - labelHeight - 4, parseFloat(label.style.top)))}px`;
      }
      const labelTop = parseFloat(label.style.top);
      const lineStartX = approved ? Math.max(labelLeft + 9, Math.min(anchorX, labelLeft + labelWidth - 9)) :
        marker.color === "red" ? labelLeft + labelWidth : labelLeft;
      const lineStartY = approved ? anchorY > labelTop + labelHeight / 2 ? labelTop + labelHeight : labelTop :
        labelTop + labelHeight / 2;
      const color = marker.color === "red" ? "#ff7679" : "#8ce9af";
      const bendX = (lineStartX + anchorX) / 2;
      const line = document.createElementNS(ns, "polyline");
      line.setAttribute("points", approved ?
        `${lineStartX},${lineStartY} ${lineStartX},${(lineStartY + anchorY) / 2} ${anchorX},${anchorY}` :
        `${lineStartX},${lineStartY} ${bendX},${lineStartY} ${anchorX},${anchorY}`);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", color);
      line.setAttribute("stroke-width", "1.7");
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("stroke-linejoin", "round");
      svg.append(line);
      const point = document.createElementNS(ns, "circle");
      point.setAttribute("cx", String(anchorX));
      point.setAttribute("cy", String(anchorY));
      point.setAttribute("r", "3.5");
      point.setAttribute("fill", color);
      point.setAttribute("stroke", "#111713");
      point.setAttribute("stroke-width", "1.5");
      svg.append(point);
    }
  }
  function setMode(mode) {
    if (!state.active || (mode==="video"&&!movementVideos[state.active.id])) return;
    stopTimer();
    state.mode = mode;
    if (mode === "video") {
      image.hidden = true;
      video.hidden = false;
      video.poster = state.active.frame_a;
      video.src = movementVideos[state.active.id];
      video.load();
      video.play().catch(() => { /* Show native playback control if autoplay is blocked. */ });
      byId("phase-state").textContent = T("videoPlayback");
      renderMuscleLabels();
      renderPoster();
    } else {
      if (!video.hidden) stopVideo();
      if (mode === "start") state.phase = 0;
      if (mode === "end") state.phase = 1;
      if (mode === "auto") {
        state.phase = 0;
        state.timer = setInterval(() => {
          if (document.hidden) return;
          state.phase = 1 - state.phase;
          renderPhase();
        }, 1650);
      }
      renderPhase();
    }
    updateButtons();
  }
  function updateFlagButton() {
    if (!state.active) return;
    const isFlagged = flagged.has(state.active.id);
    byId("flag-button").setAttribute("aria-pressed", String(isFlagged));
    byId("flag-button").textContent = T(isFlagged ? "flagOn" : "flagOff");
  }
  function renderViewerText(item) {
    const approved = Boolean(approvedCleanFrames[item.id]);
    byId("viewer-subtitle").textContent = `${T("exerciseSingle").toUpperCase()} ${item.id} / 100 · ${typeLabel(item.category)}`;
    byId("viewer-title").textContent = translatedName(item);
    // The legacy review text describes supposed agonist/antagonist states,
    // which cannot be inferred from a static red/green illustration.
    byId("viewer-description").textContent = ({it:"Posizioni di riferimento",en:"Reference positions",de:"Referenzpositionen"})[state.lang];
    byId("viewer-muscles").textContent = musclesFor(workoutAtlasOrder.indexOf(Number(item.id))+1,state.lang).map((text,i)=>text?muscleCopy[state.lang][i+1]+" · "+text:"").filter(Boolean).join(" / ");
    const guide = byId("viewer").querySelectorAll(".muscle-guide small");
    if (guide.length === 2) {
      guide[0].textContent = muscleCopy[state.lang][3];
      guide[1].textContent = muscleCopy[state.lang][4];
    }
    byId("labels-review-note").textContent = approved ?
      T("approvedNote") : T("reviewNote");
    byId("viewer-review").textContent = T(item.status === "approvato" ? "approvedOriginal" : "previewToValidate");
    byId("viewer-review").classList.toggle("approved", item.status === "approvato");
  }
  function openViewer(item, source) {
    state.active = item;
    state.returnFocus = source;
    renderViewerText(item);
    viewer.hidden = false;
    document.body.classList.add("modal-open");
    updateFlagButton();
    setMode("start");
    byId("viewer-close").focus();
  }
  function closeViewer() {
    stopTimer();
    stopVideo();
    state.active = null;
    byId("anatomy-label-layer").hidden = true;
    renderPoster();
    viewer.hidden = true;
    document.body.classList.remove("modal-open");
    // Grid rerenders on flagging, so an old button may have been detached.
    if (state.returnFocus?.isConnected) state.returnFocus.focus();
  }

  for (const [id, mode] of [["mode-auto", "auto"], ["mode-start", "start"], ["mode-end", "end"], ["mode-video", "video"]]) {
    byId(id).addEventListener("click", () => setMode(mode));
  }
  byId("labels-toggle").addEventListener("click", () => {
    if (state.active && approvedCleanFrames[state.active.id]) {
      toggleApprovedNames();
      return;
    }
    state.labelsVisible = !state.labelsVisible;
    try { localStorage.setItem(languageLabelKey(state.lang), String(state.labelsVisible)); } catch (_) { /* Private browsing. */ }
    renderMuscleLabels();
    // In VIDEO there are no stable anatomical anchor points; this same toggle
    // controls the translated muscle-name panel over the moving illustration.
    renderPoster();
  });
  byId("approved-grid-toggle").addEventListener("click", toggleApprovedNames);
  image.addEventListener("load", () => { renderMuscleLabels(); renderPoster(); });
  video.addEventListener("loadedmetadata", renderPoster);
  window.addEventListener("resize", () => { renderMuscleLabels(); renderPoster(); });
  byId("viewer-close").addEventListener("click", closeViewer);
  byId("viewer").addEventListener("click", (event) => { if (event.target.dataset.close === "true") closeViewer(); });
  document.addEventListener("keydown", (event) => {
    if (viewer.hidden) return;
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowLeft") setMode("start");
    if (event.key === "ArrowRight") setMode("end");
  });
  byId("flag-button").addEventListener("click", () => {
    if (!state.active) return;
    if (flagged.has(state.active.id)) flagged.delete(state.active.id);
    else flagged.add(state.active.id);
    persistFlags();
    updateFlagButton();
    renderGrid();
  });
  byId("export-flags").addEventListener("click", async (event) => {
    const list = state.items.filter((item) => flagged.has(item.id));
    const label = byId("export-label");
    const restore = () => { label.textContent = T("copyCorrections"); };
    if (!list.length) {
      label.textContent = T("noCorrections");
      setTimeout(restore, 2200);
      return;
    }
    const text = T("correctionHeading") + "\n\n" + list.map((item) => `${item.id} — ${translatedName(item)}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      label.textContent = T("copied")(list.length);
      setTimeout(restore, 2400);
    } catch (_) {
      window.prompt(T("copyPrompt"), text);
    }
  });
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.addEventListener("click", () => switchLanguage(button.dataset.lang));
  }
  renderStaticLanguage();
  byId("search-input").addEventListener("input", (event) => { state.query = event.target.value; renderGrid(); });
  for (const button of document.querySelectorAll(".filter")) {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      for (const b of document.querySelectorAll(".filter")) {
        const active = b === button;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      }
      renderGrid();
    });
  }

  fetch("catalog.json", {cache: "no-store"})
    .then((response) => { if (!response.ok) throw new Error("Catalog unavailable"); return response.json(); })
    .then((items) => {
      if (!Array.isArray(items) || items.length !== 100) throw new Error("Unexpected catalog length");
      state.items = items.map((item) => modelVisuals[item.id] ? {...item, ...modelVisuals[item.id]} : item);
      renderGrid();
    })
    .catch(() => {
      byId("result-label").textContent = T("unavailableCatalog");
      byId("no-results").hidden = false;
      byId("no-results").textContent = T("reloadCatalog");
    });
  fetch("muscle-labels.json", {cache: "no-store"})
    .then((response) => { if (!response.ok) throw new Error("Annotations unavailable"); return response.json(); })
    .then((result) => { state.annotations = result.annotations || {}; renderGrid(); renderMuscleLabels(); renderPoster(); })
    .catch(() => { state.annotations = {}; updateLabelToggle(); });
})();
