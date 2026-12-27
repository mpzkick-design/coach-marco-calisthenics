let timedWorkout;
let workoutClockAnchor;

function workoutElapsedMs(active = data.active, running = !document.hidden) {
 if (!active) return 0;
 const now = performance.now();
 if (timedWorkout !== active.startedAt) {
  timedWorkout = active.startedAt;
  workoutClockAnchor = undefined;
  const legacyElapsed = Date.now() - active.startedAt;
  active.elapsedMs ??= legacyElapsed >= 0 && legacyElapsed < 4 * 60 * 60 * 1000 ? legacyElapsed : 0;
 }
 active.elapsedMs ??= 0;
 if (workoutClockAnchor !== undefined) active.elapsedMs += now - workoutClockAnchor;
 workoutClockAnchor = running ? now : undefined;
 return active.elapsedMs;
}

function workoutDuration() {
 return Math.floor(workoutElapsedMs() / 1000);
}

const workoutCopy = {
 it:{reps:'Ripetizioni',hold:'Tenuta (s)',load:'Carico (kg)',timer:'Avvia recupero',auto:'Avvia il recupero dopo ogni serie',language:'Lingua',duration:'Durata',volume:'Volume totale (kg × rip.)',week:'Allenamenti questa settimana',streak:'Giorni consecutivi',records:'Record personali',trend:'Carico massimo per allenamento',empty:'Registra una serie con carico per vedere il grafico.',close:'Chiudi',complete:'Allenamento completato'},
 en:{reps:'Reps',hold:'Hold (s)',load:'Load (kg)',timer:'Start rest',auto:'Start rest after each set',language:'Language',duration:'Duration',volume:'Total volume (kg × reps)',week:'Workouts this week',streak:'Consecutive days',records:'Personal records',trend:'Heaviest load per workout',empty:'Log a set with a load to see the chart.',close:'Close',complete:'Workout completed'},
 de:{reps:'Wiederholungen',hold:'Halten (s)',load:'Gewicht (kg)',timer:'Pause starten',auto:'Satzpause automatisch starten',language:'Sprache',duration:'Dauer',volume:'Gesamtvolumen (kg × Wdh.)',week:'Trainings diese Woche',streak:'Tage in Folge',records:'Persönliche Rekorde',trend:'Höchstgewicht je Training',empty:'Erfasse einen Satz mit Gewicht, um den Verlauf zu sehen.',close:'Schließen',complete:'Training abgeschlossen'}
};
const workoutWords = () => workoutCopy[data.lang];

function setDefaults(exercise, index, set) {
 const key = index+'-'+set;
 const active = data.active;
 const saved = active?.setValues?.[key];
 if (saved && (saved.id===exercise.id || active.done.includes(key))) return saved;
 for (const session of data.history.slice().reverse()) {
  const matches = (session.measurements || []).filter(row=>row.id===exercise.id);
  if (matches.length) return matches.find(row=>row.set===set) || matches[0];
 }
 const hold = /\d\s*s\b/.test(exercise.r);
 return {id:exercise.id, reps:Number(exercise.r.match(/\d+/)?.[0] || 1), kg:0, hold};
}

function setRows(exercise,index) {
 const w = workoutWords();
 return Array.from({length:exercise.s}, (_,set)=>{
  const key = index+'-'+set;
  const checked = !!data.active?.done.includes(key);
  const value = setDefaults(exercise,index,set);
  const button = `<button type="button" aria-label="${escapeText(name(exercise))}, ${tr().setLabel} ${set+1}" aria-pressed="${checked}" class="set ${checked?'done':''}" ${data.active?'':'disabled'} data-set="${key}" onclick="toggleSet(${index},${set})">${checked?'✓':set+1}</button>`;
  if (!data.active) return button;
  return `<div class="set-row">${button}<label>${value.hold?w.hold:w.reps}<input id="reps-${key}" type="number" inputmode="numeric" min="1" max="9999" required value="${value.reps}" onchange="captureSet(${index},${set})"></label><label>${w.load}<input id="kg-${key}" type="number" inputmode="decimal" min="0" max="9999" step="0.01" required value="${value.kg}" onchange="captureSet(${index},${set})"></label></div>`;
 }).join('');
}

