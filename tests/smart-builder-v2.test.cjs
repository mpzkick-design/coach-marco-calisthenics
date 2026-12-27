const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {JSDOM}=require('jsdom');const rules=require('../smart-builder-rules.js');
const c={window:{}};vm.createContext(c);for(const f of ['exercises.js','training-atlas-data.js','smart-builder-exercises.js'])vm.runInContext(fs.readFileSync(''+f,'utf8'),c);
const catalog=JSON.parse(JSON.stringify(c.window.COACH_EXERCISES)).map(([id,group,k,b,a,de,r,t,d,c,cueDe])=>({id,group,k,b,a,de,r,t,d,c,cueDe}));
const advancedCatalog=catalog.concat(JSON.parse(JSON.stringify(c.window.COACH_SMART_ADVANCED_EXERCISES)));
const base={age:35,height:180,weight:80,level:2,goal:'mass',weeks:8,minutes:45,days:4,style:'full',mode:'calisthenics',startDate:'2026-11-17',schedule:'alternate',weekdays:[],gear:['bar','bars','vest'],priority:[],avoid:[]};
const program=(profile=base)=>rules.normalize({schemaVersion:2,id:'p1',created:Date.UTC(2026,10,17,12),profile:structuredClone(profile),sessions:rules.generate(advancedCatalog,profile),history:[]});
const settle=()=>new Promise(r=>setImmediate(r));
async function setup(server={programs:[],revision:0,userKey:'qa'},storage={}){
 const dom=new JSDOM('<section id="smartBuilder"></section>',{url:'https://qa.test',runScripts:'outside-only'}),w=dom.window;w.eval=code=>vm.runInContext(code,dom.getInternalVMContext());w.structuredClone=structuredClone;w.crypto.randomUUID=()=>require('node:crypto').randomUUID();w.confirm=()=>true;w.setInterval=()=>1;w.setTimeout=()=>1;w.clearTimeout=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 for(const [k,v] of Object.entries(storage))w.localStorage.setItem(k,v);
 w.fetch=async(url,opts)=>{if(!opts?.method)return {ok:true,status:200,json:async()=>structuredClone(server)};if(server.fail)throw Error('offline');const input=JSON.parse(opts.body);if(input.revision!==server.revision)return {ok:false,status:409};server.programs=input.programs;server.revision++;return {ok:true,status:200,json:async()=>({revision:server.revision})};};
 w.COACH_SMART_ADVANCED_EXERCISES=c.window.COACH_SMART_ADVANCED_EXERCISES;w.COACH_SMART_REPLACEMENTS=c.window.COACH_SMART_REPLACEMENTS;w.catalog=catalog;w.eval(`const data={lang:'it',view:'smart',level:2};const $=id=>document.getElementById(id);const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');const locale=()=>({it:'it-IT',de:'de-DE',en:'en-GB'})[data.lang];const tr=()=>({levels:['Beginner','Intermediate','Advanced'],demo:'Demo'});const exerciseCatalog=catalog;const exerciseById=new Map(catalog.map(x=>[x.id,x]));const name=x=>data.lang==='it'?x.a:data.lang==='de'?x.de:x.b;const cue=x=>x.c;const diagram=()=>'';const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');const go=v=>{data.view=v;SmartBuilder.mount($('smartBuilder'))};`);
 for(const f of ['smart-builder-rules.js','smart-builder.js'])w.eval(fs.readFileSync(''+f,'utf8'));
 w.eval("SmartBuilder.mount($('smartBuilder'))");await settle();
 const click=async(sel)=>{const el=w.document.querySelector(sel);assert.ok(el,sel);el.click();await settle();};
 const input=(sel,value)=>{const el=w.document.querySelector(sel);assert.ok(el,sel);if(el.type==='checkbox')el.checked=value;else el.value=String(value);el.dispatchEvent(new w.Event('input',{bubbles:true}));el.dispatchEvent(new w.Event('change',{bubbles:true}));};
 const save=()=>click('[data-smart="save"]');
 return {w,dom,server,click,input,save,html:()=>w.document.getElementById('smartBuilder').innerHTML,storage:()=>Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]))};
}
test('Advanced avoids beginner regressions; equipment, modes and exclusions respected',()=>{
 for(const mode of ['calisthenics','bodybuilding','hybrid'])for(const level of [0,1,2]){const p={...base,mode,level,gear:['wall','bar','bars','lowbar','vest','dumbbell','barbell','bench','inclineBench','declineBench','rack','machine','cable']};const sessions=rules.generate(advancedCatalog,p);assert.ok(sessions.every(s=>s.items.length));for(const s of sessions){assert.equal(new Set(s.items.map(x=>x.id)).size,s.items.length);for(const item of s.items){const m=rules.meta[item.id];assert.ok(m.gear.every(g=>p.gear.includes(g)));assert.ok(m.level<=level);if(level===2)assert.ok(!m.easy);if(mode==='calisthenics')assert.notEqual(m.kind,'gym');}}}
 assert.equal(rules.generate(advancedCatalog,{...base,mode:'bodybuilding',gear:['dumbbell','inclineBench']})[0].items[0].id,'smart-incline-db');
 assert.ok(rules.generate(advancedCatalog,{...base,avoid:['push']}).every(s=>s.items.every(x=>x.group!=='push')));
});
test('replacement includes all bench angles across equipment but keeps exact muscle',()=>{const p=program(),s=p.sessions[0],item={...s.items[0],slot:undefined},alts=rules.alternatives(catalog,p.profile,s,item);for(const id of ['atlas-023','atlas-024','smart-incline-db','smart-decline-db','smart-incline-bb','smart-decline-bb','smart-cable-fly'])assert.ok(alts.some(x=>x.id===id),id);assert.ok(alts.every(x=>rules.meta[x.id].muscle==='chest'));});
test('Tuesday start, manual weekends, year and DST boundaries; migration is lossless and idempotent',()=>{
 assert.deepEqual(rules.scheduledDays(base).slice(0,4).map(d=>rules.dateAt(base.startDate,d)),['2026-11-17','2026-11-19','2026-11-21','2026-11-23']);
 assert.deepEqual(rules.scheduledDays({...base,weeks:1,schedule:'manual',weekdays:[1,5,6]}),[0,4,5]);assert.equal(rules.dateAt('2026-12-31',2),'2027-01-02');assert.equal(rules.dateAt('2027-03-27',2),'2027-03-29');
 const old={id:'old',created:Date.UTC(2026,10,17,12),profile:{...base},sessions:program().sessions,history:[{position:1,date:'2026-11-19',exercises:[]}],daySessions:{2:{items:[{id:'floor-push-up'}]}},dayDrafts:{2:[[{reps:8,kg:10}]]}};const n=rules.normalize(old);assert.equal(n.history[0].position,2);assert.equal(n.dayDrafts[4][0][0].kg,10);assert.equal(n.daySessions[4].items[0].id,'floor-push-up');assert.deepEqual(rules.normalize(n),n);assert.equal(old.history[0].position,1);
});
test('new form, translations, generation and duplicate protection',async()=>{const a=await setup();try{
 await a.click('[data-smart="new"]');
 for(const lang of ['it','de','en']){a.w.eval(`data.lang='${lang}';SmartBuilder.mount($('smartBuilder'))`);assert.ok(!/undefined/.test(a.html()));assert.match(a.html(),/inclineBench/);}
 for(const [k,v] of Object.entries({age:35,height:180,weight:80,level:2,mode:'calisthenics',startDate:'2026-11-17'}))a.input(`[name="${k}"]`,v);a.input('[name="gear"][value="bar"]',true);a.input('[name="gear"][value="bars"]',true);
 const submitted=a.w.document.querySelector('#smartProfile');await a.click('#smartProfile button[type="submit"]');assert.equal(a.server.programs.length,1);
 const generated=a.server.programs[0];
 assert.deepEqual(generated.trainingDays.slice(0,8),[0,2,4,6,7,9,11,13]);
 assert.equal(generated.sessions.length,4);
 for(const {items} of generated.sessions){
  assert.deepEqual(items.map(x=>x.slot),['upperChest','back','shoulders','biceps','triceps','quads','posteriorChain','core']);
  assert.equal(new Set(items.map(x=>x.id)).size,8);
  assert.ok(items.every(x=>x.sets===2));
 }
 const reopened=await setup(a.server);
 try{assert.equal(reopened.w.document.querySelectorAll('.smart-exercise').length,8);}
 finally{reopened.dom.window.close();}
 submitted.dispatchEvent(new a.w.Event('submit',{bubbles:true,cancelable:true}));await settle();assert.equal(a.server.programs.length,1);
 await a.click('[data-smart="edit"]');await a.click('#smartProfile button[type="submit"]');assert.equal(a.server.programs.length,1);
 await a.click('[data-smart="new"]');for(const [k,v] of Object.entries({age:35,height:180,weight:80,level:2,mode:'calisthenics',startDate:'2026-11-17'}))a.input(`[name="${k}"]`,v);a.input('[name="gear"][value="bar"]',true);a.input('[name="gear"][value="bars"]',true);await a.click('#smartProfile button[type="submit"]');assert.equal(a.server.programs.length,2);
 const revision=a.server.revision;let storage=a.storage();for(let i=0;i<10;i++){const reopened=await setup(a.server,storage);assert.equal(a.server.programs.length,2);assert.equal(a.server.revision,revision);assert.equal(reopened.w.document.querySelector('#smartProfile'),null);assert.equal(reopened.w.document.querySelector('[aria-pressed="true"][data-smart="select"]').dataset.id,a.server.programs[1].id);storage=reopened.storage();reopened.dom.window.close();}
 assert.equal(a.w.document.querySelector('#smartRetry').hidden,true);
 }finally{a.dom.window.close()}});
