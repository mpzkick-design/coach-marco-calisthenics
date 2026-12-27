import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';import worker from '../server/index.js';
test('smart programs are account isolated, preserve history and reject stale writes',async()=>{
 const db=new DatabaseSync(':memory:');for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+f,'utf8'));
 const env={DB:{prepare(sql){let a=[];return {bind(...x){a=x;return this},async run(){return {meta:db.prepare(sql).run(...a)}},async first(){return db.prepare(sql).get(...a)||null}}}}};
 const req=(user,body,origin='https://test.local')=>new Request('https://test.local/api/smart-workout',{method:body?'PUT':'GET',headers:{...(user?{'oai-authenticated-user-id':user}:{}),Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 try{assert.equal((await worker.fetch(req(null),env)).status,401);const first=await (await worker.fetch(req('alice'),env)).json();assert.equal(first.userKey,'alice');assert.equal(first.revision,0);
 const programs=[{id:'keep',profile:{startDate:'2026-11-17'},sessions:[],history:[{date:'2026-11-17',exercises:[]}]}];assert.equal((await worker.fetch(req('alice',{revision:0,programs}),env)).status,200);
 const retry=await worker.fetch(req('alice',{userKey:'alice',revision:0,programs}),env);
 assert.equal(retry.status,200);assert.equal((await retry.json()).revision,1);
 assert.equal((await worker.fetch(req('alice',{revision:1,programs:[programs[0],programs[0]]}),env)).status,400);
 assert.equal((await worker.fetch(req('alice',{revision:0,programs:[]}),env)).status,409);
 assert.equal((await worker.fetch(req('alice',{revision:1,programs:[]},'https://bad.test'),env)).status,403);
 assert.equal((await worker.fetch(req('bob',{userKey:'alice',revision:0,programs}),env)).status,409);
 assert.equal((await worker.fetch(req('bob',{userKey:null,revision:0,programs}),env)).status,409);
 assert.equal((await worker.fetch(req(null,{revision:0,programs}),env)).status,401);
 assert.equal((await worker.fetch(req('alice',{userKey:'alice',revision:1,programs}),env)).status,200);
 assert.deepEqual((await (await worker.fetch(req('alice'),env)).json()).programs,programs);assert.deepEqual((await (await worker.fetch(req('bob'),env)).json()).programs,[]);
 }finally{db.close()}
});
