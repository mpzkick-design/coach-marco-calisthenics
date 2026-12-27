const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {JSDOM}=require(process.env.COACH_TEST_JSDOM||'jsdom');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(root+'/index.html','utf8');
async function setup(saved,premium=true){
 const dom=new JSDOM(html,{url:'https://coach.test/',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;
 const nativeClose=w.close.bind(w),NativeObserver=w.MutationObserver;w.close=()=>setTimeout(nativeClose,0);w.MutationObserver=class extends NativeObserver{constructor(fn){super((...args)=>{if(w.document)fn(...args)})}};

 w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.fetch=async url=>url==='/api/account/training'||url==='/api/account/measurements'?{ok:false,status:401}:{ok:true,json:async()=>({premium})};w.confirm=()=>true;w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}disconnect(){}};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
 if(saved)w.localStorage.setItem('coach-marco-levels-v2:guest',saved);
 const code=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(([,attrs,inline])=>{const src=attrs.match(/src="([^"]+)"/);return src?fs.readFileSync(path.resolve(root,src[1].split('?')[0].replace(/^\//,'')),'utf8'):inline}).join('\n');
 w.eval(code+'\nwindow.qa={run:code=>eval(code)};');
 await w.CoachTraining.ready;
 w.qa.run('premiumStatus={premium:'+premium+'}');
 return {dom,w,run:code=>w.qa.run(code)};
}
const plain=x=>JSON.parse(JSON.stringify(x));
test('18 actual plans × 3 languages: 8 exercises, original prefixes, conditional alternative buttons and mapping',async()=>{
 const {dom,w,run}=await setup();try{
 assert.equal(run('alternativeIdMap.size'),100);assert.equal(run('new Set(alternativeIdMap.values()).size'),100);
 assert.equal(run("alternativeIdMap.get('55')"),'pull-up');assert.equal(run("alternativeIdMap.get('46')"),'parallel-dip');assert.equal(run("alternativeIdMap.get('94')"),'thoracic-rotation');
 for(const mode of ['bodyweight','gym','mixed'])for(const level of [0,1,2])for(const day of [0,1])for(const lang of ['it','de','en']){
 run(`Object.assign(data,{trainingMode:'${mode}',level:${level},day:${day},lang:'${lang}',view:'workout',active:null});render()`);
 const plan=plain(run('getPlan()'));assert.equal(plan.length,8,`${mode}/${level}/${day}`);assert.equal(new Set(plan.map(x=>x.id)).size,8);assert.ok(plan.every(x=>x.s<=3));
 if(mode==='bodyweight')assert.deepEqual(plan.slice(0,run(`plans[${level}][${day}].length`)).map(x=>x.id),plain(run(`plans[${level}][${day}].map(x=>x.id)`)));
 assert.equal(w.document.querySelectorAll('.alternative-find').length,run('getPlan().filter((x,i)=>availableAlternativeRows(alternativeReverseMap.get(x.id),i).length).length'));
 for(let i=0;i<8;i++){if(!run(`availableAlternativeRows(alternativeReverseMap.get(getPlan()[${i}].id),${i}).length`))continue;run(`openAlternatives(${i})`);const count=w.document.querySelectorAll('.alternative-results article').length;assert.ok(count>=1&&count<=3);assert.equal(w.document.querySelectorAll('.alternative-results button.primary').length,count);assert.equal(w.document.querySelectorAll('#alternativeDialog input,#alternativeDialog select').length,0);assert.equal(w.document.querySelectorAll('.alternative-results img,.alternative-results video').length,0);run('closeAlternatives()');}
 }
 }finally{dom.window.close()}
});
test('active replacement preserves plan, doses, completed sets, running timer; restore, reload, finish and switches isolate sessions',async()=>{
 const {dom,w,run}=await setup();try{
 run("data.view='workout';data.trainingMode='gym';render();start();toggleSet(0,0)");
 const before=plain(run('getPlan()')),stored=run('JSON.stringify(data.customPlans)'),timer=run('tick'),started=run('data.active.startedAt');
 run("openAlternatives(0);selectAlternative('19')");
 assert.equal(run('getPlan()[0].id'),'atlas-019');assert.equal(run('tick'),timer);assert.equal(run('data.active.startedAt'),started);assert.equal(run('data.active.done[0]'),'0-0');assert.equal(run('data.active.setExercises["0-0"]'),'atlas-003');
 assert.equal(run('JSON.stringify(data.customPlans)'),stored);assert.deepEqual(plain(run('getPlan().slice(1)')),before.slice(1));for(const k of ['s','r','t'])assert.equal(run(`getPlan()[0].${k}`),before[0][k]);
 const saved=w.localStorage.getItem('coach-marco-levels-v2:guest'),second=await setup(saved);assert.equal(second.run('getPlan()[0].id'),'atlas-019');second.dom.window.close();
 run('restoreAlternative(0)');assert.equal(run('getPlan()[0].id'),before[0].id);
 run("openAlternatives(0);selectAlternative('19');finish()");assert.equal(run('getPlan()[0].id'),before[0].id);assert.equal(run('data.history.length'),1);assert.equal(run('data.history[0].exerciseLog.setExercises["0-0"]'),'atlas-003');
 run("openAlternatives(0);selectAlternative('19');chooseTrainingMode('mixed');chooseTrainingMode('gym')");assert.equal(run('getPlan()[0].id'),before[0].id);
 }finally{dom.window.close()}
});
test('automatic ranking covers all 100 exercises, only usable results, no manual filters, translations and Premium gates',async()=>{
 const {dom,w,run}=await setup();try{
 for(const lang of ['it','de','en'])for(let id=1;id<=100;id++){
  run(`data.lang='${lang}'`);const rows=plain(run(`alternativeRows('${id}')`));
  assert.ok(rows.every(row=>run(`primaryMuscle('${id}')===primaryMuscle('${row.id}')`)));assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
  assert.ok(rows.every(x=>x.inCatalog&&x.id!==String(id)&&x.title));
  for(const row of rows)assert.ok(run(`exerciseById.has(alternativeIdMap.get('${row.id}'))`));
  for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];assert.ok(a.movementRank<b.movementRank||a.movementRank===b.movementRank&&(a.muscleRank>b.muscleRank||a.muscleRank===b.muscleRank&&a.equipmentRank<=b.equipmentRank));}
 }
 assert.equal(run("alternativeRows('13').length"),1,'do not fill calf alternatives with unrelated exercises');
 assert.equal(run("alternativeIdMap.get(alternativeRows('13')[0].id)"),'calf-raise');
 run("data.lang='en';data.trainingMode='gym';data.customPlans[planKey()]=[{id:'atlas-010',dose:{s:2,r:'13',t:125}}];data.view='workout';render();openAlternatives(0)");
 assert.equal(run('getPlan().length'),1);assert.equal(run('getPlan()[0].t'),125);
 assert.equal(w.document.querySelectorAll('#alternativeDialog input,#alternativeDialog select').length,0);
 assert.ok(w.document.querySelectorAll('.alternative-results button.primary').length>=3);
 run("selectAlternative('X01')");assert.equal(run('getPlan()[0].id'),'atlas-010');
 run("data.lang='de';renderAlternatives()");assert.ok(w.document.querySelector('#alternativeTitle').textContent.includes('Einheit'));
 run("closeAlternatives();premiumStatus={premium:false};choose(2,0)");assert.equal(run('data.view'),'premium');assert.equal(run('data.level'),0);
 }finally{dom.window.close()}
});
