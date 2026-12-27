const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const root='';
test('100 workout exercises preserve every saved legacy identity and resolve both poses',()=>{
 const old={window:{}},s={window:{}};vm.runInNewContext(fs.readFileSync(root+'exercises.js','utf8'),old);vm.runInNewContext(fs.readFileSync(root+'training-atlas-data.js','utf8'),s);
 const rows=s.window.COACH_EXERCISES,atlas=s.window.COACH_TRAINING_ATLAS;
 assert.equal(rows.length,100);assert.equal(new Set(rows.map(x=>x[0])).size,100);
 for(const entry of old.window.COACH_EXERCISES)assert.ok(rows.some(x=>x[0]===entry[0]),entry[0]);
 for(const row of rows){const a=atlas[row[0]];assert.ok(row[1]&&row[2]);for(const key of ['frameA','frameB'])assert.ok(fs.statSync(root+a[key]).size>100);for(const lang of ['it','de','en'])assert.ok(a.cues[lang].length===2&&a.muscles[lang].length>5)}
});
test('workout dose overrides and saved plans still resolve new machine IDs and old exercise IDs',()=>{
 const s={window:{},data:{level:0,day:0,customPlans:{'0-0':[{id:'atlas-001',dose:{s:2,r:'10',t:120}},{id:'floor-push-up'}]},swaps:{}},plans:[[[{id:'floor-push-up'}]]]};
 vm.runInNewContext(fs.readFileSync(root+'training-atlas-data.js','utf8'),s);
 vm.runInNewContext('const exerciseCatalog=window.COACH_EXERCISES.map(([id,group,k,b,a,de,r,t,d,c,cueDe])=>({id,group,k,b,a,de,r,t,d,c,cueDe,s:3}));const exerciseById=new Map(exerciseCatalog.map(x=>[x.id,x]));',s);
 vm.runInNewContext(fs.readFileSync(root+'training-modes.js','utf8'),s);
 const src=fs.readFileSync(root+'index.html','utf8');vm.runInNewContext(src.match(/function planKey[^\n]+/)[0]+'\n'+src.match(/function getPlan[^\n]+/)[0],s);
 const result=vm.runInNewContext('getPlan()',s);assert.equal(result[0].id,'atlas-001');assert.equal(result[0].r,'10');assert.equal(result[0].t,120);assert.equal(result[0].s,2);assert.equal(result[1].id,'floor-push-up');
});

test('workout pose controls identify both positions and update the image and cue together',()=>{
 const atlas={frameA:'/start.webp',frameB:'/end.webp',cues:{it:['Preparazione','Posizione finale']}};
 const image={src:atlas.frameA,dataset:{exerciseName:'Piegamenti'}};
 const cue={textContent:atlas.cues.it[0]};
 const figure={dataset:{atlas:'push-up'},querySelector(selector){return selector==='img'?image:cue},querySelectorAll(){return [start,end]}};
 function poseButton(){
  return {closest:()=>figure,setAttribute(name,value){this[name]=value}};
 }
 const start=poseButton(),end=poseButton();
 const state={window:{COACH_TRAINING_ATLAS:{'push-up':atlas}},data:{lang:'it'},movementVideos:{},name:()=>image.dataset.exerciseName,escapeText:value=>value,muscleLegend:()=>'',start,end};
 vm.runInNewContext(fs.readFileSync(root+'training-atlas.js','utf8'),state);
 const html=vm.runInNewContext("trainingDiagram({id:'push-up'})",state);
 assert.match(html,/role="group" aria-label="Posizioni di riferimento"/);
 assert.match(html,/alt="Piegamenti · INIZIO"/);
 assert.doesNotMatch(html,/non disponibile/);
 vm.runInNewContext("trainingPose(end,'end')",state);
 assert.equal(image.src,'/end.webp');
 assert.equal(image.alt,'Piegamenti · FINE');
 assert.equal(cue.textContent,'Posizione finale');
 assert.equal(start['aria-pressed'],'false');
 assert.equal(end['aria-pressed'],'true');
});
