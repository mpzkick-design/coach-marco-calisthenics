import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '.');
const moduleRoot = resolve(root, 'biomechanics');
const catalog = JSON.parse(readFileSync(resolve(moduleRoot, 'catalog.json'), 'utf8'));

test('Coach Marco keeps the existing application and adds an independent anatomy entry', () => {
  const home = readFileSync(resolve(root, 'index.html'), 'utf8');
  const bridge = readFileSync(resolve(root, 'biomechanics-bridge.js'), 'utf8');
  assert.match(home, /src="\.\/training-atlas-data\.js\?v=1"/);
  assert.doesNotMatch(home, /src="\.\/biomechanics-bridge\.js"/);
  assert.match(home, /src="\.\/exercises\.js"/);
  assert.match(home, /src="\.\/nutrition\.html/);
  assert.match(bridge, /\.\/biomechanics\/index\.html/);
  assert.match(bridge, /new MutationObserver\(addEntry\)/);
  assert.match(bridge, /it:|de:|en:/);
});

test('3D batch 021–030 retains ten pairs, videos, animations and translated callouts', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  for (let number = 21; number <= 30; number++) {
    const id = String(number).padStart(3, '0');
    assert.match(js, new RegExp(`"${id}": \\{`), `${id}: model missing`);
    for (const name of [`${id}-0-model-v1.webp`, `${id}-1-model-v1.webp`, `${id}-model-v1.gif`, `${id}-model-v1.mp4`]) {
      assert.ok(statSync(resolve(moduleRoot, 'media', name)).size > 100, `${name}: missing or empty`);
    }
  }
  const match = js.match(/const modelAnnotations = (\{[\s\S]*?\n  \});/);
  assert.ok(match, '3D muscle anchors not found');
  const anchors = runInNewContext(`(${match[1]})`);
  for (let number = 21; number <= 30; number++) {
    const id = String(number).padStart(3, '0');
    for (const phase of ['a', 'b']) {
      assert.ok(anchors[id]?.[phase]?.length >= 2, `${id}/${phase}: names not available`);
    }
  }
});

test('3D batch 031–040 provides ten start/end pairs, animations, video and localizable muscle overlays', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const match = js.match(/const modelAnnotations = (\{[\s\S]*?\n  \});/);
  assert.ok(match);
  const anchors = runInNewContext(`(${match[1]})`);
  for (let number = 31; number <= 40; number++) {
    const id = String(number).padStart(3, '0');
    assert.match(js, new RegExp(`"${id}": \\{`), `${id}: no 3D override`);
    for (const file of [`${id}-0-model-v1.webp`, `${id}-1-model-v1.webp`, `${id}-model-v1.gif`, `${id}-model-v1.mp4`]) {
      assert.ok(statSync(resolve(moduleRoot, 'media', file)).size > 100, `${file}: missing media`);
    }
    for (const phase of ['a', 'b']) {
      assert.ok(anchors[id]?.[phase]?.length >= 2, `${id}/${phase}: muscle overlay missing`);
    }
  }
  assert.match(js, /i18n\.muscleText\(marker\.name, state\.lang\)/);
  const html = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  assert.match(html, /app\.js\?v=\d+/);
});

test('3D batch 041–060 provides twenty exercise variants with both phases, video and translated muscle labels', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const match = js.match(/const modelAnnotations = (\{[\s\S]*?\n  \});/);
  assert.ok(match);
  const anchors = runInNewContext(`(${match[1]})`);
  for (let number = 41; number <= 60; number++) {
    const id = String(number).padStart(3, '0');
    assert.match(js, new RegExp(`"${id}": \\{`), `${id}: missing model visual`);
    for (const file of [`${id}-0-model-v1.webp`, `${id}-1-model-v1.webp`, `${id}-model-v1.gif`, `${id}-model-v1.mp4`]) {
      assert.ok(statSync(resolve(moduleRoot, 'media', file)).size > 100, `${file}: missing or empty`);
    }
    for (const phase of ['a', 'b']) {
      assert.ok(anchors[id]?.[phase]?.length >= 2, `${id}/${phase}: missing muscle translations source`);
    }
  }
  assert.match(js, /i18n\.muscleText\(marker\.name, state\.lang\)/);
});

