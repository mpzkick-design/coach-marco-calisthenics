const test = require('node:test');
const assert = require('node:assert/strict');
const {decode, preview, apply, recover, applyWithJournal, exportBackup, previewLegacyNutrition} = require('../data-backup.js');

function storage(values = {}, rejected) {
  const entries = new Map(Object.entries(values));
  return {
    get length() { return entries.size; },
    key: index => [...entries.keys()][index],
    getItem: key => entries.get(key) ?? null,
    setItem(key, value) {
      if (key === rejected) throw Error('quota');
      entries.set(key, value);
    },
    removeItem: key => entries.delete(key)
  };
}

const lang = 'coach-marco-language';
const legacyDiary = 'coachMarcoFoodTrackerV1';
const diary = legacyDiary + ':profile:guest';
const training = 'coach-marco-levels-v2:guest';
const body = 'cm-body-history-v2:guest';
const data = {
  [lang]: 'it',
  [diary]: JSON.stringify({days: {'2026-11-21': [{
    uid: 'food-entry', grams: 125, meal: 0, food: {id: 'egg', en: 'Egg', p: 12}
  }]}, favorites: ['egg'], custom: [], targets: {kcal: 2000}}),
  [training]: JSON.stringify({dirty: false, training: {
    level: 1, day: 0, history: [{date: '2026-11-20T12:00:00.000Z', level: 1, day: 0, sets: 5}],
    active: {done: ['0-0'], startedAt: 1795176000000}, profile: {name: 'Marco', level: 1}
  }}),
  [body]: JSON.stringify([{date: '2026-11-20', created: '2026-11-20T12:00:00.000Z', shoulders: 120}])
};

test('guest export and restore round-trip keeps existing entries and excludes account and billing state', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: 401}));
  const snapshot = decode(await exportBackup(storage({...data, cm_pending_purchase: 'transaction',
    'cm-smart-v2:someone-else': 'private'})));
  assert.deepEqual(snapshot.device, data);
  const target = storage({[lang]: 'de'});
  const plan = preview(snapshot, null, target);
  assert.deepEqual(plan.keep, [lang]);
  assert.equal(target.getItem(diary), null);
  apply(target, plan);
  assert.equal(target.getItem(lang), 'de');
  for (const key of [diary, training, body]) assert.equal(target.getItem(key), data[key]);
  assert.equal(preview(snapshot, null, target).add.length, 0);
  assert.throws(() => preview(snapshot, 'other', target), /identity/);
});

test('invalid keys, schema, measurements, training and nested properties are rejected', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: 401}));
  const valid = decode(await exportBackup(storage(data)));
  for (const update of [
    {schemaVersion: 2},
    {device: {cm_pending_purchase: 'purchase'}},
    {device: {[body]: '[{"date":"2026-02-31","created":"2026-11-20T12:00:00Z","weight":78}]'}},
    {device: {[training]: '{"training":{"level":0,"day":0,"history":[],"active":{"done":["invalid"]}},"dirty":false}'}},
    {device: {[diary]: '{"days":{},"__proto__":{}}'}}
  ]) assert.throws(() => decode(JSON.stringify({...valid, ...update})), /invalid/);
});

test('failed writes and stale previews leave the original keys intact', () => {
  const add = [[training, data[training]], [diary, data[diary]]];
  const target = storage({[lang]: 'de'}, diary);
  assert.throws(() => apply(target, {add}), /quota/);
  assert.equal(target.getItem(training), null);
  assert.equal(target.getItem(lang), 'de');
  const changed = storage({[diary]: 'new'});
  assert.throws(() => apply(changed, {add}), /changed/);
  assert.equal(changed.getItem(training), null);
  assert.equal(changed.getItem(diary), 'new');
});