test('replacement and doses affect selected day only, survive reload; arbitrary rest day creation stays isolated',async()=>{
 const server={programs:[program()],revision:1,userKey:'qa'},a=await setup(server);let b;
 try{await a.click('[data-smart="select"]');const before=JSON.stringify(server.programs[0].sessions);await a.click('[data-smart="replace"][data-index="0"]');a.input('#smartReplacement','smart-incline-db');await a.click('[data-smart="applyReplace"]');for(const [k,v] of Object.entries({sets:2,target:10,kg:20,rest:60}))a.input(`[data-dose="0"] [name="${k}"]`,v);await a.click('[data-smart="dose"][data-index="0"]');a.input('[data-row="0"][data-set="0"] [data-log="reps"]',10);await a.save();assert.equal(server.programs[0].daySessions[0].items[0].id,'smart-incline-db');assert.equal(JSON.stringify(server.programs[0].sessions),before);
 const day2=JSON.stringify(rules.daySession(server.programs[0],2));await a.click('[data-smart="day"][data-offset="1"]');await a.click('[data-smart="createDay"]');await a.save();assert.equal(JSON.stringify(rules.daySession(server.programs[0],2)),day2);assert.ok(server.programs[0].trainingDays.includes(1));
 await a.click('[data-smart="day"][data-offset="0"]');b=await setup(server,a.storage());assert.match(b.html(),/Panca inclinata con manubri/);assert.equal(b.w.document.querySelector('[data-log="reps"]').value,'10');assert.equal(b.w.document.querySelector('[name="kg"]').value,'20');
 }finally{a.dom.window.close();b?.dom.window.close();}
});
test('start pause resume finish preserve sets and duration and prevent duplicate completion',async()=>{
 const server={programs:[program()],revision:1,userKey:'qa'},a=await setup(server);try{await a.click('[data-smart="select"]');await a.click('[data-smart="start"]');await a.click('[data-smart="pause"]');assert.equal(server.programs[0].runs[0].status,'paused');await a.click('[data-smart="resumeRun"]');a.input('[data-row="0"][data-set="0"] [data-log="reps"]',8);await a.click('[data-smart="finish"]');assert.equal(server.programs[0].history.length,1);assert.equal(server.programs[0].history[0].exercises[0].sets[0].reps,8);assert.equal(server.programs[0].runs[0].status,'finished');assert.ok(!a.w.document.querySelector('[data-smart="finish"]'));}finally{a.dom.window.close();}
 let r=rules.transition(undefined,'start',1000);r=rules.transition(r,'pause',6000);assert.equal(rules.elapsed(r,20000),5000);r=rules.transition(r,'resume',20000);assert.equal(rules.elapsed(r,22000),7000);
});
test('failed save recovers locally and conflict never silently overwrites another device',async()=>{
 const server={programs:[program()],revision:1,userKey:'qa'},a=await setup(server);let b,c;try{await a.click('[data-smart="select"]');server.fail=true;a.input('[data-row="0"][data-set="0"] [data-log="reps"]',9);await a.save();assert.match(a.html(),/Modifiche conservate/);const storage=a.storage();b=await setup(server,storage);assert.equal(b.w.document.querySelector('[data-log="reps"]').value,'9');server.fail=false;server.revision=2;c=await setup(server,storage);assert.match(c.html(),/non sincronizzata/);assert.equal(server.programs[0].dayDrafts[0],undefined);}finally{a.dom.window.close();b?.dom.window.close();c?.dom.window.close();}
});

