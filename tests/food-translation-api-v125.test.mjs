import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../server/index.js';
test('translation endpoint applies identity, origin and daily budget and returns names only',async t=>{
 let allowed=true,calls=0;
 const env={OPENAI_API_KEY:'test',DB:{prepare(sql){return{bind(){return this},async run(){return{meta:{changes:allowed?1:0}}}}}}};
 const request=(origin='https://coach.test',input={name:'Pollo',language:'it'},user='test')=>new Request('https://coach.test/api/nutrition/translate-food',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(user&&{'oai-authenticated-user-id':user})},body:JSON.stringify(input)});
 t.mock.method(globalThis,'fetch',async(_url,options)=>{
  calls++;
  assert.equal(JSON.parse(options.body).store,false);
  return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({it:'Pollo',de:'Hähnchen',en:'Chicken'})}]}]});
 });
 let response=await worker.fetch(request(),env);
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{it:'Pollo',de:'Hähnchen',en:'Chicken'});
 assert.equal(calls,1);
 assert.equal((await worker.fetch(request('https://other.test'),env)).status,403);
 assert.equal((await worker.fetch(request(undefined,{name:'',language:'it'}),env)).status,400);
 allowed=false;
 assert.equal((await worker.fetch(request(),env)).status,429);
 allowed=true;
 assert.equal((await worker.fetch(request(undefined,undefined,null),env)).status,401);
 assert.equal(calls,1);
});
