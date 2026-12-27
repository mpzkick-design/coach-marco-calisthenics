(() => {
  'use strict';
  const mount = document.getElementById('fitnessRecipes');
  if (!mount) return;

  // Per serving, using the lower end (two eggs) of Reeves's recipe. The
  // 15 g powder estimate assumes 80% protein. Micronutrients exclude the powder.
  const title = 'Steve Reeves · Muscle Manna';
  const portion = 698;
  const macros = {kcal: 595, p: 36.7, c: 91.7, f: 11.4};
  const micros = [
    ['vitamin-c', 228, 'mg'], ['potassium', 1440, 'mg'], ['folates', 181, 'µg'],
    ['calcium', 112, 'mg'], ['iron', 3.1, 'mg'], ['vitamin-b12', 0.9, 'µg'], ['selenium', 36, 'µg']
  ];
  const labels = {
    it: {
      category: 'Ricette sportive', ingredients: 'Ingredienti per una porzione', prep: 'Preparazione',
      nutrition: 'Valori stimati per porzione', macro: ['Energia', 'Proteine', 'Carboidrati', 'Grassi'],
      micro: ['Vitamina C', 'Potassio', 'Folati', 'Calcio', 'Ferro', 'Vitamina B12', 'Selenio'],
      add: 'Aggiungi una porzione al diario', meal: 'Pasto', date: 'Data del diario',
      added: 'Una porzione aggiunta al diario.', error: 'Salvataggio non riuscito. Riprova.',
      items: ['414 ml di succo d’arancia appena spremuto', '1 banana media (118 g senza buccia)', '1 cucchiaio di miele (21 g)', '1 cucchiaio di gelatina neutra in polvere (circa 9 g)', '2 uova intere pastorizzate (circa 100 g senza guscio)', '2 cucchiai di miscela proteica (circa 15 g). Miscela storica in parti 2:2:1 di albume in polvere, isolato del siero e isolato di soia.'],
      steps: 'Sciogli la gelatina seguendo la confezione e lasciala intiepidire. Frulla succo, banana, miele, uova pastorizzate e miscela proteica. Aggiungi la gelatina e frulla ancora brevemente. Servi subito.',
      use: 'Reeves lo beveva prima dell’allenamento. Dopo la seduta, i carboidrati aiutano a reintegrare il glicogeno e le proteine di uova, siero e soia forniscono aminoacidi per il recupero muscolare.',
      estimate: 'La fonte storica usa 2–4 uova. La porzione e il diario usano 2 uova. Le stime variano con la miscela scelta. I micronutrienti escludono la miscela proteica.',
      safety: 'Per la versione da bere usa solo uova pastorizzate e polveri idonee al consumo senza cottura. Contiene uova, latte e soia.', source: 'Fonti'
    },
    de: {
      category: 'Fitness-Rezepte', ingredients: 'Zutaten für eine Portion', prep: 'Zubereitung',
      nutrition: 'Geschätzte Nährwerte pro Portion', macro: ['Energie', 'Eiweiß', 'Kohlenhydrate', 'Fett'],
      micro: ['Vitamin C', 'Kalium', 'Folat', 'Kalzium', 'Eisen', 'Vitamin B12', 'Selen'],
      add: 'Eine Portion ins Tagebuch eintragen', meal: 'Mahlzeit', date: 'Tagebuchdatum',
      added: 'Eine Portion wurde eingetragen.', error: 'Speichern fehlgeschlagen. Versuche es erneut.',
      items: ['414 ml frisch gepresster Orangensaft', '1 mittelgroße Banane (118 g ohne Schale)', '1 EL Honig (21 g)', '1 EL geschmacksneutrales Gelatinepulver (ca. 9 g)', '2 pasteurisierte Volleier (ca. 100 g ohne Schale)', '2 EL Proteinmischung (ca. 15 g). Historische Mischung im Verhältnis 2:2:1 aus Eiklarpulver, Molkenproteinisolat und Sojaproteinisolat.'],
      steps: 'Löse die Gelatine nach Packungsanleitung auf und lass sie etwas abkühlen. Mixe Saft, Banane, Honig, pasteurisierte Eier und Proteinmischung. Gib die Gelatine hinzu, mixe erneut kurz und serviere sofort.',
      use: 'Reeves trank den Shake vor dem Training. Nach dem Training helfen die Kohlenhydrate, Glykogen aufzufüllen. Ei, Molke und Soja liefern Aminosäuren für die Muskelregeneration.',
      estimate: 'Die historische Quelle nennt 2–4 Eier. Portion und Tagebucheintrag basieren auf 2 Eiern. Die Schätzwerte hängen von der Proteinmischung ab. Die Mikronährstoffe der Mischung sind nicht eingerechnet.',
      safety: 'Für den Shake nur pasteurisierte Eier und Pulver verwenden, die sich für den Verzehr ohne Erhitzen eignen. Enthält Ei, Milch und Soja.', source: 'Quellen'
    },
    en: {
      category: 'Fitness Recipes', ingredients: 'Ingredients for one serving', prep: 'Preparation',
      nutrition: 'Estimated nutrition per serving', macro: ['Energy', 'Protein', 'Carbohydrates', 'Fat'],
      micro: ['Vitamin C', 'Potassium', 'Folate', 'Calcium', 'Iron', 'Vitamin B12', 'Selenium'],
      add: 'Add one serving to the diary', meal: 'Meal', date: 'Diary date',
      added: 'One serving added to your diary.', error: 'Could not save. Try again.',
      items: ['414 ml freshly squeezed orange juice', '1 medium banana (118 g peeled)', '1 tbsp honey (21 g)', '1 tbsp unflavoured powdered gelatin (about 9 g)', '2 pasteurized whole eggs (about 100 g without shells)', '2 tbsp protein blend (about 15 g). The historical blend uses a 2:2:1 ratio of egg white powder, whey isolate and soy isolate.'],
      steps: 'Dissolve the gelatin according to the package and let it cool slightly. Blend the juice, banana, honey, pasteurized eggs and powder. Add the gelatin, blend briefly again and serve immediately.',
      use: 'Reeves drank it before training. After a workout, carbohydrates help replenish glycogen. Egg, whey and soy proteins provide amino acids for muscle recovery.',
      estimate: 'The historical source calls for 2–4 eggs. The serving and diary entry use 2 eggs. Estimates vary by protein blend. The micronutrient estimates exclude the blend.',
      safety: 'Use only pasteurized eggs and powders suitable for consumption without cooking. Contains eggs, milk and soy.', source: 'Sources'
    }
  };

  const references = [
    ['The Hercules Cookbook, p. 25', 'https://www.mrfire.com/cookbook/HerculesCookbook.pdf#page=27'],
    ['USDA FoodData Central', 'https://fdc.nal.usda.gov/'],
    ['FDA', 'https://www.fda.gov/consumers/consumer-updates/what-you-need-know-about-egg-safety'],
    ['ISSN', 'https://pubmed.ncbi.nlm.nih.gov/28642676/']
  ];

  const arnold = {
    id: 'recipe_arnold_protein_shake_v1',
    portion: 510,
    // Estimate for unsweetened almond drink and 30 g powder (110 kcal, 23 g protein).
    macros: {kcal: 354, p: 32, c: 39, f: 9.5},
    micros: [
      ['vitamin-c', 10.3, 'mg'], ['potassium', 490, 'mg'], ['vitamin-b6', 0.52, 'mg'],
      ['vitamin-b12', 0.45, 'µg'], ['selenium', 16, 'µg']
    ],
    references: [
      ['Men’s Health', 'https://www.menshealth.com/uk/nutrition/food-drink/a73530878/arnold-schwarzenegger-protein-shake/'],
      ['Gym & Fridge', 'https://www.youtube.com/watch?v=jFk-L7Wcg0g'],
      ...references.slice(1)
    ],
    copy: {
      it: {
        title: 'Arnold Schwarzenegger · Frullato proteico',
        micro: ['Vitamina C', 'Potassio', 'Vitamina B6', 'Vitamina B12', 'Selenio'],
        items: ['250 ml di bevanda di mandorla senza zuccheri aggiunti', '60 ml di succo di amarena', '1 banana media (118 g senza buccia)', '30 g di proteine vegetali in polvere', '50 g di uovo intero pastorizzato, senza guscio'],
        steps: 'Frulla tutti gli ingredienti fino a ottenere una consistenza liscia. Servi subito.',
        safety: 'Usa uovo pastorizzato e una polvere adatta al consumo senza cottura. Contiene uova e mandorle. Controlla l’etichetta delle proteine in polvere per gli altri allergeni.',
        estimate: 'Adattamento della ricetta mostrata da Arnold. I valori variano con la bevanda e la polvere scelte. I micronutrienti riportati sono quelli stimati per banana e uovo.',
        use: 'Dopo l’allenamento può essere uno spuntino pratico. I carboidrati contribuiscono a reintegrare il glicogeno e le proteine forniscono aminoacidi per il recupero muscolare.'
      },
      de: {
        title: 'Arnold Schwarzenegger · Proteinshake',
        micro: ['Vitamin C', 'Kalium', 'Vitamin B6', 'Vitamin B12', 'Selen'],
        items: ['250 ml Mandeldrink ohne Zuckerzusatz', '60 ml Sauerkirschsaft', '1 mittelgroße Banane (118 g ohne Schale)', '30 g pflanzliches Proteinpulver', '50 g pasteurisiertes Vollei ohne Schale'],
        steps: 'Alle Zutaten glatt mixen und sofort servieren.',
        safety: 'Pasteurisiertes Ei und ein Pulver verwenden, das sich für den Verzehr ohne Erhitzen eignet. Enthält Ei und Mandeln. Das Proteinpulver auf weitere Allergene prüfen.',
        estimate: 'Angepasstes Rezept nach Arnolds Vorführung. Die Werte hängen vom Mandeldrink und Proteinpulver ab. Die angegebenen Mikronährstoffe sind Schätzwerte für Banane und Ei.',
        use: 'Der Shake eignet sich als Snack nach dem Training. Kohlenhydrate helfen, Glykogen aufzufüllen. Eiweiß liefert Aminosäuren für die Muskelregeneration.'
      },
      en: {
        title: 'Arnold Schwarzenegger · Protein shake',
        micro: ['Vitamin C', 'Potassium', 'Vitamin B6', 'Vitamin B12', 'Selenium'],
        items: ['250 ml unsweetened almond drink', '60 ml tart cherry juice', '1 medium banana (118 g peeled)', '30 g plant protein powder', '50 g pasteurized whole egg, without the shell'],
        steps: 'Blend all the ingredients until smooth and serve immediately.',
        safety: 'Use pasteurized egg and a powder suitable for consumption without cooking. Contains eggs and almonds. Check the protein powder label for other allergens.',
        estimate: 'Adapted from Arnold’s demonstration. Values depend on the almond drink and protein powder used. The micronutrient estimates cover the banana and egg.',
        use: 'This shake can be a convenient post-workout snack. Carbohydrates help replenish glycogen, and protein supplies amino acids for muscle recovery.'
      }
    }
  };

  const recipes = [{id: 'recipe_steve_reeves_muscle_manna_v1', title, portion, macros, micros, references}, arnold];

  function diaryFood(recipe, lang) {
    const per100 = rows => Object.fromEntries(rows.map(([key, value]) => [key, value * 100 / recipe.portion]));
    const names = Object.fromEntries(Object.keys(labels).map(key => [key, recipe.copy?.[key].title ?? recipe.title]));
    return {
      id: recipe.id, name: names[lang], ...names, ...per100(Object.entries(recipe.macros)),
      micronutrients: per100(recipe.micros), micronutrientSource: 'USDA FoodData Central – partial recipe estimate'
    };
  }

  window.CoachFitnessRecipes = {
    mount({lang, date, meals, selectedMeal, add, favorite, toggleFavorite}) {
      const t = labels[lang];
      const fmt = new Intl.NumberFormat(lang);
      const shortDate = new Intl.DateTimeFormat(lang, {dateStyle: 'medium'}).format(new Date(date + 'T12:00:00'));
      const expanded = new Set([...mount.querySelectorAll('details[open]')].map(element => element.dataset.recipe));
      const list = (rows, names) => rows.map(([, value, unit], index) =>
        `<div><dt>${names[index]}</dt><dd>${fmt.format(value)} ${unit}</dd></div>`).join('');
      mount.innerHTML = `<section class="tracker-panel" aria-labelledby="fitnessRecipesTitle">
        <h2 id="fitnessRecipesTitle">${t.category}</h2>
        ${recipes.map(recipe => {
          const copy = recipe.copy?.[lang] ?? t;
          return `<details class="tracker-custom" data-recipe="${recipe.id}"${expanded.has(recipe.id) ? ' open' : ''}>
            <summary>${copy.title ?? recipe.title}</summary>
            <h3>${t.ingredients}</h3>
            <ul>${copy.items.map(item => `<li>${item}</li>`).join('')}</ul>
            <h3>${t.prep}</h3><p>${copy.steps}</p>
            <p class="note">${copy.safety}</p>
            <h3>${t.nutrition}</h3>
            <dl class="tracker-total">${list(Object.entries(recipe.macros).map(([key, value]) =>
              [key, value, key === 'kcal' ? 'kcal' : 'g']), t.macro)}${list(recipe.micros, copy.micro)}</dl>
            <p class="help">${copy.estimate}</p><p>${copy.use}</p>
            <p class="help">${t.source} · ${recipe.references.map(([name, url]) =>
              `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join(' · ')}</p>
            <form class="fitness-recipes-log">
              <label>${t.meal}<select name="meal">${meals.map((name, index) =>
                `<option value="${index}"${index === selectedMeal ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
              <p class="help">${t.date} · ${shortDate}</p>
              <button type="submit">${t.add}</button>
            </form>
            <p class="tracker-status" role="status"></p>
          </details>`;
        }).join('')}
      </section>`;
      for (const [index, form] of [...mount.querySelectorAll('form')].entries()) {
        const recipe = recipes[index];
        form.addEventListener('submit', event => {
          event.preventDefault();
          const saved = add({food: diaryFood(recipe, lang), grams: recipe.portion, meal: Number(form.elements.meal.value)});
          form.nextElementSibling.textContent = saved ? t.added : t.error;
        });
      }
      window.CoachMarcoWaffles?.mount(mount.querySelector('section'), {
        lang, meals, selectedMeal, add, favorite, toggleFavorite
      });
      mount.hidden = false;
    },
    hide() {
      mount.hidden = true;
    }
  };
})();