test('opening without stored selection restores latest program without writes',async()=>{
 const server={programs:[program(),{...program(),id:'p2'}],revision:2,userKey:'qa'},a=await setup(server);
 try{assert.equal(a.w.document.querySelector('#smartProfile'),null);assert.equal(a.w.document.querySelector('[data-smart="select"][aria-pressed="true"]').dataset.id,'p2');assert.equal(server.revision,2);assert.equal(server.programs.length,2);}finally{a.dom.window.close();}
});

test('viewing and editing days never completes them; explicit completion is recorded once',async()=>{
 const server={programs:[program()],revision:1,userKey:'qa'},a=await setup(server);
 try{
  await a.click('[data-smart="day"][data-offset="2"]');
  assert.equal(server.revision,1);
  assert.equal(server.programs[0].history.length,0);
  a.input('[data-log="skipped"]',true);
  await a.click('[data-smart="finish"]');
  assert.match(a.html(),/Registra almeno una serie eseguita/);
  a.input('[data-log="skipped"]',false);
  a.input('[data-log="reps"]',8);
  a.w.confirm=()=>false;
  await a.click('[data-smart="finish"]');
  await a.save();
  assert.equal(server.programs[0].history.length,0);
  a.w.confirm=()=>true;
  const finish=a.w.document.querySelector('[data-smart="finish"]');
  await a.click('[data-smart="finish"]');
  finish.click();
  await settle();
  assert.equal(server.programs[0].history.length,1);
  assert.equal(server.programs[0].history[0].id,'p1:0:2');
  assert.match(a.html(),/Storico \(1\)/);
 }finally{a.dom.window.close();}
});

