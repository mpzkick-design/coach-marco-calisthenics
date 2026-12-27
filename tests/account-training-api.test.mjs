import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import worker from '../server/index.js';

const origin = 'https://coach.test';
function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('drizzle/0010_account_training.sql', 'utf8'));
  const env = {DB: {prepare(sql) {
    const stmt = db.prepare(sql);
    return {bind(...args) {
      return {
        first: () => stmt.get(...args),
        all: () => ({results: stmt.all(...args)}),
        run: () => ({meta: stmt.run(...args)})
      };
    }};
  }, batch(statements) {
    db.exec('BEGIN');
    try {
      const results = statements.map(statement => statement.run());
      db.exec('COMMIT');
      return results;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }}};
  const access = (kind, user, data) => worker.fetch(new Request(origin + '/api/account/' + kind, {
    method: data ? 'PUT' : 'GET',
    headers: {...(user ? {'oai-authenticated-user-id':user} : {}), 'Content-Type':'application/json', Origin:origin},
    body: data ? JSON.stringify(data) : undefined
  }), env);
  return {db, access};
}

test('training state follows its authenticated owner and rejects stale revisions', async () => {
  const {db, access} = setup();
  try {
    const active = {level:0, day:1, active:{done:['0-0']}, history:[]};
    const finished = {...active, active:null, history:[{sets:1, level:0, day:1, date:'2026-11-19'}]};
    const put = (who, revision, training) => access('training', who, {userKey:'a', revision, training});
    assert.equal((await put(null, 0, active)).status, 401);
    assert.equal((await put('b', 0, active)).status, 409);
    assert.equal((await put('a', 0, active)).status, 200);
    assert.deepEqual((await (await access('training','a')).json()).training, active);
    assert.equal((await put('a', 1, finished)).status, 200);
    assert.equal((await put('a', 1, finished)).status, 200);
    assert.equal((await put('a', 1, active)).status, 409);
    assert.equal((await (await access('training','b')).json()).training, null);
    assert.deepEqual((await (await access('training','a')).json()).training, finished);
  } finally { db.close(); }
});

test('measurements append per account and retries preserve a single entry', async () => {
  const {db, access} = setup();
  try {
    const record = {date:'2026-11-19', created:'2026-11-19T09:00:00Z', shoulders:115.5};
    const input = {userKey:'a', id:'d5259e40-03c7-4fe2-9c98-684718ad3aee', record};
    assert.equal((await access('measurements', 'b', input)).status, 409);
    assert.equal((await access('measurements', 'a', input)).status, 200);
    assert.equal((await access('measurements', 'a', input)).status, 200);
    assert.equal((await access('measurements', 'a', {...input, record:{...record, shoulders:999}})).status, 400);
    assert.equal((await access('measurements', 'a', {...input, record:{...record, shoulders:116}})).status, 409);
    assert.deepEqual((await (await access('measurements', 'b')).json()).records, []);
    assert.deepEqual((await (await access('measurements', 'a')).json()).records, [record]);
  } finally { db.close(); }
});

test('legacy restore preserves imported values, refuses mixed batches and can safely be repeated', async () => {
  const {db, access} = setup();
  try {
    const one = {date:'2026-11-17', created:'2026-11-17T09:00:00Z', weight:78, waist:null, muscle:49};
    const two = {...one, date:'2026-11-18', weight:79};
    const restore = (who, legacy) => access('measurements', who, {userKey:'a', legacy});
    assert.equal((await restore('b', [one])).status, 409);
    assert.equal((await restore('a', [one, {...two, weight:999}])).status, 400);
    assert.deepEqual((await (await access('measurements','a')).json()).records, []);
    assert.deepEqual(await (await restore('a', [one, two])).json(), {imported:2});
    assert.deepEqual(await (await restore('a', [{...one, waist:undefined}, two])).json(), {imported:0});
    const {records} = await (await access('measurements','a')).json();
    assert.deepEqual(records.map(r=>[r.date,r.weight,r.muscle]).sort(), [['2026-11-17',78,49],['2026-11-18',79,49]]);
    assert.deepEqual((await (await access('measurements','b')).json()).records, []);
  } finally { db.close(); }
});
