(() => {
  'use strict';
  // USDA SR Legacy per 100 g (banana, egg, almond, lemon, cinnamon);
  // quark macros from the MILRAM label. Carbs exclude fiber.
  const ingredients = [
    [100,'g',[68,11.8,4,.3,0,4,.2,40]],
    [120,'g',[89,1.09,20.24,.33,2.6,12.23,.112,1]],
    [100,'g',[143,12.56,.72,9.51,0,.37,3.126,142]],
    [40,'g',[579,21.15,9.05,49.93,12.5,4.35,3.802,1]],
    [1.2,'g',[0,0,0,0,0,0,0,27367]],
    [5,'ml',[22,.35,6.6,.24,.3,2.52,.04,1]],
    [2.6,'g',[247,3.99,27.49,1.24,53.1,2.17,.345,10],1],
    [28.4,'g',[282,2.45,67.03,.39,8,63.35,.032,2],4],
    [100,'ml',[47,3.5,4.9,1.5,0,4.9,1,52]]
  ];
  const keys=['kcal','p','c','f','fiber','sugars','saturated','sodium'];
  const toppingProfiles=[[89,1.09,20.24,.33,2.6,12.23,.112,1],[579,21.15,9.05,49.93,12.5,4.35,3.802,1]];
  // Partial sums cover banana, whole egg and raw almonds. The quark label
  // does not provide these analytes. A blank assay is never treated as zero.
  const partial = [
    ['potassium','Potassio','Kalium','Potassium','mg',358,138,733],
    ['calcium','Calcio','Kalzium','Calcium','mg',5,56,269],
    ['magnesium','Magnesio','Magnesium','Magnesium','mg',27,12,270],
    ['phosphorus','Fosforo','Phosphor','Phosphorus','mg',22,198,481],
    ['iron','Ferro','Eisen','Iron','mg',.26,1.75,3.71],
    ['zinc','Zinco','Zink','Zinc','mg',.15,1.29,3.12],
    ['selenium','Selenio','Selen','Selenium','µg',1,30.7,4.1],
    ['vitamin-a','Vitamina A','Vitamin A','Vitamin A','µg RAE',3,160,0],
    ['vitamin-k','Vitamina K','Vitamin K','Vitamin K','µg',.5,.3,0],
    ['vitamin-b1','Vitamina B1','Vitamin B1','Vitamin B1','mg',.031,.04,.205],
    ['vitamin-b2','Vitamina B2','Vitamin B2','Vitamin B2','mg',.073,.457,1.138],
    ['vitamin-b3','Vitamina B3','Vitamin B3','Vitamin B3','mg',.665,.075,3.618],
    ['vitamin-b5','Vitamina B5','Vitamin B5','Vitamin B5','mg',.334,1.533,.471],
    ['vitamin-b6','Vitamina B6','Vitamin B6','Vitamin B6','mg',.367,.17,.137],
    ['vitamin-b12','Vitamina B12','Vitamin B12','Vitamin B12','µg',0,.89,0],
    ['folates','Folati (B9)','Folat (B9)','Folate (B9)','µg',20,47,44],
    ['vitamin-c','Vitamina C','Vitamin C','Vitamin C','mg',8.7,0,0],
    ['vitamin-d','Vitamina D','Vitamin D','Vitamin D','µg',0,2,0],
    ['vitamin-e','Vitamina E','Vitamin E','Vitamin E','mg',.19,1.69,26.57],
    ['cholesterol','Colesterolo','Cholesterin','Cholesterol','mg',0,372,0],
    ['mono','Monoinsaturi','Einfach ungesättigt','Monounsaturated fat','g',.032,3.658,31.551],
    ['poly','Polinsaturi','Mehrfach ungesättigt','Polyunsaturated fat','g',.073,1.911,12.329],
    ['leucine','Leucina','Leucin','Leucine','g',.068,1.086,1.473],
    ['histidine','Istidina','Histidin','Histidine','g',.077,.309,.539],
    ['isoleucine','Isoleucina','Isoleucin','Isoleucine','g',.028,.671,.751],
    ['lysine','Lisina','Lysin','Lysine','g',.05,.912,.568],
    ['methionine','Metionina','Methionin','Methionine','g',.008,.38,.157],
    ['phenylalanine','Fenilalanina','Phenylalanin','Phenylalanine','g',.049,.68,1.132],
    ['threonine','Treonina','Threonin','Threonine','g',.028,.556,.601],
    ['tryptophan','Triptofano','Tryptophan','Tryptophan','g',.009,.167,.211],
    ['valine','Valina','Valin','Valine','g',.047,.858,.855]
  ];
  const coverage={
    it:'Stime parziali per banana, uova e mandorle. Per la vitamina C è incluso anche il limone. Aggiunti i contributi documentati dei datteri e il calcio del latte. Stima basata su datteri Deglet Nour piccoli e latte all’1,5%. Il Magerquark non è incluso in questa tabella. Omega-3 e omega-6 totali non disponibili.',
    de:'Teilsummen für Banane, Eier und Mandeln. Bei Vitamin C ist auch Zitronensaft enthalten. Enthält auch belegte Beiträge von kleinen Deglet-Nour-Datteln sowie Kalzium aus Milch mit 1,5% Fett. Magerquark ist hier nicht eingerechnet. Gesamtwerte für Omega-3 und Omega-6 fehlen.',
    en:'Partial estimates for banana, egg and almonds. Vitamin C also includes lemon juice. Includes documented contributions from small Deglet Nour dates and calcium from 1.5% milk. Quark is excluded from this table. Total omega-3 and omega-6 values are unavailable.'
  };
  const datesPer100g = {calcium:39,iron:1.02,magnesium:43,phosphorus:62,potassium:656,zinc:.29,
    'vitamin-c':.4,'vitamin-b1':.052,'vitamin-b2':.066,'vitamin-b3':1.274,'vitamin-b6':.165,folates:19};
  const verifiedExtras = {calcium:120,'vitamin-c':1.935};
  function partialTotals(portions, banana, almonds) {
    return Object.fromEntries(partial.map(([key,,,,,b,e,a])=>[key,
      b*(1.2*portions+banana/100)+e*portions+a*(.4*portions+almonds/100)+((verifiedExtras[key]??0)+.284*(datesPer100g[key]??0))*portions
    ]));
  }
  function calculate(portions, toppingAmounts, salt) {
    return Object.fromEntries(keys.map((key,i)=>{
      const base=ingredients.reduce((sum,[amount,,profile])=>sum+amount*profile[i]/100,0);
      const extras=toppingProfiles.reduce((sum,profile,j)=>sum+toppingAmounts[j]*profile[i]/100,0);
      return [key,base*portions+extras+(key==='sodium'?salt*393.4:0)];
    }));
  }
  const translations={
    it:{
      title:'Waffle proteici di Marco alla banana e mandorle', intro:'Senza farina di cereali né lievito, con banana e datteri.',
      names:['Magerquark','Banana matura','Uova senza guscio (2 per porzione)','Mandorle macinate','Bicarbonato di sodio','Succo di limone','cucchiaino di cannella','datteri denocciolati','Latte'],
      prep:['Frulla banana, uova, Magerquark, mandorle, datteri denocciolati, latte, cannella e vaniglia.','Aggiungi il sale, poi bicarbonato e limone. Mescola rapidamente.','Versa subito nella piastra preriscaldata e leggermente unta. Cuoci 5–7 minuti per ciclo, fino a doratura.'],
      time:'Preparazione 5 min · Cottura 5–7 min per ciclo · Facile', allergy:'Contiene latte, uova e mandorle.',
      use:'Le proteine forniscono aminoacidi essenziali e contribuiscono al mantenimento e alla crescita muscolare. Carboidrati e grassi apportano energia. Proteine e fibre possono favorire la sazietà. Le mandorle apportano soprattutto grassi insaturi. Adatti a colazione, come spuntino o dopo l’allenamento secondo il fabbisogno individuale.',
      fields:['Porzioni','Peso cotto totale, condimenti inclusi (g)','Quantità consumata (g)','Pasto','Sale nell’intero impasto (g)','Banana extra (g)','Mandorle extra (g)','Vaniglia a piacere','Aggiungi al diario alimentare','Preferito','Salvato nel diario.','Salvataggio non riuscito.','Valori stimati','Intera preparazione','Per porzione','Per 100 g','Indica il peso cotto per calcolare i valori per 100 g e registrare i grammi consumati.','Le stime si basano sugli ingredienti crudi. Vaniglia e grasso per la piastra sono esclusi.'],
      nutrients:['Energia','Proteine','Carboidrati disponibili','Grassi','Fibre','Zuccheri naturali','Grassi saturi','Sodio']
    },
    de:{
      title:'Marcos Protein-Waffeln mit Banane und Mandeln', intro:'Ohne Getreidemehl und Hefe, mit Banane und Datteln.',
      names:['Magerquark','Reife Banane','Eier ohne Schale (2 pro Portion)','Gemahlene Mandeln','Natron','Zitronensaft','TL Zimt','entsteinte Datteln','Milch'],
      prep:['Banane, Eier, Magerquark, Mandeln, entsteinte Datteln, Milch, Zimt und Vanille mixen.','Salz, dann Natron und Zitrone zugeben. Kurz verrühren.','Sofort ins vorgeheizte, leicht gefettete Waffeleisen geben. Je Durchgang 5–7 Minuten goldbraun backen.'],
      time:'Vorbereitung 5 Min. · Backzeit 5–7 Min. pro Durchgang · Einfach', allergy:'Enthält Milch, Eier und Mandeln.',
      use:'Protein liefert essenzielle Aminosäuren und trägt zum Aufbau und Erhalt von Muskelmasse bei. Kohlenhydrate und Fett liefern Energie. Protein und Ballaststoffe können sättigen. Mandeln liefern überwiegend ungesättigte Fettsäuren. Als Frühstück, Snack oder nach dem Training je nach Energiebedarf.',
      fields:['Portionen','Gesamtgewicht gebacken inkl. Toppings (g)','Verzehrte Menge (g)','Mahlzeit','Salz im gesamten Teig (g)','Banane extra (g)','Mandeln extra (g)','Vanille nach Geschmack','Ins Ernährungstagebuch eintragen','Favorit','Im Tagebuch gespeichert.','Speichern fehlgeschlagen.','Geschätzte Nährwerte','Gesamte Zubereitung','Pro Portion','Pro 100 g','Gib das gebackene Gewicht ein, um Werte pro 100 g zu berechnen und den Verzehr einzutragen.','Schätzwerte basieren auf rohen Zutaten, ohne Vanille und Fett für das Waffeleisen.'],
      nutrients:['Energie','Eiweiß','Verfügbare Kohlenhydrate','Fett','Ballaststoffe','Natürlicher Zucker','Gesättigte Fettsäuren','Natrium']
    },
    en:{
      title:'Marco’s Premium Banana Almond Protein Waffles', intro:'Made without cereal flour or yeast, with banana and dates.',
      names:['Low-fat quark','Ripe banana','Eggs without shells (2 per serving)','Ground almonds','Baking soda','Lemon juice','tsp ground cinnamon','pitted dates','Milk'],
      prep:['Blend banana, eggs, quark, almonds, pitted dates, milk, cinnamon and vanilla.','Add salt, then baking soda and lemon juice. Mix quickly.','Pour immediately into a preheated, lightly greased waffle iron. Cook 5–7 minutes per batch until golden.'],
      time:'Prep 5 min · Cook 5–7 min per batch · Easy', allergy:'Contains milk, eggs and almonds.',
      use:'Protein supplies essential amino acids and supports muscle maintenance and growth. Carbohydrates and fat supply energy. Protein and fiber may help with fullness. Almonds provide mostly unsaturated fat. Enjoy at breakfast, as a snack or after training according to your energy needs.',
      fields:['Servings','Total cooked weight including toppings (g)','Amount eaten (g)','Meal','Salt in the whole batch (g)','Extra banana (g)','Extra almonds (g)','Vanilla to taste','Add to food diary','Favorite','Saved to diary.','Could not save.','Estimated nutrition','Whole batch','Per serving','Per 100 g','Enter cooked weight for values per 100 g and to log grams eaten.','Estimates use raw ingredients and exclude vanilla and the oil used to grease the iron.'],
      nutrients:['Energy','Protein','Available carbohydrates','Fat','Fiber','Naturally occurring sugar','Saturated fat','Sodium']
    }
  };
  const id='recipe_marco_waffles_v1';
  const state={portions:1,weight:'',consumed:'',meal:null,salt:0.3,banana:0,almonds:0,open:false};
  function mount(section,{lang,meals,selectedMeal,add,favorite,toggleFavorite}) {
    const t=translations[lang], f=t.fields;
    const fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    const card=document.createElement('details');
    card.className='tracker-custom';
    card.dataset.recipe=id;
    card.open=state.open;
    card.innerHTML=`
      <summary>${t.title}</summary>
      <img src="./marco-waffles.webp" alt="${t.title}" loading="lazy" style="width:100%;max-width:640px;border-radius:12px">
      <p>${t.intro}</p><p>${t.time}</p><p class="note">${t.allergy}</p>
      <form class="fitness-recipes-log">
        <label>${f[0]} <select name="portions">${Array.from({length:10},(_,i)=>`<option value="${(i+1)/2}">${fmt.format((i+1)/2)}</option>`).join('')}</select></label>
        <ul data-ingredients></ul>
        <ol>${t.prep.map(step=>`<li>${step}</li>`).join('')}</ol>
        <div class="tracker-target-grid">
          ${[['salt',4,0,30],['banana',5,0,500],['almonds',6,0,500],['weight',1,1,5000],['consumed',2,1,5000]].map(([key,index,min,max])=>`
            <label>${f[index]} <input name="${key}" type="number" inputmode="decimal" min="${min}" max="${max}" step="any"></label>`).join('')}
        </div>
        <h3>${f[12]}</h3><div data-chart></div><div data-nutrition style="overflow-x:auto"></div>
        <p class="help">${f[16]} ${f[17]}</p><p>${t.use}</p>
        <p><a href="https://fdc.nal.usda.gov/" rel="noopener noreferrer" target="_blank">USDA FoodData Central</a> · <a href="https://www.milram.de/produkte/quark-sahne-schmand-co/magerquark/" rel="noopener noreferrer" target="_blank">MILRAM MagerQuark</a> · <a href="https://www.molkerei-weihenstephan.de/produkte/milch/h-milch/haltbare-milch-15-fett" rel="noopener noreferrer" target="_blank">Weihenstephan 1,5%</a></p>
        <label>${f[3]} <select name="meal">${meals.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
        <button type="button" data-favorite aria-pressed="${!!favorite}">${f[9]}</button>
        <button type="submit">${f[8]}</button><p class="tracker-status" role="status"></p>
      </form>`;
    section.append(card);
    card.addEventListener('toggle',()=>{state.open=card.open;});
    const form=card.querySelector('form'), status=card.querySelector('[role=status]');
    state.meal??=selectedMeal;
    for(const key of Object.keys(state))if(form.elements.namedItem(key))form.elements[key].value=state[key];
    let totals, estimated;
    function refresh() {
      const {portions,banana,almonds,salt,weight}=state;
      totals=calculate(Number(portions),[Number(banana),Number(almonds)],Number(salt));
      estimated=partialTotals(Number(portions),Number(banana),Number(almonds));
      form.elements.consumed.max=Number(weight)||5000;
      form.querySelector('[data-ingredients]').innerHTML=ingredients.map(([amount,unit,,count],i)=>`<li>${fmt.format((count??amount)*portions)} ${count?t.names[i]:unit+' · '+t.names[i]}</li>`).join('')+`<li>${f[7]}</li>`;
      const energy=[totals.p*4,totals.c*4,totals.f*9], energyTotal=energy.reduce((a,b)=>a+b);
      form.querySelector('[data-chart]').innerHTML=energy.map((value,i)=>`
        <label>${t.nutrients[i+1]} ${fmt.format(100*value/energyTotal)}% <meter min="0" max="${energyTotal}" value="${value}"></meter></label>`).join(' ');
      const row=(name,value,unit)=>`<tr><th scope="row">${name}</th>${[1,1/portions,weight>0?100/weight:0].map(factor=>`<td>${cell(value,factor,unit)}</td>`).join('')}</tr>`;
      const cell=(value,factor,unit)=>factor?`${fmt.format(value*factor)} ${unit}`:'—';
      const heading=`<thead><tr><th></th><th>${f[13]}</th><th>${f[14]}</th><th>${f[15]}</th></tr></thead>`;
      const table=rows=>`<table>${heading}<tbody>${rows.join('')}</tbody></table>`;
      const languageIndex={it:1,de:2,en:3}[lang];
      form.querySelector('[data-nutrition]').innerHTML=
        table(keys.map((key,i)=>row(t.nutrients[i],totals[key],i===0?'kcal':i===7?'mg':'g')))+
        `<p>${coverage[lang]}</p>`+table(partial.map(item=>row(item[languageIndex],estimated[item[0]],item[4])));
      form.querySelector('[type=submit]').disabled=!(Number(weight)>0&&Number(state.consumed)>0&&Number(state.consumed)<=Number(weight));
    }
    form.addEventListener('input',event=>{
      const field=event.target;
      if(!Object.hasOwn(state,field.name))return;
      if(!field.validity.valid){form.querySelector('[type=submit]').disabled=true;return;}
      state[field.name]=field.value;
      refresh();
    });
    const star=card.querySelector('[data-favorite]');
    star.addEventListener('click',()=>{
      const saved=toggleFavorite?.();
      if(typeof saved==='boolean')star.setAttribute('aria-pressed',String(saved));
      else status.textContent=f[11];
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!form.reportValidity()||!(state.weight>0&&state.consumed>0&&Number(state.consumed)<=Number(state.weight)))return;
      const factor=100/state.weight;
      const names=Object.fromEntries(Object.entries(translations).map(([key,value])=>[key,value.title]));
      const food={id,name:t.title,...names,kcal:totals.kcal*factor,p:totals.p*factor,c:totals.c*factor,f:totals.f*factor,
        micronutrients:Object.fromEntries(Object.entries({...estimated,sodium:totals.sodium}).filter(([key])=>/^(vitamin-|potassium$|calcium$|magnesium$|phosphorus$|iron$|zinc$|selenium$|folates$|sodium$)/.test(key)).map(([key,value])=>[key,value*factor])),micronutrientSource:'USDA FoodData Central + MILRAM'};
      status.textContent=add({food,grams:Number(state.consumed),meal:Number(form.elements.meal.value)})?f[10]:f[11];
    });
    refresh();
  }
  window.CoachMarcoWaffles={mount,calculate};
})();
