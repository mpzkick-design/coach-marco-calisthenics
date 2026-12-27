const CACHE = 'coach-marco-workout-v44';
const SHELL = [
 './index.html', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
 './bronzi-home-hero.webp', './coach-marco-crest.webp', './coach-marco-bronzi-home.js?v=118', './coach-marco-bronzi-home.css?v=108',
 './install.js?v=108', './offline.js', './home-premium.css?v=117', './coach-mobile.css?v=3', './workout-log.js?v=4', './muscles.js', './movement-media.js',
 './smart-builder-exercises.js?v=4', './smart-builder-rules.js?v=126', './intelligent-progress.js?v=125', './arena.js?v=127', './arena.css?v=126', './smart-builder.js?v=127', './smart-builder.css?v=124',
 './demo-player.js?v=2', './demo-player.css', './exercises.js', './training-atlas.js?v=2', './training-atlas.css?v=1',
 './training-atlas-data.js?v=1', './training-modes.js?v=89', './body-profile.js?v=116', './account-training.js?v=116', './data-backup.js?v=125', './body-profile.css?v=23', './bronze-theme.css?v=1', './alternatives/live.css?v=83',
 './alternatives/catalog.js?v=27', './alternatives/engine.js?v=27', './alternatives/live.js?v=83'
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(async cache=>{
  await cache.addAll(SHELL);
  await self.skipWaiting();
 }));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(async keys=>{
  await Promise.all(keys.filter(key=>key.startsWith('coach-marco-workout-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 }));
});
self.addEventListener('fetch',event=>{
 const request = event.request, url = new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range'))return;
 const shell = SHELL.some(p=> (url.pathname+url.search).endsWith(p.slice(1)));
 const artwork = /\/(biomechanics\/media|exercise-art)\/[\w.-]+\.webp$/.test(url.pathname);
 if(!shell&&!artwork)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(request.mode!=='navigate'){
   const saved=await cache.match(request);
   if(saved)return saved;
  }
  try{
   const response=await fetch(request);
   if(response.ok&&response.type==='basic'&&!response.redirected)await cache.put(request,response.clone());
   return response;
  }catch(error){
   const saved=await cache.match(request);
   if(saved)return saved;
   throw error;
  }
 })());
});
