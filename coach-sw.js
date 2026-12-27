const CACHE = 'coach-marco-workout-v131';
const SHELL = [
 './index.html', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
 './bronzi-home-hero.webp', './coach-marco-crest.webp', './coach-marco-bronzi-home.js?v=131', './coach-marco-bronzi-home.css?v=131',
 './version.js?v=131', './install.js?v=131', './offline.js?v=131', './home-premium.css?v=131', './coach-mobile.css?v=131', './workout-log.js?v=131', './muscles.js', './movement-media.js',
 './smart-builder-exercises.js?v=131', './smart-builder-rules.js?v=131', './intelligent-progress.js?v=131', './arena.js?v=131', './arena.css?v=131', './smart-builder.js?v=131', './smart-builder.css?v=131',
 './demo-player.js?v=131', './demo-player.css', './exercises.js', './training-atlas.js?v=131', './training-atlas.css?v=131',
 './training-atlas-data.js?v=131', './training-modes.js?v=131', './body-profile.js?v=131', './account-training.js?v=131', './data-backup.js?v=131', './body-profile.css?v=131', './bronze-theme.css?v=131', './alternatives/live.css?v=131',
 './alternatives/catalog.js?v=131', './alternatives/engine.js?v=131', './alternatives/live.js?v=131'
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
