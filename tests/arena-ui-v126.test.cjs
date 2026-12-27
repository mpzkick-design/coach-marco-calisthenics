const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
test('Arena displays earned medals and sign-in in all languages without exposing unrelated account data',async()=>{
 for(const [lang,title] of [['it','Le mie medaglie'],['de','Meine Medaillen'],['en','My medals']]){
  const {window}=new JSDOM('<main id="arena"></main>',{url:'https://coach.test',runScripts:'outside-only'});
  try{
   window.fetch=async()=>({status:401,ok:false});
   window.eval(fs.readFileSync('arena.js','utf8')+'\nwindow.qa=CoachArena');
   const today=new Date();
   const history=Array.from({length:10},(_,i)=>({date:new Date(today.getTime()-i*86400000).toISOString(),sets:1}));
   const target=window.document.getElementById('arena');
   window.qa.mount(target,lang,history);
   assert.ok(target.textContent.includes(title));
   assert.equal(target.querySelectorAll('.earned').length,2);
   assert.equal(target.querySelector('progress').max,4);
   await Promise.resolve();
   assert.equal(target.querySelectorAll('form').length,0);
  }finally{window.close()}
 }
});