test('practice reset previews the scope, preserves legacy and real records, and survives reopening',async()=>{
 const p=program();
 const legacy={position:4,date:'2026-11-21',exercises:[{id:p.sessions[0].items[0].id,sets:[{reps:8}]}]};
 const skipped={position:6,date:'2026-11-23',exercises:[{id:p.sessions[0].items[0].id,sets:[{skipped:true}]}]};
 p.history=[legacy,skipped];
 p.dayDrafts[2]=[[{reps:9}]];
 p.archivedDrafts=[{day:0,id:'original',sets:[{reps:7}]}];
 const server={programs:[p],revision:1,userKey:'qa'},a=await setup(server);
 let b;
 try{
  await a.click('[data-smart="day"][data-offset="2"]');
  assert.equal(a.w.document.querySelector('[data-smart="practice"]'),null);
  await a.click('[data-smart="day"][data-offset="0"]');
  await a.click('[data-smart="practice"]');
  await a.click('[data-smart="start"]');
  a.input('[data-log="reps"]',8);
  await a.click('[data-smart="finish"]');
  assert.match(a.html(),/Prova conclusa/);
  assert.match(a.html(),/Storico \(1\)/);
  assert.deepEqual(server.programs[0].history,[legacy,skipped]);
  let prompt;
  a.w.confirm=message=>{prompt=message;return false;};
  await a.click('[data-smart="resetPractice"]');
  assert.match(prompt,/Giorni di prova: 1. Prove concluse: 1/);
  assert.equal(server.programs[0].dayDrafts[0][0][0].reps,8);
  a.w.confirm=()=>true;
  await a.click('[data-smart="resetPractice"]');
  assert.deepEqual(server.programs[0].practiceDays,{});
  assert.deepEqual(server.programs[0].dayDrafts,p.dayDrafts);
  assert.deepEqual(server.programs[0].archivedDrafts,p.archivedDrafts);
  assert.deepEqual(server.programs[0].history,p.history);
  assert.deepEqual(server.programs[0].sessions,p.sessions);
  assert.equal(server.programs[0].runs[0],undefined);
  b=await setup(server,a.storage());
  assert.ok(b.w.document.querySelector('[data-smart="practice"]'));
  await b.click('[data-smart="resetPractice"]');
  assert.match(b.html(),/Non ci sono allenamenti identificati come prove/);
 }finally{a.dom.window.close();b?.dom.window.close();}
});

