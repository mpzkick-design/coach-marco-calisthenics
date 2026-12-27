import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../server/index.js';
let paid=true, upstream, calls=0;
const env={DB:{prepare(sql){return{bind(){return this},async run(){return{}},async first(){return sql.includes('FROM account_trials')?{trial_started_at:'2020-01-01',trial_expires_at:'2020-01-08'}:paid?{status:'active'}:null}}}}};
const original=globalThis.fetch;
const request=(code='3017620422003',method='GET')=>new Request('https://coach.test/api/nutrition/barcode?code='+code+'&lang=it',{method,headers:{'oai-authenticated-user-id':'test-owner'}});
await test('barcode lookup validation, entitlement, nutrient mapping and service failures',async()=>{
 globalThis.fetch=async()=>{calls++;if(upstream instanceof Error)throw upstream;return Response.json(upstream)};
 try{
  assert.equal((await worker.fetch(request('3017620422004'),env)).status,400);assert.equal(calls,0);
  assert.equal((await worker.fetch(request('3017620422003','POST'),env)).status,405);
  paid=false;assert.equal((await worker.fetch(request(),env)).status,403);assert.equal(calls,0);paid=true;
  upstream={status:1,product:{product_name_it:'Crema',nutriments:{'energy-kcal_100g':539,proteins_100g:6.3,carbohydrates_100g:57.5,fat_100g:30.9}}};
  let r=await worker.fetch(request(),env);assert.equal(r.status,200);assert.deepEqual(await r.json(),{code:'3017620422003',name:'Crema',kcal:539,p:6.3,c:57.5,f:30.9});
  upstream={status:1,product:{product_name:'Missing',nutriments:{energy_100g:418.4,fat_100g:0,proteins_100g:'',carbohydrates_100g:-1}}};
  const partial=await(await worker.fetch(request(),env)).json();assert.equal(partial.kcal,100);assert.equal(partial.f,0);assert.equal(partial.p,null);assert.equal(partial.c,null);
  upstream={status:1,product:{nutriments:{'vitamin-b12_100g':0.0000004,calcium_100g:0.12,'vitamin-c_100g':0,iron_100g:-1,zinc_100g:''}}};
  const micro=(await(await worker.fetch(request(),env)).json()).micronutrients;assert.ok(Math.abs(micro['vitamin-b12']-0.4)<1e-10);assert.equal(micro.calcium,120);assert.equal(micro['vitamin-c'],0);assert.equal(micro.iron,undefined);assert.equal(micro.zinc,undefined);
  upstream={status:0};assert.equal((await worker.fetch(request(),env)).status,404);
  upstream=new Error('offline');assert.equal((await worker.fetch(request(),env)).status,503);
 }finally{globalThis.fetch=original}
});
