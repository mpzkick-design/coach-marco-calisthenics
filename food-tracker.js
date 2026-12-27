(async()=>{'use strict';
if(window.CoachNutritionStorage && !await window.CoachNutritionStorage.ready)return;
const nutritionStorage=window.CoachNutritionStorage || localStorage;
const catalogAvailable=Array.isArray(window.COACH_FOODS)&&window.COACH_FOODS.length>0;
const db=(catalogAvailable?window.COACH_FOODS:[]).map(([id,en,it,de,kcal,p,c,f])=>({id,en,it,de,kcal,p,c,f,...(window.COACH_FOOD_MICROS?.[id]?{micronutrients:window.COACH_FOOD_MICROS[id].values,micronutrientSource:window.COACH_FOOD_MICROS[id].source}: {})}));
const copy={
 en:{title:'Daily food tracker',today:'Today',yesterday:'Yesterday',date:'Diary date',resetSelected:'Clear selected day',confirmResetSelected:'Remove all foods logged on this date?',cal:'Calories',p:'Protein',c:'Carbs',f:'Fat',target:'Daily targets',consumed:'consumed',of:'of',g:'g',search:'Search foods',searchHint:'Search by food name',per100:'per 100 g',qty:'Quantity (g)',meal:'Meal',meals:['Breakfast','Lunch','Dinner','Snacks'],add:'Add',remove:'Remove',fave:'Favourite',unfave:'Remove favourite',favourites:'Favourites',all:'All foods',custom:'Custom food',customName:'Food name',saveCustom:'Save custom food',deleteCustom:'Delete custom food',copy:'Copy yesterday’s meals',reset:'Reset current day',confirmCopy:'Replace today’s meals with yesterday’s?',confirmReset:'Remove all foods logged today?',empty:'No foods logged yet.',noResults:'No matching foods.',noYesterday:'No meals recorded yesterday.',saved:'Saved on this device.',approx:'Values are approximate per 100 g. Check the product label for exact values.',manual:'Set targets here, or complete your profile for suggested values.',invalid:'Enter a name and valid nonnegative values.',quantityError:'Enter a quantity from 1 to 5,000 g.',minor:'For users under 18, calorie and macro tracking is unavailable. Focus on varied meals and seek individual advice from a qualified professional.',hide:'Show fewer',more:'Show more foods',customHint:'Use the label values per 100 g.',edit:'Edit quantity'},
 it:{title:'Diario alimentare giornaliero',today:'Oggi',yesterday:'Ieri',date:'Data del diario',resetSelected:'Azzera il giorno selezionato',confirmResetSelected:'Eliminare tutti gli alimenti registrati in questa data?',cal:'Calorie',p:'Proteine',c:'Carboidrati',f:'Grassi',target:'Obiettivi giornalieri',consumed:'consumati',of:'su',g:'g',search:'Cerca alimenti',searchHint:'Cerca per nome',per100:'per 100 g',qty:'Quantità (g)',meal:'Pasto',meals:['Colazione','Pranzo','Cena','Spuntini'],add:'Aggiungi',remove:'Rimuovi',fave:'Preferito',unfave:'Rimuovi preferito',favourites:'Preferiti',all:'Tutti gli alimenti',custom:'Alimento personalizzato',customName:'Nome alimento',saveCustom:'Salva alimento',deleteCustom:'Elimina alimento',copy:'Copia i pasti di ieri',reset:'Azzera oggi',confirmCopy:'Sostituire i pasti di oggi con quelli di ieri?',confirmReset:'Eliminare tutti gli alimenti registrati oggi?',empty:'Nessun alimento registrato.',noResults:'Nessun alimento trovato.',noYesterday:'Nessun pasto registrato ieri.',saved:'Salvato su questo dispositivo.',approx:'Valori indicativi per 100 g. Controlla l’etichetta del prodotto per i dati esatti.',manual:'Imposta gli obiettivi o completa il profilo per valori indicativi.',invalid:'Inserisci un nome e valori validi non negativi.',quantityError:'Inserisci una quantità da 1 a 5.000 g.',minor:'Per i minori di 18 anni il conteggio di calorie e macronutrienti non è disponibile. Punta su pasti variati e consulta un professionista per esigenze individuali.',hide:'Mostra meno',more:'Mostra altri alimenti',customHint:'Usa i valori in etichetta per 100 g.',edit:'Modifica quantità'},
 de:{title:'Tägliches Ernährungstagebuch',today:'Heute',yesterday:'Gestern',date:'Tagebuchdatum',resetSelected:'Ausgewählten Tag leeren',confirmResetSelected:'Alle Lebensmittel dieses Tages entfernen?',cal:'Kalorien',p:'Eiweiß',c:'Kohlenhydrate',f:'Fett',target:'Tagesziele',consumed:'verzehrt',of:'von',g:'g',search:'Lebensmittel suchen',searchHint:'Nach Namen suchen',per100:'pro 100 g',qty:'Menge (g)',meal:'Mahlzeit',meals:['Frühstück','Mittagessen','Abendessen','Snacks'],add:'Hinzufügen',remove:'Entfernen',fave:'Favorit',unfave:'Favorit entfernen',favourites:'Favoriten',all:'Alle Lebensmittel',custom:'Eigenes Lebensmittel',customName:'Name des Lebensmittels',saveCustom:'Lebensmittel speichern',deleteCustom:'Eigenes Lebensmittel löschen',copy:'Mahlzeiten von gestern kopieren',reset:'Heute zurücksetzen',confirmCopy:'Heutige Mahlzeiten durch die von gestern ersetzen?',confirmReset:'Alle heute erfassten Lebensmittel entfernen?',empty:'Noch keine Lebensmittel erfasst.',noResults:'Keine passenden Lebensmittel.',noYesterday:'Gestern wurden keine Mahlzeiten erfasst.',saved:'Auf diesem Gerät gespeichert.',approx:'Nährwerte pro 100 g sind Näherungswerte. Für genaue Werte die Packung prüfen.',manual:'Ziele eingeben oder das Profil für Richtwerte vervollständigen.',invalid:'Bitte Namen und gültige, nicht negative Werte eingeben.',quantityError:'Menge zwischen 1 und 5.000 g eingeben.',minor:'Für unter 18-Jährige ist das Zählen von Kalorien und Makronährstoffen nicht verfügbar. Abwechslungsreiche Mahlzeiten und bei Bedarf fachliche Beratung sind sinnvoll.',hide:'Weniger anzeigen',more:'Mehr Lebensmittel anzeigen',customHint:'Nährwerte laut Etikett pro 100 g eingeben.',edit:'Menge ändern'}
};
const diaryCopy={
 it:{manual:'Inserisci alimento manualmente',hint:'Inserisci i valori per la quantità consumata.',error:'Salvataggio non riuscito. Riprova.',added:'Alimento aggiunto al diario.',catalog:'Catalogo non caricato. Ricarica la pagina o inserisci un alimento manualmente.',filtered:'Nessun risultato nei preferiti. Cerca in tutti gli alimenti.'},
 de:{manual:'Lebensmittel manuell eintragen',hint:'Gib die Nährwerte für die verzehrte Menge ein.',error:'Speichern fehlgeschlagen. Versuche es erneut.',added:'Lebensmittel wurde im Tagebuch gespeichert.',catalog:'Katalog nicht geladen. Lade die Seite neu oder trage ein Lebensmittel manuell ein.',filtered:'Keine Treffer in den Favoriten. Suche in allen Lebensmitteln.'},
 en:{manual:'Enter food manually',hint:'Enter nutrition values for the amount you ate.',error:'Could not save. Try again.',added:'Food added to the diary.',catalog:'Catalog did not load. Reload the page or enter a food manually.',filtered:'No matches in favourites. Search all foods.'}
};
const photoCopy={
 it:{title:'Stima da foto',camera:'Scatta una foto',gallery:'Scegli una foto',analyze:'Analizza il piatto',working:'Analisi in corso…',hint:'La foto viene inviata al servizio di analisi solo quando premi Analizza. Porzioni, condimenti e olio possono cambiare molto i valori: verifica e correggi prima di salvare.',name:'Piatto',save:'Salva nel diario',error:'Analisi non disponibile. Riprova o inserisci il cibo manualmente.',large:'Foto troppo grande o non leggibile.',limit:'Limite giornaliero di foto raggiunto.',choose:'Scegli una foto prima.',estimate:'Stima indicativa per il piatto intero; puoi modificare ogni valore.',saved:'Pasto aggiunto al diario.'},
 en:{title:'Estimate from photo',camera:'Take a photo',gallery:'Choose a photo',analyze:'Analyze meal',working:'Analyzing…',hint:'The photo is sent to the analysis service only when you tap Analyze. Portions, dressings and hidden oil can change the values substantially. Review and edit before saving.',name:'Meal',save:'Save to diary',error:'Analysis unavailable. Try again or add food manually.',large:'Image too large or unreadable.',limit:'Daily photo limit reached.',choose:'Choose a photo first.',estimate:'Approximate values for the whole meal; edit each value if needed.',saved:'Meal added to diary.'},
 de:{title:'Schätzung per Foto',camera:'Foto aufnehmen',gallery:'Foto auswählen',analyze:'Mahlzeit analysieren',working:'Wird analysiert…',hint:'Das Foto wird erst beim Tippen auf Analysieren an den Analysedienst gesendet. Portionen, Soßen und verstecktes Öl können die Werte stark verändern. Vor dem Speichern prüfen und ändern.',name:'Gericht',save:'Im Tagebuch speichern',error:'Analyse nicht verfügbar. Erneut versuchen oder manuell eintragen.',large:'Foto zu groß oder nicht lesbar.',limit:'Tageslimit für Fotos erreicht.',choose:'Zuerst ein Foto auswählen.',estimate:'Ungefähre Werte für das gesamte Gericht; alle Werte können geändert werden.',saved:'Mahlzeit im Tagebuch gespeichert.'}
};
const key='coachMarcoFoodTrackerV1';let state;try{state=JSON.parse(nutritionStorage.getItem(key)||'{}')}catch{state={}};
if(!state||typeof state!=='object')state={};state.days=state.days&&typeof state.days==='object'?state.days:{};state.custom=Array.isArray(state.custom)?state.custom:[];state.favorites=Array.isArray(state.favorites)?state.favorites:[];state.targets=state.targets&&typeof state.targets==='object'?state.targets:{};
let query='',onlyFaves=false,expanded=false,selectedMeal=0,lang='it',selectedDay=null,photoFile=null,photoDraft=null,photoBusy=false,photoEnabled=false;const root=document.getElementById('foodTracker');const $=id=>document.getElementById(id);const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const localDay=(date=new Date())=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;const today=()=>localDay();const day=()=>selectedDay||today();const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return localDay(d)};const entries=()=>Array.isArray(state.days[day()])?state.days[day()]:[];function snapshotMicros(){if(!window.CoachMicros)return;state.micronutrientTotals={...state.micronutrientTotals,[day()]:{version:1,rows:window.CoachMicros.totals(entries(),state.micronutrientSupplements?.[day()]||[])}}}function persist(){try{snapshotMicros();nutritionStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function fmt(n,d=0){return Number(n).toLocaleString(lang==='de'?'de-DE':lang==='it'?'it-IT':'en-GB',{maximumFractionDigits:d,minimumFractionDigits:d})}function name(food){return food[lang]||food.en||food.name}function macro(food,grams){const factor=grams/100;return Object.fromEntries(['kcal','p','c','f'].map(k=>[k,Number(food[k]||0)*factor]))}function isMinor(){const age=Number($('age').value);return $('age').value!==''&&age>=1&&age<18}
function suggested(){const age=Number($('age').value),weight=Number($('weight').value),height=Number($('height').value);if(!Number.isInteger(age)||age<18||age>100||weight<25||weight>300||height<120||height>230)return null;const sex=$('sex').value,act=Number($('activity').value),sexOffset=sex==='male'?5:sex==='female'?-161:-78;let kcal=Math.round((10*weight+6.25*height-5*age+sexOffset)*act/10)*10;const bmi=weight/(height/100)**2,goal=$('goal').value;kcal=Math.round(kcal*(goal==='gain'?1.05:goal==='loss'&&bmi>=18.5?.9:1)/10)*10;const factor={beginner:1.5,intermediate:1.65,advanced:1.8}[$('level').value]||1.5;const p=window.CoachProtein?window.CoachProtein.recommendation()?.target??null:Math.round(weight*factor),f=Math.round(kcal*.3/9),c=p===null?null:Math.max(0,Math.round((kcal-p*4-f*9)/4));return{kcal,p,c,f}}
function targets(){const base=suggested()||{};return Object.fromEntries(['kcal','p','c','f'].map(k=>[k,k==='p'&&window.CoachProtein?window.CoachProtein.recommendation()?.target??null:state.targets[k]!==undefined?Number(state.targets[k]):base[k]??null]))}
function foodList(){return [...state.custom.filter(x=>x&&x.id&&x.name),...db]}const foodAliases={egg:['eggs','uova','eier'],eggwhite:['egg whites','albumi','eiweiß','eiweiss']};
const searchText=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
function found(){
 const q=searchText(query);
 return foodList().filter(food=>(!onlyFaves||state.favorites.includes(food.id))&&
  (!q||[food.en,food.it,food.de,food.name,...(foodAliases[food.id]||[])].some(label=>searchText(label).includes(q))));
}
const foodLanguages=['it','de','en'];
const personalCopy={
 it:{saved:'Alimento salvato anche nel catalogo personale.',pending:'Alimento salvato. Traduzione da completare.',translate:'Traduci',edit:'Modifica traduzioni',save:'Salva traduzioni'},
 de:{saved:'Lebensmittel auch im persönlichen Katalog gespeichert.',pending:'Lebensmittel gespeichert. Übersetzung noch offen.',translate:'Übersetzen',edit:'Übersetzungen bearbeiten',save:'Übersetzungen speichern'},
 en:{saved:'Food also saved to your personal catalog.',pending:'Food saved. Translation still pending.',translate:'Translate',edit:'Edit translations',save:'Save translations'}
};
const translating=new Set();
const hasTranslations=food=>foodLanguages.every(language=>typeof food[language]==='string'&&food[language].trim());
function personalFood(foodName,values,language){
 const normalized=searchText(foodName);
 const existing=state.custom.find(food=>foodLanguages.concat('name').some(key=>searchText(food[key])===normalized)&&
  ['kcal','p','c','f'].every(key=>Math.abs(food[key]-values[key])<0.000001));
 if(existing)return existing;
 const match=db.find(food=>foodLanguages.some(key=>searchText(food[key])===normalized));
 const names=match?Object.fromEntries(foodLanguages.filter(key=>match[key]).map(key=>[key,match[key]])):{};
 return {id:'custom_'+crypto.randomUUID(), name:foodName.slice(0,80),...names,[language]:foodName.slice(0,80),...values};
}
function replaceTranslations(id,labels){
 const old=state.custom.find(food=>food.id===id);
 if(!old)return false;
 const names=Object.fromEntries(foodLanguages.filter(key=>typeof labels[key]==='string'&&labels[key].trim()&&labels[key].trim().length<=80).map(key=>[key,labels[key].trim()]));
 if(!Object.keys(names).length)return false;
 const previous={custom:state.custom,days:state.days,micros:state.micronutrientTotals};
 state.custom=state.custom.map(food=>food.id===id?{...food,...names}:food);
 state.days=Object.fromEntries(Object.entries(state.days).map(([date,rows])=>[date,rows.map(row=>row.food.id===id?{...row,food:{...row.food,...names}}:row)]));
 if(!persist()){
  state.custom=previous.custom;state.days=previous.days;state.micronutrientTotals=previous.micros;
  status(diaryCopy[lang].error);return false;
 }
 if($('foodResults'))renderResults();
 if($('trackerMeals'))renderMeals();
 return true;
}
async function translatePersonal(id){
 const food=state.custom.find(item=>item.id===id);
 if(!food||hasTranslations(food)||translating.has(id))return;
 const source=foodLanguages.find(key=>food[key]===food.name)||foodLanguages.find(key=>food[key]);
 if(!source)return;
 const known=Object.fromEntries(foodLanguages.filter(key=>food[key]).map(key=>[key,food[key]]));
 translating.add(id);
 try{
  const response=await fetch('/api/nutrition/translate-food',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:food[source],language:source}),signal:AbortSignal.timeout?.(15000)});
  if(!response.ok)throw Error('translation');
  const result=await response.json();
  const current=state.custom.find(item=>item.id===id);
  if(!current||foodLanguages.some(key=>current[key]!==known[key]))return;
  const fill=Object.fromEntries(foodLanguages.filter(key=>!current[key]&&typeof result[key]==='string'&&result[key].trim()&&result[key].length<=80).map(key=>[key,result[key]]));
  if(Object.keys(fill).length&&replaceTranslations(id,fill)&&hasTranslations(state.custom.find(item=>item.id===id)))status(personalCopy[lang].saved);
  else status(personalCopy[lang].pending);
 }catch{if(state.custom.some(item=>item.id===id))status(personalCopy[lang].pending)}
 finally{translating.delete(id)}
}
function translationForm(food){
 const c=personalCopy[lang];
 if(!food.id.startsWith('custom_'))return '';
 return `<details><summary>${esc(c.edit)}</summary><form data-food-translations="${esc(food.id)}"><div class="tracker-target-grid">${foodLanguages.map(key=>`<label>${key.toUpperCase()}<input name="${key}" maxlength="80" value="${esc(food[key]||'')}" required></label>`).join('')}</div><button type="submit">${esc(c.save)}</button></form>${hasTranslations(food)?'':`<button type="button" data-action="translateCustom" data-id="${esc(food.id)}">${esc(c.translate)}</button>`}</details>`;
}
function savePersonal(food,grams,meal){
 const previous=state.custom,previousMicros=state.micronutrientTotals;
 if(!previous.some(item=>item.id===food.id))state.custom=[food,...previous];
 const saved=grams===undefined?persist():addDiaryEntry(food,grams,meal);
 if(!saved){state.custom=previous;state.micronutrientTotals=previousMicros;status(diaryCopy[lang].error);return false;}
 renderResults();
 status(hasTranslations(food)?personalCopy[lang].saved:personalCopy[lang].pending);
 if(!hasTranslations(food))void translatePersonal(food.id);
 return true;
}
function addDiaryEntry(food,grams,meal){return addDiaryEntries([{food,grams,meal}])}
function addDiaryEntries(rows){
 const date=day(),previous=state.days[date],previousMicros=state.micronutrientTotals;
 state.days[date]=[...entries(),...rows.map(row=>({...row,uid:crypto.randomUUID()}))];
 if(!persist()){
  if(previous===undefined)delete state.days[date];
  else state.days[date]=previous;
  state.micronutrientTotals=previousMicros;
  status(diaryCopy[lang].error);
  return false;
 }
 renderMeals();
 renderTotals();
 status(diaryCopy[lang].added);
 return true;
}
function manualForm(t,open){
 const m=diaryCopy[lang];
 return `<details id="manualFood" class="tracker-custom"${open?' open':''}><summary>${esc(m.manual)}</summary>
  <p class="help">${esc(m.hint)}</p><form id="manualFoodForm">
  <label>${esc(t.customName)}<input name="name" required maxlength="80"></label>
  <label>${esc(t.qty)}<input name="grams" type="number" min="1" max="5000" step="1" inputmode="numeric" required></label>
  <div class="tracker-target-grid">${[['kcal',t.cal,'kcal'],['p',t.p,'g'],['c',t.c,'g'],['f',t.f,'g']].map(([k,label,unit])=>`<label>${esc(label)} (${unit})<input name="${k}" type="number" min="0" max="9000" step="any" inputmode="decimal" required></label>`).join('')}</div>
  <label>${esc(t.meal)}<select name="meal">${t.meals.map((label,i)=>`<option value="${i}" ${i===selectedMeal?'selected':''}>${esc(label)}</option>`).join('')}</select></label>
  <button type="submit">${esc(photoCopy[lang].save)}</button></form></details>`;
}

