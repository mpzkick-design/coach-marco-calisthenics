/* Shared controls for full movement clips. */
(()=>{
 const words={it:{speed:'Velocità',restart:'Ricomincia',back:'Indietro 0,1 s',next:'Avanti 0,1 s',error:'Video non disponibile. Usa le posizioni INIZIO e FINE.',analysis:'Analisi movimento',play:'Riproduci o metti in pausa'},de:{speed:'Geschwindigkeit',restart:'Neu starten',back:'0,1 s zurück',next:'0,1 s vor',error:'Video nicht verfügbar. Verwende START und ENDE.',analysis:'Bewegungsanalyse',play:'Abspielen oder pausieren'},en:{speed:'Speed',restart:'Restart',back:'Back 0.1 s',next:'Forward 0.1 s',error:'Video unavailable. Use START and END positions.',analysis:'Movement analysis',play:'Play or pause'}};
 const players=new Map();
 const visibility=typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
  for(const entry of entries){
   const video=entry.target;
   if(!entry.isIntersecting){video.pause();continue}
   if(!video.dataset.demoVideo || video.hidden)continue;
   if(!video.getAttribute('src'))video.src=video.dataset.demoVideo;
   if(!video.dataset.userPaused && !matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{});
  }
 }) : null;
 const lang=()=>words[document.documentElement.lang]||words.it;
 function attach(v){
  if(players.has(v))return;
  v.controls=false;v.muted=true;v.playsInline=true;v.loop=true;
  v.tabIndex=0;v.setAttribute('role','button');
  const toggle=()=>{
   if(v.paused){
    if(!v.getAttribute('src') && v.dataset.demoVideo)v.src=v.dataset.demoVideo;
    delete v.dataset.userPaused;v.play().catch(()=>{});
   }
   else{v.dataset.userPaused='1';v.pause()}
  };
  v.addEventListener('click',toggle);
  v.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle()}});
  visibility?.observe(v);
  const bar=document.createElement('details');bar.className='demo-tools';
  bar.innerHTML='<summary></summary><div class="demo-tool-row"><label><span></span> <select><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1" selected>1×</option></select></label><button type="button" data-action="restart"></button><button type="button" data-action="back"></button><button type="button" data-action="next"></button></div><p role="status" hidden></p>';
  const figure=v.closest('.training-anatomy');
  if(figure)(figure.querySelector('.atlas-stage')||figure.querySelector('img')||v).after(bar);else v.parentElement.after(bar);
  const select=bar.querySelector('select'),status=bar.querySelector('[role=status]');
  let failed=false;
  function sync(){
   const w=lang();bar.hidden=v.hidden&&!failed;
   bar.querySelector('label span').textContent=w.speed;
   select.setAttribute('aria-label',w.speed);
   bar.querySelector('summary').textContent=w.analysis;v.setAttribute('aria-label',w.play);if(failed)bar.open=true;
   for(const b of bar.querySelectorAll('button')){b.textContent=w[b.dataset.action];b.disabled=v.hidden||!Number.isFinite(v.duration)}
   select.disabled=v.hidden;status.hidden=!failed;status.textContent=failed?w.error:'';
  }
  select.addEventListener('change',()=>{v.playbackRate=Number(select.value)});
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;v.dataset.userPaused='1';v.pause();v.currentTime=b.dataset.action==='restart'?0:Math.max(0,Math.min(v.duration,v.currentTime+(b.dataset.action==='back'?-.1:.1)))});
  v.addEventListener('play',()=>{for(const other of players.keys())if(other!==v)other.pause()});
  v.addEventListener('error',()=>{
   const poses=figure?.querySelector('.atlas-controls');
   if(poses){
    const focused=document.activeElement===v;
    v.hidden=true;
    figure.querySelector('.atlas-stage img').hidden=false;
    poses.hidden=false;
    const start=poses.querySelector('button');
    trainingPose(start,'start');
    if(focused)start.focus();
   }
   failed=true;sync();
  });
  v.addEventListener('loadedmetadata',()=>{failed=false;v.playbackRate=Number(select.value);sync()});
  v.addEventListener('emptied',()=>{failed=false;sync()});
  const observer=new MutationObserver(()=>{if(v.hidden)v.pause();sync()});observer.observe(v,{attributes:true,attributeFilter:['hidden']});
  players.set(v,{bar,sync,observer});sync();
 }
 function scan(){
  if(!window.document)return;
  for(const [v,p] of players)if(!v.isConnected){v.pause();p.observer.disconnect();visibility?.unobserve(v);p.bar.remove();players.delete(v)}
  document.querySelectorAll('.training-anatomy video,#poseVideo,#viewer-video').forEach(attach);
 }
 const changes=new MutationObserver(scan);
 function init(){if(!window.document)return;scan();changes.observe(document.body,{childList:true,subtree:true});new MutationObserver(()=>{for(const p of players.values())p.sync()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const v of players.keys())v.pause()});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
