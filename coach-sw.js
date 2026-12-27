const CACHE = 'coach-marco-workout-v132';
const SHELL = [
 './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
 './bronzi-home-hero.webp', './coach-marco-crest.webp', './coach-marco-bronzi-home.js?v=132', './coach-marco-bronzi-home.css?v=132',
 './version.js?v=132', './install.js?v=132', './offline.js?v=132', './home-premium.css?v=132', './coach-mobile.css?v=132', './workout-log.js?v=132', './muscles.js', './movement-media.js',
 './smart-builder-exercises.js?v=132', './smart-builder-rules.js?v=132', './intelligent-progress.js?v=132', './arena.js?v=132', './arena.css?v=132', './smart-builder.js?v=132', './smart-builder.css?v=132',
 './demo-player.js?v=132', './demo-player.css', './exercises.js', './training-atlas.js?v=132', './training-atlas.css?v=132',
 './training-atlas-data.js?v=132', './training-modes.js?v=132', './body-profile.js?v=132', './account-training.js?v=132', './data-backup.js?v=132', './body-profile.css?v=132', './bronze-theme.css?v=132', './alternatives/live.css?v=132',
 './alternatives/catalog.js?v=132', './alternatives/engine.js?v=132', './alternatives/live.js?v=132'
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
 const indexURL = new URL('./index.html', self.registration.scope);
 const directoryURL = new URL('./', self.registration.scope);
 const rootNavigation = request.mode==='navigate' && (url.pathname===directoryURL.pathname || url.pathname===indexURL.pathname);
 const shell = rootNavigation || SHELL.some(p=> (url.pathname+url.search).endsWith(p.slice(1)));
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
   const saved=await cache.match(request) || (rootNavigation ? await cache.match(indexURL.href) : undefined);
   if(saved)return saved;
   throw error;
  }
 })());
});
