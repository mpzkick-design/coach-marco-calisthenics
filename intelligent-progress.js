'use strict';

const IntelligentProgress = (() => {
  const validNumber = value => Number.isFinite(value) && value >= 0;
  const sum = values => values.reduce((total, value) => total + value, 0);
  const dateKey = (value, rules) => rules.validDate(value) ? value : rules.localDate(value);
  const weekStart = (date, rules) => rules.dateAt(date, -rules.weekday(date));

  function collect(history, programs, rules) {
    const sessions = new Map();
    const add = (key, date, exercises) => {
      if (!Number.isFinite(Date.parse(date)) || sessions.has(key)) return;
      sessions.set(key, {date, exercises});
    };

    for (const session of history) {
      const exercises = new Map();
      for (const row of session.measurements ?? []) {
        const key = JSON.stringify([row.id, row.hold]);
        if (!exercises.has(key)) exercises.set(key, {id: row.id, hold: row.hold, sets: []});
        exercises.get(key).sets.push(row);
      }
      if (session.sets > 0) {
        add(JSON.stringify(['legacy', session.date, session.level, session.day, session.trainingMode]),
          session.date, [...exercises.values()]);
      }
    }

    for (const program of programs) {
      for (const entry of rules.completedHistory(program)) {
        const identity = entry.id ?? [entry.date, entry.position];
        add(JSON.stringify(['builder', program.id, identity]), entry.date, entry.exercises);
      }
    }

    return [...sessions.values()].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  }

  function seriesOf(exercise) {
    const sets = (exercise.sets ?? []).filter(set => validNumber(set?.reps) && set.reps > 0 && !set.skipped);
    if (!exercise.id || typeof exercise.hold !== 'boolean' || !sets.length) return null;

    const loadsKnown = sets.every(set => validNumber(set.kg));
    const volume = !exercise.hold && loadsKnown && sets.some(set => set.kg > 0)
      ? sum(sets.map(set => set.kg * set.reps)) : null;
    return {
      id: exercise.id, hold: exercise.hold, sets, loadsKnown, volume,
      reps: sets.map(set => set.reps),
      loads: sets.map(set => set.kg)
    };
  }

  function comparisons(previous, current) {
    if (!previous || !previous.loadsKnown || !current.loadsKnown ||
        previous.sets.length !== current.sets.length) return [];
    // Preserve the loading pattern and keep zavorra, bodyweight and unknown loads distinct.
    const same = (a, b) => a.every((value, i) => value === b[i]);
    if (!same(previous.loads.map(Boolean), current.loads.map(Boolean))) return [];

    const results = [];
    const add = (metric, before, after) => {
      if (before > 0) results.push({metric, before, after, percent: (after - before) / before * 100});
    };
    if (same(previous.loads, current.loads)) {
      add(current.hold ? 'hold' : 'reps', sum(previous.reps), sum(current.reps));
    }
    if (same(previous.reps, current.reps) && current.loads.some(Boolean)) {
      add('load', sum(previous.loads) / current.sets.length, sum(current.loads) / current.sets.length);
    }
    if (previous.volume !== null && current.volume !== null) add('volume', previous.volume, current.volume);
    return results;
  }

  function analyze(history, programs, active, rules, today = rules.localDate()) {
    const sessions = collect(history, programs, rules);
    const exercises = new Map();
    const monday = weekStart(today, rules);
    const weeks = Array.from({length: 4}, (_, i) => ({
      date: rules.dateAt(monday, (i - 3) * 7), completed: 0, volume: null, improvements: 0
    }));
    const byWeek = new Map(weeks.map(week => [week.date, week]));
    for (const session of sessions) {
      const date = dateKey(session.date, rules);
      const week = byWeek.get(weekStart(date, rules));
      if (date > today) continue;
      if (week) week.completed++;
      const seen = new Set();
      for (const raw of session.exercises) {
        const attempt = seriesOf(raw);
        if (!attempt) continue;
        const possibleVolume = attempt.volume;
        if (week && possibleVolume !== null) week.volume = (week.volume ?? 0) + possibleVolume;
        const key = JSON.stringify([attempt.id, attempt.hold]);
        if (seen.has(key)) continue;
        seen.add(key);
        if (!exercises.has(key)) exercises.set(key, {id: attempt.id, latest: new Map(), records: new Map()});
        const item = exercises.get(key);
        // Separate each set count and loaded/unloaded pattern, including across imported legacy logs.
        const pattern = attempt.loadsKnown ? attempt.loads.map(load => Number(load > 0)).join('') : null;
        const before = pattern === null ? null : item.latest.get(pattern);
        item.comparison = comparisons(before?.attempt, attempt);
        item.date = date;
        item.previousDate = before?.date;
        item.setCount = attempt.sets.length;
        if (pattern !== null) item.latest.set(pattern, {attempt, date});
        if (week && item.comparison.some(change => change.percent > 0)) week.improvements++;

        const maxReps = Math.max(...attempt.reps);
        const maxLoad = Math.max(0, ...attempt.loads.filter(validNumber));
        const loadGroup = !attempt.loadsKnown
          ? 'unknown' : maxLoad > 0 ? 'weighted' : 'unweighted';
        const record = (metric, value, group = loadGroup) => {
          const recordKey = metric + ':' + group;
          if (value > (item.records.get(recordKey)?.value ?? 0)) {
            item.records.set(recordKey, {metric, value, date, group});
          }
        };
        record(attempt.hold ? 'hold' : 'reps', maxReps);
        record('load', maxLoad, 'weighted');
        record('volume', possibleVolume, 'weighted');
      }
    }

    const week = weeks.at(-1);
    let scheduled = null;
    let fulfilled = null;
    if (active && rules.validDate(active.profile.startDate)) {
      scheduled = new Set((active.trainingDays ?? []).filter(day => {
        if (!Number.isInteger(day) || day < 0 || day >= active.profile.weeks * 7) return false;
        const date = rules.dateAt(active.profile.startDate, day);
        return date >= monday && date < rules.dateAt(monday, 7);
      }));
      const completed = rules.completed(active);
      fulfilled = [...scheduled].filter(day => completed.has(day)).length;
    }
    return {exercises: [...exercises.values()].reverse(), weeks, week, scheduled: scheduled?.size ?? null, fulfilled};
  }

  const copy = {
    it: {weekly:'Questa settimana', scheduled:'Programmati', done:'Completati', rate:'Piano completato', volume:'Volume registrato', trend:'Ultime 4 settimane', improvements:'Miglioramenti', comparison:'Precedente → attuale', records:'I MIEI RECORD', empty:'Servono sessioni concluse con serie registrate.', comparable:'Nessuna coppia di sessioni confrontabili.', reps:'Ripetizioni', hold:'Tenuta', load:'Carico', average:'Carico medio per serie', sets:'Serie confrontate', weighted:'Con carico', unweighted:'Senza carico', unknown:'Carico sconosciuto'},
    de: {weekly:'Diese Woche', scheduled:'Geplant', done:'Abgeschlossen', rate:'Plan erfüllt', volume:'Erfasstes Volumen', trend:'Letzte 4 Wochen', improvements:'Verbesserungen', comparison:'Vorher → aktuell', records:'MEINE REKORDE', empty:'Schließe ein Training mit erfassten Sätzen ab.', comparable:'Keine vergleichbaren Trainingseinheiten vorhanden.', reps:'Wiederholungen', hold:'Haltedauer', load:'Gewicht', average:'Ø Gewicht pro Satz', sets:'Verglichene Sätze', weighted:'Mit Gewicht', unweighted:'Ohne Gewicht', unknown:'Gewicht unbekannt'},
    en: {weekly:'This week', scheduled:'Scheduled', done:'Completed', rate:'Plan completion', volume:'Logged volume', trend:'Last 4 weeks', improvements:'Improvements', comparison:'Previous → current', records:'MY RECORDS', empty:'Complete a workout with logged sets.', comparable:'No comparable pair of sessions yet.', reps:'Reps', hold:'Hold', load:'Load', average:'Average load per set', sets:'Sets compared', weighted:'With load', unweighted:'Without load', unknown:'Unknown load'}
  };
  const units = {hold:' s', load:' kg'};

  function mount(target, result, language, exerciseName) {
    const words = copy[language] ?? copy.en;
    const number = new Intl.NumberFormat(language, {maximumFractionDigits: 2});
    const shortDate = new Intl.DateTimeFormat(language, {day:'numeric', month:'short', timeZone:'UTC'});
    const recordDate = new Intl.DateTimeFormat(language, {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
    const date = (key, formatter = shortDate) => formatter.format(new Date(key + 'T12:00:00Z'));
    const format = (metric, value) => value === null ? '—' : number.format(value) +
      (metric === 'volume' ? ' kg × ' + words.reps.toLowerCase() : (units[metric] ?? ''));
    const make = (tag, text = '', className = '') => Object.assign(document.createElement(tag), {textContent:text, className});
    const panel = title => {
      const section = make('section', '', 'panel intelligent-progress');
      section.append(make('h2', title));
      return section;
    };

    const weekly = panel(words.weekly);
    const stats = make('dl', '', 'intelligent-progress-stats');
    const {week, scheduled, fulfilled} = result;
    const rate = scheduled > 0 ? number.format(fulfilled / scheduled * 100) + '% (' + fulfilled + '/' + scheduled + ')' : '—';
    for (const [label, value] of [[words.scheduled, scheduled ?? '—'], [words.done, week.completed],
      [words.rate, rate], [words.volume, format('volume', week.volume)]]) {
      const stat = make('div');
      stat.append(make('dt', label), make('dd', String(value)));
      stats.append(stat);
    }
    weekly.append(stats);
    const trend = make('details');
    trend.append(make('summary', words.trend));
    const chart = make('ul', '', 'intelligent-progress-chart');
    const max = Math.max(1, ...result.weeks.map(week => week.improvements));
    for (const week of result.weeks) {
      const row = make('li');
      const bar = make('progress');
      bar.max = max;
      bar.value = week.improvements;
      bar.setAttribute('aria-label', words.improvements);
      row.append(make('time', date(week.date)), bar, make('span', String(week.improvements)));
      chart.append(row);
    }
    trend.append(make('h3', words.improvements), chart);
    weekly.append(trend);

    const comparisons = panel(words.comparison);
    const records = panel(words.records);
    for (const item of result.exercises) {
      const name = exerciseName(item.id);
      if (item.comparison.length) {
        const group = make('details');
        group.append(make('summary', name), make('p',
          date(item.previousDate) + ' → ' + date(item.date) + ' · ' + words.sets + ' ' + item.setCount));
        const list = make('ul');
        for (const change of item.comparison) {
          const label = words[change.metric === 'load' && item.setCount > 1 ? 'average' : change.metric];
          list.append(make('li', label + ' · ' + format(change.metric, change.before) + ' → ' +
            format(change.metric, change.after) + ' (' + (change.percent > 0 ? '+' : '') + number.format(change.percent) + '%)'));
        }
        group.append(list);
        comparisons.append(group);
      }

      const group = make('details');
      const list = make('ul');
      group.append(make('summary', name));
      for (const record of item.records.values()) {
        const label = words[record.metric] + (['reps', 'hold'].includes(record.metric) ? ' · ' + words[record.group] : '');
        list.append(make('li', label + ' · ' + format(record.metric, record.value) + ' · ' + date(record.date, recordDate)));
      }
      group.append(list);
      records.append(group);
    }
    if (comparisons.childElementCount === 1) comparisons.append(make('p', result.exercises.length ? words.comparable : words.empty));
    if (records.childElementCount === 1) records.append(make('p', words.empty));
    target.replaceChildren(weekly, comparisons, records);
  }

  // Single source of truth for completed-workout counters (Progress, program, Arena).
  // floors: totals already shown elsewhere (legacy history length, per-program counts,
  // server Arena total) so the unified number never drops below what the user saw.
  function completedCount(history, programs, rules, floors = []) {
    const sessions = collect(history ?? [], programs ?? [], rules);
    const floor = Math.max(0, ...floors.filter(value => Number.isFinite(value) && value > 0));
    return Math.max(sessions.length, floor);
  }

  return {analyze, mount, collect, completedCount};
})();

if (typeof module !== 'undefined') module.exports = IntelligentProgress;
