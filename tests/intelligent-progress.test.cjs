const {test} = require('node:test');
const assert = require('node:assert/strict');
const IntelligentProgress = require('../intelligent-progress.js');
const {analyze} = IntelligentProgress;
const rules = require('../smart-builder-rules.js');
const today = '2026-11-29';
const base = (date, measurements = []) => ({date, measurements, sets: 1});
const row = (id, reps, kg, hold = false) => ({id, reps, kg, hold});
const entry = (id, position, date, exercises) => ({id, position, date, exercises});

test('progress matches variants, loading patterns, isometric units and complete set counts', () => {
  const history = [
    base('2026-11-21', [row('feet-up', 12, 0), row('bench', 10, 20), row('plank', 40, 0, true)]),
    base('2026-11-23', [row('feet-up', 8, 5), row('regular', 30, 0)]),
    base('2026-11-25', [row('feet-up', 15, 0), row('bench', 10, 25), row('plank', 50, 0, true)])
  ];
  const original = structuredClone(history);
  const result = analyze(history, [], null, rules, today);
  const by = id => result.exercises.find(row => row.id === id);
  assert.deepEqual(by('feet-up').comparison, [{metric:'reps', before:12, after:15, percent:25}]);
  assert.equal(by('feet-up').previousDate, '2026-11-21');
  assert.equal(by('feet-up').records.get('reps:weighted').value, 8);
  assert.deepEqual(by('bench').comparison.map(row => row.metric), ['load', 'volume']);
  assert.deepEqual(by('plank').comparison, [{metric:'hold', before:40, after:50, percent:25}]);
  assert.equal(by('plank').records.has('volume:weighted'), false);
  assert.deepEqual(by('regular').comparison, []);
  assert.equal(result.week.improvements, 3);
  assert.deepEqual(history, original);
});

test('weekly statistics count only completed sessions and exclude rest days and duplicates', () => {
  const set = {id:'pull-up', hold:false, sets:[{reps:5, kg:10}]};
  const completed = entry('session', 0, '2026-11-23', [set]);
  const program = {
    id:'p', profile:{startDate:'2026-11-23', weeks:3}, trainingDays:[0,2,4,7],
    runs:{2:{status:'running'}, 4:{status:'finished'}},
    history:[completed, completed, {...entry('practice', 2, '2026-11-25', [set]), practice:true},
      entry('empty', 4, '2026-11-27', [{...set, sets:[{reps:5, kg:10, skipped:true}]}])]
  };
  const legacy = base('2026-11-23');
  const result = analyze([legacy, legacy], [program], program, rules, today);
  assert.equal(result.week.completed, 2);
  assert.equal(result.week.volume, 50);
  assert.equal(result.scheduled, 3);
  assert.equal(result.fulfilled, 1);
  assert.equal(result.exercises[0].records.get('load:weighted').date, '2026-11-23');
});

test('missing measurements stay unknown and incompatible set counts yield no comparison', () => {
  const history = [
    base('2026-11-22', [row('missing-load', 8, undefined), row('pull-up', 5, 0)]),
    base('2026-11-23', [row('missing-load', 9, null), row('pull-up', 6, 0), row('pull-up', 6, 0),
      row('missing-reps', null, 99)])
  ];
  const result = analyze(history, [], null, rules, today);
  assert.equal(result.week.volume, null);
  assert.deepEqual(result.exercises.map(item => item.comparison), [[], []]);
  const unknown = result.exercises.find(item => item.id === 'missing-load');
  assert.deepEqual([...unknown.records.keys()], ['reps:unknown']);
  assert.equal(result.scheduled, null);
});

test('completedCount unifies legacy and builder sessions, deduplicates and never drops below floors', () => {
  const set = {id:'pull-up', hold:false, sets:[{reps:5, kg:10}]};
  const program = {id:'p', profile:{startDate:'2026-11-23', weeks:3}, trainingDays:[0,2],
    history:[entry('a', 0, '2026-11-23', [set]), entry('a', 0, '2026-11-23', [set]),
      entry('b', 2, '2026-11-25', [set])]};
  const legacy = [base('2026-11-24')];
  // 1 legacy + 2 builder (duplicate removed) = 3
  assert.equal(IntelligentProgress.completedCount(legacy, [program], rules), 3);
  // floors: a total already shown elsewhere (e.g. Arena server 5) is never lowered
  assert.equal(IntelligentProgress.completedCount(legacy, [program], rules, [5]), 5);
  assert.equal(IntelligentProgress.completedCount([], [], rules), 0);
});