test('account export reads its cloud records and keeps pending account writes out of restore', async t => {
  const owner = 'account-a';
  const cache = 'cm-smart-v2:' + owner;
  const replies = {
    '/api/account/training': {userKey: owner, training: null},
    '/api/account/measurements': {userKey: owner, records: JSON.parse(data[body])},
    '/api/smart-workout': {userKey: owner, programs: []},
    '/api/nutrition/protein-goal': {settings: null},
    '/api/account/nutrition?dataset=diary': {userKey: owner, payload: data[diary]},
    '/api/account/nutrition?dataset=profile': {userKey: owner, payload: '{"goal":"mass"}'}
  };
  t.mock.method(globalThis, 'fetch', async path => Response.json(replies[path]));
  const sync = 'coach-marco-nutrition-sync:' + owner + ':diary';
  const archived = sync + ':archive:' + 'a'.repeat(64);
  const other = sync.replace(owner, 'account-b');
  const metadata = JSON.stringify({revision: 1,hash:'b'.repeat(64)});
  const snapshot = decode(await exportBackup(storage({...data, [cache]: '{"programs":[],"dirty":true,"revision":0}',
    [sync]:metadata,[archived]:data[diary],[other]:metadata})));
  assert.equal(snapshot.account.measurements.length, 1);
  assert.deepEqual(snapshot.account.nutrition.diary, JSON.parse(data[diary]));
  assert.deepEqual(snapshot.account.nutrition.profile, {goal: 'mass'});
  assert.equal(snapshot.device[body], undefined);
  assert.equal(snapshot.device[training], undefined);
  assert.equal(snapshot.device[sync],metadata);
  assert.equal(snapshot.device[archived],data[diary]);
  assert.equal(snapshot.device[other],undefined);
  assert.deepEqual(preview(snapshot, owner, storage()).archive, [cache,sync,archived]);
  assert.throws(() => preview(snapshot, 'account-b', storage()), /identity/);
  replies['/api/smart-workout'].userKey = 'account-b';
  await assert.rejects(exportBackup(storage()), /identity/);
});

test('profile shows restore preview and cancellation leaves browser storage untouched', async () => {
  const fs = require('node:fs');
  const {JSDOM} = require('jsdom');
  const dom = new JSDOM('<main></main>', {url: 'https://coach.example', runScripts: 'outside-only'});
  const {window} = dom;
  try {
    const source = fs.readFileSync(require.resolve('../data-backup.js'), 'utf8');
    window.eval(source);
    window.fetch = async () => new Response(null, {status: 401});
    const container = window.document.querySelector('main');
    window.CoachBackup.mount(container, 'it');
    const dialog = container.querySelector('dialog');
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event('close')); };
    const text = JSON.stringify({
      format: 'coach-marco-personal-backup', schemaVersion: 1, exportedAt: '2026-11-21T08:00:00Z',
      owner: null, account: null, device: data
    });
    const input = container.querySelector('input');
    Object.defineProperty(input, 'files', {value: [{size: text.length, text: async () => text}]});
    await input.onchange();
    assert.equal(dialog.open, true);
    assert.match(dialog.textContent, /Misure corporee/);
    assert.match(dialog.textContent, /Diario alimentare/);
    assert.equal(window.localStorage.length, 0);
    dialog.querySelectorAll('button')[1].click();
    assert.equal(dialog.open, false);
    assert.equal(window.localStorage.length, 0);
  } finally {
    window.close();
  }
});

