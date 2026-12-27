(async () => {
  'use strict';
if(window.CoachNutritionStorage && !await window.CoachNutritionStorage.ready)return;
const nutritionStorage=window.CoachNutritionStorage || localStorage;

  // Practical bands for healthy adults, based on the EFSA, DGE and ISSN references linked in Nutrition.
  // Columns follow the existing profile activity levels, from sedentary to very active.
  const bands = {
    wellness:     [[0.83, 1.0], [0.83, 1.1], [1.0, 1.2], [1.2, 1.4]],
    maintenance: [[0.83, 1.0], [1.0, 1.2], [1.2, 1.4], [1.4, 1.6]],
    gain:        [[1.0, 1.2],  [1.2, 1.4], [1.4, 1.8], [1.6, 2.0]],
    loss:        [[1.0, 1.2],  [1.2, 1.4], [1.2, 1.6], [1.4, 1.8]]
  };
  const activities = ['1.2', '1.375', '1.55', '1.725'];
  const inRange = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;

  function calculate({age, weight, goal, activity, mode, grams}) {
    if (inRange(age, 1, 17)) return null;
    if (mode === 'custom') return inRange(grams, 1, 1000) ? {target: grams} : null;
    if (!Number.isInteger(age) || !inRange(age, 18, 100) || !inRange(weight, 25, 300)) return null;
    const coefficients = bands[goal]?.[activities.indexOf(activity)];
    if (!coefficients) return null;
    const [lowFactor, highFactor] = coefficients.map(n => Math.max(n, age >= 65 ? 1 : 0));
    return {
      low: Math.round(weight * lowFactor),
      high: Math.round(weight * highFactor),
      target: Math.round(weight * (lowFactor + highFactor) / 2)
    };
  }

  const copy = {
    it: {
      title: 'Calcolatore proteico', intro: 'Stima orientativa per adulti sani, calcolata per kg di peso. Il traguardo è il valore centrale dell’intervallo.',
      edit: 'Modifica età e peso nel profilo', age: 'anni', goal: 'Obiettivo', activity: 'Attività',
      goals: {maintenance: 'Mantenimento', gain: 'Massa muscolare', loss: 'Dimagrimento', wellness: 'Benessere'},
      levels: ['Sedentaria', 'Leggera', 'Moderata', 'Elevata'], profile: 'Usa il profilo', custom: 'Usa un obiettivo personalizzato',
      medical: 'In caso di problemi renali o altre esigenze mediche, attiva l’obiettivo personalizzato e inserisci il valore concordato con un professionista sanitario.',
      manual: 'Obiettivo concordato (g al giorno)', missing: 'Inserisci un’età tra 18 e 100 anni e un peso tra 25 e 300 kg nel profilo.',
      minor: 'Il calcolatore è riservato agli adulti.', enter: 'Inserisci l’obiettivo giornaliero concordato con il professionista.',
      save: 'Salva obiettivo', saved: 'Obiettivo salvato.', loading: 'Caricamento obiettivo…', saving: 'Salvataggio…',
      readError: 'Impossibile caricare l’obiettivo.', writeError: 'Salvataggio non riuscito. Riprova.',
      conflict: 'L’obiettivo è stato modificato in un’altra sessione. Rivedi i valori e salva di nuovo.', retry: 'Riprova',
      range: 'Intervallo indicativo', target: 'Obiettivo giornaliero', consumed: 'Registrate', remaining: 'Mancanti',
      reached: 'Raggiunto', week: 'Riepilogo settimanale', average: 'Media dei giorni con registrazioni', noEntries: 'Nessuna registrazione'
    },
    de: {
      title: 'Eiweißrechner', intro: 'Richtwert für gesunde Erwachsene pro kg Körpergewicht. Das Tagesziel entspricht der Mitte des Bereichs.',
      edit: 'Alter und Gewicht im Profil ändern', age: 'Jahre', goal: 'Ziel', activity: 'Aktivität',
      goals: {maintenance: 'Gewicht halten', gain: 'Muskelaufbau', loss: 'Abnehmen', wellness: 'Wohlbefinden'},
      levels: ['Überwiegend sitzend', 'Leicht aktiv', 'Mäßig aktiv', 'Sehr aktiv'], profile: 'Profil verwenden', custom: 'Individuelles Ziel verwenden',
      medical: 'Bei einer Nierenerkrankung oder anderen medizinischen Anforderungen aktiviere das individuelle Ziel und gib den mit einer medizinischen Fachkraft vereinbarten Wert ein.',
      manual: 'Vereinbartes Ziel (g pro Tag)', missing: 'Gib im Profil ein Alter von 18 bis 100 Jahren und ein Gewicht von 25 bis 300 kg ein.',
      minor: 'Der Rechner ist für Erwachsene vorgesehen.', enter: 'Gib das mit deiner Fachkraft vereinbarte Tagesziel ein.',
      save: 'Ziel speichern', saved: 'Ziel gespeichert.', loading: 'Ziel wird geladen…', saving: 'Wird gespeichert…',
      readError: 'Ziel konnte nicht geladen werden.', writeError: 'Speichern fehlgeschlagen. Versuche es erneut.',
      conflict: 'Das Ziel wurde in einer anderen Sitzung geändert. Prüfe die Werte und speichere erneut.', retry: 'Erneut versuchen',
      range: 'Richtbereich', target: 'Tagesziel', consumed: 'Erfasst', remaining: 'Noch offen',
      reached: 'Erreicht', week: 'Wochenübersicht', average: 'Durchschnitt der Tage mit Einträgen', noEntries: 'Keine Einträge'
    },
    en: {
      title: 'Protein calculator', intro: 'An estimate per kg of body weight for healthy adults. The daily target is the midpoint of the range.',
      edit: 'Edit age and weight in your profile', age: 'years', goal: 'Goal', activity: 'Activity',
      goals: {maintenance: 'Maintenance', gain: 'Build muscle', loss: 'Weight loss', wellness: 'Wellbeing'},
      levels: ['Sedentary', 'Light', 'Moderate', 'High'], profile: 'Use profile', custom: 'Use a personal target',
      medical: 'If you have kidney disease or other medical needs, switch to a personal target and enter the amount agreed with your healthcare professional.',
      manual: 'Agreed target (g per day)', missing: 'Enter an age from 18 to 100 and a weight from 25 to 300 kg in your profile.',
      minor: 'The calculator is for adults.', enter: 'Enter the daily target agreed with your healthcare professional.',
      save: 'Save target', saved: 'Target saved.', loading: 'Loading target…', saving: 'Saving…',
      readError: 'Could not load the target.', writeError: 'Could not save. Try again.',
      conflict: 'The target changed in another session. Review your values and save again.', retry: 'Try again',
      range: 'Estimated range', target: 'Daily target', consumed: 'Logged', remaining: 'Remaining',
      reached: 'Reached', week: 'Weekly summary', average: 'Average on days with entries', noEntries: 'No entries'
    }
  };

  const panel = document.getElementById('proteinCalculator');
  if (!panel) return;
  const form = panel.querySelector('form');
  const fields = form.elements;
  const byId = id => document.getElementById(id);
  const endpoint = '/api/nutrition/protein-goal';
  let diary = null;
  let revision = 0;
  let savedAt = 0;
  let stored = null;
  let ready = false;
  let busy = false;
  let dirty = false;
  let message = 'loading';
  const editedProfile = new Set();
  function readLocal(key) {
    try { return JSON.parse((key === 'coachMarcoNutritionV1' ? nutritionStorage : localStorage).getItem(key)); } catch { return null; }
  }

  const localProfile = readLocal('coachMarcoNutritionV1') || {};
  const bodyHistoryKey = 'cm-measurements-changed';

  async function latestBodyWeight() {
    const response = await fetch('/api/account/measurements', {cache: 'no-store'});
    const rows = response.status === 401 ? readLocal('cm-body-history-v2:guest') :
      response.ok ? (await response.json()).records : null;
    if (!Array.isArray(rows)) return null;
    const today = new Date().toLocaleDateString('sv-SE');
    return rows.filter(row => typeof row?.date === 'string' && row.date <= today && inRange(row.weight, 25, 300))
      .sort((a, b) => b.date.localeCompare(a.date) || String(b.created || '').localeCompare(String(a.created || '')))[0] ?? null;
  }

  let bodyWeight = null;

  function profileValue(id) {
    const value = byId(id).value;
    if (editedProfile.has(id)) return value === '' ? null : Number(value);
    if (id === 'weight' && bodyWeight && (value === '' || Date.parse(bodyWeight.created) > Number(localProfile.weightUpdatedAt || 0))) {
      return bodyWeight.weight;
    }
    if (value !== '') return Number(value);
    return stored?.[id] ?? null;
  }

  function profileChoice(id) {
    return editedProfile.has(id) || localProfile[id] || !stored?.[id] ? byId(id).value : stored[id];
  }

  function selection() {
    return {
      age: profileValue('age'), weight: profileValue('weight'),
      activity: fields.activity.value || profileChoice('activity'),
      goal: fields.goal.value || profileChoice('goal'),
      mode: fields.custom.checked ? 'custom' : 'auto',
      grams: fields.grams.valueAsNumber
    };
  }

  function recommendation() {
    return ready ? calculate(selection()) : null;
  }

  function renderDiary() {
    const lang = byId('language').value;
    const t = copy[lang];
    const fmt = n => n.toLocaleString(lang, {maximumFractionDigits: 1});
    const amount = n => fmt(n) + ' g';
    const target = recommendation()?.target;
    const totals = panel.querySelector('#proteinDaily');
    const week = panel.querySelector('#proteinWeek');
    totals.hidden = week.hidden = !diary || inRange(profileValue('age'), 1, 17);
    if (totals.hidden) return;
    const {date, daily, localDay} = diary;
    const logged = daily(date) ?? 0;
    const dateText = new Intl.DateTimeFormat(lang, {day: 'numeric', month: 'short', weekday: 'short'});
    const chosen = new Date(date + 'T12:00:00');
    totals.replaceChildren();
    const line = document.createElement('p');
    const percent = target ? Math.round(logged / target * 100) : null;
    line.textContent = [
      dateText.format(chosen), t.consumed + ' ' + amount(logged),
      ...(target ? [t.remaining + ' ' + amount(Math.max(0, target - logged)), t.reached + ' ' + fmt(percent) + '%'] : [])
    ].join(' · ');
    totals.append(line);
    if (target) {
      const progress = document.createElement('progress');
      progress.max = 100;
      progress.value = Math.min(100, percent);
      progress.setAttribute('aria-label', t.reached);
      totals.append(progress);
    }
    week.querySelector('summary').textContent = t.week;
    const values = [];
    const rows = week.querySelector('ul');
    rows.replaceChildren();
    for (let offset = 6; offset >= 0; offset--) {
      const day = new Date(chosen);
      day.setDate(day.getDate() - offset);
      const value = daily(localDay(day));
      if (value !== null) values.push(value);
      const row = document.createElement('li');
      const label = document.createElement('span');
      const grams = document.createElement('strong');
      label.textContent = dateText.format(day);
      grams.textContent = value === null ? '—' : amount(value);
      row.append(label, grams);
      rows.append(row);
    }
    week.querySelector('p').textContent = values.length
      ? t.average + ' · ' + amount(values.reduce((sum, n) => sum + n, 0) / values.length)
      : t.noEntries;
  }

  function render() {
    const lang = byId('language').value;
    const t = copy[lang];
    const profile = selection();
    const result = recommendation();
    const minor = inRange(profile.age, 1, 17);
    const fmt = n => n.toLocaleString(lang, {maximumFractionDigits: 1});
    panel.querySelectorAll('[data-protein-text]').forEach(node => {
      node.textContent = t[node.dataset.proteinText];
    });
    const profileText = [
      Number.isFinite(profile.age) ? fmt(profile.age) + ' ' + t.age : '',
      Number.isFinite(profile.weight) ? fmt(profile.weight) + ' kg' : ''
    ].filter(Boolean);
    panel.querySelector('#proteinProfileStatus').textContent = profileText.join(' · ');
    for (const [name, labels] of [['goal', Object.values(t.goals)], ['activity', t.levels]]) {
      const current = name === 'goal' ? t.goals[profileChoice('goal')] : labels[activities.indexOf(profileChoice('activity'))];
      fields[name].options[0].textContent = t.profile + (current ? ' · ' + current : '');
      labels.forEach((label, index) => { fields[name].options[index + 1].textContent = label; });
    }
    form.hidden = !ready || minor;
    panel.querySelector('#proteinOptions').hidden = fields.custom.checked;
    panel.querySelector('#proteinManual').hidden = !fields.custom.checked;
    fields.grams.disabled = !fields.custom.checked;
    fields.saveGoal.disabled = busy || !result;
    panel.querySelector('#proteinRetry').hidden = message !== 'readError';
    panel.querySelector('#proteinStatus').textContent = t[message] || '';
    panel.querySelector('#proteinEstimate').textContent = minor ? t.minor : !ready ? '' : result
      ? [result.low == null ? '' : t.range + ' · ' + fmt(result.low) + '–' + fmt(result.high) + ' g',
        t.target + ' · ' + fmt(result.target) + ' g'].filter(Boolean).join(' | ')
      : fields.custom.checked ? t.enter : t.missing;
    renderDiary();
  }

  function refresh() {
    render();
    window.dispatchEvent(new Event('coach-protein-change'));
  }

  async function readGoal() {
    const response = await fetch(endpoint, {cache: 'no-store'});
    if (!response.ok) throw Error('read');
    const data = await response.json();
    if (!Number.isSafeInteger(data?.revision) || !('settings' in data)) throw Error('read');
    return data;
  }

  async function loadGoal() {
    message = 'loading';
    render();
    try {
      const [data, weight] = await Promise.all([readGoal(), latestBodyWeight().catch(() => null)]);
      bodyWeight = weight;
      revision = data.revision;
      savedAt = Date.parse(data.updatedAt) || 0;
      stored = data.settings;
      fields.goal.value = !stored?.followGoal ? stored?.goal ?? '' : '';
      fields.activity.value = !stored?.followActivity ? stored?.activity ?? '' : '';
      fields.custom.checked = stored?.mode === 'custom';
      fields.grams.value = stored?.grams ?? '';
      ready = true;
      message = '';
    } catch {
      message = 'readError';
    }
    refresh();
    if (bodyWeight && Date.parse(bodyWeight.created) > savedAt && !editedProfile.has('weight') && stored?.mode === 'auto' &&
        profileValue('weight') === bodyWeight.weight && bodyWeight.weight !== stored.weight) saveProfileChange();
  }

  async function saveGoal() {
    if (busy || !recommendation()) return;
    const {mode, age, weight, grams, goal, activity} = selection();
    const settings = {
      mode, goal, activity, followGoal: fields.goal.value === '', followActivity: fields.activity.value === '',
      ...(mode === 'auto' ? {age, weight} : {grams})
    };
    busy = true;
    message = 'saving';
    render();
    for (const control of [fields.goal, fields.activity, fields.custom, fields.grams]) control.disabled = true;
    try {
      const response = await fetch(endpoint, {
        method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({revision, settings})
      });
      if (response.status === 409) {
        const latest = await readGoal();
        revision = latest.revision;
        stored = latest.settings;
        dirty = true;
        message = 'conflict';
      } else {
        if (!response.ok) throw Error('write');
        revision = (await response.json()).revision;
        stored = settings;
        dirty = false;
        message = 'saved';
      }
    } catch {
      dirty = true;
      message = 'writeError';
    } finally {
      busy = false;
      for (const control of [fields.goal, fields.activity, fields.custom]) control.disabled = false;
      refresh();
    }
    saveProfileChange();
  }

  function saveProfileChange() {
    if (dirty || busy || stored?.mode !== 'auto' || !recommendation()) return;
    const {age, weight, goal, activity} = selection();
    if (age !== stored.age || weight !== stored.weight || goal !== stored.goal || activity !== stored.activity) void saveGoal();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    void saveGoal();
  });
  form.addEventListener('input', () => {
    dirty = true;
    message = '';
    refresh();
  });
  for (const id of ['age', 'weight', 'activity', 'goal']) {
    byId(id).addEventListener('input', () => {
      editedProfile.add(id);
      refresh();
    });
    byId(id).addEventListener('change', () => {
      editedProfile.add(id);
      refresh();
      saveProfileChange();
    });
  }
  async function refreshBodyWeight() {
    try { bodyWeight = await latestBodyWeight(); }
    catch { bodyWeight = null; }
    localProfile.weightUpdatedAt = readLocal('coachMarcoNutritionV1')?.weightUpdatedAt;
    refresh();
    if (bodyWeight && Date.parse(bodyWeight.created) > savedAt && !editedProfile.has('weight') &&
        stored?.mode === 'auto' && profileValue('weight') === bodyWeight.weight &&
        bodyWeight.weight !== stored.weight) saveProfileChange();
  }
  window.addEventListener('storage', event => {
    if (event.key === bodyHistoryKey) void refreshBodyWeight();
  });
  byId('language').addEventListener('change', render);
  window.addEventListener('message', event => {
    if (event.origin === location.origin && event.data?.kind === 'coach-language') render();
  });
  panel.querySelector('#proteinRetry').addEventListener('click', loadGoal);
  window.CoachProtein = {
    recommendation,
    updateDiary(context) {
      diary = context;
      renderDiary();
    }
  };
  void loadGoal();
})();
