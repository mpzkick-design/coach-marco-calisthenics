import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import worker from '../server/index.js';

const origin = 'https://coach.test';
const automatic = {
  mode: 'auto', goal: 'gain', activity: '1.725', followGoal: false, followActivity: false, age: 40, weight: 80
};

test('nutrition targets survive reload, follow weight changes and stay isolated by user', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../drizzle/0009_protein_goals.sql', import.meta.url), 'utf8'));
  const env = {
    DB: {
      prepare(sql) {
        const statement = db.prepare(sql);
        return {bind: (...args) => ({
          first: async () => statement.get(...args),
          run: async () => ({meta: statement.run(...args)})
        })};
      }
    }
  };
  const request = (user, body, requestOrigin = origin) => worker.fetch(new Request(origin + '/api/nutrition/protein-goal', {
    headers: {'oai-authenticated-user-id': user, Origin: requestOrigin, 'Content-Type': 'application/json'},
    ...(body ? {method: 'PUT', body: JSON.stringify(body)} : {})
  }), env);
  const put = (user, revision, settings) => request(user, {revision, settings});
  const read = async user => {
    const {updatedAt, ...target} = await (await request(user)).json();
    if (target.revision) assert.ok(Number.isFinite(Date.parse(updatedAt)));
    return target;
  };

  assert.deepEqual(await read('a'), {revision: 0, settings: null});
  assert.equal((await put('a', 0, {...automatic, age: 17})).status, 400);
  assert.equal((await request('a', {revision: 0, settings: automatic}, 'https://another.test')).status, 403);
  assert.deepEqual(await (await put('a', 0, automatic)).json(), {revision: 1});
  assert.deepEqual(await read('a'), {revision: 1, settings: automatic});
  assert.deepEqual(await read('b'), {revision: 0, settings: null});

  const updated = {...automatic, weight: 90};
  assert.equal((await put('a', 1, updated)).status, 200);
  assert.equal((await put('a', 1, automatic)).status, 409);
  assert.deepEqual(await read('a'), {revision: 2, settings: updated});

  const custom = {
    mode: 'custom', goal: 'wellness', activity: '1.2', followGoal: false, followActivity: true, grams: 62
  };
  assert.equal((await put('b', 0, {...custom, grams: null})).status, 400);
  assert.equal((await put('b', 0, {...custom, age: 50, weight: 70})).status, 200);
  assert.deepEqual(await read('b'), {revision: 1, settings: custom});
  assert.deepEqual(await read('a'), {revision: 2, settings: updated});
  db.close();
});
