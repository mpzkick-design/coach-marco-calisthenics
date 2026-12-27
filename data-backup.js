(function (root) {
  'use strict';

  const legacyClaimKey = 'coach-marco-nutrition-legacy-owner-v1';
  const measurementKey = 'cm-body-history-v2:guest';
  const nutritionKey = 'coachMarcoNutritionV1';
  const foodDiaryKey = 'coachMarcoFoodTrackerV1';
  const format = 'coach-marco-personal-backup';
  const limit = 32 * 1024 * 1024;
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const language = value => ['it', 'de', 'en'].includes(value);
  const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
  const number = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  const string = (value, max = 250) => typeof value === 'string' && value.length <= max;
  const list = (value, check) => Array.isArray(value) && value.every(check);
  const dict = (value, check, key = () => true) =>
    object(value) && Object.entries(value).every(([name, entry]) => key(name) && check(entry));
  const fields = (value, rules) => object(value) && Object.keys(value).every(name =>
    Object.hasOwn(rules, name) && rules[name](value[name]));
  const date = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  const instant = value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value) &&
    date(value.slice(0, 10)) && Number.isFinite(Date.parse(value));
  const revision = value => integer(value, 0, Number.MAX_SAFE_INTEGER);
  const flag = value => typeof value === 'boolean';
  const id = value => string(value, 250) && value.length > 0;
  const optional = (value, check) => value == null || check(value);

  const measurementLimits = {
    weight: [20, 400], height: [80, 250], fat: [1, 70], shoulders: [20, 300],
    chest: [20, 250], waist: [20, 250], hips: [20, 250], arm: [10, 100],
    thigh: [10, 150], calf: [10, 100], neck: [10, 100], muscle: [0, 250]
  };
  const measurement = row => object(row) && date(row.date) && instant(row.created) &&
    Object.keys(measurementLimits).some(key => row[key] != null) &&
    Object.entries(row).every(([key, value]) => ['date', 'created'].includes(key) ||
      (Object.hasOwn(measurementLimits, key) && optional(value, n => number(n, ...measurementLimits[key]))));
  const level = value => integer(value, 0, 2);
  const day = value => integer(value, 0, 1);
  const training = value => object(value) && level(value.level) && day(value.day) &&
    list(value.history, row => object(row) && level(row.level) && day(row.day) &&
      instant(row.date) && integer(row.sets, 1, Number.MAX_SAFE_INTEGER)) &&
    optional(value.active, active => object(active) &&
      list(active.done, item => typeof item === 'string' && /^\d+-\d+$/.test(item)) &&
      ['startedAt', 'elapsedMs'].every(key => optional(active[key], revision)) &&
      optional(active.setExercises, entries => dict(entries, id))) &&
    optional(value.trainingMode, mode => ['bodyweight', 'gym', 'mixed'].includes(mode)) &&
    optional(value.sessionAlternatives, session => object(session) && id(session.key) &&
      list(session.slots, slot => object(slot) && id(slot.originalId) && id(slot.currentId) &&
        list(slot.changes, object))) &&
    optional(value.profile, profile => object(profile) && level(profile.level) &&
      optional(profile.name, name => string(name, 60))) &&
    optional(value.swaps, swaps => dict(swaps, id)) &&
    optional(value.customPlans, plans => dict(plans, entries => list(entries, entry =>
      object(entry) && (id(entry.id) || integer(entry.legacy, 0, Number.MAX_SAFE_INTEGER)) &&
      optional(entry.dose, dose => fields(dose, {s: n => integer(n, 1, 3), t: n => integer(n, 15, 600), r: s => string(s, 28)}))))) &&
    (!Object.hasOwn(value, 'autoRecovery') || flag(value.autoRecovery));
  const cache = value => fields(value, {training, dirty: flag, revision}) && training(value.training);
  const food = value => fields(value, {
    id, name: string, en: string, it: string, de: string, unit: v => ['g', 'ml'].includes(v),
    barcode: string, source: string,
    micronutrientSource: value => string(value, 250) && value.trim().length > 0 && !/[\u0000-\u001f\u007f]/.test(value),
    kcal: v => optional(v, n => number(n, 0, 1e7)), p: v => optional(v, n => number(n, 0, 1e7)),
    c: v => optional(v, n => number(n, 0, 1e7)), f: v => optional(v, n => number(n, 0, 1e7)),
    micronutrients: rows => dict(rows, n => number(n, 0, 1e8), key => /^[a-z0-9-]+$/.test(key))
  }) && id(value.id) &&
    ['name', 'en', 'it', 'de'].some(key => id(value[key]));
  const unique = (rows, key) => new Set(rows.map(key)).size === rows.length;
  const diary = value => fields(value, {
    days: days => dict(days, rows => list(rows, row =>
      fields(row, {uid: id, food, grams: n => number(n, 1, 5000), meal: n => integer(n, 0, 3)}) &&
      id(row.uid) && food(row.food) && number(row.grams, 1, 5000) && integer(row.meal, 0, 3)), date),
    custom: rows => list(rows, food), favorites: rows => list(rows, id),
    targets: targets => dict(targets, n => number(n, 0, 10000), key => ['kcal', 'p', 'c', 'f'].includes(key)),
    micronutrientSupplements: days => dict(days, rows => list(rows, object), date),
    micronutrientTotals: days => dict(days, row => object(row) && row.version === 1 && list(row.rows, object), date)
  }) && unique(Object.values(value.days ?? {}).flat(), row => row.uid) &&
    unique(value.custom ?? [], food => food.id) && unique(value.favorites ?? [], id => id);
  const nutrition = value => fields(value, {
    age: string, weight: string, height: string, sex: string, activity: string,
    level: string, goal: string, lang: language, weightUpdatedAt: revision
  });
  const choice = (...values) => value => values.includes(value);
  const count = value => integer(value, 0, 1000000);
  const amount = value => number(value, 0, 1e7);
  const ids = rows => list(rows, id) && unique(rows, item => item);
  const position = key => /^\d{1,4}$/.test(key);
  const profileRules = {
    age: amount, height: amount, weight: amount, level, days: count, minutes: count,
    weeks: value => integer(value, 1, 12), startDay: value => integer(value, 0, 6),
    startDate: date, goal: choice('mass', 'strength', 'loss', 'endurance', 'skill'),
    mode: choice('calisthenics', 'bodybuilding', 'hybrid'), style: choice('full', 'split'),
    schedule: choice('alternate', 'manual'), gear: ids, priority: ids, avoid: ids,
    weekdays: rows => list(rows, value => integer(value, 0, 6)) && unique(rows, value => value)
  };
  const exercise = row => fields(row, {
    id, group: id, muscle: id, sets: n => integer(n, 1, 10), min: count, max: count,
    target: count, rest: n => integer(n, 0, 600), hold: flag, kg: amount, slot: id, reason: id, manual: flag
  }) && id(row.id) && integer(row.sets, 1, 10) && count(row.target);
  const session = row => fields(row, {day: count, items: rows => list(rows, exercise)}) && Array.isArray(row.items);
  const loggedSet = row => fields(row, {
    reps: n => optional(n, amount), kg: n => optional(n, amount),
    rpe: n => optional(n, v => number(v, 0, 10)), rir: n => optional(n, amount), skipped: flag
  });
  const sets = rows => list(rows, row => row === null || loggedSet(row));
  const draft = rows => list(rows, row => row === null || sets(row));
  const completedExercise = row => fields(row, {id, hold: flag, sets}) && id(row.id) && Array.isArray(row.sets);
  const completed = row => fields(row, {
    id, position: count, date: value => date(value) || instant(value),
    durationMs: revision, exercises: rows => list(rows, completedExercise), practice: flag
  }) && (date(row.date) || instant(row.date)) && Array.isArray(row.exercises);
  const run = row => fields(row, {
    status: choice('running', 'paused', 'finished'), anchor: v => optional(v, revision),
    startedAt: revision, elapsedMs: revision, restEnd: revision
  }) && typeof row.status === 'string';
  const program = value => fields(value, {
    id, profile: row => fields(row, profileRules), schemaVersion: choice(1, 2),
    created: value => revision(value) || instant(value), sessions: rows => list(rows, session),
    history: rows => list(rows, completed) && unique(rows.filter(row => row.id), row => row.id),
    cycleStart: count, trainingDays: rows => list(rows, count) && unique(rows, value => value),
    dayDrafts: rows => dict(rows, draft, position), daySessions: rows => dict(rows, session, position),
    runs: rows => dict(rows, run, position), draft,
    practiceDays: rows => dict(rows, row => fields(row, {finishedAt: instant}), position),
    suggestions: rows => list(rows, row => fields(row, {id, rest: count, target: count, session: count})),
    archivedDrafts: rows => list(rows, row => fields(row, {day: count, id, sets, date: revision, practice: flag}))
  }) && id(value.id) && object(value.profile) && revision(value.profile.weeks) &&
    Array.isArray(value.sessions) && value.sessions.length > 0 && Array.isArray(value.history);
  const programs = value => list(value, program) && value.length <= 20 &&
    new Set(value.map(entry => entry.id)).size === value.length;
  const builder = value => fields(value, {
    revision, programs, dirty: flag, localChoice: flag, activeId: value => optional(value, id),
    position: value => optional(value, count), page: count,
    profileDraft: value => optional(value, row => fields(row, {...profileRules, weeks: count}))
  }) && revision(value.revision) && programs(value.programs) && flag(value.dirty);
  const local = new Map([
    ['coach-marco-language', language], ['coachMarcoLang', language],
    ['coach-marco-biomechanics-language-v1', language],
    ['coach-marco-biomechanics-review-v1', rows => list(rows, id)],
    [nutritionKey, nutrition], [foodDiaryKey, diary],
    ['coach-marco-levels-v1', value => object(value) && (language(value.lang) || training(value))],
    ['coach-marco-levels-v2:guest', cache], [measurementKey, rows => list(rows, measurement)]
  ]);
  const guestKeys = new Set(['coach-marco-levels-v1', 'coach-marco-levels-v2:guest', 'cm-body-history-v2:guest']);
  const rawKeys = new Set(['coach-marco-language', 'coachMarcoLang', 'coach-marco-biomechanics-language-v1']);
  for (const base of ['coach-marco-show-muscle-labels-v1', 'coach-marco-approved-muscle-names-v1']) {
    for (const suffix of ['', '-en', '-de']) {
      const key = base + suffix;
      local.set(key, value => value === 'true' || value === 'false');
      rawKeys.add(key);
    }
  }

  const privateKeys = new Set([
    '__proto__', 'constructor', 'prototype', 'password', 'token', 'accesstoken',
    'refreshtoken', 'sessiontoken', 'sessionid', 'authorization', 'cookie', 'apikey',
    'paymentmethod', 'cardnumber', 'subscriptionid', 'transactionid'
  ]);

  function safeTree(value) {
    const stack = [[value, 0]];
    let remaining = 1000000;
    while (stack.length) {
      const [item, depth] = stack.pop();
      if (--remaining < 0 || depth > 40) return false;
      if (typeof item === 'number' && !Number.isFinite(item)) return false;
      if (!item || typeof item !== 'object') continue;
      for (const [key, child] of Object.entries(item)) {
        if (privateKeys.has(key.toLowerCase().replace(/[- ]/g, ''))) return false;
        stack.push([child, depth + 1]);
      }
    }
    return true;
  }

  const scoped = (key, owner) => key + ':profile:' + (owner === null ? 'guest' : 'user:' + owner);

  const syncPrefix = owner => 'coach-marco-nutrition-sync:' + owner + ':';
  const hash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
  const syncMetadata = value => fields(value,{
    revision, hash, pending: item => fields(item,{
      hash, operationId: id => typeof id === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
    }) && hash(item.hash) && typeof item.operationId === 'string'
  });

  function rule(key, owner) {
    if (key === scoped(foodDiaryKey, owner)) return diary;
    if (key === scoped(nutritionKey, owner)) return nutrition;
    if (owner === null) return local.get(key);
    if (key.startsWith(syncPrefix(owner))) {
      const suffix = key.slice(syncPrefix(owner).length);
      if (suffix === 'diary' || suffix === 'profile') return syncMetadata;
      const match = /^(diary|profile):archive:([a-f0-9]{64})$/.exec(suffix);
      return match ? (match[1] === 'diary' ? diary : nutrition) : undefined;
    }
    if (guestKeys.has(key)) return undefined;
    if (key === 'coach-marco-levels-v2:user:' + owner) return cache;
    const smart = 'cm-smart-v2:' + owner;
    if (key === smart) return builder;
    if (key.startsWith(smart + ':conflict:') && /^\d+$/.test(key.slice(smart.length + 10))) {
      return value => fields(value, {
        local: item => object(item) && programs(item.programs),
        remote: item => object(item) && programs(item.programs) && item.userKey === owner && revision(item.revision)
      }) && object(value.local) && object(value.remote);
    }
    return local.get(key);
  }

  function parseJson(text) {
    const value = JSON.parse(text);
    const tokens = /"(?:[^"\\]|\\[\s\S])*"\s*:?|[{}\[\]]/g;
    const stack = [];
    for (const match of text.matchAll(tokens)) {
      const token = match[0];
      if (token === '{') stack.push(new Set());
      else if (token === '[') stack.push(null);
      else if (token === '}' || token === ']') stack.pop();
      else if (token.endsWith(':')) {
        const key = JSON.parse(token.slice(0, -1));
        const keys = stack.at(-1);
        if (!keys || keys.has(key)) throw Error('invalid');
        keys.add(key);
      }
    }
    return value;
  }

  function unpack(key, raw) {
    return rawKeys.has(key) ? raw : parseJson(raw);
  }

  function decode(text) {
    if (typeof text !== 'string' || text.length > limit) throw Error('invalid');
    const backup = parseJson(text);
    if (!safeTree(backup) || !object(backup) || Object.keys(backup).length !== 6 ||
        backup.format !== format || backup.schemaVersion !== 1 || !instant(backup.exportedAt) ||
        !(backup.owner === null || id(backup.owner)) || !object(backup.device) ||
        !(backup.owner === null ? backup.account === null : validAccount(backup.account))) throw Error('invalid');
    if (backup.owner === null && [foodDiaryKey, nutritionKey].some(key =>
      Object.hasOwn(backup.device, key) && Object.hasOwn(backup.device, scoped(key, null)))) throw Error('invalid');
    for (const [key, raw] of Object.entries(backup.device)) {
      const check = rule(key, backup.owner);
      if (typeof raw !== 'string' || !check) throw Error('invalid');
      const value = unpack(key, raw);
      if (!safeTree(value) || !check(value)) throw Error('invalid');
    }
    return backup;
  }

  function proteinGoal(value) {
    if (!fields(value, {
      mode: choice('auto', 'custom'), goal: choice('maintenance', 'gain', 'loss', 'wellness'),
      activity: choice('1.2', '1.375', '1.55', '1.725'), followGoal: flag, followActivity: flag,
      age: n => integer(n, 18, 100), weight: n => number(n, 25, 300), grams: n => number(n, 1, 1000)
    }) || !['mode', 'goal', 'activity', 'followGoal', 'followActivity'].every(key => Object.hasOwn(value, key))) return false;
    return value.mode === 'auto'
      ? Object.hasOwn(value, 'age') && Object.hasOwn(value, 'weight') && !Object.hasOwn(value, 'grams')
      : Object.hasOwn(value, 'grams') && !Object.hasOwn(value, 'age') && !Object.hasOwn(value, 'weight');
  }

  function validAccount(value) {
    return object(value) && Object.keys(value).every(key =>
      ['training', 'measurements', 'programs', 'proteinGoal', 'nutrition'].includes(key)) &&
      Object.hasOwn(value, 'training') && optional(value.training, training) &&
      list(value.measurements, measurement) && programs(value.programs) &&
      Object.hasOwn(value, 'proteinGoal') && optional(value.proteinGoal, proteinGoal) &&
      (!Object.hasOwn(value, 'nutrition') || (fields(value.nutrition, {
        diary: entry => entry === null || diary(entry),
        profile: entry => entry === null || nutrition(entry)
      }) && Object.hasOwn(value.nutrition, 'diary') && Object.hasOwn(value.nutrition, 'profile')));
  }

  async function read(path, guest = false) {
    const response = await fetch(path, {cache: 'no-store'});
    if (guest && response.status === 401) return {userKey: null};
    if (!response.ok) throw Error('unavailable');
    return response.json();
  }

  async function identity() {
    const value = await read('/api/account/training', true);
    if (!(value.userKey === null || id(value.userKey))) throw Error('unavailable');
    return value;
  }

  async function exportBackup(storage) {
    const start = await identity();
    let account = null;
    if (start.userKey !== null) {
      const [body, smart, protein, cloudDiary, cloudProfile] = await Promise.all([
        read('/api/account/measurements'), read('/api/smart-workout'), read('/api/nutrition/protein-goal'),
        read('/api/account/nutrition?dataset=diary'), read('/api/account/nutrition?dataset=profile')
      ]);
      if ([body, smart, cloudDiary, cloudProfile].some(value => value.userKey !== start.userKey)) throw Error('identity');
      const snapshot = value => {
        if (value.payload === null) return null;
        if (typeof value.payload !== 'string') throw Error('invalid');
        return parseJson(value.payload);
      };
      account = {
        training: start.training, measurements: body.records, programs: smart.programs,
        proteinGoal: protein.settings, nutrition: {diary: snapshot(cloudDiary), profile: snapshot(cloudProfile)}
      };
    }
    if ((await identity()).userKey !== start.userKey) throw Error('identity');

    const device = {};
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key && rule(key, start.userKey) && key !== foodDiaryKey && key !== nutritionKey) device[key] = storage.getItem(key);
    }
    const backup = {format, schemaVersion: 1, exportedAt: new Date().toISOString(), owner: start.userKey, device, account};
    const text = JSON.stringify(backup, null, 2);
    decode(text);
    if (new Blob([text]).size > limit) throw Error('invalid');
    return text;
  }

  function mergeRows(existing, incoming, identify) {
    const value = [...existing];
    const known = new Map(existing.map(row => [identify(row), row]));
    const counts = {missing: 0, present: 0, conflicts: 0};
    for (const row of incoming) {
      const key = identify(row);
      if (known.has(key)) {
        counts[canonical(known.get(key)) === canonical(row) ? 'present' : 'conflicts']++;
      } else {
        value.push(row);
        known.set(key, row);
        counts.missing++;
      }
    }
    return {value, counts};
  }

  const datedMeals = days => Object.entries(days ?? {}).flatMap(([date, rows]) =>
    rows.map(row => ({date, row})));

  function mergeDiary(existing, incoming) {
    const originalMeals = datedMeals(existing.days);
    const meals = mergeRows(originalMeals, datedMeals(incoming.days), entry => entry.row.uid);
    const foods = mergeRows(existing.custom ?? [], incoming.custom ?? [], row => row.id);
    const favorites = mergeRows(existing.favorites ?? [], incoming.favorites ?? [], id => id);
    const days = Object.fromEntries(Object.entries(existing.days ?? {}).map(([date, rows]) => [date, [...rows]]));
    for (const {date, row} of meals.value.slice(originalMeals.length)) (days[date] ??= []).push(row);
    return {
      value: {...existing, days, custom: foods.value, favorites: favorites.value},
      counts: [meals.counts, foods.counts, favorites.counts]
    };
  }

  // V121 guest records did not persist a UUID. Creation time distinguishes
  // separate entries on the same day while making repeated imports idempotent.
  const measurementId = row => row.date + ':' + new Date(row.created).toISOString();

  function canonical(value) {
    return JSON.stringify(value, (_key, item) => object(item)
      ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]]))
      : item);
  }

  function preview(backup, owner, storage) {
    if (backup.owner !== owner) throw Error('identity');
    const add = [];
    const keep = [];
    const archive = [];
    let diaryCounts;
    let measurements;
    for (const [sourceKey, raw] of Object.entries(backup.device)) {
      const legacyNutrition = sourceKey === foodDiaryKey || sourceKey === nutritionKey;
      const key = legacyNutrition && owner === null ? scoped(sourceKey, owner) : sourceKey;
      // Account caches may contain pending writes. Restoring them would trigger
      // an implicit server update in the existing training and Builder clients.
      if ((legacyNutrition && owner !== null) || key.startsWith('cm-smart-v2:') || key.startsWith('coach-marco-levels-v2:user:') || (owner !== null && key.startsWith(syncPrefix(owner)))) archive.push(key);
      else {
        const previous = storage.getItem(key);
        if (key === scoped(foodDiaryKey, owner) && previous !== null) {
          const existing = JSON.parse(previous);
          if (!safeTree(existing) || !diary(existing)) throw Error('invalid');
          const merged = mergeDiary(existing, JSON.parse(raw));
          diaryCounts = merged.counts;
          if (diaryCounts.some(count => count.missing)) add.push([key, JSON.stringify(merged.value), previous]);
          else keep.push(key);
        } else if (key === measurementKey) {
          const existing = previous === null ? [] : JSON.parse(previous);
          if (!list(existing, measurement)) throw Error('invalid');
          const merged = mergeRows(existing, JSON.parse(raw), measurementId);
          measurements = merged.counts;
          if (measurements.missing) add.push([key, JSON.stringify(merged.value), previous]);
          else keep.push(key);
        } else if (previous === null) {
          if (key === scoped(foodDiaryKey, owner)) diaryCounts = mergeDiary({}, JSON.parse(raw)).counts;
          add.push([key, raw]);
        }
        else keep.push(key);
      }
    }
    return {add, keep, archive, diaryCounts, measurements};
  }

  function previewLegacyNutrition(storage, owner) {
    const ownerClaim = JSON.stringify(owner);
    const claim = storage.getItem(legacyClaimKey);
    if (claim !== null && claim !== ownerClaim) throw Error('identity');
    const source = [foodDiaryKey, nutritionKey].map(key => storage.getItem(key));
    const device = {};
    [foodDiaryKey, nutritionKey].forEach((key, index) => {
      const raw = source[index];
      if (raw === null) return;
      const value = unpack(key, raw);
      if (!safeTree(value) || !local.get(key)(value)) throw Error('invalid');
      device[scoped(key, owner)] = raw;
    });
    const plan = preview({owner, device}, owner, storage);
    const diaryDestination = scoped(foodDiaryKey, owner);
    const current = storage.getItem(diaryDestination);
    if (source[0] !== null && current !== null) {
      const existing = unpack(foodDiaryKey, current);
      const incoming = unpack(foodDiaryKey, source[0]);
      const change = plan.add.find(([key]) => key === diaryDestination);
      const merged = change ? unpack(foodDiaryKey, change[1]) : {...existing};
      const targetFields = ['targets', 'micronutrientTotals'];
      for (const field of targetFields) {
        if (incoming[field]) merged[field] = {...incoming[field], ...existing[field]};
      }
      if (incoming.micronutrientSupplements) {
        const supplements = mergeRows(datedMeals(existing.micronutrientSupplements), datedMeals(incoming.micronutrientSupplements),
          entry => entry.row.uid ?? canonical(entry));
        merged.micronutrientSupplements = {};
        for (const {date, row} of supplements.value) (merged.micronutrientSupplements[date] ??= []).push(row);
      }
      const extras = targetFields.concat('micronutrientSupplements');
      plan.diaryDetails = extras.some(field => canonical(existing[field]) !== canonical(merged[field]));
      if (change || plan.diaryDetails) {
        if (change) change[1] = JSON.stringify(merged);
        else plan.add.push([diaryDestination, JSON.stringify(merged), current]);
      }
    }
    const nutritionDestination = scoped(nutritionKey, owner);
    plan.profile = source[1] === null ? 'absent' : plan.add.some(([key]) => key === nutritionDestination) ? 'add' : 'keep';
    if (plan.add.length && claim === null) plan.add.unshift([legacyClaimKey, ownerClaim]);
    return {...plan, source};
  }

  function apply(storage, plan) {
    for (const [key, , previous = null] of plan.add) {
      if (storage.getItem(key) !== previous) throw Error('changed');
    }
    const written = [];
    try {
      for (const [key, raw, previous = null] of plan.add) {
        if (storage.getItem(key) !== previous) throw Error('changed');
        storage.setItem(key, raw);
        written.push([key, raw, previous]);
      }
    } catch (error) {
      for (const [key, raw, previous] of written.reverse()) {
        if (storage.getItem(key) !== raw) continue;
        if (previous === null) storage.removeItem(key);
        else storage.setItem(key, previous);
      }
      throw error;
    }
  }

  const journalKey = owner => 'coach-marco-restore-journal:' + (owner === null ? 'guest' : 'user:' + owner);

  function recover(storage, owner) {
    const key = journalKey(owner);
    const raw = storage.getItem(key);
    if (raw === null) return false;
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries) || !unique(entries, row => row?.[0])) throw Error('recovery');
    for (const entry of entries) {
      if (!Array.isArray(entry) || entry.length !== 3) throw Error('recovery');
      const [target, next, previous] = entry;
      if (target === legacyClaimKey && previous === null && next === JSON.stringify(owner)) continue;
      const check = typeof target === 'string' && rule(target, owner);
      if (!check || target === foodDiaryKey || target === nutritionKey ||
          target.startsWith('cm-smart-v2:') || target.startsWith('coach-marco-levels-v2:user:') ||
          (owner !== null && target.startsWith(syncPrefix(owner))) ||
          ![next, ...(previous === null ? [] : [previous])].every(value =>
            typeof value === 'string' && safeTree(unpack(target, value)) && check(unpack(target, value)))) throw Error('recovery');
    }
    for (const [target, next, previous] of entries.reverse()) {
      if (storage.getItem(target) !== next) continue;
      if (previous === null) storage.removeItem(target);
      else storage.setItem(target, previous);
    }
    storage.removeItem(key);
    return true;
  }

  function applyWithJournal(storage, owner, plan) {
    const key = journalKey(owner);
    if (storage.getItem(key) !== null) throw Error('recovery');
    storage.setItem(key, JSON.stringify(plan.add.map(([target, next, previous = null]) => [target, next, previous])));
    try {
      apply(storage, plan);
      storage.removeItem(key);
    } catch (error) {
      recover(storage, owner);
      throw error;
    }
  }

  const api = {decode, preview, apply, recover, applyWithJournal, exportBackup, previewLegacyNutrition};
  if (typeof module !== 'undefined') module.exports = api;
  else root.CoachBackup = {...api, mount, mountLegacyNutrition};

  async function mountLegacyNutrition(container, lang, expectedOwner) {
    const storage = localStorage;
    try {
      if (![foodDiaryKey, nutritionKey].some(key => storage.getItem(key) !== null)) return;
      const claim = storage.getItem(legacyClaimKey);
      if (claim !== null && claim !== JSON.stringify(expectedOwner)) return;
    } catch { return; }

    const copy = {
      it: ['Recupera i dati precedenti', 'Su un dispositivo condiviso i dati precedenti potrebbero appartenere a un’altra persona. Continua solo se sai che sono tuoi.', 'Confermo che questi dati mi appartengono', 'Mostra anteprima', 'Conferma recupero', 'Annulla', 'Pasti', 'Alimenti personalizzati', 'Preferiti', 'da aggiungere / già presenti / conflitti', 'Profilo precedente da recuperare.', 'Il profilo attuale sarà conservato.', 'Recupera anche i dati nutrizionali mancanti.', 'Non ci sono dati mancanti da recuperare.', 'Recupero interrotto. Verifica il profilo e lo spazio disponibile, poi riapri la pagina.'],
      de: ['Frühere Daten wiederherstellen', 'Auf einem gemeinsam benutzten Gerät können frühere Daten jemand anderem gehören. Fahre nur fort, wenn es deine Daten sind.', 'Ich bestätige, dass diese Daten mir gehören', 'Vorschau anzeigen', 'Wiederherstellung bestätigen', 'Abbrechen', 'Mahlzeiten', 'Eigene Lebensmittel', 'Favoriten', 'neu / bereits vorhanden / Konflikte', 'Früheres Profil wird wiederhergestellt.', 'Das aktuelle Profil bleibt erhalten.', 'Fehlende Nährwertdaten werden ergänzt.', 'Keine fehlenden Daten zur Wiederherstellung.', 'Wiederherstellung unterbrochen. Prüfe das Profil und den Speicherplatz und öffne die Seite erneut.'],
      en: ['Recover previous data', 'On a shared device, previous data may belong to someone else. Continue only if you know it is yours.', 'I confirm that this data belongs to me', 'Show preview', 'Confirm recovery', 'Cancel', 'Meals', 'Custom foods', 'Favorites', 'to add / already present / conflicts', 'Previous profile will be recovered.', 'The current profile will be kept.', 'Missing nutrition data will also be recovered.', 'There is no missing data to recover.', 'Recovery stopped. Check the profile and available storage, then reopen this page.']
    }[lang] ?? [];
    const element = (tag, text = '') => Object.assign(document.createElement(tag), {textContent: text});
    const button = text => Object.assign(element('button', text), {type: 'button'});
    const open = button(copy[0]), next = button(copy[3]), cancel = button(copy[5]);
    const dialog = element('dialog');
    dialog.className = 'panel';
    const question = element('label');
    const check = Object.assign(element('input'), {type: 'checkbox'});
    question.append(check, ' ' + copy[2]);
    const summary = element('div');
    const status = element('p');
    status.setAttribute('role', 'status');
    dialog.append(element('h2', copy[0]), element('p', copy[1]), question, summary, next, cancel, status);
    container.prepend(open, dialog);
    let approved;
    open.onclick = () => {
      approved = null;
      summary.replaceChildren();
      status.textContent = '';
      check.checked = false;
      question.hidden = false;
      next.disabled = true;
      next.textContent = copy[3];
      dialog.showModal();
    };
    check.onchange = () => { next.disabled = !check.checked; };
    cancel.onclick = () => dialog.close();
    next.onclick = async () => {
      next.disabled = cancel.disabled = true;
      try {
        const execute = async () => {
          const {userKey} = await identity();
          if (!dialog.open || userKey !== expectedOwner) throw Error('identity');
          const plan = previewLegacyNutrition(storage, userKey);
          if (!approved) {
            approved = plan;
            const lines = [element('p', copy[9])];
            (plan.diaryCounts ?? []).forEach((counts, index) =>
              lines.push(element('p', copy[6 + index] + ' · ' + Object.values(counts).join(' / '))));
            if (plan.profile !== 'absent') lines.push(element('p', copy[plan.profile === 'add' ? 10 : 11]));
            if (plan.diaryDetails) lines.push(element('p', copy[12]));
            if (!plan.add.length) lines.push(element('p', copy[13]));
            summary.replaceChildren(...lines);
            question.hidden = true;
            next.textContent = copy[4];
            return;
          }
          if (JSON.stringify(plan) !== JSON.stringify(approved) || !plan.add.length ||
              storage.getItem(journalKey(userKey)) !== null) throw Error('changed');
          applyWithJournal(storage, userKey, plan);
          location.reload();
        };
        if (approved) {
          if (!navigator.locks?.request) throw Error('recovery');
          await navigator.locks.request('coach-marco-data-restore', execute);
        } else await execute();
      } catch {
        status.textContent = copy[14];
        approved = null;
        question.hidden = false;
        check.checked = false;
        next.textContent = copy[3];
        summary.replaceChildren();
      } finally {
        cancel.disabled = false;
        next.disabled = approved ? !approved.add.length : !check.checked;
      }
    };
  }

  function mount(container, lang) {
    const labels = {
      it: ['I miei dati', 'Esporta i miei dati', 'Ripristina i miei dati', 'Conferma ripristino', 'Annulla', 'File non valido o dati non disponibili.', 'Il file appartiene a un altro profilo.', 'Ripristino non completato. I dati esistenti sono stati conservati.', 'Dati del dispositivo', 'Dati del conto nel file, solo per consultazione', 'Dati da ripristinare', 'Dati esistenti da conservare', 'Dati conservati nel file, ripristino non disponibile', 'Il file contiene dati personali. Conservalo in un luogo sicuro.', 'Nessun dato da ripristinare.', 'Profilo ospite', 'Stesso conto'],
      de: ['Meine Daten', 'Meine Daten exportieren', 'Meine Daten wiederherstellen', 'Wiederherstellung bestätigen', 'Abbrechen', 'Ungültige Datei oder Daten nicht verfügbar.', 'Die Datei gehört zu einem anderen Profil.', 'Wiederherstellung fehlgeschlagen. Bestehende Daten wurden beibehalten.', 'Gerätedaten', 'Kontodaten in der Datei zur Ansicht', 'Wiederherzustellende Daten', 'Beizubehaltende Daten', 'Daten verbleiben in der Datei, Wiederherstellung nicht verfügbar', 'Die Datei enthält persönliche Daten. Bewahre sie sicher auf.', 'Keine Daten zur Wiederherstellung.', 'Gastprofil', 'Dasselbe Konto'],
      en: ['My data', 'Export my data', 'Restore my data', 'Confirm restore', 'Cancel', 'Invalid file or data unavailable.', 'This file belongs to a different profile.', 'Restore did not complete. Existing data was preserved.', 'Device data', 'Account data in file for reference', 'Data to restore', 'Existing data kept', 'Data kept in file, restore unavailable', 'This file contains personal data. Store it securely.', 'No data to restore.', 'Guest profile', 'Same account']
    }[lang] || [];
    const make = (tag, text) => Object.assign(document.createElement(tag), {textContent: text});
    const button = text => Object.assign(make('button', text), {type: 'button'});
    const panel = make('section', '');
    panel.className = 'panel';
    const download = button(labels[1]);
    const choose = button(labels[2]);
    const file = Object.assign(document.createElement('input'), {type: 'file', accept: '.json,application/json', hidden: true});
    const status = make('p', '');
    status.setAttribute('role', 'status');
    const dialog = make('dialog', '');
    dialog.className = 'panel';
    const details = make('div', '');
    const confirm = button(labels[3]);
    const cancel = button(labels[4]);
    dialog.append(make('h2', labels[2]), details, confirm, cancel);
    panel.append(make('h2', labels[0]), make('p', labels[13]), download, choose, file, status, dialog);
    container.append(panel);
    let candidate;
    let displayed;
    const report = error => { status.textContent = labels[error.message === 'identity' ? 6 : 5]; };
    const lock = callback => navigator.locks?.request
      ? navigator.locks.request('coach-marco-data-restore', callback) : callback();
    if (navigator.locks?.request) {
      void lock(async () => recover(localStorage, (await identity()).userKey)).catch(() => {});
    }
    download.onclick = async () => {
      download.disabled = true;
      status.textContent = '';
      try {
        const text = await exportBackup(localStorage);
        const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
        const link = Object.assign(document.createElement('a'), {href: url, download: 'coach-marco-' + new Date().toISOString().slice(0, 10) + '.json'});
        panel.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (error) { report(error); }
      finally { download.disabled = false; }
    };
    choose.onclick = () => file.click();
    cancel.onclick = () => dialog.close();
    dialog.addEventListener('close', () => { candidate = displayed = null; });
    file.onchange = async () => {
      const selected = file.files[0];
      file.value = '';
      if (!selected) return;
      choose.disabled = true;
      status.textContent = '';
      try {
        if (!selected.size || selected.size > limit) throw Error('invalid');
        candidate = decode(await selected.text());
        displayed = preview(candidate, (await identity()).userKey, localStorage);
        const categories = {
          it: ['Allenamenti e cronologia', 'Misure corporee', 'Diario alimentare', 'Profilo nutrizionale', 'Programmi Smart Builder', 'Preferenze'],
          de: ['Training und Verlauf', 'Körpermaße', 'Ernährungstagebuch', 'Ernährungsprofil', 'Smart-Builder-Pläne', 'Einstellungen'],
          en: ['Workouts and history', 'Body measurements', 'Food diary', 'Nutrition profile', 'Smart Builder programs', 'Preferences']
        }[lang];
        const category = key => categories[
          key.startsWith('coach-marco-levels') ? 0 : key.startsWith('cm-body-history') ? 1 :
          key.startsWith(foodDiaryKey) ? 2 : key.startsWith(nutritionKey) ? 3 :
          key.startsWith('cm-smart-v2:') ? 4 : 5
        ];
        const describe = (label, keys) => {
          const section = make('div', '');
          section.append(make('p', labels[label] + ' (' + keys.length + ')'));
          if (keys.length) {
            const entries = make('ul', '');
            for (const name of new Set(keys.map(category))) entries.append(make('li', name));
            section.append(entries);
          }
          return section;
        };
        details.replaceChildren(
          make('p', new Date(candidate.exportedAt).toLocaleString(lang) + ' · ' + labels[candidate.owner === null ? 15 : 16]),
          describe(10, displayed.add.map(([key]) => key)), describe(11, displayed.keep), describe(12, displayed.archive)
        );
        const countCopy = {
          it: ['Pasti', 'Alimenti personalizzati', 'Preferiti', 'Misure', 'da aggiungere', 'già presenti', 'conflitti (dati locali conservati)'],
          de: ['Mahlzeiten', 'Eigene Lebensmittel', 'Favoriten', 'Körpermaße', 'hinzufügen', 'bereits vorhanden', 'Konflikte (Gerätedaten bleiben erhalten)'],
          en: ['Meals', 'Custom foods', 'Favorites', 'Measurements', 'to add', 'already present', 'conflicts (device data kept)']
        }[lang];
        const counts = make('ul', '');
        [...(displayed.diaryCounts ?? [null, null, null]), displayed.measurements].forEach((count, index) => {
          if (count) counts.append(make('li', countCopy[index] + ' — ' +
            Object.values(count).map((value, i) => value + ' ' + countCopy[i + 4]).join(', ')));
        });
        if (counts.childElementCount) details.append(counts);
        if (candidate.account) details.append(make('p', labels[9] + ' (' + candidate.account.measurements.length + ' / ' + candidate.account.programs.length + ')'));
        if (!displayed.add.length) details.append(make('p', labels[14]));
        confirm.disabled = !displayed.add.length;
        dialog.showModal();
      } catch (error) { report(error); }
      finally { choose.disabled = false; }
    };
    confirm.onclick = async () => {
      const selected = candidate;
      const approved = displayed;
      confirm.disabled = cancel.disabled = true;
      try {
        await lock(async () => {
          const owner = (await identity()).userKey;
          if (!dialog.open || candidate !== selected) return;
          const current = preview(selected, owner, localStorage);
          if (JSON.stringify(current) !== JSON.stringify(approved)) throw Error('changed');
          if (localStorage.getItem(journalKey(owner)) !== null) throw Error('recovery');
          if (current.add.length === 1) apply(localStorage, current);
          else if (navigator.locks?.request) applyWithJournal(localStorage, owner, current);
          else throw Error('recovery');
          location.reload();
        });
      } catch (error) {
        dialog.close();
        if (error.message === 'identity') report(error);
        else status.textContent = labels[7];
      } finally { confirm.disabled = cancel.disabled = false; }
    };
  }
})(globalThis);