test('a saved response lost before closing is recognized on reopening without an extra write',async()=>{
 const server={programs:[program()],revision:1,userKey:'qa'},a=await setup(server);
 let b;
 try{
  const fetch=a.w.fetch;
  a.w.fetch=async(...args)=>{await fetch(...args);throw Error('response lost');};
  a.input('[data-log="reps"]',9);
  await a.save();
  assert.equal(a.w.document.querySelector('#smartRetry').hidden,false);
  assert.equal(server.revision,2);
  b=await setup(server,a.storage());
  assert.equal(b.w.document.querySelector('#smartStatus').textContent,'Salvato');
  assert.equal(b.w.document.querySelector('#smartRetry').hidden,true);
  assert.equal(b.w.document.querySelector('[data-log="reps"]').value,'9');
  assert.equal(server.revision,2);
 }finally{a.dom.window.close();b?.dom.window.close();}
});

test('Home resumes an active session in another saved program without generating a new program',async()=>{
 const active=program(), selected={...program(),id:'p2'};
 active.runs[0]={status:'paused',elapsedMs:1000};
 const server={programs:[active,selected],revision:2,userKey:'qa'};
 const a=await setup(server);
 try{
  assert.equal(a.w.document.querySelector('[aria-pressed="true"][data-smart="select"]').dataset.id,'p2');
  const summary=await a.w.eval('SmartBuilder.homeSummary()');
  assert.equal(summary.action.programId,'p1');
  assert.equal(summary.action.inProgress,true);
  await a.w.eval('SmartBuilder.openFromHome({programId:"p1",day:0})');
  assert.equal(a.w.document.querySelector('[aria-pressed="true"][data-smart="select"]').dataset.id,'p1');
  assert.ok(a.w.document.querySelector('[data-smart="resumeRun"]'));
  assert.equal(server.programs.length,2);
  assert.equal(server.revision,2);
 }finally{a.dom.window.close()}
});

test('regenerating an old Advanced plan preserves the exercises and sets of active days',async()=>{
 const profile={...base,days:3};
 const sessions=rules.generate(catalog,{...profile,level:1});
 const old=rules.normalize({
  schemaVersion:2,id:'legacy-advanced',created:Date.UTC(2026,10,17,12),profile,sessions,
  history:[{position:0,date:'2026-11-17',exercises:[{id:sessions[0].items[0].id,sets:[{reps:8}]}]}],
  dayDrafts:{2:[[{reps:9}]]},runs:{2:{status:'paused',elapsedMs:1000}}
 });
 const server={programs:[old],revision:1,userKey:'qa'},app=await setup(server);
 try{
  await app.click('[data-smart="edit"]');
  await app.click('#smartProfile button[type="submit"]');
  const saved=server.programs[0];
  assert.equal(saved.profile.days,4);
  assert.deepEqual(saved.history,old.history);
  assert.deepEqual(saved.dayDrafts,old.dayDrafts);
  assert.deepEqual(saved.runs,old.runs);
  assert.deepEqual(saved.daySessions[0],sessions[0]);
  assert.deepEqual(saved.daySessions[2],sessions[1]);
  assert.equal(rules.daySession(saved,4).items.length,8);
 }finally{app.dom.window.close();}
});


