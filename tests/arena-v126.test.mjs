import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../server/index.js';
import {arenaStats} from '../server/arena.js';

const exercise={id:'push-up',sets:[{reps:8,kg:0}],hold:false};
test('virtual rewards use unique genuine completed dates, capped weekly scoring and completed advanced plans',()=>{
 const days=['2026-11-23','2026-11-24','2026-11-25','2026-11-26','2026-11-27','2026-11-28'];
 const training={history:days.map(date=>({date,sets:2})).concat([{date:days[0],sets:2},{date:'2026-11-29',sets:0}])};
 const plan={profile:{level:2},trainingDays:[0,2],history:[
 {date:'2026-11-23',position:0,exercises:[exercise]},
 {date:'2026-11-25',position:2,exercises:[exercise]},
 {date:'2026-11-29',practice:true,position:3,exercises:[exercise]},
 {date:'2026-12-01',position:4,exercises:[exercise]}
 ]};
 const result=arenaStats(training,[plan],'2026-11-29');
 assert.equal(result.totalDays,6);assert.equal(result.points,60);assert.equal(result.weekScore,4);
 assert.deepEqual(result.medals,['sessions1','advanced']);
});

test('arena participation is opt-in, score is server derived, invite joins once and unrelated accounts cannot cancel',async()=>{
 const db=new DatabaseSync(':memory:');
 try{
  for(const name of ['0008_smart_workout_programs.sql','0010_account_training.sql','0013_arena.sql'])
   db.exec(readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
  const env={DB:{prepare(sql){const stmt=db.prepare(sql);return{bind(...args){return{
   first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:stmt.run(...args)})
  }}}}}};
  const origin='https://coach.test',today=new Date().toISOString().slice(0,10);
  db.prepare('INSERT INTO account_training VALUES (?,?,?)').run('alice',1,JSON.stringify({history:[{date:today,sets:3},{date:today,sets:1}]}));
  const req=(user,action,values={},siteOrigin=origin)=>worker.fetch(new Request(origin+'/api/account/arena',{
   ...(action&&{method:'POST',body:JSON.stringify({expectedOwner:user,action,...values})}),
   headers:{...(user&&{'oai-authenticated-user-id':user}),Origin:siteOrigin,'Content-Type':'application/json'}
  }),env);
  assert.equal((await req(null)).status,401);
  assert.equal((await req('alice','create')).status,403);
  assert.equal((await req('alice','enable',{nickname:'Alice'},'https://other.test')).status,403);
  let state=await (await req('alice','enable',{nickname:'Gladiatrice',score:999})).json();
  assert.equal(state.stats.totalDays,1);assert.equal(state.stats.points,10);assert.equal(state.weekly[0].score,1);
  assert.deepEqual(Object.keys(state.weekly[0]).sort(),['mine','nickname','score']);
  let bob=await (await req('bob')).json();
  assert.equal(bob.profile,null);assert.equal(bob.weekly.length,0);
  state=await (await req('alice','create')).json();
  const code=state.duels[0].code;
  assert.equal((await req('alice','join',{code})).status,409);
  assert.equal((await req('bob','join',{code})).status,403);
  await req('bob','enable',{nickname:'Spartano'});
  bob=await (await req('bob','join',{code})).json();
  assert.equal(bob.duels[0].state,'upcoming');assert.equal(bob.duels[0].other,'Gladiatrice');
  db.prepare('INSERT INTO account_training VALUES (?,?,?)').run('charlie',1,JSON.stringify({history:[{date:today,sets:3,level:2}]}));
  const advanced=await (await req('charlie','enable',{nickname:'Centurion'})).json();
  assert.equal(advanced.stats.level,2);
  assert.deepEqual(advanced.weekly.map(row=>row.nickname),['Centurion']);
  assert.equal((await req('charlie','join',{code})).status,409);
  assert.equal((await req('charlie','cancel',{code})).status,409);
  assert.equal((await req('alice','refresh',{expectedOwner:'bob'})).status,409);
  await req('alice','disable');
  bob=await (await req('bob')).json();
  assert.equal(bob.duels[0].state,'cancelled');assert.equal(bob.duels[0].other,null);
  assert.ok(!bob.weekly.some(row=>row.nickname==='Gladiatrice'));
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM account_training').get().count,2);
  db.prepare('UPDATE account_training SET payload=? WHERE user_id=?').run('{"history":[]}','alice');
  const persisted=await (await req('alice')).json();
  assert.equal(persisted.stats.points,10);
  assert.ok(persisted.stats.medals.includes('sessions1'));
  assert.ok(!((await (await req('bob')).json()).stats.medals.includes('sessions1')));
 }finally{db.close()}
});


test('record medal only compares the same variant, load pattern and modality',()=>{
 const training={history:[]};
 const row=(date,id,reps,kg,hold=false)=>({date,exercises:[{id,hold,sets:[{reps,kg}]}]});
 const p={history:[row('2026-11-24','push-up',8,0),row('2026-11-25','push-up',9,5),row('2026-11-26','incline-push-up',25,0)]};
 assert.ok(!arenaStats(training,[p],'2026-11-29').medals.includes('record'));
 p.history.push(row('2026-11-27','push-up',10,0));
 assert.ok(arenaStats(training,[p],'2026-11-29').medals.includes('record'));
});