test('3D batch 061–080 has twenty paired poses, animation formats, and localized muscle names', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const match = js.match(/const modelAnnotations = (\{[\s\S]*?\n  \});/);
  assert.ok(match);
  const anchors = runInNewContext(`(${match[1]})`);
  const sandbox = {window: {}};
  runInNewContext(readFileSync(resolve(moduleRoot, 'translations.js'), 'utf8'), sandbox);
  const {muscleText} = sandbox.window.CoachI18n;
  for (let number = 61; number <= 80; number++) {
    const id = String(number).padStart(3, '0');
    assert.match(js, new RegExp(`"${id}": \\{`), `${id}: no model`);
    for (const file of [`${id}-0-model-v1.webp`, `${id}-1-model-v1.webp`, `${id}-model-v1.gif`, `${id}-model-v1.mp4`]) {
      assert.ok(statSync(resolve(moduleRoot, 'media', file)).size > 100, `${file}: empty`);
    }
    for (const phase of ['a', 'b']) {
      assert.ok(anchors[id]?.[phase]?.length >= 2, `${id}/${phase}: muscle names missing`);
      for (const marker of anchors[id][phase]) {
        assert.ok(['red', 'green'].includes(marker.color));
        for (const lang of ['de', 'en']) {
          assert.notEqual(muscleText(marker.name, lang), marker.name, `${id}/${phase}: ${marker.name} untranslated in ${lang}`);
        }
      }
    }
  }
});

test('Final 3D batch 081–100 and restored 018 complete the provisional 100-exercise atlas', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const visualsMatch = js.match(/const modelVisuals = (\{[\s\S]*?\n  \});/);
  const annotationsMatch = js.match(/const modelAnnotations = (\{[\s\S]*?\n  \});/);
  assert.ok(visualsMatch);
  assert.ok(annotationsMatch);
  const visuals = runInNewContext(`(${visualsMatch[1]})`);
  const annotations = runInNewContext(`(${annotationsMatch[1]})`);
  const sandbox = {window: {}};
  runInNewContext(readFileSync(resolve(moduleRoot, 'translations.js'), 'utf8'), sandbox);
  const {muscleText} = sandbox.window.CoachI18n;
  for (const number of [18, ...Array.from({length: 20}, (_, i) => i + 81)]) {
    const id = String(number).padStart(3, '0');
    assert.ok(visuals[id], `${id}: 3D view missing`);
    for (const file of [`${id}-0-model-v1.webp`, `${id}-1-model-v1.webp`, `${id}-model-v1.gif`, `${id}-model-v1.mp4`]) {
      assert.ok(statSync(resolve(moduleRoot, 'media', file)).size > 100, `${file}: missing or empty`);
    }
    for (const phase of ['a', 'b']) {
      assert.ok(annotations[id]?.[phase]?.length >= 2, `${id}/${phase}: missing muscle callouts`);
      for (const marker of annotations[id][phase]) {
        for (const lang of ['de', 'en']) {
          assert.notEqual(muscleText(marker.name, lang), marker.name, `${id}/${phase}: untranslated muscle ${marker.name} in ${lang}`);
        }
      }
    }
  }
  assert.equal(Object.keys(visuals).length, 100, 'expected 3D assets for every catalog item');
});

test('The anatomy module links back to Coach Marco and exposes manual/automatic phases', () => {
  const page = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  assert.match(page, /href="\.\.\/index\.html"/);
  for (const action of ['mode-auto', 'mode-start', 'mode-end', 'mode-video']) {
    assert.match(page, new RegExp(`id="${action}"`));
  }
  assert.match(js, /setInterval/);
  assert.match(page, /integration\.css/);
});

test('All 100 exercises have two frames, a GIF, an iPhone video, and unique IDs', () => {
  assert.equal(catalog.length, 100);
  assert.equal(new Set(catalog.map((item) => item.id)).size, 100);
  const approved = catalog.filter((item) => item.status === 'approvato').map((item) => item.name);
  assert.deepEqual(approved, ['Chest Press', 'Lat Machine', 'Leg Press', 'Push-up']);
  for (const exercise of catalog) {
    assert.ok(exercise.name && exercise.name_de && exercise.name_en, `${exercise.id}: missing name`);
    assert.ok(exercise.muscles && exercise.start && exercise.finish, `${exercise.id}: missing anatomy text`);
    for (const key of ['frame_a', 'frame_b', 'gif', 'video']) {
      const path = resolve(moduleRoot, exercise[key]);
      assert.ok(path.startsWith(moduleRoot + sep), `${exercise.id}: invalid media path`);
      assert.ok(statSync(path).size > 100, `${exercise.id}: empty ${key}`);
    }
    assert.match(exercise.video, /\.mp4$/);
  }
});

