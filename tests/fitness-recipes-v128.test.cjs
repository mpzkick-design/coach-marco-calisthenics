const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {DatabaseSync} = require('node:sqlite');
const {JSDOM} = require('jsdom');

const client = join(__dirname, '..');
const read = file => readFileSync(join(client, file), 'utf8');
const key = 'coachMarcoFoodTrackerV1';

test('Muscle Manna uses the normal diary, including date, meal, portions, translations, reload and cloud round trip', async () => {
  function setup(saved) {
    const {window: w} = new JSDOM(read('nutrition.html'), {url: 'https://coach.test/nutrition.html', runScripts: 'outside-only'});
    if (saved) w.localStorage.setItem(key, saved);
    w.fetch = async () => ({ok: true, json: async () => ({available: false})});
    for (const script of ['food-data.js', 'micronutrients.js', 'barcode-scanner.js', 'fitness-recipes.js', 'food-tracker.js']) w.eval(read(script));
    return w;
  }

  const w = setup();
  const d = w.document;
  const diary = () => JSON.parse(w.localStorage.getItem(key));
  const change = (el, value) => {
    el.value = value;
    el.dispatchEvent(new w.Event('change', {bubbles: true}));
  };
  const submit = (slug = 'recipe_steve_reeves_muscle_manna_v1') => {
    const form = d.querySelector(`[data-recipe="${slug}"] form`);
    form.elements.meal.value = '2';
    form.dispatchEvent(new w.Event('submit', {bubbles: true, cancelable: true}));
  };

  try {
    assert.equal(d.querySelector('#fitnessRecipesTitle').textContent, 'Ricette sportive');
    d.querySelector('#fitnessRecipes details').open = true;
    change(d.getElementById('language'), 'de');
    assert.equal(d.querySelector('#fitnessRecipesTitle').textContent, 'Fitness-Rezepte');
    change(d.getElementById('language'), 'en');
    assert.equal(d.querySelector('#fitnessRecipesTitle').textContent, 'Fitness Recipes');
    assert.equal(d.querySelector('#fitnessRecipes details').open, true);

    d.querySelector('#trackerDiary [data-action=yesterday]').click();
    const date = d.getElementById('trackerDate').value;
    submit();
    const arnold = 'recipe_arnold_protein_shake_v1';
    const arnoldCard = d.querySelector(`[data-recipe="${arnold}"]`);
    assert.match(arnoldCard.querySelector('summary').textContent, /Protein shake/);
    arnoldCard.open = true;
    submit(arnold);
    assert.match(arnoldCard.querySelector('[role=status]').textContent, /One serving added/);
    const state = diary();
    const [entry, shake] = state.days[date];
    assert.equal(shake.food.id, arnold);
    assert.equal(shake.grams, 510);
    assert.equal(shake.food.it, 'Arnold Schwarzenegger · Frullato proteico');
    assert.equal(shake.food.de, 'Arnold Schwarzenegger · Proteinshake');
    assert.ok(Math.abs(shake.food.p * shake.grams / 100 - 32) < 0.001);
    assert.equal(entry.meal, 2);
    assert.equal(entry.grams, 698);
    assert.equal(state.custom.length, 0);
    assert.ok(Math.abs(entry.food.p * entry.grams / 100 - 36.7) < 0.001);
    assert.ok(Math.abs(entry.food.micronutrients['vitamin-c'] * entry.grams / 100 - 228) < 0.001);
    assert.match(d.getElementById('trackerMeals').textContent, /Muscle Manna/);
    assert.match(d.querySelector('#fitnessRecipes [role=status]').textContent, /One serving added/);

    const {default: worker} = await import('../server/index.js');
    const db = new DatabaseSync(':memory:');
    try {
      db.exec(readFileSync(join(client, '../../drizzle/0011_account_nutrition.sql'), 'utf8'));
      const env = {DB: {prepare(sql) {
        const statement = db.prepare(sql);
        return {bind: (...params) => ({
          first: async () => statement.get(...params),
          run: async () => ({meta: statement.run(...params)})
        })};
      }}};
      const url = 'https://coach.test/api/account/nutrition?dataset=diary';
      const request = (owner, body) => worker.fetch(new Request(url, {
        headers: {'oai-authenticated-user-id': owner, Origin: 'https://coach.test', 'Content-Type': 'application/json'},
        ...(body && {method: 'PUT', body: JSON.stringify(body)})
      }), env);
      const upload = await request('recipe-test', {
        expectedOwner: 'recipe-test', baseRevision: 0, operationId: crypto.randomUUID(), payload: JSON.stringify(state)
      });
      assert.equal(upload.status, 200);
      const fromSecondDevice = await (await request('recipe-test')).json();
      assert.deepEqual(JSON.parse(fromSecondDevice.payload).days[date], [entry, shake]);
      assert.equal((await (await request('different-account')).json()).payload, null);
    } finally { db.close(); }


    const restored = setup(JSON.stringify(state));
    try {
      restored.document.querySelector('#trackerDiary [data-action=yesterday]').click();
      assert.match(restored.document.getElementById('trackerMeals').textContent, /Muscle Manna/);
      assert.match(restored.document.getElementById('trackerMeals').textContent, /Arnold Schwarzenegger/);
    } finally { restored.close(); }

    change(d.getElementById('age'), '16');
    assert.equal(d.getElementById('fitnessRecipes').hidden, true);
    submit();
    assert.equal(diary().days[date].length, 2);
  } finally { w.close(); }
});
