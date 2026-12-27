/* V27 adapter for the original Sites app. No prototype plans or payment hooks. */
const alternativeEngine=CoachMarcoAlternatives.createEngine(window.COACH_MARCO_ALT_DATA);
// V27 numbers differ from the published anatomical atlas after exercise 40.

const alternativeIdMap=new Map(),alternativeReverseMap=new Map();
for(const [id,entry] of Object.entries(window.COACH_TRAINING_ATLAS)){
 const catalogId=String(workoutAtlasOrder.indexOf(Number(entry.number))+1);
 if(catalogId!=='0'){alternativeIdMap.set(catalogId,id);alternativeReverseMap.set(id,catalogId);}
}
const alternativeCopy={
 it:{wall:'Muro',box:'Rialzo',kettlebell:'Kettlebell',find:'Trova alternativa',restore:'Ripristina',title:'Alternative per questa sessione',close:'Chiudi',search:'Cerca per nome',more:'Altri esercizi dello stesso gruppo muscolare',all:'Tutti gli attrezzi',machine:'Macchine',weights:'Pesi liberi',dumbbell:'Manubri',barbell:'Bilanciere',cable:'Cavi',band:'Elastici',body:'Corpo libero',bar:'Sbarra / supporti',S:'Schema motorio simile',A:'Adattamento: non identico',P:'Progressione: difficoltà diversa',M:'Stesso gruppo, schema motorio diverso',draft:'Bozza da verificare · non selezionabile',review:'Scheda anatomica in revisione',select:'Sostituisci',empty:'Nessuna alternativa pertinente disponibile nel catalogo.',note:'Solo questa sessione. Serie, ripetizioni, recupero e timer restano invariati.',load:'Prima di continuare, riadatta carico o assistenza e verifica difficoltà e tecnica. Il carico del movimento originale non va trasferito automaticamente. Confermi?',changed:'Alternativa di sessione · carico/assistenza da riadattare',original:'Originale',equipment:'Attrezzatura'},
 de:{wall:'Wand',box:'Erhöhung',kettlebell:'Kettlebell',find:'Alternative finden',restore:'Zurücksetzen',title:'Alternativen für diese Einheit',close:'Schließen',search:'Nach Namen suchen',more:'Weitere Übungen derselben Muskelgruppe',all:'Alle Geräte',machine:'Maschinen',weights:'Freie Gewichte',dumbbell:'Kurzhanteln',barbell:'Langhantel',cable:'Kabelzug',band:'Bänder',body:'Körpergewicht',bar:'Stange / Stützen',S:'Ähnliches Bewegungsmuster',A:'Anpassung: nicht identisch',P:'Progression: andere Schwierigkeit',M:'Gleiche Muskelgruppe, anderes Bewegungsmuster',draft:'Entwurf zur Prüfung · nicht auswählbar',review:'Anatomiekarte in Prüfung',select:'Ersetzen',empty:'Keine passende Alternative im Katalog verfügbar.',note:'Nur diese Einheit. Sätze, Wiederholungen, Pausen und Timer bleiben unverändert.',load:'Vor dem Fortfahren Last oder Unterstützung neu anpassen und Schwierigkeit und Technik prüfen. Die ursprüngliche Last nicht automatisch übernehmen. Bestätigen?',changed:'Alternative dieser Einheit · Last/Unterstützung neu anpassen',original:'Original',equipment:'Ausrüstung'},
 en:{wall:'Wall',box:'Box or bench',kettlebell:'Kettlebell',find:'Find alternative',restore:'Restore',title:'Alternatives for this session',close:'Close',search:'Search by name',more:'More exercises for the same muscle group',all:'All equipment',machine:'Machines',weights:'Free weights',dumbbell:'Dumbbells',barbell:'Barbell',cable:'Cables',band:'Bands',body:'Bodyweight',bar:'Bar / supports',S:'Similar movement pattern',A:'Adaptation: not identical',P:'Progression: different difficulty',M:'Same muscle group, different movement pattern',draft:'Draft for review · unavailable',review:'Anatomy card under review',select:'Replace',empty:'No suitable alternative is available in the catalog.',note:'This session only. Sets, reps, rest and timer remain unchanged.',load:'Before continuing, readjust load or assistance and check difficulty and technique. Do not automatically transfer the original load. Confirm?',changed:'Session alternative · readjust load/assistance',original:'Original',equipment:'Equipment'}
};
let alternativeIndex=-1, permanentAlternative=false;
function alternativeWords(){return alternativeCopy[data.lang]||alternativeCopy.en;}
function alternativeEquipmentFor(id){
 const n=Number(id);
 if([8,9,14,29].includes(n))return 'cable';
 if([15,16,17,18,20,23,25,26,28].includes(n))return 'dumbbell';
 if(n===19)return 'kettlebell';
 if([21,22,24,27].includes(n))return 'barbell';
 if([1,2,3,5,6,7,10,11,12,13,30,31].includes(n))return 'machine';
 if(n===45||n===82||n===96)return 'wall';
 if([42,43,48,62,67,71].includes(n))return 'box';
 if([32,38,46,47,53,54,55,56,57,58,59,60,61,73,77,81,85,86,87,88,100].includes(n))return 'bar';
 return 'body';
}
// Movement families refine the existing curated recommendations; no draft exercises.
const alternativeMovementGroups=[
 ['horizontal-press',[1,4,23,24,41,42,43,44,45,49,50]],
 ['vertical-pull',[2,30,54,55,56,57,58]],['squat',[3,19,21,33,62,74,76,78]],
 ['knee-extension',[5]],['knee-flexion',[6]],['vertical-press',[7,25,40,52]],
 ['elbow-extension',[8,18]],['elbow-flexion',[9,15,17]],['chest-fly',[10]],
 ['rear-delt',[11]],['hip-abduction',[12]],['plantar-flexion',[13,70]],
 ['horizontal-pull',[14,26,27,32,59,61]],['shoulder-abduction',[16]],
 ['hip-hinge',[20,22]],['lunge',[28,34,63,64,67,69,71]],
 ['trunk-flexion',[29,80]],['dip',[31,46,47,48]],['anti-extension',[35,37,66,68,72,75]],
 ['lateral-stability',[36]],['leg-raise',[38,73,77,79,81]],['hip-extension',[39,65]],
 ['planche',[51,84,89]],['scapular-pull',[53]],['hang',[60]],
 ['handstand',[82,83]],['front-lever',[85,86]],['back-lever',[87,88]],
 ['wrist-mobility',[90,91]],['shoulder-mobility',[92,93]],['spine-mobility',[94,95]],
 ['ankle-mobility',[96]],['hip-mobility',[97,98,99]],['muscle-up',[100]]
];
const alternativeMovement=new Map(alternativeMovementGroups.flatMap(([group,ids])=>ids.map(id=>[String(id),group])));
function alternativeRows(id){
 id=String(id);const origin=alternativeEngine.catalog.find(x=>String(x.catalog_id)===id);if(!origin)return [];
 const curated=new Map(alternativeEngine.candidates(id,{lang:data.lang,catalogOnly:true,limit:151}).map(row=>[row.id,row]));
 const sourceGroup=alternativeMovement.get(id),sourceGear=alternativeEquipmentFor(id);
 const mobility=n=>Number(n)>=90&&Number(n)<=99;
 return alternativeEngine.catalog.flatMap(target=>{
  const targetId=String(target.catalog_id);if(targetId===id||!alternativeIdMap.has(targetId)||!exerciseById.has(alternativeIdMap.get(targetId)))return [];
  const samePattern=sourceGroup===alternativeMovement.get(targetId),direct=curated.get(targetId);
  const reverse=target.suggestions.find(x=>x.in_catalog&&String(x.catalog_id)===id);
  const liveId=alternativeIdMap.get(targetId), originId=alternativeIdMap.get(id);
  const samePrimary=primaryMuscle(targetId)===primaryMuscle(id);
  const equipment=alternativeEquipmentFor(targetId);
  const easier=exerciseById.get(liveId).level<exerciseById.get(originId).level || (
   samePattern && ['wall-push-up','incline-push-up','knee-push-up','assisted-pistol'].includes(liveId) &&
   !['wall-push-up','incline-push-up','knee-push-up','assisted-pistol'].includes(originId)
  );
  if(!samePrimary || (equipment===sourceGear&&!easier))return [];
  // Never fill a strength list with mobility drills (or the reverse).
  if(mobility(id)!==mobility(targetId))return [];

  const muscles=new Set([origin.primary,origin.secondary]),overlap=[target.primary,target.secondary].filter(x=>muscles.has(x)).length;
  const relation=direct?.relation||reverse?.relation_code||(samePattern?'A':'M');
  const movementRank=samePattern?0:relation==='S'?1:['A','P'].includes(relation)?2:3;
  const muscleRank=(samePrimary?4:0)+overlap;
  const equipmentRank=equipment===sourceGear?1:0;
  return [{id:targetId,inCatalog:true,title:name(exerciseById.get(alternativeIdMap.get(targetId))),relation,equipment,movementRank,muscleRank,equipmentRank,rank:direct?.rank||100+Number(targetId)}];
 }).sort((a,b)=>a.movementRank-b.movementRank||b.muscleRank-a.muscleRank||a.equipmentRank-b.equipmentRank||a.rank-b.rank);
}
function applySessionAlternative(base,index,key){
 const session=data.sessionAlternatives,slot=session?.key===key?session.slots[index]:null;
 if(!slot||slot.originalLiveId!==base.id||slot.currentId===slot.originalId)return base;
 const target=exerciseById.get(alternativeIdMap.get(slot.currentId));
 if(!target)return base;
 return {...target,s:base.s,r:base.r,t:base.t,sessionAlternative:true,originalLiveId:base.id};
}
function alternativeActions(index,x){const w=alternativeWords();return `${availableAlternativeRows(alternativeReverseMap.get(x.id),index).length?`<button type="button" class="secondary alternative-find" onclick="openAlternatives(${index})">${w.find}</button>`:''}${x.sessionAlternative?`<button type="button" class="secondary" onclick="restoreAlternative(${index})">${w.restore}</button><small class="alternative-notice">${w.changed}</small>`:''}`;}
function ensureAlternativeSession(){
 const key=planKey();if(data.sessionAlternatives?.key===key)return data.sessionAlternatives;
 const exercises=getPlan(),ids=exercises.map(x=>alternativeReverseMap.get(x.id));
 if(ids.some(x=>!x))throw Error('Unmapped exercise');
 const settings=exercises.map(x=>({s:x.s,r:x.r,t:x.t}));
 // Respect explicitly customized plan lengths; never overwrite a saved plan.
 const session=ids.length===8?alternativeEngine.createSession(['beginner','intermediate','advanced'][data.level],ids,settings):{slots:ids.map((id,index)=>({index,originalId:id,currentId:id,settings:settings[index],changes:[]}))};
 session.key=key;session.slots.forEach((slot,i)=>slot.originalLiveId=exercises[i].id);data.sessionAlternatives=session;return session;
}
function openAlternatives(index,permanent=false){
 const current=getPlan()[index];
 if(!current || !availableAlternativeRows(alternativeReverseMap.get(current.id),index).length)return;
 if(permanent && data.active)return;
 if(permanent && !hasPremium()){go('premium');return}
 alternativeIndex=index;permanentAlternative=permanent;
 let dialog=document.getElementById('alternativeDialog');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='alternativeDialog';dialog.setAttribute('aria-labelledby','alternativeTitle');document.body.append(dialog);dialog.addEventListener('close',()=>alternativeIndex=-1);}
 renderAlternatives();dialog.showModal();dialog.scrollTop=0;document.getElementById('alternativeClose').focus({preventScroll:true});
}
function closeAlternatives(){document.getElementById('alternativeDialog')?.close();}
function availableAlternativeRows(id,index){
 const plan=getPlan(),slots=data.sessionAlternatives?.key===planKey()?data.sessionAlternatives.slots:[];
 const reserved=new Set(plan.flatMap((x,i)=>i===index?[]:[x.id,slots[i]?.originalLiveId]));
 return alternativeRows(id).filter(row=>!reserved.has(alternativeIdMap.get(row.id))).slice(0,3);
}
function renderAlternatives(){
 const dialog=document.getElementById('alternativeDialog'),current=getPlan()[alternativeIndex];if(!dialog||!current)return;
 const w=alternativeWords(),id=alternativeReverseMap.get(current.id),rows=availableAlternativeRows(id,alternativeIndex);
 dialog.innerHTML=`<div class="alternative-head"><h2 id="alternativeTitle">${permanentAlternative?pickerText().change:w.title}</h2><button id="alternativeClose" type="button" class="secondary" onclick="closeAlternatives()">${w.close}</button></div><p><b>${escapeText(name(current))}</b></p>${permanentAlternative?'':`<p>${w.note}</p>`}<div class="alternative-results">${rows.length?rows.map(row=>`<article><h3>${escapeText(row.title)}</h3><p>${w[row.relation]} · ${w[row.equipment]||row.equipment}</p><button type="button" class="primary" onclick="selectAlternative('${row.id}')">${w.select}</button></article>`).join(''):`<p role="status">${w.empty}</p>`}</div>`;
}
function selectAlternative(id){
 if(!alternativeIdMap.has(id)||!availableAlternativeRows(alternativeReverseMap.get(getPlan()[alternativeIndex]?.id),alternativeIndex).some(row=>row.id===id&&row.inCatalog))return;
 if(!confirm(alternativeWords().load))return;
 if(permanentAlternative){
  if(data.active||!hasPremium())return;
  pickerIndex=alternativeIndex;
  closeAlternatives();
  applySwap(alternativeIdMap.get(id));
  return;
 }
 if(data.active){data.active.setExercises=data.active.setExercises||{};const plan=getPlan();for(const key of data.active.done){if(!data.active.setExercises[key])data.active.setExercises[key]=plan[Number(key.split('-')[0])]?.id;}}
 const index=alternativeIndex,session=ensureAlternativeSession();alternativeEngine.replace(session,index,id);save();closeAlternatives();render();document.querySelectorAll('.alternative-find')[index]?.focus({preventScroll:true});
}
function restoreAlternative(index){const session=data.sessionAlternatives;if(session?.key!==planKey())return;alternativeEngine.restore(session,index);save();render();}
function alternativeHistory(){return {exercises:getPlan().map(x=>({id:x.id,s:x.s,r:x.r,t:x.t})),setExercises:{...(data.active?.setExercises||{})},alternatives:data.sessionAlternatives?.key===planKey()?JSON.parse(JSON.stringify(data.sessionAlternatives)):null};}