function captureSet(index,set) {
 const key = index+'-'+set;
 const reps = $('reps-'+key), kg = $('kg-'+key);
 if (!reps.reportValidity() || !kg.reportValidity()) return false;
 const exercise = getPlan()[index];
 const previous = setDefaults(exercise,index,set);
 (data.active.setValues ||= {})[key] = {
  id:data.active.setExercises?.[key] || exercise.id, set, reps:reps.valueAsNumber,
  kg:kg.valueAsNumber, hold:previous.hold
 };
 save();
 return true;
}

function workoutMeasurements() {
 return (data.active?.done || []).flatMap(key=>{
  const row = data.active.setValues?.[key];
  return row ? [row] : [];
 });
}

function workoutVolume(rows) {
 return Math.round(rows.reduce((total,row)=>total+(row.hold?0:row.kg*row.reps),0)*100)/100;
}

function showWorkoutSummary(session) {
 const w = workoutWords();
 const dialog = document.createElement('dialog');
 dialog.className = 'panel workout-summary';
 dialog.setAttribute('aria-labelledby','workout-summary-title');
 dialog.innerHTML = `<h2 id="workout-summary-title">${w.complete}</h2>
  <dl><dt>${w.duration}</dt><dd>${fmt(session.duration)}</dd>
  <dt>${tr().sets}</dt><dd>${session.sets}</dd>
  <dt>${w.volume}</dt><dd>${workoutVolume(session.measurements).toLocaleString(locale())}</dd></dl>
  <form method="dialog"><button class="primary">${w.close}</button></form>`;
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}

const workoutStopCopy = {
 it:{button:'Stop allenamento',title:'Interrompere l’allenamento?',detail:'Puoi salvare le serie completate nei Progressi.',empty:'Non hai ancora registrato serie in questa sessione.',keep:'Salva e termina',discard:'Esci senza salvare',resume:'Continua allenamento'},
 en:{button:'Stop workout',title:'Stop this workout?',detail:'You can save completed sets to Progress.',empty:'You haven’t logged any sets in this session yet.',keep:'Save and stop',discard:'Exit without saving',resume:'Continue workout'},
 de:{button:'Training stoppen',title:'Training beenden?',detail:'Du kannst abgeschlossene Sätze im Verlauf speichern.',empty:'Du hast in dieser Einheit noch keine Sätze erfasst.',keep:'Speichern und beenden',discard:'Ohne Speichern beenden',resume:'Weiter trainieren'}
};
const stopWords = () => workoutStopCopy[data.lang];

function requestWorkoutStop() {
 if (!data.active || $('workoutStopDialog')) return;
 const w = stopWords(), canSave = data.active.done.length > 0;
 const dialog = document.createElement('dialog');
 dialog.id = 'workoutStopDialog';
 dialog.className = 'panel workout-summary workout-stop-dialog';
 dialog.setAttribute('aria-labelledby','workout-stop-title');
 dialog.setAttribute('aria-describedby','workout-stop-detail');
 dialog.innerHTML = `<h2 id="workout-stop-title">${w.title}</h2>
  <p id="workout-stop-detail">${canSave?w.detail:w.empty}</p>
  <form method="dialog">
   ${canSave?`<button type="button" class="primary" data-stop="save">${w.keep}</button>`:''}
   <button type="button" class="secondary" data-stop="discard">${w.discard}</button>
   <button type="submit" class="secondary" autofocus>${w.resume}</button>
  </form><p role="status" hidden></p>`;
 dialog.addEventListener('click',event=>{
  const action = event.target.closest('[data-stop]')?.dataset.stop;
  if (!action) return;
  if (!endWorkout(action==='save',dialog)) {
   const status = dialog.querySelector('[role="status"]');
   status.textContent = tr().storageError;
   status.hidden = false;
  }
 });
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}

function endWorkout(keep,dialog) {
 const active = data.active;
 if (!active || (keep && !active.done.length)) return false;
 const next = JSON.parse(JSON.stringify(data));
 if (keep) next.history.push({
  measurements:workoutMeasurements(), exerciseLog:alternativeHistory(),
  level:data.level, day:data.day, trainingMode:data.trainingMode,
  date:new Date().toISOString(), sets:active.done.length,
  duration:workoutDuration()
 });
 next.active = null;
 delete next.sessionAlternatives;
 next.recovery = {duration:timerDuration,remaining:left,running:false,deadline:null,engaged:false};
 if (!save(next)) return false;
 data = next;
 stopTimer();
 dialog?.close();
 render();
 if (keep) showWorkoutSummary(next.history.at(-1));
 return true;
}
