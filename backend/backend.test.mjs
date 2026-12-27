import test from 'node:test'; import assert from 'node:assert';
import {createBackend} from './local-server.mjs';
const B=createBackend({dev:true});
const call=(path,opts={})=>B.fetch(new Request('http://localhost'+path,opts));
const post=(path,body,cookie)=>call(path,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify(body)});
test('auth codice email + sessione',async()=>{
  const r=await post('/api/auth/request-code',{email:'Marco@Example.com'});
  const {devCode}=await r.json(); assert.match(devCode,/^\d{6}$/);
  assert.equal((await post('/api/auth/verify',{email:'marco@example.com',code:'000000'})).status,401);
  const v=await post('/api/auth/verify',{email:'marco@example.com',code:devCode});
  assert.equal(v.status,200); const {userKey}=await v.json();
  const cookie=v.headers.get('set-cookie').split(';')[0];
  const me=await (await call('/api/auth/me',{headers:{cookie}})).json();
  assert.equal(me.userKey,userKey); assert.equal(me.email,'marco@example.com');
  globalThis.__c=cookie; globalThis.__u=userKey;
});
test('sync allenamenti compatibile client (revision/conflitto)',async()=>{
  const cookie=globalThis.__c,userKey=globalThis.__u;
  const put=(revision,training)=>call('/api/account/training',{method:'PUT',headers:{'Content-Type':'application/json',cookie,Origin:'http://localhost'},body:JSON.stringify({userKey,revision,training})});
  assert.equal((await put(0,{level:1,day:0,history:[{date:'2026-12-27'}]})).status,200);
  const got=await (await call('/api/account/training',{headers:{cookie}})).json();
  assert.equal(got.revision,1); assert.equal(got.training.history.length,1);
  assert.equal((await put(0,{level:1,day:1,history:[]})).status,409);
});
test('sync nutrizione diary',async()=>{
  const cookie=globalThis.__c,userKey=globalThis.__u;
  const body={expectedOwner:userKey,baseRevision:0,operationId:'123e4567-e89b-12d3-a456-426614174000',payload:JSON.stringify({days:{},custom:[],favorites:[]})};
  const r=await call('/api/account/nutrition?dataset=diary',{method:'PUT',headers:{'Content-Type':'application/json',cookie,Origin:'http://localhost'},body:JSON.stringify(body)});
  console.log('nutrition PUT',r.status,await r.clone().text());
  assert.ok([200,201].includes(r.status));
});
test('senza login 401',async()=>{ assert.equal((await call('/api/account/training')).status,401); });
