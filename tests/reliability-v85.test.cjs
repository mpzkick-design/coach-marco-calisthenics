const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {JSDOM}=require(process.env.COACH_TEST_JSDOM||'jsdom');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(root+'/index.html','utf8');
async function setup(saved,premium=true){
 const dom=new JSDOM(html,{url:'https://coach.test/',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;
 const nativeClose=w.close.bind(w),NativeObserver=w.MutationObserver;w.close=()=>setTimeout(nativeClose,0);w.MutationObserver=class extends NativeObserver{constructor(fn){super((...args)=>{if(w.document)fn(...args)})}};

 w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.fetch=async url=>url==='/api/account/training'||url==='/api/account/measurements'||url==='/api/smart-workout'?{ok:false,status:401}:{ok:true,json:async()=>({premium})};w.confirm=()=>true;w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}disconnect(){}};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
 if(saved)w.localStorage.setItem('coach-marco-levels-v2:guest',saved);
 const code=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(([,attrs,inline])=>{const src=attrs.match(/src="([^"]+)"/);return src?fs.readFileSync(path.resolve(root,src[1].split('?')[0].replace(/^\//,'')),'utf8'):inline}).join('\n');
 w.eval(code+'\nwindow.qa={run:code=>eval(code)};');
 await w.CoachTraining.ready;
 w.qa.run('premiumStatus={premium:'+premium+'}');
 return {dom,w,run:code=>w.qa.run(code)};
}

test('failed workout persistence retains sets and history; retry stores exactly once',async()=>{
 const {dom,w,run}=await setup();try{run("data.lang='it';data.view='workout';start();toggleSet(0,0)");const proto=Object.getPrototypeOf(w.localStorage),real=proto.setItem;proto.setItem=()=>{throw Error('QuotaExceeded')};
 assert.equal(run('finish()'),false);assert.equal(run('data.active.done.length'),1);assert.equal(run('data.history.length'),0);assert.ok(!w.document.querySelector('#toast').textContent.includes('salvato!'));
 assert.equal(run("chooseTrainingMode('gym')"),false);assert.equal(run('data.active.done.length'),1);assert.equal(run('data.trainingMode'),'bodyweight');
 proto.setItem=real;assert.equal(run('finish()'),true);assert.equal(JSON.parse(w.localStorage.getItem('coach-marco-levels-v2:guest')).training.history.length,1);run('finish()');assert.equal(run('data.history.length'),1);
 }finally{dom.window.close()}
});
test('running and paused recovery restore duration and deadline; expired recovery stays finished',async()=>{
 const one=await setup();let two,three,four;try{one.run('preset(150);runTimer()');const saved=one.w.localStorage.getItem('coach-marco-levels-v2:guest');two=await setup(saved);assert.equal(two.run('timerDuration'),150);assert.equal(two.run('end'),one.run('end'));assert.ok(two.run('left')<=150&&two.run('left')>=148);assert.ok(two.run('tick'));
 two.run("go('profile');go('timer')");assert.equal(two.run('end'),one.run('end'));two.run('runTimer()');const paused=two.run('left');three=await setup(two.w.localStorage.getItem('coach-marco-levels-v2:guest'));assert.equal(three.run('left'),paused);assert.equal(three.run('tick'),null);
 const expired=JSON.parse(saved);expired.training.recovery.deadline=Date.now()-2000;four=await setup(JSON.stringify(expired));assert.equal(four.run('left'),0);assert.equal(four.run('tick'),null);assert.equal(four.run('timerDuration'),150);
 }finally{for(const x of [one,two,three,four])x?.dom.window.close()}
});
test('alternatives exclude occupied and reserved originals; restore preserves unique IDs',async()=>{
 const {dom,run}=await setup();try{run("data.view='workout';render();openAlternatives(0)");const rows=run("availableAlternativeRows(alternativeReverseMap.get(getPlan()[0].id),0)");for(const row of rows)assert.ok(!run('getPlan().slice(1).map(x=>x.id)').includes(run(`alternativeIdMap.get('${row.id}')`)));const id=rows[0].id;run(`selectAlternative('${id}')`);assert.equal(run('new Set(getPlan().map(x=>x.id)).size'),8);run('restoreAlternative(0)');assert.equal(run('new Set(getPlan().map(x=>x.id)).size'),8);
 }finally{dom.window.close()}
});
test('Home keeps Profile in the main navigation and Premium labels use the selected language',async()=>{
 const {dom,w,run}=await setup();try{for(const [lang,profile,restore] of [['it','Profilo e lingua','Ripristina acquisto'],['de','Profil und Sprache','Kauf wiederherstellen'],['en','Profile and language','Restore Purchase']]){run(`data.lang='${lang}';go('home')`);assert.equal(w.document.querySelector(`.coach-bronzi-frame [aria-label="${profile}"]`),null);assert.ok(w.document.querySelector('img[src="/bronzi-home-hero-v113.png"]'));w.document.querySelector('#bottomNav [data-view="profile"]').click();assert.equal(run('data.view'),'profile');run("premiumStatus={premium:false,status:'trial_expired'};go('premium')");assert.equal(w.document.querySelector('.premium-restore').textContent,restore);}}
 finally{dom.window.close()}
});

test('manual add and swap cannot introduce duplicates',async()=>{const {dom,run}=await setup();try{run("data.view='workout';render()");const id=run('getPlan()[1].id');run(`editPlan('add',-1,'${id}')`);assert.equal(run('getPlan().length'),8);run(`pickerIndex=0;applySwap('${id}')`);assert.equal(run('new Set(getPlan().map(x=>x.id)).size'),8)}finally{dom.window.close()}});

test('set measurements feed volume and are prefilled next time without auto recovery when disabled',async()=>{
 const {dom,w,run}=await setup();try{
  run("data.autoRecovery=false;data.view='workout';start()");
  w.document.getElementById('reps-0-0').value='12';
  w.document.getElementById('kg-0-0').value='15.5';
  run('toggleSet(0,0)');
  assert.equal(run('tick'),null);
  assert.equal(w.document.getElementById('recoveryBar').hidden,true);
  assert.equal(run('finish()'),true);
  assert.match(w.document.querySelector('.workout-summary').textContent,/186/);
  run("go('progress')");
  for (const [lang, title] of [['it','I MIEI RECORD'], ['de','MEINE REKORDE'], ['en','MY RECORDS']]) {
   run(`data.lang='${lang}';render()`);
   const progress=w.document.getElementById('intelligentProgress');
   assert.ok([...progress.querySelectorAll('h2')].some(h=>h.textContent===title));
   assert.match(progress.textContent,/15[.,]5 kg/);
  }
  run("data.view='workout';start()");
  assert.equal(w.document.getElementById('reps-0-0').value,'12');
  assert.equal(w.document.getElementById('kg-0-0').value,'15.5');
 }finally{dom.window.close()}
});

test('Home opens the beginner sheet, resumes its active session and keeps program creation separate',async()=>{
 const {dom,w,run}=await setup(undefined,false);
 try{
  const find=key=>w.document.querySelector(`[data-home="${key}"]`);
  for(const [lang,first,create] of [
   ['it','Inizia il primo allenamento','Crea il mio programma'],
   ['de','Erstes Training starten','Meinen Trainingsplan erstellen'],
   ['en','Start your first workout','Create my program']
  ]){
   run(`data.lang='${lang}';go('home')`);
   assert.equal(find('primary').textContent,first);
   assert.equal(find('create').textContent,create);
  }
  run("data.level=2;data.day=1;data.trainingMode='gym'");
  find('primary').click();
  assert.equal(run('data.view'),'workout');
  assert.equal(run('data.level'),0);
  assert.equal(run('data.day'),0);
  assert.equal(run('data.trainingMode'),'bodyweight');
  assert.equal(run('data.active'),null);
  run("start();toggleSet(0,0);go('home')");
  assert.equal(find('primary').textContent,'Continue workout');
  find('primary').click();
  assert.equal(run('data.view'),'workout');
  assert.equal(run('data.active.done.length'),1);
  run("go('home')");
  find('create').click();
  assert.equal(run('data.view'),'smart');
  assert.equal(run('data.active.done.length'),1);
 }finally{dom.window.close()}
});