test('triceps replacement offers real equipment options and saves a manual swap in the correct slot',async()=>{
 const p=program();
 const index=p.sessions[0].items.findIndex(item=>item.slot==='triceps');
 Object.assign(p.sessions[0].items[index],{id:'diamond-push-up',rest:105});
 const a=await setup({programs:[p],revision:1,userKey:'qa'});
 try{
  await a.click(`[data-smart="replace"][data-index="${index}"]`);
  const filter='[data-replace-filter]';
  const optionIds=()=>Array.from(a.w.document.querySelector('#smartReplacement').options,o=>o.value);
  for(const [gear,id] of Object.entries({
   vest:'smart-diamond-vest',bars:'smart-upright-dips',dumbbell:'smart-db-kickback',
   barbell:'smart-bb-close-grip',bench:'smart-bench-triceps-bodyweight',
   inclineBench:'smart-db-incline-triceps',declineBench:'smart-db-decline-triceps',
   machine:'smart-machine-dip',cable:'smart-cable-triceps-overhead'
  })){
   a.input(filter,gear);
   assert.ok(optionIds().includes(id),gear);
   assert.ok(optionIds().every(id=>rules.meta[id].gear.includes(gear)));
  }
  assert.equal(a.w.document.querySelector(filter+' option[value="wall"]'),null);
  a.input(filter,'barbell');
  assert.match(a.w.document.querySelector('option[value="smart-bb-close-grip"]').textContent,/Bilanciere, Panca piana \/ supporto stabile, Rack con sicurezze/);
  a.input('#smartReplacement','smart-bb-close-grip');
  await a.click('[data-smart="applyReplace"]');
  await a.save();
  const item=a.server.programs[0].daySessions[0].items[index];
  assert.equal(item.id,'smart-bb-close-grip');
  assert.equal(item.slot,'triceps');
  assert.equal(item.sets,2);
  assert.equal(item.rest,105);
  assert.match(a.w.document.querySelector(`[data-exercise="${index}"] h3`).textContent,/Panca piana a presa stretta/);
 }finally{a.dom.window.close();}
});

test('the replacement picker offers appropriate equipment across all eight Full Body slots',async()=>{
 const p=program();
 const a=await setup({programs:[p],revision:1,userKey:'qa'});
 const expected={
  upperChest:{vest:'smart-weighted-decline-push',inclineBench:'smart-low-incline-db-fly',cable:'smart-cable-upper-fly',machine:'smart-machine-incline-press'},
  back:{inclineBench:'smart-chest-supported-row',vest:'smart-weighted-inverted-row',barbell:'atlas-027',machine:'smart-machine-row',cable:'smart-lat-pullover'},
  shoulders:{barbell:'smart-barbell-overhead-press',inclineBench:'smart-db-seated-press',cable:'smart-cable-lateral-raise',vest:'smart-weighted-pike',machine:'smart-machine-lateral-raise'},
  biceps:{vest:'smart-weighted-chin-up',barbell:'smart-bb-curl',cable:'atlas-009',inclineBench:'smart-db-incline-curl',machine:'smart-machine-curl'},
  triceps:{vest:'smart-diamond-vest',inclineBench:'smart-db-incline-triceps',machine:'smart-machine-dip'},
  quads:{dumbbell:'smart-db-bulgarian',bench:'step-up',vest:'smart-weighted-split-squat',barbell:'atlas-021',cable:'smart-cable-squat',machine:'atlas-003'},
  posteriorChain:{bench:'smart-heel-elevated-bridge',barbell:'smart-bb-rdl',cable:'smart-cable-leg-curl',vest:'smart-weighted-bridge',dumbbell:'smart-db-hip-thrust',machine:'atlas-006'},
  core:{vest:'smart-weighted-plank',declineBench:'smart-decline-reverse-crunch',bars:'smart-parallel-knee-raise',dumbbell:'smart-db-crunch',barbell:'smart-barbell-rollout',machine:'smart-machine-crunch',cable:'smart-pallof-press'}
 };
 try{
  for(const [index,item] of p.sessions[0].items.entries()){
   await a.click(`[data-smart="replace"][data-index="${index}"]`);
   for(const [gear,id] of Object.entries(expected[item.slot])){
    a.input('[data-replace-filter]',gear);
    const options=Array.from(a.w.document.querySelector('#smartReplacement').options,o=>o.value);
    assert.ok(options.includes(id),`${item.slot}: ${gear} should offer ${id}`);
    assert.ok(options.every(id=>rules.meta[id].gear.includes(gear)));
   }
  }
  a.input('[data-replace-filter]','vest');
  a.input('#smartReplacement','smart-weighted-plank');
  assert.match(a.w.document.querySelector('#smartReplacementGear').textContent,/Giubbotto/);
  await a.click('[data-smart="applyReplace"]');
  await a.save();
  const core=a.server.programs[0].daySessions[0].items.at(-1);
  assert.equal(core.id,'smart-weighted-plank');
  assert.equal(core.slot,'core');
  assert.equal(core.hold,true);
  assert.equal(core.sets,2);
 }finally{a.dom.window.close();}
});

