const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');
const window={};vm.runInNewContext(fs.readFileSync(__dirname+'/../micronutrients.js','utf8'),{window});
test('micronutrients scale portions, retain missing vs zero and combine supplement amounts',()=>{
const rows=window.CoachMicros.totals([{grams:150,food:{micronutrients:{calcium:120,'vitamin-b12':0.4,'vitamin-c':0}}},{grams:100,food:{}}],[{values:{calcium:200}}]);
assert.equal(rows.length,27);const ca=rows.find(x=>x.id==='calcium');assert.equal(ca.food,180);assert.equal(ca.supp,200);assert.equal(ca.known,1);assert.equal(ca.has,true);assert.equal(rows.find(x=>x.id==='vitamin-c').has,true);assert.equal(rows.find(x=>x.id==='iron').has,false);assert.ok(Math.abs(rows.find(x=>x.id==='vitamin-b12').food-.6)<1e-10);
});
