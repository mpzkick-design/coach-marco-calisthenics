// Uso: node tests/bump-version.mjs <numero>  — aggiorna version.js, tutte le ?v= e la cache SW.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const v=process.argv[2];if(!/^\d+$/.test(v||'')){console.error('Uso: node tests/bump-version.mjs <numero>');process.exit(1);}
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=['index.html','nutrition.html','atlante/index.html','biomechanics/index.html','muscle-atlas/index.html','coach-sw.js'];
for(const f of files){const p=path.join(root,f);let s=fs.readFileSync(p,'utf8');
 s=s.replace(/\?v=[A-Za-z0-9_-]+/g,`?v=${v}`).replace(/coach-marco-workout-v\d+/g,`coach-marco-workout-v${v}`);
 fs.writeFileSync(p,s);}
fs.writeFileSync(path.join(root,'version.js'),`// Unica fonte di versione dell'app. Per una nuova release: node tests/bump-version.mjs <numero>\nwindow.APP_VERSION='${v}';\n`);
console.log('Versione impostata a',v,'— ora: node --test tests/versioning.test.cjs, poi commit e Run workflow.');
