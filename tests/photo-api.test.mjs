import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../server/index.js';
test('photo POST checks entitlement using GET, rejects unpaid users and returns editable macros',async()=>{
 let paid=true,calls=0;const old=globalThis.fetch;
 const env={OPENAI_API_KEY:'test',DB:{prepare(sql){return{bind(){return this},async run(){return{meta:{changes:1}}},async first(){return sql.includes('FROM account_trials')?{trial_started_at:'2020-01-01',trial_expires_at:'2020-01-08'}:paid?{status:'active'}:null}}}}};
 const req=()=>new Request('https://coach.test/api/nutrition/photo-estimate',{method:'POST',headers:{'Content-Type':'application/json','oai-authenticated-user-id':'test'},body:JSON.stringify({language:'it',image:'data:image/png;base64,YQ=='})});
 globalThis.fetch=async()=>{calls++;return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({name:'Piatto',kcal:500,p:30,c:50,f:20,notes:'Stima'})}]}]})};
 try{let r=await worker.fetch(req(),env);assert.equal(r.status,200);assert.equal((await r.json()).kcal,500);assert.equal(calls,1);paid=false;r=await worker.fetch(req(),env);assert.equal(r.status,403);assert.equal(calls,1)}finally{globalThis.fetch=old}
});
