const {test}=require('node:test');
const assert=require('node:assert/strict');
const rules=require('../smart-builder-rules.js');
const item={id:'push-up',hold:false,sets:2,kg:5,target:8,min:6,max:12,rest:60};
const set=(reps,kg=5)=>({reps,kg,rpe:7,rir:3});
const history=(id,sets,hold=false)=>[{date:'2026-11-25',exercises:[{id,hold,sets}]}];
test('progression considers previously completed comparable sets and leaves changed variants and loads separate',()=>{
 const current=[set(8),set(8)];
 assert.deepEqual(rules.suggest(item,current),{target:9});
 assert.equal(rules.suggest(item,current,history(item.id,[set(10),set(10)])),null);
 assert.deepEqual(rules.suggest(item,current,history('another-variant',[set(10),set(10)])),{target:9});
 assert.deepEqual(rules.suggest(item,current,history(item.id,[set(10,10),set(10,10)])),{target:9});
 assert.deepEqual(rules.suggest(item,current,history(item.id,[set(7),set(7)])),{target:9});
 assert.deepEqual(rules.suggest(item,[{...set(8),rir:0},set(8)],history(item.id,[set(10),set(10)])),{target:7,rest:75});
});
