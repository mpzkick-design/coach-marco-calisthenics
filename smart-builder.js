const SmartBuilder = (() => {
 const translations={
 it:'Crea il mio programma|Età|Altezza (cm)|Peso (kg)|Livello|Obiettivo|Massa muscolare|Forza|Dimagrimento|Resistenza|Skill|Allenamenti a settimana|Minuti disponibili|Struttura|Automatica|Full Body|Split|Attrezzatura|Priorità|Spinta|Trazione|Gambe|Core|Push-up consecutivi|Pull-up consecutivi|Squat consecutivi|Gruppi da escludere per dolore o limitazioni|Salta i movimenti che provocano dolore. Se hai sintomi o dubbi, chiedi a un professionista prima di allenarti.|Settimane|Genera programma|Le mie schede|Modifica profilo|Elimina scheda|Riprendi|Settimana|Recupero|Sostituisci esercizio|Nessuna alternativa equivalente con questa attrezzatura|Recupero (s)|Ripetizioni / secondi|Zavorra (kg)|Difficoltà (1–10)|Ripetizioni in riserva|Saltato|Salva sessione in corso|Registra allenamento|Applica adattamento|Sessioni concluse|Accedi per salvare nell’account|Errore di salvataggio. I dati inseriti restano nella pagina.|Scheda aggiornata su un altro dispositivo. Riapri il Builder prima di continuare.|Caricamento…|Parete|Sbarra alta|Sbarra bassa per rematore|Parallele|Macchine da palestra|Manubri|Nessun esercizio compatibile in una delle sessioni.|Eliminare questa scheda e il suo storico?|Completa almeno una serie o segnala gli esercizi saltati.|Secondi di tenuta|Revisione del programma|Programma concluso|Suggerimento|Serie',
 en:'Create my program|Age|Height (cm)|Weight (kg)|Level|Goal|Muscle gain|Strength|Weight loss|Endurance|Skill|Workouts per week|Minutes available|Structure|Automatic|Full Body|Split|Equipment|Priorities|Push|Pull|Legs|Core|Consecutive push-ups|Consecutive pull-ups|Consecutive squats|Groups to exclude due to pain or limitations|Skip movements that cause pain. If you have symptoms or concerns, ask a qualified professional before training.|Weeks|Generate program|My programs|Edit profile|Delete program|Resume|Week|Recovery|Replace exercise|No equivalent alternative with this equipment|Rest (s)|Reps / seconds|Added load (kg)|Effort (1–10)|Reps in reserve|Skipped|Save session in progress|Log workout|Apply adjustment|Completed sessions|Sign in to save to your account|Save failed. Your inputs are still on this page.|This program was updated on another device. Reopen the Builder to continue.|Loading…|Wall|High pull-up bar|Low row bar|Parallel bars|Gym machines|Dumbbells|One session has no compatible exercises.|Delete this program and its history?|Complete at least one set or mark exercises skipped.|Hold in seconds|Program review|Program complete|Suggestion|Sets',
 de:'Mein Programm erstellen|Alter|Größe (cm)|Gewicht (kg)|Niveau|Ziel|Muskelaufbau|Kraft|Gewichtsabnahme|Ausdauer|Skill|Einheiten pro Woche|Verfügbare Minuten|Aufteilung|Automatisch|Ganzkörper|Split|Ausrüstung|Prioritäten|Drücken|Ziehen|Beine|Rumpf|Liegestütze am Stück|Klimmzüge am Stück|Kniebeugen am Stück|Bei Schmerzen oder Einschränkungen auslassen|Überspringe Bewegungen, die Schmerzen verursachen. Hole bei Beschwerden oder Fragen vor dem Training professionellen Rat ein.|Wochen|Programm erstellen|Meine Programme|Profil bearbeiten|Programm löschen|Fortsetzen|Woche|Erholung|Übung ersetzen|Keine gleichwertige Alternative mit dieser Ausrüstung|Pause (s)|Wiederholungen / Sekunden|Zusatzgewicht (kg)|Anstrengung (1–10)|Wiederholungen in Reserve|Übersprungen|Laufende Einheit speichern|Training erfassen|Anpassung übernehmen|Abgeschlossene Einheiten|Zum Speichern im Konto anmelden|Speichern fehlgeschlagen. Deine Eingaben bleiben auf dieser Seite.|Auf einem anderen Gerät aktualisiert. Öffne den Builder erneut.|Wird geladen…|Wand|Hohe Klimmzugstange|Niedrige Ruderstange|Parallelbarren|Fitnessgeräte|Kurzhanteln|Eine Einheit hat keine passenden Übungen.|Programm und Verlauf löschen?|Mindestens einen Satz erfassen oder Übungen als übersprungen markieren.|Haltedauer in Sekunden|Programmübersicht|Programm abgeschlossen|Vorschlag|Sätze'
 };
 const keys='cta age height weight level goal mass strength loss endurance skill days minutes style auto full split gear priority push pull legs core pushTest pullTest squatTest avoid caution weeks generate mine edit delete resume week recovery replace none rest reps kg rpe rir skip draft log approve completed signin failed conflict loading wall bar lowbar bars machine dumbbell empty confirmDelete invalid hold review done suggestion sets'.split(' ');
 const copy=Object.fromEntries(Object.entries(translations).map(([language,words])=>[language,Object.fromEntries(keys.map((key,i)=>[key,words.split('|')[i]]))]));
 const t=()=>copy[data.lang]||copy.en;
 const extra={
 it:{mode:'Tipo di allenamento',calisthenics:'Calisthenics / corpo libero e zavorra',bodybuilding:'Bodybuilding',hybrid:'Ibrido',bench:'Panca piana / supporto stabile',inclineBench:'Panca inclinata',declineBench:'Panca declinata',barbell:'Bilanciere',rack:'Rack con sicurezze',cable:'Cavi',vest:'Giubbotto / cintura zavorrata',startDate:'Data del primo allenamento',schedule:'Calendario',alternate:'Giorni alterni',manual:'Giorni scelti da me',weekdays:'Scegli i giorni',cadence:'La sequenza parte dalla data scelta e continua anche nel weekend.',plan:'Scheda',new:'Nuovo programma',start:'Avvia',pause:'Pausa',resume:'Riprendi',finish:'Termina',duration:'Durata',saved:'Salvato',saving:'Salvataggio…',retry:'Riprova salvataggio',pending:'Modifiche conservate su questo dispositivo. Salvataggio nell’account non riuscito.',conflict:'L’account è stato aggiornato altrove. La copia locale è conservata: ricarica per confrontare le versioni.',localConflict:'Esiste una copia locale non sincronizzata. Scegli quale aprire; nessuna copia viene eliminata.',localCopy:'Apri copia locale',serverCopy:'Apri versione account',useLocal:'Salva la copia locale nell’account',conflictConfirm:'Sostituire i programmi nell’account con questa copia locale? Entrambe le copie restano conservate su questo dispositivo.',localFailure:'Impossibile conservare i dati sul dispositivo. Non chiudere la pagina finché non risultano salvati nell’account.',restDay:'Giorno di recupero',createDay:'Crea allenamento per questo giorno',makeRest:'Imposta giorno di recupero',restConfirm:'Rimuovere questo giorno dal calendario? La scheda e le serie inserite restano conservate.',editDay:'Modifica allenamento',dose:'Modifica serie, ripetizioni, carico e recupero',apply:'Salva modifiche',saveSession:'Salva sessione',load:'Carico previsto (kg)',replace:'Sostituisci',choose:'Scegli esercizio',allGear:'Tutte le attrezzature',equipment:'Attrezzatura richiesta',bodyweight:'Corpo libero',foundation:'Esercizio di base mantenuto per questo gruppo con l’attrezzatura scelta: aumenta il carico o sostituiscilo.',manualChoice:'Scelta manuale: adatta difficoltà e carico alle tue capacità.',noExercise:'Nessun esercizio compatibile. Modifica attrezzatura o gruppi esclusi.',noDays:'Seleziona almeno un giorno di allenamento.',finishEmpty:'Registra almeno una serie eseguita.',finishConfirm:'Terminare e salvare l’allenamento? Le serie non compilate non verranno registrate.',done:'Allenamento concluso',set:'Serie',completed:'Completato',working:'Allenamento in corso',paused:'Allenamento in pausa',available:'Disponibile',otherGear:'Attrezzatura diversa',history:'Storico',profileDraft:'Dati del nuovo programma conservati su questo dispositivo.',rest:'Recupero',stopRest:'Ferma recupero',close:'Chiudi',unavailable:'Nessuna alternativa per questo gruppo muscolare.',date:'Data',reload:'Ricarica',activeElsewhere:'Metti in pausa o termina l’altra sessione prima di avviarne una nuova.',chest:'Pettorali',shoulders:'Spalle',triceps:'Tricipiti',back:'Dorso',biceps:'Bicipiti',quads:'Quadricipiti',hamstrings:'Femorali',glutes:'Glutei',calves:'Polpacci',core:'Core',skills:'Skill'},
 en:{mode:'Training type',calisthenics:'Calisthenics / bodyweight and weighted',bodybuilding:'Bodybuilding',hybrid:'Hybrid',bench:'Flat bench / stable support',inclineBench:'Incline bench',declineBench:'Decline bench',barbell:'Barbell',rack:'Rack with safeties',cable:'Cables',vest:'Weighted vest / belt',startDate:'First workout date',schedule:'Schedule',alternate:'Every other day',manual:'My chosen weekdays',weekdays:'Choose weekdays',cadence:'The sequence starts on your selected date and continues through weekends.',plan:'Program',new:'New program',start:'Start',pause:'Pause',resume:'Resume',finish:'Finish',duration:'Duration',saved:'Saved',saving:'Saving…',retry:'Retry save',pending:'Changes kept on this device. Account save failed.',conflict:'Your account changed elsewhere. Your local copy is safe: reload to compare versions.',localConflict:'An unsynced local copy exists. Choose which one to open; neither copy is deleted.',localCopy:'Open local copy',serverCopy:'Open account version',useLocal:'Save local copy to account',conflictConfirm:'Replace account programs with this local copy? Both copies remain on this device.',localFailure:'Device storage failed. Keep this page open until your account save succeeds.',restDay:'Rest day',createDay:'Create workout for this day',makeRest:'Set as rest day',restConfirm:'Remove this day from the schedule? Its workout and entered sets are kept.',editDay:'Edit workout',dose:'Edit sets, repetitions, load and rest',apply:'Save changes',saveSession:'Save session',load:'Planned load (kg)',replace:'Replace',choose:'Choose exercise',allGear:'All equipment',equipment:'Required equipment',bodyweight:'Bodyweight',foundation:'Foundation exercise retained for this group with your equipment: add load or replace it.',manualChoice:'Manual choice: adapt difficulty and load to your ability.',noExercise:'No compatible exercise. Change equipment or excluded groups.',noDays:'Select at least one training day.',finishEmpty:'Log at least one performed set.',finishConfirm:'Finish and save this workout? Empty sets will not be logged.',done:'Workout completed',set:'Set',completed:'Completed',working:'Workout running',paused:'Workout paused',available:'Available',otherGear:'Different equipment',history:'History',profileDraft:'New program inputs kept on this device.',rest:'Rest',stopRest:'Stop rest',close:'Close',unavailable:'No alternative for this muscle group.',date:'Date',reload:'Reload',activeElsewhere:'Pause or finish the other session before starting another.',chest:'Chest',shoulders:'Shoulders',triceps:'Triceps',back:'Back',biceps:'Biceps',quads:'Quadriceps',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves',core:'Core',skills:'Skills'},
 de:{mode:'Trainingsart',calisthenics:'Calisthenics / Körpergewicht und Zusatzgewicht',bodybuilding:'Bodybuilding',hybrid:'Hybrid',bench:'Flachbank / stabile Erhöhung',inclineBench:'Schrägbank',declineBench:'Negativbank',barbell:'Langhantel',rack:'Rack mit Sicherheitsablagen',cable:'Kabelzug',vest:'Gewichtsweste / Dipgürtel',startDate:'Datum des ersten Trainings',schedule:'Kalender',alternate:'Jeden zweiten Tag',manual:'Meine gewählten Wochentage',weekdays:'Wochentage wählen',cadence:'Die Folge beginnt am gewählten Datum und läuft auch am Wochenende weiter.',plan:'Plan',new:'Neues Programm',start:'Starten',pause:'Pause',resume:'Fortsetzen',finish:'Beenden',duration:'Dauer',saved:'Gespeichert',saving:'Wird gespeichert…',retry:'Speichern wiederholen',pending:'Änderungen auf diesem Gerät gesichert. Speichern im Konto fehlgeschlagen.',conflict:'Das Konto wurde anderswo geändert. Lokale Kopie gesichert: zum Vergleich neu laden.',localConflict:'Eine nicht synchronisierte lokale Kopie ist vorhanden. Wähle eine Version; keine Kopie wird gelöscht.',localCopy:'Lokale Kopie öffnen',serverCopy:'Kontoversion öffnen',useLocal:'Lokale Kopie im Konto speichern',conflictConfirm:'Kontoprogramme durch diese lokale Kopie ersetzen? Beide Kopien bleiben auf diesem Gerät.',localFailure:'Gerätespeicher fehlgeschlagen. Seite offen lassen, bis das Konto gespeichert ist.',restDay:'Ruhetag',createDay:'Training für diesen Tag erstellen',makeRest:'Als Ruhetag festlegen',restConfirm:'Diesen Tag aus dem Kalender entfernen? Training und erfasste Sätze bleiben erhalten.',editDay:'Training bearbeiten',dose:'Sätze, Wiederholungen, Gewicht und Pause ändern',apply:'Änderungen speichern',saveSession:'Einheit speichern',load:'Geplantes Gewicht (kg)',replace:'Ersetzen',choose:'Übung wählen',allGear:'Alle Geräte',equipment:'Benötigte Ausrüstung',bodyweight:'Körpergewicht',foundation:'Grundübung für diese Muskelgruppe mit deiner Ausrüstung: Gewicht erhöhen oder ersetzen.',manualChoice:'Manuelle Auswahl: Schwierigkeit und Gewicht an dein Können anpassen.',noExercise:'Keine passende Übung. Ausrüstung oder ausgeschlossene Gruppen ändern.',noDays:'Mindestens einen Trainingstag wählen.',finishEmpty:'Erfasse mindestens einen ausgeführten Satz.',finishConfirm:'Training beenden und speichern? Leere Sätze werden nicht erfasst.',done:'Training abgeschlossen',set:'Satz',completed:'Abgeschlossen',working:'Training läuft',paused:'Training pausiert',available:'Verfügbar',otherGear:'Andere Ausrüstung',history:'Verlauf',profileDraft:'Eingaben für den neuen Plan auf diesem Gerät gesichert.',rest:'Satzpause',stopRest:'Satzpause stoppen',close:'Schließen',unavailable:'Keine Alternative für diese Muskelgruppe.',date:'Datum',reload:'Neu laden',activeElsewhere:'Andere Einheit pausieren oder beenden, bevor du eine neue startest.',chest:'Brust',shoulders:'Schultern',triceps:'Trizeps',back:'Rücken',biceps:'Bizeps',quads:'Quadrizeps',hamstrings:'Beinbeuger',glutes:'Gesäß',calves:'Waden',core:'Rumpf',skills:'Skills'}
 };
 const w=()=>extra[data.lang]||extra.en;
 const advancedFullCopy={
  it:{automatic:'4 giorni con recupero',cadence:'Quattro allenamenti ogni sette giorni. Quando due sedute cadono in giorni consecutivi, la seconda prevede meno ripetizioni o tenute più brevi.',days:'Scegli esattamente quattro giorni per il Full Body Advanced.',missing:'Manca un esercizio compatibile per uno degli otto gruppi. Controlla il tipo di allenamento, l’attrezzatura e le esclusioni.',upperChest:'Pettorale alto',posteriorChain:'Glutei e femorali',biceps:'Bicipiti'},
  en:{automatic:'4 days with recovery',cadence:'Four workouts every seven days. A workout immediately after another uses fewer repetitions or shorter holds.',days:'Choose exactly four days for Advanced Full Body.',missing:'One of the eight groups has no compatible exercise. Check the training type, equipment and exclusions.',upperChest:'Upper chest',posteriorChain:'Glutes and hamstrings',biceps:'Biceps'},
  de:{automatic:'4 Tage mit Erholung',cadence:'Vier Einheiten alle sieben Tage. Direkt aufeinanderfolgende Einheiten werden mit weniger Wiederholungen oder kürzerer Haltedauer fortgesetzt.',days:'Wähle genau vier Tage für den fortgeschrittenen Ganzkörperplan.',missing:'Für eine der acht Muskelgruppen fehlt eine passende Übung. Prüfe Trainingsart, Ausrüstung und Ausschlüsse.',upperChest:'Obere Brust',posteriorChain:'Gesäß und Beinbeuger',biceps:'Bizeps'}
 };
 const advancedText=()=>advancedFullCopy[data.lang]||advancedFullCopy.en;
 const advancedExercises=()=>window.COACH_SMART_ADVANCED_EXERCISES||[];
 const builderCatalog=()=>exerciseCatalog.concat(advancedExercises());
 const manualExercises=()=>window.COACH_SMART_REPLACEMENTS||[];
 const builderExercise=id=>exerciseById.get(id)||advancedExercises().find(x=>x.id===id)||manualExercises().find(x=>x.id===id);
 const practiceCopy={
  it:{mode:'Modalità prova',done:'Prova conclusa',finish:'Terminare e salvare questa prova?',reset:'Azzera i miei allenamenti di prova',empty:'Non ci sono allenamenti identificati come prove.',summary:(days,completed)=>`Giorni di prova: ${days}. Prove concluse: ${completed}. Saranno cancellati anche i timer e le serie di questi test. Confermi?`},
  en:{mode:'Practice mode',done:'Practice completed',finish:'Finish and save this practice workout?',reset:'Reset my practice workouts',empty:'There are no workouts marked as practice.',summary:(days,completed)=>`Practice days: ${days}. Completed practice workouts: ${completed}. This will also remove their timers and logged sets. Continue?`},
  de:{mode:'Testmodus',done:'Testtraining abgeschlossen',finish:'Dieses Testtraining beenden und speichern?',reset:'Meine Testtrainings zurücksetzen',empty:'Es gibt keine als Test markierten Trainings.',summary:(days,completed)=>`Testtage: ${days}. Abgeschlossene Testtrainings: ${completed}. Auch die zugehörigen Timer und erfassten Sätze werden gelöscht. Fortfahren?`}
 };
 const practiceText=()=>practiceCopy[data.lang]||practiceCopy.en;
 const safe=v=>escapeText(String(v??'')),endpoint='/api/smart-workout';
 const gears=['wall','bar','lowbar','bars','vest','dumbbell','barbell','bench','inclineBench','declineBench','rack','machine','cable'];
 const groups=['push','pull','legs','core','skills'];
 const label=k=>w()[k]||t()[k==='skills'?'skill':k]||k;
 const dateLabel=(p,offset=0)=>new Intl.DateTimeFormat(locale(),{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(new Date(SmartRules.effectiveDate(p,offset)+'T12:00:00Z'));
 const dayName=n=>new Intl.DateTimeFormat(locale(),{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2024,0,1+n)));
 let state=null,loading=null,activeId=null,position=null,page=0,editing=false,newId=null,replaceIndex=null,gearFilter='all',saveTimer,flushing=null,editCount=0,savedCount=0,status='',conflict=null,localChoice=false,profileDraft=null;
 const key=()=>state?.userKey?'cm-smart-v2:'+state.userKey:null;
 const current=()=>state?.programs?.find(p=>p.id===activeId);
 const pos=p=>Math.min(position??SmartRules.nextPosition(p),p.profile.weeks*7-1);
 const clone=x=>structuredClone(x);
 function localWrite(){
  try{
   if(key()&&!conflict?.local)localStorage.setItem(key(),JSON.stringify({revision:state.revision,programs:state.programs,dirty:editCount!==savedCount,localChoice,activeId,position,page,profileDraft}));
   return true;
  }catch{return false;}
 }
 function showStatus(){
  const el=$('smartStatus'),text=label(status);
  if(el)el.textContent=text;
  const retry=$('smartRetry');
  if(retry)retry.hidden=!['pending','localFailure'].includes(status);
  const feedback=document.querySelector('[data-session-save-active]');
  if(feedback&&feedback.textContent!==text)feedback.textContent=text;
 }
 function dirty(){editCount++;status=localWrite()?'saving':'localFailure';showStatus();clearTimeout(saveTimer);saveTimer=setTimeout(flush,500);}
 async function flush(){
  clearTimeout(saveTimer);if(flushing)return flushing;if(!state||editCount===savedCount||conflict||localChoice)return false;
  flushing=(async()=>{while(editCount!==savedCount){const version=editCount,programs=clone(state.programs),revision=state.revision,userKey=state.userKey;status='saving';showStatus();
   try{const response=await fetch(endpoint,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({userKey,revision,programs})});
    if(!response.ok){status=response.status===409?'conflict':'pending';if(!localWrite()&&response.status!==409)status='localFailure';
     if(response.status===409){
      const remote=await fetch(endpoint,{cache:'no-store'});
      if(remote.ok){
       const current=await remote.json();
       if(current.userKey!==userKey){location.reload();return false;}
       conflict={local:{programs:clone(state.programs)},remote:{...current,programs:current.programs.map(SmartRules.normalize)}};
       redraw();
       return false;
      }
     }
     showStatus();return false;}
    state.revision=(await response.json()).revision;savedCount=version;status='saved';localWrite();showStatus();
   }catch{status=localWrite()?'pending':'localFailure';showStatus();return false;}
  }return true;})().finally(()=>{flushing=null;});return flushing;
 }
 async function load(){
  if(loading)return loading;
  loading=(async()=>{try{const r=await fetch(endpoint,{cache:'no-store'});if(r.status===401){state='signin';return;}if(!r.ok)throw Error();
   state=await r.json();state.programs=state.programs.map(SmartRules.normalize);
   let saved;try{saved=JSON.parse(localStorage.getItem(key())||'null')}catch{}
   if(saved){activeId=saved.activeId;position=saved.position;page=saved.page||0;profileDraft=saved.profileDraft;
    if(saved.dirty){
     const recovered=saved.programs.map(SmartRules.normalize);
     if(JSON.stringify(recovered)===JSON.stringify(state.programs)){status='saved';}
     else if(saved.revision===state.revision){state.programs=recovered;localChoice=!!saved.localChoice;editCount=1;savedCount=0;status='pending';}
     else conflict={local:saved,remote:clone(state)};
    }
   }
   if(!state.programs.some(p=>p.id===activeId)){activeId=state.programs.at(-1)?.id||null;position=null;page=0;}const cur=current();if(cur){const np=SmartRules.nextPosition(cur);if(page+14<=np)page=Math.floor(np/14)*14;}
   newId=null;editing=false;localWrite();
   if(status==='pending'&&!localChoice)flush();
  }catch{state='failed';}finally{loading=null;redraw();}})();return loading;
 }
 function mount(element,progress=false){if(!state){if(progress)drawProgress();element.innerHTML=`<p>${t().loading}</p>`;load();return;}draw(element,progress);}
 function numberInput(key,value,min,max,step=1,title=label(key)){return `<label>${safe(title)}<input name="${key}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" value="${safe(value)}" required></label>`;}
 function select(key,value,opts){return `<label>${safe(label(key))}<select name="${key}">${opts.map(([v,l])=>`<option value="${v}" ${String(v)===String(value)?'selected':''}>${safe(l)}</option>`).join('')}</select></label>`;}
 function checks(key,values,selected=[],fn=label){return `<fieldset><legend>${safe(label(key))}</legend><div class="smart-options">${values.map(v=>`<label><input name="${key}" type="checkbox" value="${v}" ${selected.includes(v)?'checked':''}> ${safe(fn(v))}</label>`).join('')}</div></fieldset>`;}
 function profileForm(){const p=editing?current().profile:profileDraft||{},advanced=SmartRules.isAdvancedFull({level:p.level??data.level,style:p.style||'full'});return `<form id="smartProfile" class="panel smart-panel"><h2>${editing?t().edit:w().new}</h2><div class="smart-grid">
 ${numberInput('age',p.age,18,100)}${numberInput('height',p.height,100,250,.1)}${numberInput('weight',p.weight,30,350,.1)}
 ${select('level',p.level??data.level,tr().levels.map((x,i)=>[i,x]))}${select('goal',p.goal||'mass',['mass','strength','loss','endurance','skill'].map(x=>[x,t()[x]]))}
 ${select('mode',p.mode||'hybrid',['calisthenics','bodybuilding','hybrid'].map(x=>[x,w()[x]]))}
 <label>${w().startDate}<input type="date" name="startDate" value="${safe(editing?p.startDate:(!p.startDate||p.startDate<SmartRules.localDate()?SmartRules.localDate():p.startDate))}" required></label>
 ${select('schedule',p.schedule||'alternate',[['alternate',advanced?advancedText().automatic:w().alternate],['manual',w().manual]])}${numberInput('weeks',p.weeks??8,1,12)}${numberInput('minutes',p.minutes??45,15,180)}
 ${select('style',p.style||'full',['full','split'].map(x=>[x,t()[x]]))}</div>
 <div id="smartWeekdays" ${p.schedule==='manual'?'':'hidden'}>${checks('weekdays',[0,1,2,3,4,5,6],p.weekdays||[],dayName)}</div>
 ${checks('gear',gears,p.gear||[])}${checks('priority',groups,p.priority||[])}${checks('avoid',groups,p.avoid||[])}
 <p>${t().caution}</p><p id="smartCadence">${advanced?advancedText().cadence:w().cadence}</p><button type="submit" class="primary">${t().generate}</button></form>`;}
 function readProfile(form){const f=new FormData(form),p={};for(const k of ['age','height','weight','level','weeks','minutes'])p[k]=Number(f.get(k));for(const k of ['goal','mode','startDate','schedule','style'])p[k]=f.get(k);for(const k of ['gear','priority','avoid'])p[k]=f.getAll(k);p.weekdays=f.getAll('weekdays').map(Number);p.days=SmartRules.isAdvancedFull(p)?4:p.style==='split'?2:3;return p;}
 function calendar(p){const done=SmartRules.completed(p);return `<div class="smart-buttons"><button type="button" data-smart="page" data-offset="${Math.max(0,page-14)}" ${page===0?'disabled':''}>←</button><span>${dateLabel(p,page)}</span><button type="button" data-smart="page" data-offset="${page+14}" ${page+14>=p.profile.weeks*7?'disabled':''}>→</button></div><div class="smart-week">${Array.from({length:Math.min(14,p.profile.weeks*7-page)},(_,i)=>{const day=page+i,scheduled=p.trainingDays.includes(day);return `<button type="button" data-smart="day" data-offset="${day}" aria-pressed="${pos(p)===day}" class="${scheduled?'':'smart-rest-day'}"><strong>${safe(dateLabel(p,day))}</strong><small>${done.has(day)?'✓ '+w().completed:scheduled?w().editDay:w().restDay}</small></button>`;}).join('')}</div>`;}
 const exerciseName=id=>{const exercise=builderExercise(id);return exercise?name(exercise):id;};
 function equipment(id){const g=SmartRules.meta[id]?.gear||[];return g.length?g.map(label).join(', '):w().bodyweight;}
 const canPractice=(p,day)=>!p.runs[day]&&!p.dayDrafts[day];
 function practiceOption(p,day){
  if(p.practiceDays?.[day])return `<p>${practiceText().mode}</p>`;
  if(!canPractice(p,day))return '';
  return `<button type="button" data-smart="practice">${practiceText().mode}</button>`;
 }
 function runControls(p){const day=pos(p),run=p.runs[day],s=run?.status;return `<section class="smart-run">${practiceOption(p,day)}<p>${s==='running'?w().working:s==='paused'?w().paused:w().editDay} · ${w().duration}: <strong id="smartClock">${fmt(Math.floor(SmartRules.elapsed(run)/1000))}</strong></p><div class="smart-buttons"><button type="button" data-smart="${s==='running'?'pause':s==='paused'?'resumeRun':'start'}">${s==='running'?w().pause:s==='paused'?w().resume:w().start}</button><button type="button" data-smart="finish">${w().finish}</button><button type="button" data-smart="save">${t().draft}</button></div><div class="smart-rest-clock" ${run?.restEnd?'':'hidden'}><span>${w().rest}: <b id="smartRestClock">${fmt(Math.max(0,Math.ceil(((run?.restEnd||0)-Date.now())/1000)))}</b></span><button type="button" data-smart="stopRest">${w().stopRest}</button></div></section>`;}
 function replacementChoices(p,item){
  const session=SmartRules.daySession(p,pos(p));
  return SmartRules.alternatives(builderCatalog().concat(manualExercises()),p.profile,session,item);
 }
 function usesGear(id,gear){
  const required=SmartRules.meta[id].gear;
  return gear==='bodyweight'?!required.length:required.includes(gear);
 }
 function replacement(p,item,i){
  if(replaceIndex!==i)return '';
  const choices=replacementChoices(p,item);
  const filters=['bodyweight',...gears].filter(g=>choices.some(x=>usesGear(x.id,g)));
  const selected=filters.includes(gearFilter)?gearFilter:'all';
  const visible=selected==='all'?choices:choices.filter(x=>usesGear(x.id,selected));
  return `<section class="smart-replace">
   ${choices.length?`<label>${t().gear}<select data-replace-filter>
    <option value="all">${w().allGear}</option>
    ${filters.map(g=>`<option value="${g}" ${selected===g?'selected':''}>${safe(label(g))}</option>`).join('')}
   </select></label>
   <label>${w().choose}<select id="smartReplacement" aria-describedby="smartReplacementGear">
    ${visible.map(x=>`<option value="${x.id}">${safe(name(x))} · ${safe(equipment(x.id))}${SmartRules.meta[x.id].easy?' · '+tr().levels[0]:''}</option>`).join('')}
   </select></label>
   <p id="smartReplacementGear" aria-live="polite">${safe(w().equipment)} · ${safe(equipment(visible[0].id))}</p>
   <p>${w().manualChoice}</p>
   <button type="button" data-smart="applyReplace" data-index="${i}">${w().replace}</button>`:`<p>${w().unavailable}</p>`}
   <button type="button" data-smart="closeReplace">${w().close}</button>
  </section>`;
 }
 function exerciseView(p,item,i){const drafts=p.dayDrafts[pos(p)]||[],rows=drafts[i]||[],x=builderExercise(item.id);return `<section class="smart-exercise" data-exercise="${i}"><h3>${safe(exerciseName(item.id))}</h3><p>${advancedText()[item.slot]||label(item.muscle||SmartRules.meta[item.id]?.muscle||item.group)} · ${safe(equipment(item.id))}</p>${item.reason?`<p>${w().foundation}</p>`:''}${item.manual?`<p>${w().manualChoice}</p>`:''}
 <p>${item.sets} × ${item.target||item.min} ${item.hold?t().hold:t().reps} · ${item.kg||0} kg · ${item.rest} s</p>
 <div class="smart-buttons"><button type="button" data-smart="replace" data-index="${i}">${w().replace}</button><button type="button" data-smart="rest" data-index="${i}">${w().rest} · ${item.rest} s</button></div>${replacement(p,item,i)}
 <details><summary>${w().dose}</summary><div class="smart-grid" data-dose="${i}">${numberInput('sets',item.sets,1,10)}${numberInput('target',item.target||item.min,1,999,1,item.hold?t().hold:t().reps)}${numberInput('kg',item.kg||0,0,500,.5,w().load)}${numberInput('rest',item.rest,5,600)}</div><button type="button" data-smart="dose" data-index="${i}">${w().apply}</button></details>
 ${x?`<details><summary>${tr().demo}</summary><p>${safe(cue(x))}</p>${item.id.startsWith('smart-')?'':diagram(x)}</details>`:''}
 ${Array.from({length:item.sets},(_,j)=>{const r=rows[j]||{};return `<div class="smart-set" data-row="${i}" data-set="${j}"><strong>${w().set} ${j+1}</strong><div class="smart-grid"><label>${item.hold?t().hold:t().reps}<input data-log="reps" type="number" inputmode="numeric" min="1" max="999" value="${safe(r.reps)}"></label><label>${t().kg}<input data-log="kg" type="number" inputmode="decimal" min="0" max="500" step=".5" value="${safe(r.kg??item.kg??0)}"></label><label>${t().rpe}<input data-log="rpe" type="number" inputmode="numeric" min="1" max="10" value="${safe(r.rpe)}"></label><label>${t().rir}<input data-log="rir" type="number" inputmode="numeric" min="0" max="20" value="${safe(r.rir)}"></label></div><label><input data-log="skipped" type="checkbox" ${r.skipped?'checked':''}> ${t().skip}</label></div>`;}).join('')}
 <div class="smart-buttons"><button type="button" data-smart="save">${w().saveSession}</button><span data-session-save-status aria-live="polite"></span></div>
 </section>`;}
 function history(p){const entries=SmartRules.completedHistory(p);return entries.length?`<details><summary>${w().history} (${entries.length})</summary>${entries.reverse().map(h=>`<section><h3>${safe(new Date(h.date).toLocaleString(locale()))} · ${w().duration} ${fmt(Math.floor((h.durationMs||0)/1000))}</h3>${h.exercises.map(e=>`<p>${safe(exerciseName(e.id))}: ${e.sets.map(s=>s.skipped?t().skip:`${s.reps} × ${s.kg||0} kg`).join(' · ')}</p>`).join('')}</section>`).join('')}</details>`:'';}
 function program(p){const day=pos(p),done=SmartRules.completed(p).has(day),scheduled=p.trainingDays.includes(day);return `<section class="panel smart-panel"><h2>${t().review}</h2><p>${w().startDate}: ${dateLabel(p)} · ${t().completed}: ${typeof IntelligentProgress!=='undefined'?IntelligentProgress.completedCount(data.history,state.programs,SmartRules,[data.history.length,state.programs.reduce((sum,x)=>sum+SmartRules.completedHistory(x).length,0)]):SmartRules.completedHistory(p).length}</p>${calendar(p)}<div class="smart-buttons"><button type="button" data-smart="edit">${t().edit}</button><button type="button" data-smart="delete">${t().delete}</button></div>${(p.suggestions||[]).map((s,i)=>`<p>${t().suggestion} · ${safe(exerciseName(s.id))} · ${s.target} · ${s.rest||''} s <button type="button" data-smart="approve" data-index="${i}">${t().approve}</button></p>`).join('')}${history(p)}</section><section id="smartWorkout" class="panel smart-panel"><h2>${dateLabel(p,day)}</h2>${done?`<p>✓ ${w().done}</p>`:p.practiceDays?.[day]?.finishedAt?`<p>${practiceText().done}</p>`:!scheduled?`<p>${w().restDay}</p><button type="button" class="primary" data-smart="createDay">${w().createDay}</button>`:`${runControls(p)}${SmartRules.daySession(p,day).items.map((x,i)=>exerciseView(p,x,i)).join('')}<button type="button" data-smart="makeRest">${w().makeRest}</button>`}</section>`;}
 function drawProgress(){
  const target=$('intelligentProgress');
  if(!target)return;
  const results=IntelligentProgress.analyze(data.history,state?.programs??[],current(),SmartRules);
  IntelligentProgress.mount(target,results,data.lang,exerciseName);
 }
 function draw(el,progress=false){
  if(progress)drawProgress();
  if(!state){el.innerHTML=`<p>${t().loading}</p>`;return;}if(state==='signin'){el.innerHTML=`<a class="primary" href="/signin-with-chatgpt?return_to=%2F">${t().signin}</a>`;return;}if(state==='failed'){el.innerHTML=`<p>${t().failed}</p><button type="button" data-smart="reload">${w().reload}</button>`;el.onclick=click;return;}
  if(progress){el.innerHTML=`<section class="panel smart-panel"><h2>Smart Workout Builder</h2><button type="button" data-smart="open">${t().mine}</button></section>`;el.onclick=click;return;}
  if(conflict?.local){el.innerHTML=`<p>${w().localConflict}</p><button data-smart="localCopy">${w().localCopy}</button><button data-smart="serverCopy">${w().serverCopy}</button>`;el.onclick=click;return;}
  const p=current();el.innerHTML=`<h1>Smart Workout Builder 2.0</h1><div class="smart-buttons"><button type="button" data-smart="new" class="primary">${w().new}</button></div><div class="smart-programs">${state.programs.map((x,i)=>`<button type="button" data-smart="select" data-id="${safe(x.id)}" aria-pressed="${activeId===x.id}">${w().plan} ${i+1} · ${t()[x.profile.goal]} · ${dateLabel(x)} · ${safe(new Date(x.created).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'}))}</button>`).join('')}</div>
 <p id="smartStatus" role="status" aria-live="polite">${label(status)}</p><div class="smart-buttons"><button id="smartRetry" type="button" data-smart="save" ${['pending','localFailure'].includes(status)?'':'hidden'}>${w().retry}</button>${localChoice?`<button type="button" data-smart="useLocal">${w().useLocal}</button>`:''}</div>${newId||editing?profileForm():p?program(p):''}${p?`<button type="button" data-smart="resetPractice">${practiceText().reset}</button>`:''}`;
  el.onclick=click;el.onsubmit=submit;el.oninput=input;el.onchange=change;
 }
 function redraw(){const el=$('smartBuilder');if(el&&['smart','progress'].includes(data.view))draw(el,data.view==='progress');}
 function recordInput(target){const row=target.closest('[data-row]'),p=current();if(!row||!p||!target.dataset.log)return;const field=target.dataset.log;const value=field==='skipped'?target.checked:target.value===''?null:target.valueAsNumber;if(field!=='skipped'&&value!==null&&(!Number.isFinite(value)||!target.checkValidity()))return;const sets=(p.dayDrafts[pos(p)]??=[]),entries=(sets[Number(row.dataset.row)]??=[]),entry=(entries[Number(row.dataset.set)]??={});entry[field]=value;dirty();}
 function input(e){if(e.target.closest('#smartProfile')){if(newId){profileDraft=readProfile($('smartProfile'));localWrite();}}else recordInput(e.target);}
 function change(e){
  const form=e.target.closest('#smartProfile');
  if(form&&e.target.name==='schedule')$('smartWeekdays').hidden=e.target.value!=='manual';
  if(form&&['level','style'].includes(e.target.name)){
   const advanced=SmartRules.isAdvancedFull(readProfile(form));
   form.querySelector('[name="schedule"] option[value="alternate"]').textContent=advanced?advancedText().automatic:w().alternate;
   $('smartCadence').textContent=advanced?advancedText().cadence:w().cadence;
  }
  if(e.target.matches('[data-replace-filter]')){
   gearFilter=e.target.value;
   redraw();
  }else if(e.target.id==='smartReplacement'){
   $('smartReplacementGear').textContent=w().equipment+' · '+equipment(e.target.value);
  }else if(e.target.type==='checkbox')input(e);
 }
 function mutate(fn){const p=current();if(!p)return;position=pos(p);fn(p,position);dirty();redraw();}
 function setSession(p,day){return p.daySessions[day]??=clone(SmartRules.daySession(p,day));}
 function runningOther(p,day){return state.programs.some(x=>Object.entries(x.runs).some(([d,r])=>r.status==='running'&&(x.id!==p.id||Number(d)!==day)));}
 async function resetPractice(){
  const entries=state.programs.flatMap(p=>Object.keys(p.practiceDays||{}).map(day=>({p,day})));
  if(!entries.length){status=practiceText().empty;showStatus();return;}
  const finished=entries.filter(({p,day})=>p.practiceDays[day].finishedAt).length;
  if(!confirm(practiceText().summary(entries.length,finished)))return;
  for(const {p,day} of entries){
   delete p.practiceDays[day];
   delete p.dayDrafts[day];
   delete p.runs[day];
   if(p.archivedDrafts)p.archivedDrafts=p.archivedDrafts.filter(x=>!x.practice||x.day!==Number(day));
  }
  position=null;replaceIndex=null;
  dirty();redraw();await flush();
 }
 async function click(e){const b=e.target.closest('[data-smart]');if(!b)return;const action=b.dataset.smart,i=Number(b.dataset.index),p=current(),day=p?pos(p):null;
  if(action==='open'){open();return;}if(action==='reload'){state=null;conflict=null;load();return;}
  if(action==='localCopy'||action==='serverCopy'){const c=conflict;try{localStorage.setItem(key()+':conflict:'+Date.now(),JSON.stringify(c))}catch{status='localFailure';redraw();return;}if(action==='localCopy'){state={...c.remote,programs:c.local.programs.map(SmartRules.normalize)};localChoice=true;editCount=1;savedCount=0;}else{state=c.remote;editCount=savedCount=0;}conflict=null;status=localChoice?'pending':'';localWrite();redraw();return;}
  if(action==='useLocal'){if(!confirm(w().conflictConfirm))return;localChoice=false;dirty();await flush();return;}
  if(action==='save'){
   const feedback=b.parentElement.querySelector('[data-session-save-status]');
   if(feedback){
    const previous=document.querySelector('[data-session-save-active]');
    if(previous&&previous!==feedback){
     previous.removeAttribute('data-session-save-active');
     previous.textContent='';
    }
    feedback.setAttribute('data-session-save-active','');
    if(editCount===savedCount)status='saved';
    showStatus();
   }
   await flush();
   return;
  }
  if(action==='new'){if(newId)return;position=null;editing=false;newId=crypto.randomUUID();replaceIndex=null;localWrite();redraw();$('smartProfile')?.scrollIntoView({block:'start'});return;}
  if(action==='select'){activeId=b.dataset.id;position=null;editing=false;newId=null;replaceIndex=null;page=Math.floor(pos(current())/14)*14;localWrite();redraw();return;}
  if(action==='resetPractice'){await resetPractice();return;}
  if(!p)return;
  if(action==='practice' && p.trainingDays.includes(day) && !SmartRules.completed(p).has(day) && canPractice(p,day) && !p.practiceDays?.[day]){
   mutate((p,d)=>{(p.practiceDays??={})[d]={};});
   return;
  }
  if(action==='page'){page=Number(b.dataset.offset);localWrite();redraw();return;}
  if(action==='day'){position=Number(b.dataset.offset);replaceIndex=null;localWrite();redraw();$('smartWorkout')?.scrollIntoView({block:'start'});return;}
  if(action==='edit'){editing=true;redraw();return;}
  if(action==='delete'){if(!confirm(t().confirmDelete))return;state.programs=state.programs.filter(x=>x.id!==p.id);activeId=state.programs.at(-1)?.id||null;position=null;page=0;dirty();redraw();return;}
  if(action==='approve'){mutate(p=>{const s=p.suggestions[i],item=p.sessions[s.session]?.items.find(x=>x.id===s.id);if(item){item.target=s.target;if(s.rest)item.rest=s.rest;}p.suggestions.splice(i,1);});return;}
  if(action==='createDay'){mutate((p,d)=>{setSession(p,d);p.trainingDays=[...new Set([...p.trainingDays,d])].sort((a,b)=>a-b);});return;}
  if(action==='makeRest'){if(!confirm(w().restConfirm))return;mutate((p,d)=>{if(p.runs[d])p.runs[d]=SmartRules.transition(p.runs[d],'pause');p.trainingDays=p.trainingDays.filter(x=>x!==d);});return;}
  if(['start','pause','resumeRun'].includes(action)){if(action!=='pause'&&runningOther(p,day)){status='activeElsewhere';showStatus();return;}mutate((p,d)=>{p.runs[d]=SmartRules.transition(p.runs[d],action==='resumeRun'?'resume':action);});await flush();return;}
  if(action==='rest'){mutate((p,d)=>{p.runs[d]??={status:'paused',elapsedMs:0};p.runs[d].restEnd=Date.now()+SmartRules.daySession(p,d).items[i].rest*1000;});return;}
  if(action==='stopRest'){mutate((p,d)=>{if(p.runs[d])delete p.runs[d].restEnd;});return;}
  if(action==='replace'){replaceIndex=i;gearFilter='all';redraw();return;}if(action==='closeReplace'){replaceIndex=null;redraw();return;}
  if(action==='applyReplace'){const id=$('smartReplacement')?.value,session=SmartRules.daySession(p,day);if(!replacementChoices(p,session.items[i]).some(x=>x.id===id))return;
   mutate((p,d)=>{const session=setSession(p,d),old=session.items[i],next=SmartRules.makeItem(builderExercise(id),p.profile,old.slot);const dose=old.slot&&old.hold===next.hold?{min:old.min,max:old.max,target:old.target}:{};
    session.items[i]={...next,...dose,sets:old.sets,rest:old.rest,kg:0,manual:true};if(p.dayDrafts[d]?.[i]){(p.archivedDrafts??=[]).push({day:d,id:old.id,sets:clone(p.dayDrafts[d][i]),date:Date.now(),...(p.practiceDays?.[d]?{practice:true}:{})});p.dayDrafts[d][i]=[];}replaceIndex=null;});return;}
  if(action==='dose'){const box=b.closest('.smart-exercise').querySelector('[data-dose]'),values={};for(const field of box.querySelectorAll('input')){if(!field.reportValidity())return;values[field.name]=field.valueAsNumber;}
   mutate((p,d)=>{const item=setSession(p,d).items[i];if(values.sets<item.sets&&p.dayDrafts[d]?.[i]?.slice(values.sets).some(r=>r?.reps||r?.skipped)){(p.archivedDrafts??=[]).push({day:d,id:item.id,sets:clone(p.dayDrafts[d][i]),date:Date.now(),...(p.practiceDays?.[d]?{practice:true}:{})});}Object.assign(item,values);item.min=Math.min(item.min,item.target);item.max=Math.max(item.max,item.target);});return;}
  if(action==='finish'){
   const practice=p.practiceDays?.[day];
   if(!p.trainingDays.includes(day)||SmartRules.completed(p).has(day)||practice?.finishedAt)return;
   const session=SmartRules.daySession(p,day),draft=p.dayDrafts[day]||[];
   const logs=session.items.map((item,i)=>Array.from({length:item.sets},(_,j)=>draft[i]?.[j]).filter(x=>x&&(x.skipped||SmartRules.performed(x))));
   if(!logs.some(sets=>sets.some(SmartRules.performed))){status='finishEmpty';showStatus();return;}
   if(!confirm(practice?practiceText().finish:w().finishConfirm))return;
   mutate((p,d)=>{
    p.runs[d]=SmartRules.transition(p.runs[d],'finish');
    delete p.runs[d].restEnd;
    const date=new Date().toISOString();
    if(practice){practice.finishedAt=date;return;}
    p.suggestions=session.items.flatMap((item,i)=>{
     const suggestion=SmartRules.suggest(item,logs[i],SmartRules.completedHistory(p));
     return suggestion?[{...suggestion,session:SmartRules.sessionIndex(p,d),id:item.id}]:[];
    });
    p.history.push({id:`${p.id}:${p.cycleStart||0}:${d}`,position:d,date,durationMs:p.runs[d].elapsedMs,exercises:session.items.map((item,i)=>({id:item.id,hold:item.hold,sets:logs[i].map(s=>({...s,kg:s.kg===undefined?item.kg??0:s.kg}))}))});
   });
   await flush();
  }
 }
 async function submit(e){e.preventDefault();if(e.target.id!=='smartProfile'||(!newId&&!editing)||e.target!==$('smartProfile')||!e.target.reportValidity())return;const profile=readProfile(e.target);if(!SmartRules.validDate(profile.startDate))return;if(!editing&&profile.startDate<SmartRules.localDate())profile.startDate=SmartRules.localDate();const advanced=SmartRules.isAdvancedFull(profile);
  if(!advanced&&profile.schedule==='manual'&&!profile.weekdays.length){status='noDays';showStatus();return;}
  if(advanced&&profile.schedule==='manual'&&profile.weekdays.length!==4){status=advancedText().days;showStatus();return;}
  const sessions=SmartRules.generate(builderCatalog(),profile);
  if(!sessions.length||sessions.some(s=>!s.items.length)){status=advanced?advancedText().missing:'noExercise';showStatus();return;}
  let p=editing?current():null;
  if(editing){
   // Editing the profile changes future templates; already-created days and history stay intact.
   const recorded=[...SmartRules.completed(p),...Object.keys(p.dayDrafts).map(Number)];
   if(advanced||SmartRules.isAdvancedFull(p.profile)){
    recorded.push(...Object.keys(p.runs).map(Number));
    for(const day of new Set(recorded))setSession(p,day);
   }
   p.profile=profile;p.sessions=sessions;
   p.trainingDays=[...new Set([...SmartRules.scheduledDays(profile),...recorded])].sort((a,b)=>a-b);
  }else if(!p){p=SmartRules.normalize({schemaVersion:2,id:newId,created:Date.now(),profile,sessions,history:[],trainingDays:SmartRules.scheduledDays(profile)});state.programs.push(p);}
  activeId=p.id;position=null;page=0;editing=false;newId=null;profileDraft=null;replaceIndex=null;dirty();redraw();await flush();
 }
 // Home can show the Builder's selection without opening it or writing to storage.
 let homeRequest;
 function homeActiveDay(program){
  const completed = SmartRules.completed(program);
  return program.trainingDays.find(day => {
   const run = program.runs[day];
   return Number.isInteger(day) && day >= 0 && day < program.profile.weeks * 7 &&
    !completed.has(day) && !program.practiceDays?.[day] &&
    (run?.status === 'running' || run?.status === 'paused') &&
    (Number.isFinite(run.startedAt) || run.elapsedMs > 0 ||
     (run.status === 'running' && Number.isFinite(run.anchor)));
  });
 }
 async function homeSummary(){
  let programs, index;
  if(state?.programs && !conflict?.local){
   programs=state.programs;
   index=programs.indexOf(current());
  }else if(conflict?.local){
   throw new Error('Program selection requires conflict resolution');
  }else{
   homeRequest ??= fetch(endpoint,{cache:'no-store'}).then(response=>{
    if(response.status===401)return null;
    if(!response.ok)throw new Error('Program unavailable');
    return response.json();
   }).finally(()=>{homeRequest=null;});
   const account=await homeRequest;
   if(!account)return null;
   let saved;
   try{saved=JSON.parse(localStorage.getItem('cm-smart-v2:'+account.userKey)||'null');}catch{}
   const remote=account.programs.map(SmartRules.normalize);
   const local=saved?.dirty?saved.programs?.map(SmartRules.normalize):null;
   if(local&&saved.revision!==account.revision&&JSON.stringify(local)!==JSON.stringify(remote)){
    throw new Error('Program selection requires conflict resolution');
   }
   programs=local&&saved.revision===account.revision?local:remote;
   const selected=programs.findIndex(item=>item.id===saved?.activeId);
   index=selected>=0?selected:programs.length-1;
  }
  if(!programs.length)return null;
  if(!programs[index])index=programs.length-1;
  if(homeActiveDay(programs[index]) === undefined){
   const activeIndex=programs.findIndex(item=>homeActiveDay(item)!==undefined);
   if(activeIndex>=0)index=activeIndex;
  }
  const program=programs[index];
  const {startDate, weeks} = program.profile;
  const completed = SmartRules.completed(program);
  const today = SmartRules.localDate();
  const tomorrow = SmartRules.dateAt(today, 1);
  const scheduled = program.trainingDays
   .filter(day => Number.isInteger(day) && day >= 0 && day < weeks * 7 && !completed.has(day))
   .sort((a, b) => a - b);
  const upcoming = SmartRules.validDate(startDate)
   ? scheduled.filter(day => SmartRules.effectiveDate(program, day, today) >= today)
   : [];
  const offset = upcoming[0];
  let next = null;
  if (offset !== undefined) {
   const date = SmartRules.effectiveDate(program, offset, today);
   const relative = date === today ? 'today' : date === tomorrow ? 'tomorrow' : null;
   next = {relative, label: dateLabel(program, offset)};
  }

  const realDays = scheduled.filter(day => !program.practiceDays?.[day] && program.runs[day]?.status !== 'finished');
  const activeDay = homeActiveDay(program);
  const day = activeDay ?? upcoming.find(day => realDays.includes(day));
  const action = day === undefined ? null : {programId: program.id, day, inProgress: activeDay !== undefined};
  const name = program.name || [w().plan + ' ' + (index + 1), t()[program.profile.goal]].filter(Boolean).join(' · ');
  return {name, next, action};
 }
 async function openFromHome({programId, day}){
  if(current()&&!conflict?.local){editing=false;newId=null;replaceIndex=null;}
  open();
  if (loading) await loading;
  if (data.view !== 'smart' || conflict?.local || !state?.programs?.some(program=>program.id===programId)) return;

  activeId = programId;
  position = day;
  page = day - day % 14;
  localWrite();
  redraw();
  $('smartWorkout')?.scrollIntoView({block: 'start'});
 }
 function open(){go('smart');}
 setInterval(()=>{const p=current();if(!p)return;const run=p.runs[pos(p)],clock=$('smartClock'),rest=$('smartRestClock');if(clock)clock.textContent=fmt(Math.floor(SmartRules.elapsed(run)/1000));if(rest){const seconds=Math.max(0,Math.ceil(((run?.restEnd||0)-Date.now())/1000));rest.textContent=fmt(seconds);if(run?.restEnd&&seconds===0){delete run.restEnd;dirty();if(typeof signalRecovery==='function')signalRecovery();}}},500);
 window.addEventListener('pagehide',()=>{if(state?.programs)localWrite();});
 window.addEventListener('online',()=>{if(state?.programs)flush();});
 return {mount,open,openFromHome,homeSummary,cta:()=>t().cta,programs:()=>state?.programs??[]};
})();