test('diary restore adds missing meals, preserves conflicting local versions and is repeatable', () => {
  const date = '2026-11-21';
  const original = JSON.parse(data[diary]);
  const meal = original.days[date][0];
  const newMeal = {...meal, uid: 'missing'};
  const conflicting = {...meal, grams: 200};
  const originalRaw = JSON.stringify({...original, days: {[date]: [meal, {...meal, uid: 'local'}]}});
  const target = storage({[diary]: originalRaw});
  const snapshot = {owner: null, device: {[diary]: JSON.stringify({days: {
    [date]: [{meal: meal.meal, grams: meal.grams, uid: meal.uid, food: meal.food}, newMeal],
    '2026-11-20': [conflicting]
  }})}};
  const plan = preview(snapshot, null, target);
  assert.deepEqual(plan.diaryCounts[0], {missing: 1, present: 1, conflicts: 1});
  assert.equal(target.getItem(diary), originalRaw);
  apply(target, plan);
  const restored = JSON.parse(target.getItem(diary));
  assert.deepEqual(restored.days[date], [meal, {...meal, uid: 'local'}, newMeal]);
  assert.deepEqual(restored.targets, original.targets);
  assert.equal(preview(snapshot, null, target).add.length, 0);
});

test('diary merge is rolled back if another write fails and refuses a stale preview', () => {
  const old = JSON.stringify({days: {}, favorites: ['egg']});
  const backup = {owner: null, device: {[diary]: data[diary], [lang]: 'it'}};
  const target = storage({[diary]: old}, lang);
  const plan = preview(backup, null, target);
  assert.throws(() => apply(target, plan), /quota/);
  assert.equal(target.getItem(diary), old);
  assert.equal(target.getItem(lang), null);
  const changed = JSON.stringify({days: {}, favorites: ['banana']});
  target.setItem(diary, changed);
  assert.throws(() => apply(target, plan), /changed/);
  assert.equal(target.getItem(diary), changed);
});

test('legacy guest backups merge custom foods and favorites with existing nutrition data', () => {
  const existing = {custom: [{id: 'food-a', name: 'Local'}], favorites: ['food-a'],
    targets: {p: 140}, micronutrientTotals: {'2026-11-21': {version: 1, rows: []}}};
  const incoming = {custom: [{id: 'food-a', name: 'Other'}, {id: 'food-b', name: 'New'}],
    favorites: ['food-a', 'food-b'], targets: {p: 100}};
  const target = storage({[diary]: JSON.stringify(existing), [legacyDiary]: '{"favorites":["raw"]}'});
  const snapshot = decode(JSON.stringify({format: 'coach-marco-personal-backup', schemaVersion: 1,
    exportedAt: '2026-11-21T12:00:00Z', owner: null, account: null,
    device: {[legacyDiary]: JSON.stringify(incoming)}}));
  const plan = preview(snapshot, null, target);
  assert.deepEqual(plan.diaryCounts.slice(1), [
    {missing: 1, present: 0, conflicts: 1}, {missing: 1, present: 1, conflicts: 0}
  ]);
  apply(target, plan);
  const result = JSON.parse(target.getItem(diary));
  assert.deepEqual(result.custom, [existing.custom[0], incoming.custom[1]]);
  assert.deepEqual(result.favorites, incoming.favorites);
  assert.deepEqual(result.targets, existing.targets);
  assert.deepEqual(result.micronutrientTotals, existing.micronutrientTotals);
  assert.equal(target.getItem(legacyDiary), '{"favorites":["raw"]}');
  assert.equal(preview(snapshot, null, target).add.length, 0);
});

test('empty measurement history recovers distinct same-day entries and reports conflicts', () => {
  const [first] = JSON.parse(data[body]);
  const next = {...first, created: '2026-11-20T13:00:00Z', shoulders: 121};
  const snapshot = {owner: null, device: {[body]: JSON.stringify([first, next])}};
  const target = storage({[body]: '[]'});
  apply(target, preview(snapshot, null, target));
  assert.deepEqual(JSON.parse(target.getItem(body)), [first, next]);
  assert.equal(preview(snapshot, null, target).add.length, 0);
  const altered = {owner: null, device: {[body]: JSON.stringify([{...first, shoulders: 130}])}};
  assert.deepEqual(preview(altered, null, target).measurements, {missing: 0, present: 0, conflicts: 1});
  assert.throws(() => preview(snapshot, 'account', target), /identity/);
});

