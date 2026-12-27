// Body profile V23, integrated without replacing the existing app.
(function(){
const mLang={it:{date:'Data',weight:'Peso (kg)',height:'Altezza (cm)',fat:'Grasso corporeo (%)',shoulders:'Circonferenza spalle (cm)',chest:'Torace (cm)',waist:'Vita (cm)',hips:'Fianchi (cm)',arm:'Braccio (cm)',thigh:'Coscia (cm)',calf:'Polpaccio (cm)',neck:'Collo (cm)',head:'Misure corporee',hint:'Registra le misure nel tempo. Il grasso corporeo è una stima inserita da te.',save:'Salva misurazione',history:'Storico misurazioni',export:'Esporta dati JSON',empty:'Nessuna misurazione registrata.',stored:'I dati restano in questo browser, senza sincronizzazione con l’app pubblicata. Esporta una copia di sicurezza.',saved:'Misurazione salvata.'},de:{date:'Datum',weight:'Gewicht (kg)',height:'Größe (cm)',fat:'Körperfett (%)',shoulders:'Schulterumfang (cm)',chest:'Brust (cm)',waist:'Taille (cm)',hips:'Hüfte (cm)',arm:'Oberarm (cm)',thigh:'Oberschenkel (cm)',calf:'Wade (cm)',neck:'Hals (cm)',head:'Körpermaße',hint:'Verfolge deine Messwerte. Körperfett wird von dir eingetragen, nicht von der App gemessen.',save:'Messung speichern',history:'Messverlauf',export:'Daten als JSON exportieren',empty:'Noch keine Messungen.',stored:'Nur lokal in diesem Browser gespeichert, nicht mit deiner veröffentlichten App synchronisiert. Bitte exportiere eine Sicherung.',saved:'Messung gespeichert.'},en:{date:'Date',weight:'Weight (kg)',height:'Height (cm)',fat:'Body fat (%)',shoulders:'Shoulder circumference (cm)',chest:'Chest (cm)',waist:'Waist (cm)',hips:'Hips (cm)',arm:'Upper arm (cm)',thigh:'Thigh (cm)',calf:'Calf (cm)',neck:'Neck (cm)',head:'Body measurements',hint:'Track measurements over time. Body fat is an estimate entered by you, not measured by this app.',save:'Save measurement',history:'Measurement history',export:'Export JSON data',empty:'No measurements yet.',stored:'Saved only on this browser, not synced with the published app. Export a backup.',saved:'Measurement saved.'}};
const endpoint='/api/account/measurements';
const guestKey='cm-body-history-v2:guest';
const extra={it:{stored:'Dati salvati solo in questo browser e dispositivo. Esporta una copia di sicurezza.',empty:'Inserisci almeno una misura.',error:'Salvataggio non riuscito: controlla lo spazio e le impostazioni del browser.',readError:'Impossibile leggere lo storico: i dati esistenti non sono stati modificati.'},de:{stored:'Nur in diesem Browser und Gerät gespeichert. Exportiere eine Sicherung.',empty:'Gib mindestens einen Messwert ein.',error:'Speichern fehlgeschlagen. Prüfe Speicherplatz und Browsereinstellungen.',readError:'Verlauf konnte nicht gelesen werden. Vorhandene Daten bleiben unverändert.'},en:{stored:'Saved only in this browser and device. Export a backup.',empty:'Enter at least one measurement.',error:'Save failed. Check storage space and browser settings.',readError:'History could not be read. Existing data have not been changed.'}};
const recoveryCopy={
  it:{button:'Ripristina misure da JSON',confirm:n=>`Importare ${n} misurazioni nel tuo account? Usa soltanto una copia dei tuoi dati.`,done:'Ripristino completato.',invalid:'Seleziona un file JSON esportato da Misure corporee (fino a 1.000 misurazioni).',failed:'Ripristino interrotto. Puoi selezionare di nuovo lo stesso file.'},
  de:{button:'Messwerte aus JSON wiederherstellen',confirm:n=>`${n} Messungen in dein Konto importieren? Verwende nur eine Kopie deiner eigenen Daten.`,done:'Wiederherstellung abgeschlossen.',invalid:'Wähle eine aus Körpermaße exportierte JSON-Datei (bis zu 1.000 Messungen).',failed:'Wiederherstellung unterbrochen. Du kannst dieselbe Datei erneut auswählen.'},
  en:{button:'Restore measurements from JSON',confirm:n=>`Import ${n} measurements into your account? Use only a backup of your own data.`,done:'Restore completed.',invalid:'Choose a JSON file exported from Body measurements (up to 1,000 measurements).',failed:'Restore interrupted. You can select the same file again.'}
};
window.mountBodyProfile=function(container,language){
const lang=mLang[language]?language:'it',t=mLang[lang],x=extra[lang];
container.insertAdjacentHTML('beforeend',"<section class=\"panel\" id=\"bodyMetrics\" aria-label=\"Misure corporee\">\n<h2 id=\"metricsHeading\">Misure corporee</h2><p class=\"note\" id=\"metricsHint\">Registra le misure nel tempo. Il grasso corporeo \u00e8 una stima inserita da te, non un valore misurato dall'app.</p>\n<form id=\"metricsForm\"><div class=\"metricsGrid\">\n<label><span data-m=\"date\">Data</span><input name=\"date\" type=\"date\" required></label>\n<label><span data-m=\"weight\">Peso (kg)</span><input name=\"weight\" type=\"number\" step=\"0.1\" min=\"20\" max=\"400\" placeholder=\"78.0\"></label>\n<label><span data-m=\"height\">Altezza (cm)</span><input name=\"height\" type=\"number\" step=\"0.1\" min=\"80\" max=\"250\" placeholder=\"176\"></label>\n<label><span data-m=\"fat\">Grasso corporeo (%)</span><input name=\"fat\" type=\"number\" step=\"0.1\" min=\"1\" max=\"70\" placeholder=\"18.0\"></label>\n<label><span data-m=\"shoulders\">Circonferenza spalle (cm)</span><input name=\"shoulders\" type=\"number\" step=\"0.1\" min=\"20\" max=\"300\"></label>\n<label><span data-m=\"chest\">Torace (cm)</span><input name=\"chest\" type=\"number\" step=\"0.1\" min=\"20\" max=\"250\"></label>\n<label><span data-m=\"waist\">Vita (cm)</span><input name=\"waist\" type=\"number\" step=\"0.1\" min=\"20\" max=\"250\"></label>\n<label><span data-m=\"hips\">Fianchi (cm)</span><input name=\"hips\" type=\"number\" step=\"0.1\" min=\"20\" max=\"250\"></label>\n<label><span data-m=\"arm\">Braccio (cm)</span><input name=\"arm\" type=\"number\" step=\"0.1\" min=\"10\" max=\"100\"></label>\n<label><span data-m=\"thigh\">Coscia (cm)</span><input name=\"thigh\" type=\"number\" step=\"0.1\" min=\"10\" max=\"150\"></label>\n<label><span data-m=\"calf\">Polpaccio (cm)</span><input name=\"calf\" type=\"number\" step=\"0.1\" min=\"10\" max=\"100\"></label>\n<label><span data-m=\"neck\">Collo (cm)</span><input name=\"neck\" type=\"number\" step=\"0.1\" min=\"10\" max=\"100\"></label>\n</div><p><button class=\"primary\" type=\"submit\" id=\"saveMetrics\">Salva misurazione</button></p></form>\n<p id=\"metricsSummary\" class=\"note\"></p><h3 id=\"metricsHistoryTitle\">Storico misurazioni</h3><div id=\"metricsHistory\"></div><button type=\"button\" id=\"exportMetrics\">Esporta dati JSON</button>\n<p class=\"note\" id=\"metricsStorage\">I dati restano in questo browser e non sono sincronizzati con l'app pubblicata. Per conservarne una copia usa Esporta.</p>\n</section>");
const panel=container.querySelector('#bodyMetrics'),form=panel.querySelector('form'),status=panel.querySelector('#metricsSummary'),history=panel.querySelector('#metricsHistory');
panel.setAttribute('aria-label',t.head);status.setAttribute('role','status');status.setAttribute('aria-live','polite');
panel.querySelectorAll('[data-m]').forEach(el=>el.textContent=t[el.dataset.m]);
for(const [id,value] of Object.entries({metricsHeading:t.head,metricsHint:t.hint,saveMetrics:t.save,metricsHistoryTitle:t.history,exportMetrics:t.export,metricsStorage:x.stored}))panel.querySelector('#'+id).textContent=value;
const cloud={it:'Le misure sono salvate nel tuo account.',de:'Deine Messwerte werden in deinem Konto gespeichert.',en:'Measurements are saved to your account.'};
const saveButton=panel.querySelector('#saveMetrics'),exportButton=panel.querySelector('#exportMetrics');
const recovery=recoveryCopy[lang],restoreButton=document.createElement('button'),backupInput=document.createElement('input');
restoreButton.type='button';
restoreButton.textContent=recovery.button;
restoreButton.hidden=true;
backupInput.type='file';
backupInput.accept='.json,application/json';
backupInput.hidden=true;
exportButton.after(restoreButton,backupInput);
restoreButton.addEventListener('click',()=>backupInput.click());
let owner,rows=[],candidate;
saveButton.disabled=exportButton.disabled=true;
const now=new Date();form.elements.date.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
async function read(){
  const response=await fetch(endpoint,{cache:'no-store'});
  if(response.status===401){
    const records=JSON.parse(localStorage.getItem(guestKey)||'[]');
    if(!Array.isArray(records))throw Error('Invalid history');
    return {userKey:null,records};
  }
  if(!response.ok)throw Error('History unavailable');
  return response.json();
}
function draw(rows){history.replaceChildren();if(!rows.length){history.textContent=t.empty;return}rows.slice().sort((a,b)=>b.date.localeCompare(a.date)).forEach(row=>{const div=document.createElement('div');div.className='measureRow';const title=document.createElement('b');title.textContent=row.date;const values=document.createElement('p');values.textContent=Array.from(form.elements).filter(el=>el.type==='number'&&row[el.name]!==null&&row[el.name]!==undefined&&Number.isFinite(Number(row[el.name]))).map(el=>t[el.name]+': '+Number(row[el.name]).toLocaleString(lang)).join(' · ');div.append(title,values);history.append(div)})}
read().then(({userKey,records})=>{
  owner=userKey;
  rows=records;
  if(owner){
    panel.querySelector('#metricsStorage').textContent=cloud[lang];
    restoreButton.hidden=false;
  }
  draw(rows);
  saveButton.disabled=exportButton.disabled=false;
}).catch(()=>{status.textContent=x.readError;});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(saveButton.disabled||!form.reportValidity())return;
  const values={date:form.elements.date.value};
  for(const el of form.elements){
    if(el.type==='number'&&el.value!=='')values[el.name]=el.valueAsNumber;
  }
  if(Object.keys(values).length===1){status.textContent=x.empty;return;}
  const signature=JSON.stringify(values);
  if(candidate?.signature!==signature)candidate={signature,id:crypto.randomUUID(),record:{...values,created:new Date().toISOString()}};
  saveButton.disabled=true;
  try{
    if(owner){
      const response=await fetch(endpoint,{
        method:'PUT',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({userKey:owner,id:candidate.id,record:candidate.record})
      });
      if(!response.ok)throw Error('Save failed');
      const latest=await read();
      if(latest.userKey!==owner)throw Error('Identity changed');
      rows=latest.records;
    }else{
      const latest=await read();
      if(latest.userKey!==null)throw Error('Identity changed');
      rows=[...latest.records,candidate.record];
      localStorage.setItem(guestKey,JSON.stringify(rows));
    }
    draw(rows);
    status.textContent=t.saved;
    candidate=null;
    try{localStorage.setItem('cm-measurements-changed',String(Date.now()));}catch{}
  }catch{status.textContent=x.error;}
  finally{saveButton.disabled=false;}
});
backupInput.addEventListener('change',async ()=>{
  const file=backupInput.files[0];
  backupInput.value='';
  if(!file||!owner||saveButton.disabled)return;
  let legacy;
  try{
    if(file.size>1_000_000)throw Error();
    const backup=JSON.parse(await file.text());
    legacy=backup.measurements;
    if(backup.format!=='coach-marco-body-metrics-v1'||!Array.isArray(legacy)||!legacy.length||legacy.length>1000)throw Error();
  }catch{status.textContent=recovery.invalid;return;}
  if(!panel.isConnected||!window.confirm(recovery.confirm(legacy.length)))return;
  saveButton.disabled=restoreButton.disabled=true;
  try{
    for(let offset=0;offset<legacy.length;offset+=100){
      const response=await fetch(endpoint,{
        method:'PUT',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({userKey:owner,legacy:legacy.slice(offset,offset+100)})
      });
      if(!response.ok)throw Error('Restore failed');
    }
    const latest=await read();
    if(latest.userKey!==owner)throw Error('Identity changed');
    rows=latest.records;
    draw(rows);
    status.textContent=recovery.done;
    try{localStorage.setItem('cm-measurements-changed',String(Date.now()));}catch{}
  }catch{status.textContent=recovery.failed;}
  finally{saveButton.disabled=restoreButton.disabled=false;}
});
panel.querySelector('#exportMetrics').addEventListener('click',()=>{try{const content=JSON.stringify({format:'coach-marco-body-metrics-v1',exportedAt:new Date().toISOString(),measurements:rows},null,2);const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='coach-marco-misure-corporee.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch{status.textContent=x.readError}});
};
})();
