/* Smart Builder rules. Catalog and legacy programs are preserved. */
const SmartRules=(()=>{
 const meta={};
 const add=(ids,muscle,gear=[],level=0,kind='bodyweight',easy=false)=>ids.split(' ').forEach(id=>meta[id]={muscle,gear,level,kind,easy});
 add('wall-push-up knee-push-up incline-push-up','chest',[],0,'bodyweight',true);
 meta['wall-push-up'].gear=['wall'];meta['incline-push-up'].gear=['bench'];
 add('floor-push-up wide-push-up','chest',[],0);
 add('diamond-push-up','triceps',[],1);
 add('decline-push-up','chest',['bench'],1);
 add('archer-push-up pseudo-planche-push-up','chest',[],2);
 add('pike-push-up','shoulders',[],1);add('elevated-pike','shoulders',['bench'],2);
 add('parallel-dip','chest',['bars'],1);add('straight-bar-dip','chest',['bar'],2);
 add('inverted-row','back',['lowbar']);add('feet-elevated-row archer-row','back',['lowbar','bench'],2);
 add('scapular-pull-up negative-pull-up assisted-pull-up','back',['bar'],0,'bodyweight',true);
 add('pull-up chin-up neutral-pull-up wide-pull-up','back',['bar'],1);
 add('bodyweight-squat reverse-lunge split-squat forward-lunge walking-lunge','quads',[],0);
 add('bulgarian-split-squat','quads',['bench'],1);add('pistol-squat','quads',[],2);
 add('glute-bridge','glutes',[],0,'bodyweight',true);add('single-leg-bridge','glutes',[],1);
 add('calf-raise','calves');add('dead-bug tucked-hollow','core',[],0,'bodyweight',true);
 add('forearm-plank side-plank reverse-crunch','core',[],0);add('hollow-hold','core',[],1);
 add('hanging-knee-raise','core',['bar'],1);add('hanging-leg-raise','core',['bar'],2);
 add('crow-pose tuck-l-sit','skills',[],1);add('l-sit handstand tuck-planche','skills',[],2);
 add('wall-handstand','skills',['wall'],1);add('tuck-front-lever tuck-back-lever','skills',['bar'],2);
 add('atlas-001 atlas-010','chest',['machine'],0,'gym');
 add('atlas-002 atlas-011','back',['machine'],0,'gym');add('atlas-003 atlas-005','quads',['machine'],0,'gym');
 add('atlas-006','hamstrings',['machine'],0,'gym');add('atlas-007','shoulders',['machine'],0,'gym');
 add('atlas-008','triceps',['cable'],0,'gym');add('atlas-009','biceps',['cable'],0,'gym');
 add('atlas-012','glutes',['machine'],0,'gym');add('atlas-013','calves',['machine'],0,'gym');add('atlas-014','back',['cable'],0,'gym');
 add('atlas-015 atlas-017','biceps',['dumbbell'],0,'gym');add('atlas-016 atlas-025','shoulders',['dumbbell'],0,'gym');
 add('atlas-018','triceps',['dumbbell'],0,'gym');add('atlas-019 atlas-028','quads',['dumbbell'],0,'gym');
 add('atlas-020','hamstrings',['dumbbell'],1,'gym');add('atlas-021','quads',['barbell','rack'],1,'gym');
 add('atlas-022','hamstrings',['barbell'],1,'gym');add('atlas-023','chest',['dumbbell','bench'],0,'gym');
 add('atlas-024','chest',['barbell','bench','rack'],1,'gym');add('atlas-026','back',['dumbbell'],0,'gym');add('atlas-027','back',['barbell'],1,'gym');
 add('atlas-029','core',['cable'],0,'gym');
 add('smart-incline-db','chest',['dumbbell','inclineBench'],0,'gym');add('smart-decline-db','chest',['dumbbell','declineBench'],1,'gym');
 add('smart-incline-bb','chest',['barbell','inclineBench','rack'],1,'gym');add('smart-decline-bb','chest',['barbell','declineBench','rack'],1,'gym');
 add('smart-cable-fly','chest',['cable'],0,'gym');add('smart-weighted-push','chest',['vest'],1,'weighted');
 add('smart-weighted-pull','back',['bar','vest'],2,'weighted');add('smart-weighted-dip','chest',['bars','vest'],2,'weighted');
 const advancedBodyweight = [
  ['smart-reverse-grip-push','chest',2],
  ['smart-prone-pulldown','back',1],
  ['smart-resisted-curl','biceps',1],
  ['smart-floor-triceps','triceps',1],
  ['smart-bridge-walkout','hamstrings',2]
 ];
 for(const [id,muscle,level] of advancedBodyweight){
  add(id,muscle,[],level);
  meta[id].advancedFullOnly=true;
 }
 const manualMovements=[
  ['smart-diamond-vest','triceps',['vest'],1,'weighted'],
  ['smart-upright-dips','triceps',['bars'],1,'bodyweight'],
  ['smart-upright-dips-vest','triceps',['bars','vest'],2,'weighted'],
  ['smart-bench-triceps-bodyweight','triceps',['bench'],1,'bodyweight'],
  ['smart-db-skullcrusher','triceps',['dumbbell','bench'],0,'gym'],
  ['smart-db-incline-triceps','triceps',['dumbbell','inclineBench'],0,'gym'],
  ['smart-db-decline-triceps','triceps',['dumbbell','declineBench'],1,'gym'],
  ['smart-db-kickback','triceps',['dumbbell'],0,'gym'],
  ['smart-bb-skullcrusher','triceps',['barbell','bench'],1,'gym'],
  ['smart-bb-close-grip','triceps',['barbell','bench','rack'],1,'gym'],
  ['smart-machine-triceps','triceps',['machine'],0,'gym'],
  ['smart-machine-dip','triceps',['machine'],0,'gym'],
  ['smart-cable-triceps-overhead','triceps',['cable'],0,'gym'],
  ['smart-bb-curl','biceps',['barbell'],0,'gym'],
  ['smart-db-incline-curl','biceps',['dumbbell','inclineBench'],0,'gym'],
  ['smart-machine-curl','biceps',['machine'],0,'gym'],
  ['smart-cable-upper-fly','chest',['cable'],0,'gym'],
  ['smart-machine-incline-press','chest',['machine'],0,'gym'],
  ['smart-weighted-decline-push','chest',['vest','bench'],2,'weighted'],
  ['smart-low-incline-db-fly','chest',['dumbbell','inclineBench'],1,'gym'],
  ['smart-db-floor-press','chest',['dumbbell'],0,'gym'],
  ['smart-chest-supported-row','back',['dumbbell','inclineBench'],0,'gym'],
  ['smart-lat-pullover','back',['cable'],0,'gym'],
  ['smart-machine-row','back',['machine'],0,'gym'],
  ['smart-weighted-inverted-row','back',['lowbar','vest'],1,'weighted'],
  ['smart-barbell-overhead-press','shoulders',['barbell'],1,'gym'],
  ['smart-db-seated-press','shoulders',['dumbbell','inclineBench'],0,'gym'],
  ['smart-db-rear-fly','shoulders',['dumbbell','inclineBench'],0,'gym'],
  ['smart-cable-lateral-raise','shoulders',['cable'],0,'gym'],
  ['smart-machine-lateral-raise','shoulders',['machine'],0,'gym'],
  ['smart-weighted-pike','shoulders',['vest'],2,'weighted'],
  ['smart-weighted-chin-up','biceps',['bar','vest'],2,'weighted'],
  ['smart-db-concentration-curl','biceps',['dumbbell','bench'],0,'gym'],
  ['smart-db-bulgarian','quads',['dumbbell','bench'],1,'gym'],
  ['smart-weighted-split-squat','quads',['vest'],1,'weighted'],
  ['smart-cable-squat','quads',['cable'],0,'gym'],
  ['smart-db-hip-thrust','glutes',['dumbbell','bench'],0,'gym'],
  ['smart-bb-hip-thrust','glutes',['barbell','bench'],1,'gym'],
  ['smart-weighted-bridge','glutes',['vest'],1,'weighted'],
  ['smart-cable-kickback','glutes',['cable'],0,'gym'],
  ['smart-bb-rdl','hamstrings',['barbell'],1,'gym'],
  ['smart-cable-leg-curl','hamstrings',['cable'],0,'gym'],
  ['smart-heel-elevated-bridge','hamstrings',['bench'],1,'bodyweight'],
  ['smart-bodyweight-leg-curl','hamstrings',[],1,'bodyweight'],
  ['smart-db-calf-raise','calves',['dumbbell'],0,'gym'],
  ['smart-bench-calf-raise','calves',['dumbbell','bench'],0,'gym'],
  ['smart-weighted-calf-raise','calves',['vest'],0,'weighted'],
  ['smart-weighted-plank','core',['vest'],1,'weighted'],
  ['smart-parallel-knee-raise','core',['bars'],1,'bodyweight'],
  ['smart-decline-reverse-crunch','core',['declineBench'],1,'bodyweight'],
  ['smart-db-crunch','core',['dumbbell'],0,'gym'],
  ['smart-barbell-rollout','core',['barbell'],2,'gym'],
  ['smart-machine-crunch','core',['machine'],0,'gym'],
  ['smart-pallof-press','core',['cable'],0,'gym']
 ];
 for(const movement of manualMovements){
  add(...movement);
  meta[movement[0]].manualOnly=true;
 }
 // Exercises already in the app's library that also fit a manual replacement.
 const libraryMovements=[
  ['atlas-031','triceps',['machine'],0,'gym',true],
  ['bench-dip','triceps',['bench'],0,'bodyweight',true],
  ['box-squat','quads',['bench'],0,'bodyweight',true],
  ['step-up','quads',['bench'],0,'bodyweight'],
  ['high-plank bird-dog mountain-climber','core',[],0,'bodyweight'],
  ['front-lever back-lever','skills',['bar'],2,'bodyweight']
 ];
 for(const movement of libraryMovements){
  add(...movement);
  for(const id of movement[0].split(' '))meta[id].manualOnly=true;
 }
 const advancedFullSlots=['upperChest','back','shoulders','biceps','triceps','quads','posteriorChain','core'];
 const upperChest=['decline-push-up','smart-reverse-grip-push','smart-incline-db','smart-incline-bb','smart-cable-upper-fly','smart-machine-incline-press','smart-weighted-decline-push','smart-low-incline-db-fly'];
 const isAdvancedFull=p=>p.level===2&&p.style==='full';
 function matchesSlot(id,slot){
  const muscle=meta[id]?.muscle;
  if(slot==='upperChest')return upperChest.includes(id);
  if(slot==='posteriorChain')return muscle==='glutes'||muscle==='hamstrings';
  if(slot==='biceps'&&id==='chin-up')return true;
  return muscle===slot;
 }
 const groupOf=m=>['chest','shoulders','triceps'].includes(m)?'push':['back','biceps'].includes(m)?'pull':['quads','hamstrings','glutes','calves'].includes(m)?'legs':m;
 const groups=Object.fromEntries(['push','pull','legs','core','skills'].map(g=>[g,Object.keys(meta).filter(id=>groupOf(meta[id].muscle)===g).join(' ')]));
 const profiles={mass:[8,12,90],strength:[4,8,150],loss:[8,12,90],endurance:[12,18,60],skill:[6,10,120]};
 function localDate(value=new Date()){const d=new Date(value);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
 function dateAt(start,offset=0){const d=new Date(start+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
 function validDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!Number.isNaN(Date.parse(s+'T12:00:00Z'))&&dateAt(s)===s;}
 function startDate(p){if(validDate(p.profile.startDate))return p.profile.startDate;const base=localDate(p.created);if(!p.history.length)return base;const day=(new Date(base+'T12:00:00Z').getUTCDay()+6)%7;return dateAt(base,((p.profile.startDay??day)-day+7)%7);}
 const weekday=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7;
 function advancedOffsets(p){
  if(p.schedule!=='manual')return [0,2,4,6];
  return Array.from({length:7},(_,i)=>i).filter(i=>(p.weekdays||[]).includes((weekday(p.startDate)+i)%7));
 }
 function scheduledDays(profile){
  if(isAdvancedFull(profile)&&profile.days===4){
   const offsets=advancedOffsets(profile);
   return Array.from({length:profile.weeks},(_,week)=>offsets.map(day=>week*7+day)).flat();
  }
  return Array.from({length:profile.weeks*7},(_,i)=>i).filter(i=>profile.schedule==='manual'?(profile.weekdays||[]).includes(weekday(dateAt(profile.startDate,i))):i%2===0);
 }
 function normalize(original){
  const p=structuredClone(original);p.profile.startDate=startDate(p);
  if(p.schemaVersion!==2){
   p.history=p.history.map((h,i)=>({...h,position:(h.position??Math.max(0,i-(p.cycleStart||0)))*2}));
   for(const key of ['dayDrafts','daySessions'])if(p[key])p[key]=Object.fromEntries(Object.entries(p[key]).map(([i,v])=>[Number(i)*2,v]));
   if(p.draft){(p.dayDrafts??={})[nextPosition({...p,schemaVersion:2,trainingDays:scheduledDays(p.profile)})]=p.draft;delete p.draft;}
   p.trainingDays=scheduledDays(p.profile);p.schemaVersion=2;
  }
  p.trainingDays??=scheduledDays(p.profile);p.dayDrafts??={};p.daySessions??={};p.runs??={};return p;
 }
 function eligible(catalog,p,group){return catalog.filter(x=>meta[x.id]&&!meta[x.id].advancedFullOnly&&!meta[x.id].manualOnly&&groupOf(meta[x.id].muscle)===group&&meta[x.id].level<=p.level&&!(p.avoid||[]).includes(group)&&meta[x.id].gear.every(g=>(p.gear||[]).includes(g))&&(!(p.level>=1)||!meta[x.id].easy)&&((p.mode||'hybrid')==='hybrid'||((p.mode==='calisthenics')?meta[x.id].kind!=='gym':meta[x.id].kind==='gym'||group==='core')));}
 function makeItem(x,p,slot){const m=meta[x.id],hold=/\d\s*s\b/.test(x.r)||m.muscle==='skills';const [min,max,rest]=profiles[p.goal]||profiles.mass;return {id:x.id,group:groupOf(m.muscle),muscle:m.muscle,sets:p.level===0?2:3,min:hold?10:min,max:hold?25:max,target:hold?10:min,rest,hold,kg:0,...(slot?{slot}:{})};}
 function generateAdvancedFull(catalog,p){
  const offsets=advancedOffsets(p);
  if(offsets.length!==4)return [];
  const pools=advancedFullSlots.map(slot=>catalog.filter(x=>{
   if(!matchesSlot(x.id,slot)||(slot==='back'&&x.id==='chin-up'))return false;
   const m=meta[x.id],group=groupOf(m.muscle),mode=p.mode||'hybrid';
   return !m.manualOnly&&!m.easy&&m.level<=p.level&&!(p.avoid||[]).includes(group)&&
    m.gear.every(g=>(p.gear||[]).includes(g))&&
    (mode==='hybrid'||(mode==='calisthenics'?m.kind!=='gym':m.kind==='gym'||group==='core'));
  }).sort((a,b)=>{
   const rank=x=>(meta[x.id].advancedFullOnly?-4:0)+meta[x.id].level;
   return rank(b)-rank(a)||a.id.localeCompare(b.id);
  }));
  if(pools.some(pool=>!pool.length))return [];
  return offsets.map((day,index)=>{
   const recovery=offsets.includes((day+6)%7);
   const items=pools.map((pool,slotIndex)=>{
    const item=makeItem(pool[index%Math.min(4,pool.length)],p,advancedFullSlots[slotIndex]);
    item.sets=2;
    if(recovery){
     item.min=item.target=Math.max(1,Math.floor(item.min*0.75));
     item.max=Math.max(item.min,Math.floor(item.max*0.75));
    }
    return item;
   });
   return {day,items};
  });
 }
 function generate(catalog,p){
  if(isAdvancedFull(p))return generateAdvancedFull(catalog,p);
  const split=p.style==='split',patterns=split?[['push','pull','core'],['legs','core']]:[['push','pull','legs','core']];
  return Array.from({length:split?2:3},(_,i)=>{
   const pattern=patterns[i%patterns.length],order=[...new Set([...(p.goal==='skill'?['skills']:[]),...(p.priority||[]).filter(g=>pattern.includes(g)),...pattern])],items=[];
   for(const g of order){
    const pool=eligible(catalog,p,g).sort((a,b)=>{
     const score=x=>{const m=meta[x.id];return (m.kind!=='bodyweight'?2:m.level*2)+(['chest','back','quads','hamstrings'].includes(m.muscle)?4:0)+(m.muscle==='biceps'||m.muscle==='triceps'||m.muscle==='calves'?-3:0);};
     return score(b)-score(a)||a.id.localeCompare(b.id);
    });
    if(pool.length){const best=pool.filter(x=>p.level<2||meta[x.id].kind!=='bodyweight'||meta[x.id].level>=1);const choices=best.length?best:pool;const x=choices[i%Math.min(3,choices.length)],item=makeItem(x,p);if(p.level===2&&meta[x.id].kind==='bodyweight'&&meta[x.id].level<1)item.reason='foundation';items.push(item);}
   }
   return {day:i*2,items};
  });
 }
 function alternatives(catalog,p,session,item){const muscle=item.muscle||meta[item.id]?.muscle;return catalog.filter(x=>{
  const m=meta[x.id];
  return m&&!(p.level===2&&m.easy)&&(item.slot?matchesSlot(x.id,item.slot):m.muscle===muscle&&(!m.advancedFullOnly||m.level<=p.level))&&
   !(p.avoid||[]).includes(groupOf(m.muscle))&&!session.items.some(y=>y.id===x.id);
 });}
 function performed(set){return set && !set.skipped && Number.isFinite(set.reps) && set.reps>0;}
 function completedHistory(p,from=0){
  const seen=new Set();
  return p.history.flatMap((entry,i)=>{
   if(i<from || entry.practice===true || !entry.exercises?.some(x=>x.sets?.some(performed)))return [];
   const position=entry.position??i-from;
   const id=i<(p.cycleStart||0)?entry.id??'previous:'+i:'day:'+position;
   if(seen.has(id))return [];
   seen.add(id);
   return [{...entry,position}];
  });
 }
 function completed(p){return new Set(completedHistory(p,p.cycleStart||0).map(entry=>entry.position));}
 function daysBetween(a,b){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);}
 // Display-only realignment: if the next uncompleted session is in the past,
 // future days shift forward (alternate: next session today; manual weekdays:
 // whole weeks, so chosen weekdays stay). Completed days never move and no
 // stored data is rewritten.
 function dateShift(p,today=localDate()){
  if(!validDate(p.profile?.startDate)||!validDate(today))return 0;
  const next=nextPosition(p);
  if(next>=p.profile.weeks*7)return 0;
  const overdue=daysBetween(dateAt(p.profile.startDate,next),today);
  if(overdue<=0)return 0;
  return p.profile.schedule==='manual'?Math.ceil(overdue/7)*7:overdue;
 }
 function effectiveDate(p,offset,today=localDate()){
  const base=dateAt(p.profile.startDate,offset);
  if(completed(p).has(offset)||offset<nextPosition(p))return base;
  return dateAt(base,dateShift(p,today));
 }
 function nextPosition(p){const done=completed(p);if(p.schemaVersion===2)return (p.trainingDays||scheduledDays(p.profile)).find(i=>!done.has(i))??p.profile.weeks*7;let i=0;while(done.has(i))i++;return i;}
 function sessionIndex(p,pos){
  if(isAdvancedFull(p.profile)&&p.profile.days===4&&p.sessions.length===4){
   const day=pos%7;
   return Math.max(0,p.sessions.findLastIndex(session=>session.day<=day));
  }
  return (p.schemaVersion===2?Math.floor(pos/2):pos)%p.sessions.length;
 }
 function daySession(p,pos){return p.daySessions?.[pos]||p.sessions[sessionIndex(p,pos)];}
 function suggest(item,logs,history=[]){
  const done=logs.filter(x=>!x.skipped);
  if(!done.length||done.some(x=>!Number.isFinite(x.rpe)||!Number.isFinite(x.rir)))return null;
  if(done.some(x=>x.rpe>=9||x.rir===0))return {rest:Math.min(600,item.rest+15),target:Math.max(item.min,(item.target||item.min)-1)};
  const target=item.target||item.min;
  if(done.length!==item.sets||target>=item.max||!done.every(x=>x.reps>=target&&x.rir>=2&&x.rpe<=8))return null;
  const loads=done.map(set=>set.kg===undefined?item.kg??0:set.kg);
  if(loads.every(Number.isFinite)){
   const previous=history.slice().reverse().flatMap(entry=>entry.exercises??[]).find(exercise=>
    exercise.id===item.id&&exercise.hold===item.hold&&exercise.sets?.length===done.length&&
    exercise.sets.every((set,index)=>performed(set)&&Number.isFinite(set.kg)&&set.kg===loads[index]));
   if(previous&&previous.sets.reduce((sum,set)=>sum+set.reps,0)>done.reduce((sum,set)=>sum+set.reps,0))return null;
  }
  return {target:target+1};
 }
 function elapsed(run,now=Date.now()){return Math.max(0,(run?.elapsedMs||0)+(run?.status==='running'?Math.max(0,now-run.anchor):0));}
 function transition(run,action,now=Date.now()){const next={...run,elapsedMs:elapsed(run,now)};if(action==='start'||action==='resume'){next.status='running';next.anchor=now;next.startedAt??=now;}else {next.status=action==='pause'?'paused':'finished';next.anchor=null;}return next;}
 function sameProfile(a,b){return ['age','height','weight','level','goal','days','minutes','weeks','style','mode','schedule','startDate'].every(k=>a[k]===b[k])&&['gear','priority','avoid','weekdays'].every(k=>JSON.stringify([...(a[k]||[])].sort())===JSON.stringify([...(b[k]||[])].sort()));}
 return {meta,groupOf,groups,isAdvancedFull,generate,makeItem,eligible,alternatives,suggest,localDate,dateAt,validDate,startDate,weekday,scheduledDays,normalize,performed,completedHistory,completed,nextPosition,dateShift,effectiveDate,sessionIndex,daySession,elapsed,transition,sameProfile,calendar:()=>({length:14,days:[0,2,4,6,8,10,12]}),scheduledDay:(count,position)=>position*2};
})();
if(typeof module!=='undefined')module.exports=SmartRules;