test('journal recovery is bound to the intended profile and preserves subsequent edits', () => {
  const journal = 'coach-marco-restore-journal:guest';
  const previous = '{"favorites":["egg"]}';
  const later = '{"favorites":["egg","apple"]}';
  const plan = {add: [[diary, data[diary], previous], [lang, 'it']]};
  const encoded = JSON.stringify([[diary, data[diary], previous], [lang, 'it', null]]);
  const target = storage({[diary]: data[diary], [journal]: encoded, [lang]: 'de'});
  assert.equal(recover(target, 'other'), false);
  assert.equal(recover(target, null), true);
  assert.equal(target.getItem(diary), previous);
  assert.equal(target.getItem(lang), 'de');
  const changed = storage({[diary]: later, [journal]: encoded, [lang]: 'it'});
  assert.equal(recover(changed, null), true);
  assert.equal(changed.getItem(diary), later);
  assert.equal(changed.getItem(lang), null);
  const quota = storage({[diary]: previous}, lang);
  assert.throws(() => applyWithJournal(quota, null, plan), /quota/);
  assert.equal(quota.getItem(diary), previous);
  assert.equal(quota.getItem(journal), null);
});

test('duplicate JSON keys, duplicate stable diary IDs and malformed Builder sessions are refused', () => {
  const header = {format: 'coach-marco-personal-backup', schemaVersion: 1,
    exportedAt: '2026-11-21T12:00:00Z', owner: null, account: null};
  assert.throws(() => decode(JSON.stringify({...header, device: {}}).replace('"schemaVersion":1', '"schemaVersion":1,"schemaVersion":1')), /invalid/);
  assert.throws(() => decode(JSON.stringify({...header, device: {[diary]: '{"favorites":["a","a"]}'}})), /invalid/);
  const account = {training: null, measurements: [], proteinGoal: null, programs: [{
    id: 'program', schemaVersion: 2, profile: {weeks: 4, level: 1}, created: 1795180000000,
    sessions: [{day: 0, items: [{id: 'pull-up', sets: 2, target: 8, rest: 60, hold: false}]}], history: []
  }]};
  const payload = {...header, account, owner: 'a', device: {}};
  assert.equal(decode(JSON.stringify(payload)).account.programs[0].id, 'program');
  account.programs[0].sessions[0].items[0].sets = 10;
  assert.equal(decode(JSON.stringify(payload)).account.programs[0].sessions[0].items[0].sets, 10);
  account.programs[0].sessions[0].items[0].sets = 11;
  assert.throws(() => decode(JSON.stringify(payload)), /invalid/);
});

test('nutrition storage resolves account aliases from the API and leaves legacy values isolated', async () => {
  const fs = require('node:fs');
  const {JSDOM} = require('jsdom');
  const source = fs.readFileSync('nutrition-storage.js', 'utf8');
  for (const owner of ['alice', 'bob', null]) {
    const {window} = new JSDOM('<main></main>', {url: 'https://coach.example/nutrition.html', runScripts: 'outside-only'});
    try {
      window.localStorage.setItem(legacyDiary, 'legacy');
      window.localStorage.setItem(legacyDiary + ':profile:user:alice', 'alice');
      window.fetch = async () => owner === null ? new Response(null, {status: 401}) : Response.json({userKey: owner});
      window.eval(source);
      const adapter = window.CoachNutritionStorage;
      assert.equal(await adapter.ready, true);
      assert.equal(adapter.getItem(legacyDiary), owner === 'alice' ? 'alice' : null);
      adapter.setItem(legacyDiary, 'updated');
      assert.equal(window.localStorage.getItem(legacyDiary), 'legacy');
      assert.equal(window.localStorage.getItem(legacyDiary + ':profile:' + (owner === null ? 'guest' : 'user:' + owner)), 'updated');
    } finally { window.close(); }
  }
});

