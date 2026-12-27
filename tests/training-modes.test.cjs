const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
function context(){const s={window:{},data:{level:0,day:0,lang:'it',trainingMode:'bodyweight',customPlans:{'0-0':[{id:'floor-push-up',dose:{s:2,r:'9',t:95}}]},swaps:{}},plans:Array.from({length:3},()=>Array.from({length:2},()=>[{id:'floor-push-up',s:3,r:'6–10',t:75}]))};vm.runInNewContext(fs.readFileSync('training-atlas-data.js','utf8'),s);vm.runInNewContext('const exerciseCatalog=window.COACH_EXERCISES.map(([id,group,k,b,a,de,r,t,d,c,cueDe])=>({id,group,k,b,a,de,r,t,d,c,cueDe,s:3}));const exerciseById=new Map(exerciseCatalog.map(x=>[x.id,x]));',s);vm.runInNewContext(fs.readFileSync('training-modes.js','utf8'),s);const src=fs.readFileSync('index.html','utf8');for(const name of ['planKey','getPlan','ensurePlan'])vm.runInNewContext(src.match(new RegExp('function '+name+'[^\\n]+'))[0],s);return s}
test('18 plans cover every type, level and session with matching media and isolated storage',()=>{
 const s=context();
 for(const mode of ['bodyweight','gym','mixed'])for(const level of [0,1,2])for(const day of [0,1]){
  Object.assign(s.data,{trainingMode:mode,level,day});const p=vm.runInNewContext('getPlan()',s);assert.ok(p.length>0);for(const x of p){assert.ok(s.window.COACH_TRAINING_ATLAS[x.id]);assert.ok(x.s>=1&&x.s<=3&&x.t>0)}
  if(mode==='gym')assert.ok(p.every(x=>s.window.COACH_TRAINING_ATLAS[x.id].category==='pesi'));
  if(mode==='mixed'){assert.ok(p.some(x=>s.window.COACH_TRAINING_ATLAS[x.id].category==='pesi'));assert.ok(p.some(x=>s.window.COACH_TRAINING_ATLAS[x.id].category!=='pesi'))}
 }
 Object.assign(s.data,{trainingMode:'gym',level:0,day:0});vm.runInNewContext('ensurePlan()[0].dose={s:3,r:"11",t:110}',s);const gym=vm.runInNewContext('getPlan()',s);assert.equal(gym[0].t,110);
 s.data.trainingMode='bodyweight';assert.equal(vm.runInNewContext('planKey()',s),'0-0');assert.equal(vm.runInNewContext('getPlan()[0].r',s),'9');
 s.data.trainingMode='mixed';assert.notEqual(vm.runInNewContext('getPlan()[0].t',s),110);
 s.data.trainingMode='gym';assert.equal(vm.runInNewContext('getPlan()[0].r',s),'11');
});
function switchingContext(){const s=context();Object.assign(s,{document:{hidden:false},performance,save(){s.saved=(s.saved||0)+1},render(){s.rendered=true},stopTimer(){s.stopped=true},preset(){s.stopped=true},$:()=>({open:false}),confirm:()=>true});s.data.history=[];s.data.active=null;vm.runInNewContext(fs.readFileSync('workout-log.js','utf8'),s);return s}
test('active workout without completed sets switches immediately, with no empty history',()=>{
 const s=switchingContext();s.data.active={done:[],startedAt:123};s.confirm=()=>{throw Error('Unexpected confirmation')};assert.equal(vm.runInNewContext('chooseTrainingMode("gym")',s),true);assert.equal(s.data.trainingMode,'gym');assert.equal(s.data.active,null);assert.equal(s.data.history.length,0);assert.ok(s.saved&&s.rendered&&s.stopped);assert.ok(!vm.runInNewContext('trainingModeSelector()',s).includes('disabled'));
});
test('cancel preserves active sets, current type and history',()=>{
 const s=switchingContext();s.data.active={done:['0-0'],startedAt:123};s.confirm=()=>false;assert.equal(vm.runInNewContext('chooseTrainingMode("gym")',s),false);assert.equal(s.data.trainingMode,'bodyweight');assert.equal(s.data.active.done[0],'0-0');assert.equal(s.data.history.length,0);assert.equal(s.saved,undefined);
});
test('confirm saves old workout under its original mode before switching',()=>{
 const s=switchingContext();Object.assign(s.data,{level:2,day:1,trainingMode:'mixed',active:{done:['0-0','1-0'],startedAt:Date.now()-10000}});assert.equal(vm.runInNewContext('chooseTrainingMode("gym")',s),true);assert.equal(s.data.active,null);assert.equal(s.data.history.length,1);const h=s.data.history[0];assert.equal(h.trainingMode,'mixed');assert.equal(h.level,2);assert.equal(h.day,1);assert.equal(h.sets,2);assert.ok(h.duration>=10);assert.equal(s.data.trainingMode,'gym');assert.equal(vm.runInNewContext('chooseTrainingMode("gym")',s),true);assert.equal(s.data.history.length,1);
});
test('level/session switching keeps Premium restrictions and saves completed sets only after confirmation',()=>{
 const s=switchingContext(),html=fs.readFileSync('index.html','utf8');vm.runInNewContext(html.slice(html.indexOf('function choose(l,d)'),html.indexOf('function start()')),s);s.hasPremium=()=>false;s.go=v=>s.route=v;s.data.active={done:['0-0'],startedAt:Date.now()};assert.equal(vm.runInNewContext('choose(2,0)',s),false);assert.equal(s.route,'premium');assert.equal(s.data.active.done.length,1);s.hasPremium=()=>true;s.confirm=()=>false;assert.equal(vm.runInNewContext('choose(1,1)',s),false);assert.equal(s.data.level,0);s.confirm=()=>true;assert.equal(vm.runInNewContext('choose(1,1)',s),true);assert.equal(s.data.level,1);assert.equal(s.data.day,1);assert.equal(s.data.history[0].level,0);assert.equal(s.data.active,null);
});
