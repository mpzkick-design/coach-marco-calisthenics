/* Anatomy views embedded in the workout; no navigation or workout-state changes. */
const trainingWords={
 it:{start:'INIZIO',end:'FINE',video:'VIDEO',muscles:'Muscoli coinvolti',library:'100 esercizi · Calisthenics, pesi e mobilità',machine:'Macchina',dumbbell:'Manubri',barbell:'Bilanciere',resistance:'Esercizio con resistenza'},
 de:{start:'START',end:'ENDE',video:'VIDEO',muscles:'Beteiligte Muskeln',library:'100 Übungen · Calisthenics, Gewichte und Mobilität',machine:'Maschine',dumbbell:'Kurzhanteln',barbell:'Langhantel',resistance:'Kraftübung'},
 en:{start:'START',end:'END',video:'VIDEO',muscles:'Muscles involved',library:'100 exercises · Calisthenics, weights and mobility',machine:'Machine',dumbbell:'Dumbbells',barbell:'Barbell',resistance:'Resistance exercise'}
};
const movementCopy = {
 it:{preview:'Posizioni di riferimento',play:'Riproduci o metti in pausa'},
 en:{preview:'Reference positions',play:'Play or pause'},
 de:{preview:'Referenzpositionen',play:'Abspielen oder pausieren'}
};
function trainingDiagram(x){
 const a=window.COACH_TRAINING_ATLAS[x.id],w=trainingWords[data.lang],m=movementCopy[data.lang];
 if(!a)return '';
 const clip=movementVideos[a.number];
 const image=`<img src="${a.frameA}" data-exercise-name="${escapeText(name(x))}" alt="${escapeText(name(x))} · ${w.start}" width="460" height="564" loading="lazy" decoding="async"${clip?' hidden':''}>`;
 return `<figure class="training-anatomy" data-atlas="${x.id}">
  <div class="atlas-stage">${clip?`<video muted loop playsinline preload="none" data-demo-video="${clip}" poster="${a.frameA}" tabindex="0" role="button" aria-label="${m.play}"></video>`:''}${image}</div>
  <div class="atlas-controls" role="group" aria-label="${m.preview}"${clip?' hidden':''}>
   <button type="button" class="secondary" aria-pressed="true" onclick="trainingPose(this,'start')">${w.start}</button>
   <button type="button" class="secondary" aria-pressed="false" onclick="trainingPose(this,'end')">${w.end}</button>
  </div>
  <figcaption><p class="atlas-cue" aria-live="polite">${escapeText(clip?a.cues[data.lang].join(' → '):a.cues[data.lang][0])}</p>
   ${muscleLegend(data.lang)}</figcaption>
 </figure>`;
}
function trainingPose(button,mode){
 const f=button.closest('[data-atlas]'),a=window.COACH_TRAINING_ATLAS[f.dataset.atlas],img=f.querySelector('img');
 for(const b of f.querySelectorAll('.atlas-controls button'))b.setAttribute('aria-pressed',String(b===button));
 img.src=mode==='start'?a.frameA:a.frameB;
 img.alt=img.dataset.exerciseName+' · '+trainingWords[data.lang][mode];
 f.querySelector('.atlas-cue').textContent=a.cues[data.lang][mode==='start'?0:1];
}