test('Provisional muscle names are optional, follow both poses, and leave approved sheets untouched', () => {
  const page = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const css = readFileSync(resolve(moduleRoot, 'muscle-callouts.css'), 'utf8');
  const {status, annotations} = JSON.parse(readFileSync(resolve(moduleRoot, 'muscle-labels.json'), 'utf8'));
  assert.equal(status, 'provisional_review_required');
  assert.match(page, /id="labels-toggle"/);
  assert.match(page, /id="anatomy-leader-lines"/);
  assert.match(page, /muscle-callouts\.css/);
  assert.match(js, /renderMuscleLabels/);
  assert.match(js, /image\.getBoundingClientRect\(\)/); // Includes clipped image geometry.
  assert.match(css, /\.anatomy-callout/);
  const approved = catalog.filter(({status: itemStatus}) => itemStatus === 'approvato');
  // The 2D approved catalog is preserved while the new 3D previews now receive
  // independent, provisional overlays, including sheets 001–004.
  assert.ok(approved.every(({id}) => Object.hasOwn(annotations, id)));
  const draft = catalog.filter(({status: itemStatus}) => itemStatus !== 'approvato');
  assert.equal(Object.keys(annotations).length, catalog.length);
  let total = 0;
  for (const {id} of draft) {
    const entry = annotations[id];
    for (const phase of ['a', 'b']) {
      assert.ok(Array.isArray(entry[phase]), `${id}/${phase}: missing pose`);
      for (const label of entry[phase]) {
        assert.ok(['red', 'green'].includes(label.color), `${id}/${phase}: invalid color`);
        assert.ok(label.name && !/[<>]/.test(label.name), `${id}/${phase}: invalid name`);
        assert.ok(label.x > 0 && label.x < 1 && label.y > 0 && label.y < 1, `${id}/${phase}: invalid coordinate`);
        assert.ok(['automatic_provisional', 'illustration_provisional'].includes(label.source), `${id}/${phase}: invalid annotation provenance`);
        total++;
      }
    }
  }
  assert.ok(total >= 300, `Only ${total} callouts available`);
});

test('Approved four retain their original colored sheets and may toggle muscle names on both poses', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const html = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  assert.match(js, /approvedNamesVisible: true/);
  assert.match(js, /approvedLabelKey/);
  assert.match(js, /Boolean\(clean && !state\.approvedNamesVisible\)/);
  assert.match(js, /viewer-muscles"\)\.hidden = hideApprovedNames/);
  assert.match(html, /id="labels-review-note"/);
  assert.match(html, /id="approved-grid-toggle"/);
  assert.match(js, /function toggleApprovedNames\(\)/);
  assert.match(js, /hiddenNames \|\| cleanForLanguage/);
  assert.match(js, /card-names-hidden/);
  for (const exercise of catalog.filter(({status}) => status === 'approvato')) {
    for (const phase of [0, 1]) {
      const original = resolve(moduleRoot, exercise[`frame_${phase === 0 ? 'a' : 'b'}`]);
      const clean = resolve(moduleRoot, 'media', `${exercise.id}-${phase}-clean.png`);
      assert.ok(statSync(original).size > 100, `${exercise.id}: missing approved image`);
      assert.ok(statSync(clean).size > 100000, `${exercise.id}: missing clean image`);
    }
  }
});

test('German and English show translated muscle names directly beside the muscle on all 100 sheets', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const css = readFileSync(resolve(moduleRoot, 'muscle-callouts.css'), 'utf8');
  const page = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  const {annotations} = JSON.parse(readFileSync(resolve(moduleRoot, 'muscle-labels.json'), 'utf8'));
  const match = js.match(/const approvedAnatomy = (\{[\s\S]*?\n  \});/);
  assert.ok(match, 'Missing approved anatomy label anchors');
  const approvedAnatomy = runInNewContext(`(${match[1]})`);
  assert.deepEqual(Object.keys(approvedAnatomy).sort(), ['001', '002', '003', '004']);
  assert.match(js, /const readLabelPreference = \(lang\)/);
  assert.match(js, /lang === "it" \? saved === "true" : saved !== "false"/);
  assert.match(js, /state\.labelsVisible = readLabelPreference\(lang\)/);
  assert.match(js, /state\.approvedNamesVisible = readApprovedPreference\(lang\)/);
  assert.match(js, /approved \? state\.lang !== "it" && state\.approvedNamesVisible : state\.labelsVisible/);
  assert.match(js, /i18n\.muscleText\(marker\.name, state\.lang\)/);
  assert.match(css, /\.approved-muscle-callout/);
  assert.match(page, /app\.js\?v=\d+/);
  const sandbox = {window: {}};
  runInNewContext(readFileSync(resolve(moduleRoot, 'translations.js'), 'utf8'), sandbox);
  const {muscleText} = sandbox.window.CoachI18n;
  for (const [id, frames] of Object.entries(approvedAnatomy)) {
    assert.ok(Object.hasOwn(annotations, id), `${id}: new 3D overlay expected`);
    for (const phase of ['a', 'b']) {
      assert.ok(frames[phase]?.length >= 2, `${id}/${phase}: no muscle callouts`);
      for (const marker of frames[phase]) {
        assert.ok(['red', 'green'].includes(marker.color), `${id}/${phase}: invalid muscle color`);
        for (const field of ['x', 'y', 'boxX', 'boxY']) {
          assert.ok(marker[field] >= 0 && marker[field] <= 1, `${id}/${phase}: invalid ${field}`);
        }
        for (const lang of ['de', 'en']) {
          const translated = muscleText(marker.name, lang);
          assert.ok(translated && translated !== marker.name, `${id}/${phase}: untranslated ${marker.name} in ${lang}`);
        }
      }
    }
  }
  assert.equal(Object.keys(annotations).length, catalog.length);
});

