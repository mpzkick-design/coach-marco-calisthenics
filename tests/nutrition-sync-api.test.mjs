import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import worker from '../server/index.js';

test('nutrition cloud is isolated, revisioned, validated and idempotent across devices', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync(new URL('../drizzle/0011_account_nutrition.sql', import.meta.url), 'utf8'));
    const env = {DB: {prepare(sql) {
      const statement = db.prepare(sql);
      return {bind: (...args) => ({
        first: async () => statement.get(...args),
        run: async () => ({meta: statement.run(...args)})
      })};
    }}};
    const origin = 'https://coach.test';
    const req = (owner, body, dataset = 'diary', requestOrigin = origin) => worker.fetch(
      new Request(origin + '/api/account/nutrition?dataset=' + dataset, {
        ...(body && {method: 'PUT', body: JSON.stringify(body)}),
        headers: {...(owner && {'oai-authenticated-user-id': owner}), Origin: requestOrigin, 'Content-Type': 'application/json'}
      }), env);
    const first = {
      expectedOwner: 'alice', baseRevision: 0, operationId: crypto.randomUUID(),
      payload: JSON.stringify({days: {'2026-11-21': [{
        uid: 'meal-a', food: {id: 'orange', name: 'Orange', kcal: 47,
          micronutrients: {'vitamin-c': 53}, micronutrientSource: 'USDA SR26'}, grams: 125, meal: 0
      }]}, favorites: ['orange']})
    };
    assert.equal((await req(null, first)).status, 401);
    assert.equal((await req('bob', first)).status, 409);
    assert.equal((await req('alice', first, 'diary', 'https://elsewhere.test')).status, 403);
    assert.equal((await req('alice', {...first, payload: '{"password":"bad"}'})).status, 400);
    assert.equal((await req('alice', {...first, payload: '{"favorites":["orange","orange"]}'})).status, 400);
    const accepted = await req('alice', first);
    assert.equal(accepted.status, 200);
    const saved = await accepted.json();
    assert.equal(saved.revision, 1);
    assert.deepEqual(await (await req('alice', first)).json(), saved);
    assert.equal((await (await req('bob')).json()).payload, null);
    const deviceTwo = await req('alice');
    assert.equal(deviceTwo.headers.get('Cache-Control'), 'no-store');
    assert.equal((await deviceTwo.json()).payload, first.payload);
    const second = {...first, baseRevision: 1, operationId: crypto.randomUUID(), payload: '{"favorites":["apple"]}'};
    const stale = {...second, operationId: crypto.randomUUID(), payload: '{"favorites":["pear"]}'};
    assert.deepEqual((await Promise.all([req('alice', second), req('alice', stale)])).map(r => r.status).sort(), [200,409]);
    assert.deepEqual(await (await req('alice', first)).json(), saved);
    const versions = db.prepare('SELECT revision,payload FROM account_nutrition_versions ORDER BY revision').all();
    assert.equal(versions.length, 2);
    assert.equal(versions[0].payload, first.payload);
    const historic = await req('alice', undefined, 'diary&revision=1');
    assert.equal(historic.status, 200);
    assert.equal((await historic.json()).payload, first.payload);
    assert.equal((await req('bob', undefined, 'diary&revision=1')).status, 404);
    assert.equal((await req('alice', undefined, 'diary&revision=0')).status, 400);
    assert.equal((await req('alice', {...first, payload: '{"weight":"78","lang":"it"}'}, 'profile')).status, 200);
    assert.equal((await (await req('alice', undefined, 'profile')).json()).payload, '{"weight":"78","lang":"it"}');
  } finally { db.close(); }
});