test('logout or account change after preview aborts restore before any browser writes', async () => {
  const fs = require('node:fs');
  const {JSDOM} = require('jsdom');
  const source = fs.readFileSync(require.resolve('../data-backup.js'), 'utf8');
  for (const nextOwner of [null, 'bob']) {
    const {window} = new JSDOM('<main></main>', {url: 'https://coach.example', runScripts: 'outside-only'});
    try {
      let owner = 'alice';
      window.fetch = async () => owner === null ? new Response(null, {status: 401}) : Response.json({userKey: owner});
      window.eval(source);
      const container = window.document.querySelector('main');
      window.CoachBackup.mount(container, 'it');
      const dialog = container.querySelector('dialog');
      dialog.showModal = () => { dialog.open = true; };
      dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event('close')); };
      const text = JSON.stringify({
        format: 'coach-marco-personal-backup', schemaVersion: 1, exportedAt: '2026-11-21T08:00:00Z',
        owner, account: {training: null, measurements: [], programs: [], proteinGoal: null}, device: {[lang]: 'it'}
      });
      const input = container.querySelector('input');
      Object.defineProperty(input, 'files', {value: [{size: text.length, text: async () => text}]});
      await input.onchange();
      assert.equal(dialog.open, true);
      owner = nextOwner;
      await dialog.querySelector('button').onclick();
      assert.equal(window.localStorage.length, 0);
      assert.match(container.querySelector('[role=status]').textContent, /altro profilo/);
    } finally { window.close(); }
  }
});

test('actual catalog foods round-trip with and without micronutrients and reject a malformed source', async t => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const window = {};
  vm.runInNewContext(fs.readFileSync('food-data.js', 'utf8'), {window});
  const foods = ['orange', 'cranberries', window.COACH_FOODS.find(([id]) => !window.COACH_FOOD_MICROS[id])[0]]
    .map(id => window.COACH_FOODS.find(row => row[0] === id))
    .filter(Boolean)
    .map(([id, en, it, de, kcal, p, c, f]) => {
      const micros = window.COACH_FOOD_MICROS[id];
      return {id, en, it, de, kcal, p, c, f, ...(micros && {
        micronutrients: micros.values, micronutrientSource: micros.source
      })};
    });
  assert.ok(foods.length >= 2);
  assert.ok(foods.some(food => food.micronutrients && food.micronutrientSource));
  assert.ok(foods.some(food => !food.micronutrients));
  const saved = {days: {'2026-11-21': foods.map((food, index) => ({food, uid: 'catalog-' + index, grams: 100, meal: 0}))}};
  const raw = JSON.stringify(saved);
  t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: 401}));
  const file = decode(await exportBackup(storage({[diary]: raw})));
  const target = storage();
  apply(target, preview(file, null, target));
  assert.equal(target.getItem(diary), raw);
  saved.days['2026-11-21'][0].food.micronutrientSource = {publisher: 'test'};
  file.device[diary] = JSON.stringify(saved);
  assert.throws(() => decode(JSON.stringify(file)), /invalid/);
});