test('Biomechanics Lab translates the full interface, all 100 exercise cues, descriptions, and muscle names', () => {
  const html = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  assert.match(html, /data-lang="it"/);
  assert.match(html, /data-lang="de"/);
  assert.match(html, /data-lang="en"/);
  assert.match(html, /exercise-locales\.js/);
  assert.match(html, /translations\.js/);
  assert.match(js, /function switchLanguage\(lang\)/);
  assert.match(js, /renderStaticLanguage/);
  assert.match(js, /translatedName\(item\)/);
  assert.match(js, /localizedCue\(state\.active/);
  assert.match(js, /localizedDescription\(item\)/);
  const sandbox = {window: {}};
  runInNewContext(readFileSync(resolve(moduleRoot, 'translations.js'), 'utf8'), sandbox);
  runInNewContext(readFileSync(resolve(moduleRoot, 'exercise-locales.js'), 'utf8'), sandbox);
  const {ui, muscleText} = sandbox.window.CoachI18n;
  const {cues, notes} = sandbox.window.CoachExerciseLocales;
  const keys = Object.keys(ui.it);
  for (const lang of ['it', 'de', 'en']) {
    assert.deepEqual(Object.keys(ui[lang]).sort(), [...keys].sort(), `${lang}: missing UI translation`);
    assert.equal(typeof ui[lang].visibleCount(8, 100), 'string');
  }
  for (const lang of ['de', 'en']) {
    assert.equal(cues[lang].length, 100, `${lang}: missing cues`);
    assert.equal(notes[lang].length, 100, `${lang}: missing anatomical descriptions`);
    for (const [index, item] of catalog.entries()) {
      assert.equal(cues[lang][index].length, 2, `${item.id}: missing positions in ${lang}`);
      assert.ok(cues[lang][index].every((cue) => cue.length > 14), `${item.id}: short cue in ${lang}`);
      assert.ok(notes[lang][index].length > 16, `${item.id}: short note in ${lang}`);
      const muscles = muscleText(item.muscles, lang);
      assert.ok(muscles && !/\b(e|con|muscoli|glutei|quadricipiti|tricipiti|bicipiti)\b/i.test(muscles),
        `${item.id}: untranslated muscle term in ${lang}`);
    }
  }
});

test('Exercise posters translate embedded muscle labels without changing the 200 source illustrations', () => {
  const html = readFileSync(resolve(moduleRoot, 'index.html'), 'utf8');
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const css = readFileSync(resolve(moduleRoot, 'muscle-callouts.css'), 'utf8');
  const {annotations} = JSON.parse(readFileSync(resolve(moduleRoot, 'muscle-labels.json'), 'utf8'));
  assert.match(html, /id="translated-poster"/);
  assert.match(js, /function renderPoster\(\)/);
  assert.match(js, /state\.lang === "it"/);
  assert.match(js, /posterMarkup\(state\.active, state\.phase/);
  assert.match(js, /i18n\.muscleText\(marker\.name, state\.lang\)/);
  assert.match(js, /renderPoster\(\);/);
  assert.match(js, /card-localized-poster/);
  assert.match(js, /item\.id === "011"/);
  assert.match(css, /\.poster-embedded-muscles/);
  assert.match(css, /data-exercise-id="002"/);
  assert.match(css, /\.poster-bottom-info/);
  assert.match(css, /\.poster-muscle\.red/);
  assert.match(css, /\.poster-muscle\.green/);
  assert.match(css, /grid-template-rows: minmax\(0, 1fr\)/);
  const sandbox = {window: {}};
  runInNewContext(readFileSync(resolve(moduleRoot, 'translations.js'), 'utf8'), sandbox);
  const {ui, muscleText} = sandbox.window.CoachI18n;
  for (const lang of ['de', 'en']) {
    for (const term of ['contracted', 'relaxed', 'schematic', 'videoLabel']) {
      assert.ok(ui[lang][term], `${lang}: missing poster translation ${term}`);
    }
    for (const [id, poses] of Object.entries(annotations)) {
      for (const pose of ['a', 'b']) {
        for (const marker of poses[pose]) {
          const localized = muscleText(marker.name, lang);
          assert.ok(localized && !/\b(bicipiti|tricipiti|deltoidi|pettorali|glutei|quadricipiti)\b/i.test(localized),
            `${id}/${pose} ${lang}: untranslated ${marker.name}`);
        }
      }
    }
  }
});

test('Draft muscle guidance is neutral in all three languages and also covers Italian artwork', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const sandbox = {window: {}};
  runInNewContext(readFileSync(resolve(moduleRoot, 'translations.js'), 'utf8'), sandbox);
  const {ui} = sandbox.window.CoachI18n;
  for (const lang of ['it', 'de', 'en']) {
    for (const name of ['draftRedGuide', 'draftGreenGuide', 'draftDescription', 'musclesInvolved']) {
      assert.ok(ui[lang][name]?.length > 12, `${lang}: missing explanatory text ${name}`);
    }
  }
  // Do not present automatically detected muscle colors as proven activation.
  assert.doesNotMatch(js, /marker\.color === "red" \? "contracted" : "relaxed"/);
  assert.match(js, /musclesFor\(workoutAtlasOrder.indexOf/);
  assert.match(js, /state\.lang === "it" && approvedCleanFrames\[state\.active\.id\]/);
  assert.match(js, /state\.lang === "it" && approvedCleanFrames\[item\.id\]/);
  // The language switch must update video cues and labels, not only the title.
  assert.match(js, /if \(state\.mode === "video"\) \{/);
  assert.match(js, /byId\("viewer-cue"\)\.textContent = localizedCue\(state\.active/);
  assert.match(js, /updateLabelToggle\(\);/);
  // VIDEO's name button updates the poster even though moving labels lack anchors.
  assert.match(js, /renderMuscleLabels\(\);\s*\/\/ In VIDEO[\s\S]*?renderPoster\(\);/);
});

test('3D anatomical batch adds Shoulder Press, low row, and Goblet Squat without deleting original assets', () => {
  const js = readFileSync(resolve(moduleRoot, 'app.js'), 'utf8');
  const {annotations} = JSON.parse(readFileSync(resolve(moduleRoot, 'muscle-labels.json'), 'utf8'));
  assert.match(js, /const modelVisuals = \{/);
  assert.match(js, /"007": \{/);
  assert.match(js, /items\.map\(\(item\) => modelVisuals\[item\.id\]/);
  assert.equal(catalog[6].status, 'revisione');
  assert.equal(catalog.slice(0, 4).every(({status}) => status === 'approvato'), true);
  for (const asset of ['007-0-model-v2.webp', '007-1-model-v2.webp', '007-model-v2.mp4', '007-model-v2.gif']) {
    assert.ok(statSync(resolve(moduleRoot, 'media', asset)).size > 100, `${asset}: missing new 3D media`);
  }
  for (const phase of ['a', 'b']) {
    const labels = annotations['007'][phase];
    assert.equal(labels.length, 3);
    assert.ok(labels.every((entry) => entry.source === 'illustration_provisional'));
    assert.deepEqual(labels.map(({name}) => name), ['Deltoide anteriore', 'Tricipite brachiale', 'Dentato anteriore']);
  }
  for (const id of ['014', '019']) {
    assert.match(js, new RegExp(`"${id}": \\{`));
    for (const asset of [`${id}-0-model-v1.webp`, `${id}-1-model-v1.webp`, `${id}-model-v1.mp4`, `${id}-model-v1.gif`]) {
      assert.ok(statSync(resolve(moduleRoot, 'media', asset)).size > 100, `${asset}: missing model media`);
    }
    for (const phase of ['a', 'b']) {
      const labels = annotations[id][phase];
      assert.ok(labels.length >= 2, `${id}/${phase}: missing annotations`);
      assert.ok(labels.every((entry) => entry.source === 'illustration_provisional'));
      assert.ok(labels.some((entry) => entry.color === 'red') && labels.some((entry) => entry.color === 'green'));
    }
  }
});