test('new exercises resolve in three languages and expand legacy swaps without changing generation',()=>{
 const manual=JSON.parse(JSON.stringify(c.window.COACH_SMART_REPLACEMENTS));
 const fullCatalog=advancedCatalog.concat(manual);
 const ids=new Set(fullCatalog.map(x=>x.id));
 assert.equal(ids.size,fullCatalog.length);
 for(const item of manual){
  assert.equal(rules.meta[item.id]?.manualOnly,true,item.id);
  assert.ok(item.a&&item.b&&item.de&&item.c&&item.d&&item.cueDe,item.id);
 }
 assert.ok(Object.keys(rules.meta).every(id=>ids.has(id)));
 const gear=['wall','bar','lowbar','bars','vest','dumbbell','barbell','bench','inclineBench','declineBench','rack','machine','cable'];
 for(const style of ['full','auto','split'])for(const level of [0,1,2])for(const mode of ['hybrid','calisthenics','bodybuilding']){
  const profile={...base,style,level,mode,gear};
  const originalCatalog=advancedCatalog.filter(x=>!rules.meta[x.id]?.manualOnly);
  assert.deepEqual(rules.generate(fullCatalog,profile),rules.generate(originalCatalog,profile));
 }
 for(const [id,expected] of [
  ['floor-push-up','smart-db-floor-press'],['glute-bridge','smart-bb-hip-thrust'],
  ['atlas-006','smart-bodyweight-leg-curl'],['calf-raise','smart-bench-calf-raise'],
  ['tuck-front-lever','front-lever']
 ]){
  const item={id};
  const choices=rules.alternatives(fullCatalog,base,{items:[item]},item);
  assert.ok(choices.some(x=>x.id===expected),id);
  assert.ok(choices.every(x=>rules.meta[x.id].muscle===rules.meta[id].muscle));
 }
 const upper={id:'decline-push-up',slot:'upperChest'};
 const upperChoices=rules.alternatives(fullCatalog,base,{items:[upper]},upper);
 assert.ok(!upperChoices.some(x=>['knee-push-up','atlas-024','smart-decline-db'].includes(x.id)));
});

test('each exercise can save the entire session as a resumable draft',async()=>{
 const server={programs:[program()],revision:1,userKey:'qa'};
 const a=await setup(server);
 let reopened;
 try{
  const button=index=>`[data-exercise="${index}"] [data-smart="save"]`;
  assert.equal(a.w.document.querySelectorAll('[data-exercise] [data-smart="save"]').length,8);
  assert.equal(a.w.document.querySelector(button(3)).textContent,'Salva sessione');
  await a.click(button(3));
  assert.equal(server.revision,1);
  assert.equal(a.w.document.querySelector('[data-exercise="3"] [data-session-save-status]').textContent,'Salvato');
  await a.click('[data-smart="start"]');
  a.input('[data-row="0"][data-set="0"] [data-log="reps"]',8);
  a.input('[data-row="3"][data-set="0"] [data-log="kg"]',12);
  a.input('[data-row="3"][data-set="0"] [data-log="reps"]',6);

  server.fail=true;
  await a.click(button(3));
  assert.match(a.w.document.querySelector('[data-exercise="3"] [data-session-save-status]').textContent,/Modifiche conservate/);
  server.fail=false;
  await a.click(button(7));
  assert.equal(a.w.document.querySelector('[data-exercise="7"] [data-session-save-status]').textContent,'Salvato');
  assert.equal(a.w.document.querySelector('[data-exercise="3"] [data-session-save-status]').textContent,'');
  const saved=server.programs[0];
  assert.equal(saved.dayDrafts[0][0][0].reps,8);
  assert.deepEqual(saved.dayDrafts[0][3][0],{kg:12,reps:6});
  assert.equal(saved.runs[0].status,'running');
  assert.equal(saved.history.length,0);

  reopened=await setup(server);
  assert.equal(reopened.w.document.querySelector('[data-row="3"][data-set="0"] [data-log="reps"]').value,'6');
  for(const [lang,label] of [['en','Save session'],['de','Einheit speichern']]){
   reopened.w.eval(`data.lang='${lang}';SmartBuilder.mount($('smartBuilder'))`);
   assert.equal(reopened.w.document.querySelector(button(7)).textContent,label);
  }
 }finally{a.dom.window.close();reopened?.dom.window.close();}
});
