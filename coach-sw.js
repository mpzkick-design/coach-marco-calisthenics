const CACHE = 'coach-marco-workout-v134';
const SHELL = [
 './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
 './bronzi-home-hero.webp', './coach-marco-crest.webp', './coach-marco-bronzi-home.js?v=134', './coach-marco-bronzi-home.css?v=134',
 './version.js?v=134', './install.js?v=134', './offline.js?v=134', './home-premium.css?v=134', './coach-mobile.css?v=134', './workout-log.js?v=134', './muscles.js', './movement-media.js',
 './smart-builder-exercises.js?v=134', './smart-builder-rules.js?v=134', './intelligent-progress.js?v=134', './arena.js?v=134', './arena.css?v=134', './smart-builder.js?v=134', './smart-builder.css?v=134',
 './demo-player.js?v=134', './demo-player.css', './exercises.js', './training-atlas.js?v=134', './training-atlas.css?v=134',
 './training-atlas-data.js?v=134', './training-modes.js?v=134', './body-profile.js?v=134', './account-training.js?v=134', './data-backup.js?v=134', './body-profile.css?v=134', './bronze-theme.css?v=134', './alternatives/live.css?v=134',
 './alternatives/catalog.js?v=134', './alternatives/engine.js?v=134', './alternatives/live.js?v=134'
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
