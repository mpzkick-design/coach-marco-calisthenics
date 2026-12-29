/* Home presentation and navigation. */
(function (global) {
  'use strict';

  const copy = {
    it: {
      artwork: 'I due Bronzi di Riace', create: 'Crea il mio programma', first: 'Inizia il primo allenamento',
      heading: 'Il mio allenamento', start: 'Inizia allenamento', resume: 'Continua allenamento',
      loading: 'Caricamento del programma…', unavailable: 'Programma al momento non disponibile.',
      next: 'Prossima sessione', today: 'Oggi', tomorrow: 'Domani', exercises: 'Esercizi', progress: 'Progressi', stretching: 'Stretching', science:'Scienza in palestra', scienceTitle:'Carichi pesanti, forza massimale vera', scienceBody:'201 adulti senza esperienza, 6 settimane di curl a cedimento: carichi da 8–12 ripetizioni hanno dato +1,12 kg di massimale rispetto a carichi da 20–30. Regola: per la forza massimale alza carico o difficoltà, non solo ripetizioni leggere. Limiti: giovani ~21 anni, un esercizio, 6 settimane. Fonte: Medicine & Science in Sports & Exercise, 18/12/2026.'
    },
    de: {
      artwork: 'Die beiden Bronzen von Riace', create: 'Meinen Trainingsplan erstellen', first: 'Erstes Training starten',
      heading: 'Mein Training', start: 'Training starten', resume: 'Training fortsetzen',
      loading: 'Trainingsplan wird geladen…', unavailable: 'Der Trainingsplan ist gerade nicht verfügbar.',
      next: 'Nächste Einheit', today: 'Heute', tomorrow: 'Morgen', exercises: 'Übungen', progress: 'Fortschritt', stretching: 'Dehnen', science:'Wissenschaft im Training', scienceTitle:'Schwere Lasten, echte Maximalkraft', scienceBody:'201 Erwachsene ohne Erfahrung, 6 Wochen Curls bis zum Muskelversagen: 8–12 Wiederholungen brachten +1,12 kg Maximalkraft gegenüber 20–30. Regel: Für Maximalkraft Last oder Schwierigkeit erhöhen, nicht nur leichte Wiederholungen. Grenzen: ca. 21 Jahre, eine Übung, 6 Wochen. Quelle: Medicine & Science in Sports & Exercise, 18.12.2026.'
    },
    en: {
      artwork: 'The two Riace Bronzes', create: 'Create my program', first: 'Start your first workout',
      heading: 'My workout', start: 'Start workout', resume: 'Continue workout',
      loading: 'Loading your program…', unavailable: 'Your program is currently unavailable.',
      next: 'Next session', today: 'Today', tomorrow: 'Tomorrow', exercises: 'Exercises', progress: 'Progress', stretching: 'Stretching', science:'Training science', scienceTitle:'Heavy loads, real maximal strength', scienceBody:'201 untrained adults, 6 weeks of curls to failure: 8–12 reps gained +1.12 kg maximal strength versus 20–30 reps. Rule: for maximal strength raise load or difficulty, not just light reps. Limits: age ~21, one exercise, 6 weeks. Source: Medicine & Science in Sports & Exercise, 18 Dec 2026.'
    }
  };
  const icons = {
    create: 'M6 5v14M3 8v8M18 5v14m3-11v8M6 12h12',
    exercises: 'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4',
    progress: 'M3 3v18h18M7 15l4-5 4 2 5-7',
    stretching: 'M15 5a2 2 0 1 0-4 0 2 2 0 0 0 4 0ZM4 10l8-1 8 2m-8-2-2 5m0 0-5 5m5-5 6 5h4',
    play: 'M8 5l11 7-11 7z'
  };
  function icon(key) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[key] + '"/></svg>';
  }

  function mountBronziHome({ container, lang, assetUrl, onNavigate, onBuilder, onWorkout, readWorkout, onStandard, standardActive, firstWorkout }) {
    const t = copy[lang] || copy.en;
    const root = document.createElement('div');
    root.className = 'coach-bronzi-root';
    root.innerHTML = `
      <section class="coach-bronzi-hero" aria-labelledby="homeTitle">
        <div class="coach-bronzi-artwork">
          <img class="home-warriors" width="698" height="493" fetchpriority="high" alt="${t.artwork}">
          <img class="home-crest" src="./coach-marco-crest.webp" width="264" height="258" alt="Pugno ut Vincere">
        </div>
        <div class="home-brand">
          <h1 id="homeTitle">Coach Fitness</h1>
          <p lang="en">Strength · Discipline · Fitness</p>
        </div>
      </section>
      <div class="home-content">
        <div class="home-actions">
          <button type="button" class="smart-home" data-home="primary">${icon('play')}<span>${standardActive ? t.resume : firstWorkout ? t.first : t.start}</span></button>
          <button type="button" class="home-resume home-create" data-home="create">${icon('create')}<span>${t.create}</span></button>
        </div>
        <section class="home-workout" aria-labelledby="homeWorkoutTitle">
          <h2 id="homeWorkoutTitle">${t.heading}</h2>
          <div class="home-workout-state" aria-live="polite"><p>${t.loading}</p></div>
          <button type="button" class="home-resume" data-home="workout" hidden><span></span>${icon('play')}</button>
        </section>
        <details class="home-science" style="margin-top:16px;padding:16px;border:1px solid #6b5320;border-radius:16px;background:#17140e;color:#f5eee3"><summary style="cursor:pointer;font-weight:800;color:#e8bd69">${t.science}: ${t.scienceTitle}</summary><p style="line-height:1.55">${t.scienceBody}</p></details>
        <div class="home-shortcuts">
          ${['exercises', 'progress', 'stretching'].map(key => `
            <button type="button" data-home="${key}">${icon(key)}<span>${t[key]}</span></button>
          `).join('')}
        </div>
      </div>`;
    root.querySelector('.coach-bronzi-artwork img').src = assetUrl;
    let workoutAction;
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-home]');
      if (!button) return;
      const action = button.dataset.home;
      if (action === 'create') {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(12);
        onBuilder();
      } else if (action === 'primary') {
        if (!standardActive && workoutAction) onWorkout(workoutAction);
        else onStandard();
      } else if (action === 'workout') {
        if (workoutAction) onWorkout(workoutAction);
      } else {
        onNavigate(action);
      }
    });
    container.replaceChildren(root);

    const status = root.querySelector('.home-workout-state');
    readWorkout().then(workout => {
      if (!root.isConnected) return;
      if (!workout) {
        status.closest('.home-workout').hidden = true;
        return;
      }
      status.firstElementChild.textContent = workout.name;
      status.firstElementChild.className = 'home-program-name';
      if (workout.next) {
        const next = document.createElement('p');
        next.textContent = t.next + ' · ' + (t[workout.next.relative] || workout.next.label);
        status.append(next);
      }
      workoutAction = workout.action;
      if (workoutAction) {
        const label = workoutAction.inProgress ? t.resume : t.start;
        const button = root.querySelector(standardActive ? '[data-home="workout"]' : '[data-home="primary"]');
        button.querySelector('span').textContent = label;
        button.hidden = false;
      }
    }).catch(() => {
      if (root.isConnected) status.firstElementChild.textContent = t.unavailable;
    });
  }

  global.mountBronziHome = mountBronziHome;
})(window);
