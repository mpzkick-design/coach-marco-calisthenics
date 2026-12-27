/* Independent A/B plans per training type; bodyweight retains legacy storage keys. */
const trainingModeCopy={
 it:{title:'Tipo di allenamento',bodyweight:'Corpo libero / Calisthenics',gym:'Palestra',mixed:'Misto',hint:'Scegli il tipo, poi il livello e la sessione A o B.',locked:'Puoi cambiare allenamento: le serie già svolte si salvano prima del cambio.',switchConfirm:'Hai registrato {count} serie. Vuoi salvarle nello storico e cambiare allenamento? Annulla per continuare quello attuale.'},
 de:{title:'Trainingsart',bodyweight:'Körpergewicht / Calisthenics',gym:'Fitnessstudio',mixed:'Gemischt',hint:'Wähle Trainingsart, Niveau und Einheit A oder B.',locked:'Du kannst wechseln: bereits absolvierte Sätze werden vorher gespeichert.',switchConfirm:'Du hast {count} Sätze erfasst. Im Verlauf speichern und Training wechseln? Abbrechen, um das aktuelle Training fortzusetzen.'},
 en:{title:'Training type',bodyweight:'Bodyweight / Calisthenics',gym:'Gym',mixed:'Mixed',hint:'Choose a training type, then a level and session A or B.',locked:'You can switch workouts: completed sets are saved before switching.',switchConfirm:'You have logged {count} sets. Save them to history and switch workouts? Cancel to continue the current workout.'}
};
const trainingModePresets={
 gym:[
 [['atlas-003','atlas-001','atlas-002','atlas-006','atlas-007','atlas-013'],['atlas-019','atlas-014','atlas-023','atlas-005','atlas-012','atlas-008']],
 [['atlas-003','atlas-024','atlas-002','atlas-020','atlas-007','atlas-009'],['atlas-019','atlas-014','atlas-025','atlas-006','atlas-016','atlas-018']],
 [['atlas-021','atlas-024','atlas-014','atlas-006','atlas-007','atlas-013'],['atlas-020','atlas-023','atlas-002','atlas-028','atlas-016','atlas-008']]
 ],
 mixed:[
 [['bodyweight-squat','atlas-001','inverted-row','atlas-006','forearm-plank','calf-raise'],['atlas-003','incline-push-up','atlas-002','glute-bridge','dead-bug','atlas-016']],
 [['pull-up','atlas-023','atlas-019','atlas-006','hollow-hold','atlas-013'],['parallel-dip','atlas-014','forward-lunge','atlas-025','hanging-knee-raise','calf-raise']],
 [['pull-up','atlas-024','atlas-021','atlas-006','hanging-leg-raise','atlas-016'],['parallel-dip','atlas-026','atlas-020','bulgarian-split-squat','l-sit','atlas-013']]
 ]
};
function trainingModeName(mode=data.trainingMode,lang=data.lang){return trainingModeCopy[lang][mode||'bodyweight']||trainingModeCopy[lang].bodyweight}
function defaultPlan(level=data.level,day=data.day){
 if(!trainingModePresets[data.trainingMode])return completeDefaultPlan(plans[level][day], 'bodyweight', level, day);
 return completeDefaultPlan(trainingModePresets[data.trainingMode][level][day].map(id=>{
  const base=exerciseById.get(id);if(!base)throw Error('Missing exercise '+id);
  return {...base,s:level===0?2:3,r:id.startsWith('atlas-')?(level===0?'10–12':'8–12'):base.r,t:level===0?75:90};
 }),data.trainingMode,level,day);
}
function prepareWorkoutChange(){
 if(!data.active){delete data.sessionAlternatives;return true;}
 const before=JSON.parse(JSON.stringify(data));
 const count=data.active.done?.length||0;
 if(count){
  if(!confirm(trainingModeCopy[data.lang].switchConfirm.replace('{count}',String(count))))return false;
  data.history.push({measurements:typeof workoutMeasurements==='function'?workoutMeasurements():[],exerciseLog:typeof alternativeHistory==='function'?alternativeHistory():undefined,level:data.level,day:data.day,trainingMode:data.trainingMode,date:new Date().toISOString(),sets:count,duration:workoutDuration()});
 }
 data.active=null;
 delete data.sessionAlternatives;
 if(save()===false){data=before;return false;}
 return true;
}
function chooseTrainingMode(mode){
 if(!['bodyweight','gym','mixed'].includes(mode))return false;
 if(mode===data.trainingMode)return true;
 if(!prepareWorkoutChange())return false;
 if($('exercisePicker').open)closePicker();
 data.trainingMode=mode;preset(60);save();render();return true;
}
function trainingModeSelector(){const w=trainingModeCopy[data.lang];return `<section class="training-mode-panel" aria-label="${w.title}"><h2>${w.title}</h2><div class="training-mode-buttons" role="group" aria-label="${w.title}">${['bodyweight','gym','mixed'].map(mode=>`<button type="button" class="secondary ${data.trainingMode===mode?'active':''}" aria-pressed="${data.trainingMode===mode}" onclick="chooseTrainingMode('${mode}')">${w[mode]}</button>`).join('')}</div><p class="muted">${data.active?w.locked:w.hint}</p></section>`}
function trainingEquipment(ex){return [...new Set(ex.map(x=>x.gear||gearOf(x.id,x.k)))].map(g=>U[data.lang].gears[g]||trainingWords[data.lang][g]||g).join(' · ')}

// Append complementary catalog exercises; original order and prescriptions stay intact.
const trainingComplements={
 bodyweight:[[['glute-bridge','calf-raise'],['glute-bridge','calf-raise']],[['glute-bridge','calf-raise','pike-push-up'],['glute-bridge','calf-raise','dead-bug']],[['single-leg-bridge','calf-raise'],['single-leg-bridge','calf-raise']]],
 gym:[[['atlas-029','atlas-016'],['atlas-029','atlas-013']],[['atlas-029','atlas-013'],['atlas-029','atlas-013']],[['atlas-029','atlas-016'],['atlas-029','atlas-013']]],
 mixed:[[['glute-bridge','atlas-016'],['calf-raise','side-plank']],[['glute-bridge','atlas-016'],['dead-bug','atlas-016']],[['single-leg-bridge','calf-raise'],['side-plank','atlas-016']]]
};
function completeDefaultPlan(original,mode,level,day){
 const result=original.map(x=>({...x,s:Math.min(3,x.s||3)}));
 for(const id of trainingComplements[mode][level][day]){if(result.length>=8)break;if(result.some(x=>x.id===id))continue;const base=exerciseById.get(id);if(!base)throw Error('Missing complement '+id);result.push({...base,s:level===0?2:3});}
 return result;
}