test('explicit legacy recovery merges scoped diary, preserves original keys and restricts repeat claims', () => {
  const legacyProfile = 'coachMarcoNutritionV1';
  const aliceDiary = legacyDiary + ':profile:user:alice';
  const aliceProfile = legacyProfile + ':profile:user:alice';
  const bobDiary = legacyDiary + ':profile:user:bob';
  const oldFood = {id: 'recipe', name: 'Old recipe'};
  const currentFood = {id: 'recipe', name: 'Current recipe'};
  const legacy = JSON.stringify({custom: [oldFood, {id: 'soup', name: 'Soup'}], favorites: ['soup'],
    targets: {p: 100, kcal: 2000}});
  const target = storage({[legacyDiary]: legacy, [legacyProfile]: '{"age":"45","lang":"it"}',
    [aliceDiary]: JSON.stringify({custom: [currentFood], targets: {p: 140}}),
    [aliceProfile]: '{"age":"46","lang":"it"}', [bobDiary]: '{"favorites":["apple"]}'});
  const plan = previewLegacyNutrition(target, 'alice');
  assert.equal(plan.profile, 'keep');
  assert.deepEqual(plan.diaryCounts[1], {missing: 1, present: 0, conflicts: 1});
  assert.equal(target.getItem(legacyDiary), legacy);
  applyWithJournal(target, 'alice', plan);
  assert.deepEqual(JSON.parse(target.getItem(aliceDiary)).custom, [currentFood, {id: 'soup', name: 'Soup'}]);
  assert.deepEqual(JSON.parse(target.getItem(aliceDiary)).targets, {p: 140, kcal: 2000});
  assert.equal(target.getItem(aliceProfile), '{"age":"46","lang":"it"}');
  assert.equal(target.getItem(bobDiary), '{"favorites":["apple"]}');
  assert.equal(target.getItem(legacyDiary), legacy);
  assert.equal(target.getItem(legacyProfile), '{"age":"45","lang":"it"}');
  assert.equal(previewLegacyNutrition(target, 'alice').add.length, 0);
  assert.throws(() => previewLegacyNutrition(target, 'bob'), /identity/);
});

test('legacy recovery creates a missing profile and leaves source and destination intact on write failure', () => {
  const profile = 'coachMarcoNutritionV1';
  const scopedProfile = profile + ':profile:user:alice';
  const initial = {[legacyDiary]: data[diary], [profile]: '{"age":"45","lang":"it"}'};
  const target = storage(initial, scopedProfile);
  const plan = previewLegacyNutrition(target, 'alice');
  assert.equal(plan.profile, 'add');
  assert.throws(() => applyWithJournal(target, 'alice', plan), /quota/);
  for (const [key, value] of Object.entries(initial)) assert.equal(target.getItem(key), value);
  assert.equal(target.getItem(legacyDiary + ':profile:user:alice'), null);
  assert.equal(target.getItem(scopedProfile), null);
  assert.equal(target.getItem('coach-marco-nutrition-legacy-owner-v1'), null);
  const healthy = storage(initial);
  applyWithJournal(healthy, 'alice', previewLegacyNutrition(healthy, 'alice'));
  assert.equal(healthy.getItem(scopedProfile), initial[profile]);
});

test('guided recovery writes nothing before explicit confirmation and aborts if the session changes', async () => {
  const fs = require('node:fs');
  const {JSDOM} = require('jsdom');
  const source = fs.readFileSync(require.resolve('../data-backup.js'), 'utf8');
  const {window} = new JSDOM('<main></main>', {url: 'https://coach.example/nutrition.html', runScripts: 'outside-only'});
  try {
    let owner = 'alice';
    window.fetch = async () => owner === null ? new Response(null, {status: 401}) : Response.json({userKey: owner});
    window.navigator.locks = {request: async (_name, callback) => callback()};
    window.localStorage.setItem(legacyDiary, data[diary]);
    window.eval(source);
    const main = window.document.querySelector('main');
    await window.CoachBackup.mountLegacyNutrition(main, 'it', owner);
    const dialog = main.querySelector('dialog');
    dialog.showModal = () => { dialog.open = true; };
    const [next] = dialog.querySelectorAll('button');
    main.querySelector('button').click();
    assert.equal(next.disabled, true);
    const claim = dialog.querySelector('input');
    claim.checked = true;
    claim.onchange();
    await next.onclick();
    assert.match(dialog.textContent, /Pasti/);
    assert.equal(window.localStorage.length, 1);
    owner = null;
    await next.onclick();
    assert.match(dialog.querySelector('[role=status]').textContent, /Recupero interrotto/);
    assert.equal(window.localStorage.length, 1);
    assert.equal(window.localStorage.getItem(legacyDiary), data[diary]);
  } finally { window.close(); }
});
