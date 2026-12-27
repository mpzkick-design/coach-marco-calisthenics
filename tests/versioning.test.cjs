const test=require('node:test');const assert=require('node:assert');const fs=require('node:fs');const path=require('node:path');
const root=path.join(__dirname,'..');
const version=fs.readFileSync(path.join(root,'version.js'),'utf8').match(/APP_VERSION='(\d+)'/)[1];
const files=['index.html','nutrition.html','atlante/index.html','biomechanics/index.html','muscle-atlas/index.html','coach-sw.js'];
test('tutte le query ?v= coincidono con APP_VERSION',()=>{
 for(const f of files){const s=fs.readFileSync(path.join(root,f),'utf8');
  for(const m of s.matchAll(/\?v=([A-Za-z0-9_-]+)/g))assert.strictEqual(m[1],version,`${f}: ?v=${m[1]} != ${version}`);}
});
test('cache SW derivata dalla stessa versione',()=>{
 const sw=fs.readFileSync(path.join(root,'coach-sw.js'),'utf8');
 assert.ok(sw.includes(`coach-marco-workout-v${version}`),'nome cache non allineato');
 assert.ok(sw.includes(`./version.js?v=${version}`),'version.js non in shell SW');
});
test('index carica version.js e offline versionato',()=>{
 const s=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.ok(s.includes(`./version.js?v=${version}`));assert.ok(s.includes(`./offline.js?v=${version}`));
});

// A duplicate cache.addAll entry can invalidate service-worker installation.
test('precache senza duplicati e risorse esistenti',()=>{
 const sw=fs.readFileSync(path.join(root,'coach-sw.js'),'utf8');
 const list=sw.match(/const SHELL = \[([\s\S]*?)\];/)[1];
 const paths=[...list.matchAll(/'([^']+)'/g)].map(m=>m[1]);
 assert.ok(paths.length>=30);
 assert.strictEqual(new Set(paths).size,paths.length,'duplicato in SHELL');
 for(const p of paths)assert.ok(fs.existsSync(path.join(root,p.split('?')[0])),p+' assente');
});