const sectionCopy = {
 it: {entry:'Registra alimenti', scanner:'Scanner alimentare', summary:'Riepilogo giornaliero', diary:'Diario alimentare'},
 de: {entry:'Lebensmittel eintragen', scanner:'Lebensmittel-Scanner', summary:'Tagesübersicht', diary:'Ernährungstagebuch'},
 en: {entry:'Log food', scanner:'Food scanner', summary:'Daily summary', diary:'Food diary'}
};

function controls(){
 window.CoachBarcode?.stop();
 const t=copy[lang], sections=sectionCopy[lang];
 const entry=$('trackerEntry'), scanner=$('trackerScanner'), summary=$('trackerSummary');
 const diary=$('trackerDiary'), micros=$('micronutrientsMount');
 const minor=isMinor();
 scanner.hidden=summary.hidden=diary.hidden=micros.hidden=minor;
 if(minor){
  window.CoachFitnessRecipes?.hide();
  entry.innerHTML=`<section class="tracker-panel"><p class="note warn">${esc(t.minor)}</p></section>`;
  for(const slot of [scanner,summary,diary,micros])slot.replaceChildren();
  return;
 }

 const catalogOpen=$('foodCatalog')?.open;
 const manualOpen=$('manualFood')?.open ?? true;
 const dateLabel=day()===today()?t.today:day()===yesterday()?t.yesterday:t.date;
 const dateText=new Date(day()+'T12:00:00').toLocaleDateString(lang==='de'?'de-DE':lang==='it'?'it-IT':'en-GB');
 entry.innerHTML=`<section class="tracker-panel" aria-labelledby="trackerEntryTitle">
  <div class="tracker-head"><span class="tracker-eyebrow">${esc(dateLabel)} · ${esc(dateText)}</span><h2 id="trackerEntryTitle">${esc(sections.entry)}</h2></div>
  ${manualForm(t,manualOpen)}
  <details id="foodCatalog" class="tracker-custom"${catalogOpen?' open':''}>
   <summary>${esc(t.search)}</summary>
   <div class="tracker-search"><label for="foodSearch">${esc(t.searchHint)}</label><input id="foodSearch" type="search" autocomplete="off" value="${esc(query)}" placeholder="${esc(t.searchHint)}"><div class="tracker-filter"><button type="button" data-action="all" aria-pressed="${!onlyFaves}">${esc(t.all)}</button><button type="button" data-action="faves" aria-pressed="${onlyFaves}">★ ${esc(t.favourites)}</button></div><label for="foodMeal">${esc(t.meal)}</label><select id="foodMeal">${t.meals.map((x,i)=>`<option value="${i}" ${i===selectedMeal?'selected':''}>${esc(x)}</option>`).join('')}</select><div id="foodResults"></div></div>
   <details class="tracker-custom"><summary>${esc(t.custom)}</summary><p class="help">${esc(t.customHint)}</p><form id="customFoodForm"><label>${esc(t.customName)}<input name="name" required maxlength="80"></label><div class="tracker-target-grid">${[['kcal',t.cal],['p',t.p],['c',t.c],['f',t.f]].map(([k,label])=>`<label>${esc(label)}<input name="${k}" type="number" min="0" max="9000" step="0.1" inputmode="decimal" required></label>`).join('')}</div><button type="submit">${esc(t.saveCustom)}</button></form></details>
   <p class="help">${esc(t.approx)} ${esc(t.saved)}</p>
  </details>
  <p id="trackerStatus" role="status" class="tracker-status"></p>
 </section>`;
 scanner.innerHTML=`<section class="tracker-panel" aria-labelledby="trackerScannerTitle">
  <h2 id="trackerScannerTitle">${esc(sections.scanner)}</h2>
  <div id="barcodeMount"></div>
  ${photoEnabled?`<section class="tracker-photo" aria-labelledby="photoTitle"><h3 id="photoTitle">${esc(photoCopy[lang].title)}</h3><label for="photoMode">${esc(photoCopy[lang].title)}</label><select id="photoMode" ${photoBusy?'disabled':''}><option value="plate" ${photoMode==='plate'?'selected':''}>${esc(photoDetailCopy[lang].plate)}</option><option value="label" ${photoMode==='label'?'selected':''}>${esc(photoDetailCopy[lang].label)}</option></select><div class="tracker-photo-actions"><label class="tracker-photo-button">${esc(photoCopy[lang].camera)}<input id="photoCamera" type="file" accept="image/*" capture="environment" hidden></label><label class="tracker-photo-button">${esc(photoCopy[lang].gallery)}<input id="photoGallery" type="file" accept="image/*" hidden></label></div><p id="photoSelection" class="help"></p><button type="button" data-action="analyzePhoto" ${photoFile&&!photoBusy?'':'disabled'}>${esc(photoBusy?photoCopy[lang].working:photoCopy[lang].analyze)}</button><p class="help">${esc(photoCopy[lang].hint)}</p><div id="photoDraft"></div><p id="photoStatus" role="status" class="tracker-status"></p></section>`:''}
 </section>`;
 summary.innerHTML=`<section class="tracker-panel" aria-labelledby="trackerSummaryTitle">
  <h2 id="trackerSummaryTitle">${esc(sections.summary)}</h2>
  <div class="tracker-totals" id="trackerTotals"></div>
  <details class="tracker-targets"><summary>${esc(t.target)}</summary><p class="help">${esc(t.manual)}</p><div class="tracker-target-grid">${[['kcal',t.cal,'kcal'],['p',t.p,'g'],['c',t.c,'g'],['f',t.f,'g']].filter(([k])=>k!=='p'||!window.CoachProtein).map(([k,label,unit])=>`<label>${esc(label)} (${unit})<input data-target="${k}" type="number" min="0" max="10000" step="1" inputmode="numeric"></label>`).join('')}</div></details>
 </section>`;
 diary.innerHTML=`<section class="tracker-panel" aria-labelledby="trackerDiaryTitle">
  <h2 id="trackerDiaryTitle">${esc(sections.diary)}</h2>
  <div class="tracker-date"><label for="trackerDate">${esc(t.date)}</label><input id="trackerDate" type="date" value="${day()}" max="${today()}"><button type="button" data-action="yesterday">${esc(t.yesterday)}</button><button type="button" data-action="today">${esc(t.today)}</button></div>
  <div class="tracker-actions"><button type="button" data-action="copy" ${day()===today()?'':'hidden'}>${esc(t.copy)}</button><button type="button" data-action="reset">${esc(day()===today()?t.reset:t.resetSelected)}</button></div><div id="trackerMeals"></div><p id="trackerDiaryStatus" role="status" class="tracker-status"></p>
 </section>`;
 const values=targets();
 root.querySelectorAll('[data-target]').forEach(el=>el.value=values[el.dataset.target]??'');
 renderTotals();
 renderMeals();
 renderResults();
 renderPhotoDraft();
 window.CoachFitnessRecipes?.mount({
  lang, date:day(), meals:t.meals, selectedMeal,
  favorite:state.favorites.includes('recipe_marco_waffles_v1'),
  toggleFavorite:()=>{
   const before=state.favorites;
   const id='recipe_marco_waffles_v1';
   state.favorites=before.includes(id)?before.filter(value=>value!==id):[...before,id];
   if(persist())return state.favorites.includes(id);
   state.favorites=before;
   return null;
  },
  add:({food,grams,meal})=>!isMinor()&&addDiaryEntry(food,grams,meal)
 });
 window.CoachBarcode?.mount($('barcodeMount'),{
  lang,meal:selectedMeal,meals:t.meals,
  add:({food,quantity,meal})=>{
   return addDiaryEntry(food,quantity,meal);
  }
 });
}
function proteinForDay(date){
 const rows=state.days[date];
 if(!Array.isArray(rows)||!rows.length)return null;
 return rows.reduce((sum,entry)=>{
  const grams=Number(entry?.grams),protein=Number(entry?.food?.p);
  return Number.isFinite(grams)&&grams>0&&Number.isFinite(protein)&&protein>=0
    ?sum+macro(entry.food,grams).p:sum;
 },0);
}
function renderTotals(){persist();window.CoachMicros?.mount($('micronutrientsMount'),{state,date:day(),entries:entries(),lang,persist});const t=copy[lang],total={kcal:0,p:0,c:0,f:0};entries().forEach(e=>{const m=macro(e.food,Number(e.grams));for(const k in total)total[k]+=m[k]});window.CoachProtein?.updateDiary({date:day(),daily:proteinForDay,localDay});const target=targets();$('trackerTotals').innerHTML=[['kcal',t.cal,'kcal'],['p',t.p,'g'],['c',t.c,'g'],['f',t.f,'g']].map(([k,label,unit])=>{const goal=target[k],pct=goal>0?Math.min(100,total[k]/goal*100):0;return `<div class="tracker-total"><div class="tracker-total-line"><strong>${esc(label)}</strong><span>${fmt(total[k],k==='kcal'?0:1)} ${unit} / ${goal==null?'—':fmt(goal)} ${unit}</span></div><div class="tracker-bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${goal>0?goal:100}" aria-valuenow="${goal>0?Math.min(goal,Math.round(total[k])):0}"><i style="width:${pct}%"></i></div></div>`}).join('')}
function renderMeals(){const t=copy[lang],list=entries();$('trackerMeals').innerHTML=t.meals.map((title,i)=>{const rows=list.filter(x=>x.meal===i);return `<section class="tracker-meal"><h3>${esc(title)}</h3>${rows.length?rows.map(e=>{const m=macro(e.food,Number(e.grams));return `<div class="tracker-entry"><div><b>${esc(name(e.food))}</b><small>${fmt(m.kcal)} kcal · ${fmt(m.p,1)} ${t.p} · ${fmt(m.c,1)} ${t.c} · ${fmt(m.f,1)} ${t.f}</small></div><div class="tracker-entry-actions"><label>${esc(e.food.unit==='ml'?t.qty.replace('(g)','(ml)'):t.qty)}<input aria-label="${esc(t.edit)}: ${esc(name(e.food))}" data-entry-qty="${esc(e.uid)}" type="number" min="1" max="5000" step="any" value="${esc(e.grams)}" inputmode="numeric"></label><button type="button" data-action="remove" data-id="${esc(e.uid)}" aria-label="${esc(t.remove)}: ${esc(name(e.food))}">×</button></div></div>`}).join(''):`<p class="help">${esc(t.empty)}</p>`}</section>`}).join('')}
const portionLabels={it:'Porzione',en:'Portion',de:'Portion'};
const portionSizes={apple:150,banana:120,orange:130,pear:170,egg:50,eggs:50,olive_oil:14,oats:40,rice:150,yogurt:125,almonds:30};
function commonPortions(food){
 const usual=portionSizes[food.id]||100;
 const sizes=[...new Set([usual,Math.round(usual/2),usual*2])].sort((a,b)=>a-b);
 return `<label>${portionLabels[lang]}<select data-portion="${esc(food.id)}"><option value="">—</option>${sizes.map(size=>`<option value="${size}">${size} g</option>`).join('')}</select></label>`;
}
function renderResults(){const t=copy[lang],all=found(),shown=expanded?all:all.slice(0,20);$('foodResults').innerHTML=shown.length?shown.map(food=>{const fav=state.favorites.includes(food.id);return `<div class="tracker-food"><div class="tracker-food-top"><div><b>${esc(name(food))}</b><small>${fmt(food.kcal)} kcal · ${fmt(food.p,1)} ${t.p} · ${fmt(food.c,1)} ${t.c} · ${fmt(food.f,1)} ${t.f} <span>${esc(t.per100)}</span></small></div><button type="button" class="tracker-star" data-action="favourite" data-id="${esc(food.id)}" aria-label="${esc(fav?t.unfave:t.fave)}: ${esc(name(food))}" aria-pressed="${fav}">${fav?'★':'☆'}</button></div><div class="tracker-food-actions">${commonPortions(food)}<label>${esc(t.qty)}<input data-qty="${esc(food.id)}" type="number" min="1" max="5000" step="1" value="${portionSizes[food.id]||100}" inputmode="numeric"></label><button type="button" data-action="add" data-id="${esc(food.id)}">${esc(t.add)}</button>${food.id.startsWith('custom_')?`<button type="button" class="tracker-delete" data-action="deleteCustom" data-id="${esc(food.id)}" aria-label="${esc(t.deleteCustom)}: ${esc(name(food))}">×</button>`:''}</div>${translationForm(food)}</div>`}).join(''):`<p class="help" role="status">${esc(onlyFaves?diaryCopy[lang].filtered:catalogAvailable?t.noResults:diaryCopy[lang].catalog)}</p>`;if(all.length>20)$('foodResults').insertAdjacentHTML('beforeend',`<button class="tracker-more" type="button" data-action="expand">${esc(expanded?t.hide:t.more)} (${all.length})</button>`)}
const photoFields=['kcal','p','c','f'];
const photoDetailCopy={
 it:{plate:'Foto del piatto',label:'Foto di etichetta o codice a barre',whole:'Piatto intero',portion:'Porzione consumata',percent:'Percentuale del piatto mangiata',confirm:'Inserisci o conferma i grammi',range:'Intervallo stimato',total:'Totale consumato',check:'Confermo pesi e valori per 100 g',missing:'Compila i campi mancanti e conferma prima di salvare.'},
 de:{plate:'Foto des Tellers',label:'Foto von Etikett oder Barcode',whole:'Ganzer Teller',portion:'Verzehrte Portion',percent:'Verzehrter Anteil in Prozent',confirm:'Gramm eingeben oder bestätigen',range:'Geschätzter Bereich',total:'Verzehrte Gesamtwerte',check:'Ich bestätige Gewicht und Werte pro 100 g',missing:'Fehlende Angaben ergänzen und vor dem Speichern bestätigen.'},
 en:{plate:'Meal photo',label:'Label or barcode photo',whole:'Whole plate',portion:'Portion eaten',percent:'Percentage of the plate eaten',confirm:'Enter or confirm the grams',range:'Estimated range',total:'Total consumed',check:'I confirm weights and values per 100 g',missing:'Complete the missing fields and confirm before saving.'}
};
let photoMode='plate';
function renderPhotoDraft(){
 const box=$('photoDraft'),selection=$('photoSelection');
 if(!box)return;
 selection.textContent=photoFile?.name||'';
 if(!photoDraft){box.replaceChildren();return}
 const t=photoCopy[lang],m=copy[lang],d=photoDetailCopy[lang];
 const fields=[['kcal',m.cal,'kcal'],['p',m.p,'g'],['c',m.c,'g'],['f',m.f,'g']];
 box.innerHTML=`<form id="photoMealForm">
  <p class="help">${esc(photoDraft.notes)}</p>
  ${photoDraft.barcode?`<p>${esc(photoDraft.barcode)}</p>`:''}
  ${photoMode==='plate'?`<label><select id="photoScope" aria-label="${esc(d.portion) }"><option value="whole">${esc(d.whole)}</option><option value="part">${esc(d.portion)}</option></select></label>
  <label id="photoPercentLabel" hidden>${esc(d.percent)}<input id="photoPercent" disabled type="number" inputmode="decimal" min="1" max="100" value="100" step="any"></label>`:''}
  ${photoDraft.items.map((item,i)=>`<fieldset data-photo-row="${i}"><legend>${esc(item.name)}</legend>
  <p class="help">${item.minGrams!==null?esc(d.range)+': '+fmt(item.minGrams)+'–'+fmt(item.maxGrams)+' g':esc(d.confirm)}</p>
  <label>${esc(m.qty)} <input data-field="grams" type="number" min="1" max="5000" step="any" inputmode="decimal" required value="${esc(item.grams)}"></label>
  <div class="tracker-target-grid">${fields.map(([k,label,unit])=>`<label>${esc(label)} (${unit}, ${esc(m.per100)})<input data-field="${k}" type="number" min="0" max="${k==='kcal'?900:100}" step="any" inputmode="decimal" required value="${esc(item[k])}"></label>`).join('')}</div>
  <output data-photo-total></output></fieldset>`).join('')}
  <p><strong>${esc(d.total)}</strong> <output id="photoPlateTotal" aria-live="polite"></output></p>
  <label><input id="photoConfirm" type="checkbox" required> ${esc(d.check)}</label>
  <button type="submit">${esc(t.save)}</button></form>`;
 updatePhotoTotals();
}
function photoRows(){
 const portion=$('photoScope')?.value==='part';
 const percent=portion?($('photoPercent').validity.valid?$('photoPercent').valueAsNumber:NaN):100;
 return [...$('photoMealForm').querySelectorAll('[data-photo-row]')].map((row,i)=>{
  const values=Object.fromEntries([...row.querySelectorAll('[data-field]')].map(input=>[input.dataset.field,input.validity.valid?input.valueAsNumber:NaN]));
  const {grams,...nutrients}=values;
  return {row,grams:grams*percent/100,food:{name:photoDraft.items[i].name,...nutrients},meal:selectedMeal};
 });
}
function updatePhotoTotals(){
 const m=copy[lang],totals={kcal:0,p:0,c:0,f:0};
 const display=values=>photoFields.map((key,i)=>Number.isFinite(values[key])?fmt(values[key],key==='kcal'?1:2)+' '+['kcal',m.p,m.c,m.f][i]:'—').join(' · ');
 for(const {row,grams,food} of photoRows()){
  const values=Object.fromEntries(photoFields.map(key=>[key,food[key]*grams/100]));
  row.querySelector('output').textContent=(Number.isFinite(grams)?fmt(grams,1)+' g · ':'')+display(values);
  for(const key of photoFields)totals[key]+=values[key];
 }
 $('photoPlateTotal').textContent=display(totals);
}
async function imageData(file){if(!file?.type.startsWith('image/')||file.size>15000000)throw Error('Invalid image');const url=URL.createObjectURL(file);try{const image=new Image();image.src=url;await image.decode();const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.76);if(data.length>2200000)throw Error('Image too large');return data}finally{URL.revokeObjectURL(url)}}
async function analyzePhoto(){if(photoBusy)return;const t=photoCopy[lang];if(!photoFile){$('photoStatus').textContent=t.choose;return}let message='';photoBusy=true;photoDraft=null;controls();$('photoStatus').textContent=t.working;try{const image=await imageData(photoFile);const response=await fetch('/api/nutrition/photo-estimate',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({image,language:lang,version:2,mode:photoMode})});if(!response.ok){if(response.status===429)throw Error('limit');throw Error('unavailable')}const value=await response.json();if(!Array.isArray(value.items))throw Error('Invalid estimate');
if(!value.items.length&&value.barcode){
 const product=await fetch('/api/nutrition/barcode?'+new URLSearchParams({code:value.barcode,lang}));
 if(product.ok){
  const data=await product.json();
  value.items=[{...data,name:data.name||value.barcode,grams:null,minGrams:null,maxGrams:null}];
 }
}
if(!value.items.length&&!value.barcode)throw Error('Invalid estimate');
if(!value.items.length)value.items=[{name:value.barcode,grams:null,minGrams:null,maxGrams:null}];
photoDraft=value}catch(error){message=error.message==='limit'?t.limit:error.message==='Invalid image'||error.message==='Image too large'?t.large:t.error}finally{photoBusy=false;controls();$('photoStatus').textContent=message}}
function status(message,id='trackerStatus'){
 const el=$(id);
 if(el)el.textContent=message;
}
function render(){lang=$('language').value;controls()}
root.addEventListener('input',e=>{if(e.target.closest('#photoMealForm')&&e.target.id!=='photoConfirm'){if($('photoScope'))$('photoPercent').disabled=$('photoPercentLabel').hidden=$('photoScope').value!=='part';$('photoConfirm').checked=false;updatePhotoTotals()}if(e.target.id==='foodSearch'){query=e.target.value;expanded=false;renderResults()}});
root.addEventListener('change',e=>{
 if(e.target.id==='photoMode'){photoMode=e.target.value;photoDraft=null;renderPhotoDraft();return}
 if(e.target.dataset.portion){
  if(e.target.value)e.target.closest('.tracker-food-actions').querySelector('[data-qty]').value=e.target.value;
  return;
 }
if(e.target.id==='photoCamera'||e.target.id==='photoGallery'){photoFile=e.target.files?.[0]||null;photoDraft=null;controls();return}if(e.target.id==='trackerDate'){const value=e.target.value;if(/^\d{4}-\d{2}-\d{2}$/.test(value)&&value<=today()&&localDay(new Date(value+'T12:00:00'))===value){selectedDay=value;controls()}else e.target.value=day();return}if(e.target.id==='foodMeal'){selectedMeal=Number(e.target.value);$('manualFoodForm').elements.meal.value=e.target.value;return}if(e.target.dataset.target){const k=e.target.dataset.target,n=Number(e.target.value);if(e.target.value===''||!Number.isFinite(n)||n<0||n>10000){delete state.targets[k]}else state.targets[k]=n;persist();renderTotals();return}if(e.target.dataset.entryQty){const n=Number(e.target.value),entry=entries().find(x=>x.uid===e.target.dataset.entryQty);if(!entry)return;if(!Number.isFinite(n)||n<1||n>5000){e.target.value=entry.grams;status(copy[lang].quantityError,'trackerDiaryStatus');return}entry.grams=n;persist();renderMeals();renderTotals()}});
root.addEventListener('click',e=>{const button=e.target.closest('.tracker-panel button[data-action]');if(!button)return;const t=copy[lang],action=button.dataset.action,id=button.dataset.id;if(action==='analyzePhoto'){analyzePhoto();return}if(action==='yesterday'||action==='today'){selectedDay=action==='today'?today():yesterday();controls();return}if(action==='all'||action==='faves'){onlyFaves=action==='faves';expanded=false;controls();return}if(action==='expand'){expanded=!expanded;renderResults();return}if(action==='favourite'){state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id];persist();renderResults();return}if(action==='add'){const food=foodList().find(x=>x.id===id),input=[...root.querySelectorAll('[data-qty]')].find(x=>x.dataset.qty===id),grams=Number(input?.value);if(!food)return;if(!Number.isFinite(grams)||grams<1||grams>5000){status(t.quantityError);return}addDiaryEntry(food,grams,selectedMeal);return}if(action==='remove'){state.days[day()]=entries().filter(x=>x.uid!==id);persist();renderMeals();renderTotals();return}if(action==='translateCustom'){void translatePersonal(id);return}if(action==='deleteCustom'){state.custom=state.custom.filter(x=>x.id!==id);state.favorites=state.favorites.filter(x=>x!==id);persist();renderResults();return}if(action==='reset'){if(entries().length&&!confirm(day()===today()?t.confirmReset:t.confirmResetSelected))return;state.days[day()]=[];persist();renderMeals();renderTotals();return}if(action==='copy'){if(day()!==today())return;const prior=state.days[yesterday()];if(!Array.isArray(prior)||!prior.length){status(t.noYesterday,'trackerDiaryStatus');return}if(entries().length&&!confirm(t.confirmCopy))return;state.days[day()]=prior.map(e=>({...e,uid:crypto.randomUUID(),food:{...e.food}}));persist();renderMeals();renderTotals();status('','trackerDiaryStatus')}});
root.addEventListener('submit',e=>{
 if(e.target.dataset.foodTranslations){
  e.preventDefault();
  const labels=Object.fromEntries(new FormData(e.target));
  if(foodLanguages.every(key=>typeof labels[key]==='string'&&labels[key].trim()&&labels[key].trim().length<=80)&&replaceTranslations(e.target.dataset.foodTranslations,labels))status(personalCopy[lang].saved);
  else status(copy[lang].invalid);
  return;
 }
 if(e.target.id==='manualFoodForm'){
  e.preventDefault();
  const form=e.target,raw=new FormData(form),t=copy[lang];
  const foodName=String(raw.get('name')||'').trim(),grams=Number(raw.get('grams')),meal=Number(raw.get('meal'));
  const keys=['kcal','p','c','f'];
  if(!Number.isInteger(grams)||grams<1||grams>5000){status(t.quantityError);return}
  const values=keys.map(key=>Number(raw.get(key)));
  if(!foodName||!t.meals[meal]||keys.some((key,i)=>!raw.get(key)||!Number.isFinite(values[i])||values[i]<0||values[i]>9000)){status(t.invalid);return}
  const per100=Object.fromEntries(keys.map((key,i)=>[key,values[i]*100/grams]));
  if(savePersonal(personalFood(foodName,per100,lang),grams,meal))form.reset();
  return;
 }if(e.target.id==='photoMealForm'){
 e.preventDefault();
 const rows=photoRows();
 if(!$('photoConfirm').checked||!rows.length||rows.some(({food,grams})=>!Number.isFinite(grams)||grams<1||grams>5000||photoFields.some(key=>!Number.isFinite(food[key])))){
  $('photoStatus').textContent=photoDetailCopy[lang].missing;
  return;
 }
 if(addDiaryEntries(rows.map(({food,grams,meal})=>({food:{...food,id:'photo_'+crypto.randomUUID()},grams,meal})))){
  photoFile=null;photoDraft=null;controls();$('photoStatus').textContent=photoCopy[lang].saved;
 }else $('photoStatus').textContent=diaryCopy[lang].error;
 return;
}
if(e.target.id!=='customFoodForm')return;e.preventDefault();const t=copy[lang],form=e.target,raw=new FormData(form),nameValue=String(raw.get('name')||'').trim(),values=Object.fromEntries(['kcal','p','c','f'].map(k=>[k,Number(raw.get(k))]));if(!nameValue||Object.values(values).some(n=>!Number.isFinite(n)||n<0||n>9000)){status(t.invalid);return}if(savePersonal(personalFood(nameValue,values,lang)))form.reset();});
async function retryPendingTranslations(){
 if(isMinor()||navigator.onLine===false)return;
 const pending=state.custom.filter(food=>!hasTranslations(food)&&foodLanguages.some(key=>food[key])&&!translating.has(food.id)).slice(0,5);
 for(const food of pending)await translatePersonal(food.id);
}
window.addEventListener('online',()=>void retryPendingTranslations());
window.addEventListener('coach-protein-change',()=>{
 if(!$('trackerTotals'))return;
 const values=targets();
 root.querySelectorAll('[data-target]').forEach(el=>{
  if(el!==document.activeElement)el.value=values[el.dataset.target]??'';
 });
 renderTotals();
});
$('language').addEventListener('change',render);['age','weight','height','sex','activity','level','goal'].forEach(id=>{$(id).addEventListener('change',render);if(['age','weight','height'].includes(id))$(id).addEventListener('input',render)});window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.kind==='coach-language'&&['it','de','en'].includes(e.data.lang))render()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!photoDraft&&!photoBusy)render()});render();void retryPendingTranslations();fetch('/api/nutrition/photo-estimate',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{if(v?.available){photoEnabled=true;render()}}).catch(()=>{});
})();
