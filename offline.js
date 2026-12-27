// Registrazione service worker + avviso nuova versione (correzione 7).
(function(){
 var T={it:'Nuova versione disponibile · Tocca per aggiornare',de:'Neue Version verfügbar · Tippen zum Aktualisieren',en:'New version available · Tap to update'};
 function lang(){try{var l=localStorage.getItem('coach-marco-language');if(T[l])return l;}catch(e){}return T[document.documentElement.lang]?document.documentElement.lang:'it';}
 function showVersion(){
  var el=document.querySelector('.brand small');
  if(el&&window.APP_VERSION&&el.textContent.indexOf('v'+window.APP_VERSION)<0)el.textContent+=' · v'+window.APP_VERSION;
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showVersion);else showVersion();
 if(!('serviceWorker' in navigator))return;
 var reloading=false;
 function banner(){
  if(document.getElementById('cm-update-banner'))return;
  var b=document.createElement('button');
  b.id='cm-update-banner';b.type='button';b.textContent=T[lang()];
  b.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:9999;padding:14px;border:0;border-radius:12px;background:#d8ae55;color:#14100a;font:700 15px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45)';
  b.onclick=function(){if(reloading)return;reloading=true;location.reload();};
  document.body.appendChild(b);
 }
 navigator.serviceWorker.register('./coach-sw.js').then(function(reg){
  reg.addEventListener('updatefound',function(){
   var sw=reg.installing;if(!sw)return;
   sw.addEventListener('statechange',function(){
    if(sw.state==='installed'&&navigator.serviceWorker.controller)banner();
   });
  });
  document.addEventListener('visibilitychange',function(){if(!document.hidden)reg.update().catch(function(){});});
 }).catch(function(error){console.warn('Offline setup:',error);});
})();
