const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require(process.env.COACH_TEST_JSDOM||'jsdom');
const path=require('node:path');
const client=path.join(__dirname,'..');
const tick=()=>new Promise(r=>setTimeout(r,0));
test('scanner integrates with existing diary, scales portion, preserves units and local records',async()=>{
 const dom=new JSDOM(fs.readFileSync(path.join(client,'nutrition.html'),'utf8'),{url:'https://coach.test/nutrition.html',runScripts:'outside-only'});
 const w=dom.window,d=w.document;w.fetch=async url=>({ok:true,status:200,json:async()=>url.includes('photo-estimate')?{available:false}:{name:'Latte',kcal:64,p:3.3,c:4.8,f:3.6}});
 for(const file of ['food-data.js','barcode-scanner.js','food-tracker.js'])w.eval(fs.readFileSync(path.join(client,file),'utf8'));
 const submit=id=>d.getElementById(id).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 d.getElementById('bcCode').value='3017620422004';submit('bcLookup');assert.match(d.getElementById('bcStatus').textContent,/EAN\/UPC/);
 d.getElementById('bcCode').value='3017620422003';submit('bcLookup');await tick();
 const form=d.getElementById('bcFood');assert.ok(form);form.elements.quantity.value='150';form.elements.unit.value='ml';form.elements.meal.value='2';form.dispatchEvent(new w.Event('input',{bubbles:true}));
 assert.match(d.getElementById('bcTotal').textContent,/96/);submit('bcFood');
 const state=JSON.parse(w.localStorage.getItem('coachMarcoFoodTrackerV1'));const entries=Object.values(state.days).flat();assert.equal(entries.length,1);assert.equal(entries[0].grams,150);assert.equal(entries[0].meal,2);assert.equal(entries[0].food.unit,'ml');assert.match(d.getElementById('trackerMeals').textContent,/96/);assert.match(d.getElementById('trackerMeals').textContent,/\(ml\)/);
 d.getElementById('bcManual').click();const manual=d.getElementById('bcFood');assert.equal(manual.elements.kcal.value,'');submit('bcFood');assert.equal(Object.values(JSON.parse(w.localStorage.getItem('coachMarcoFoodTrackerV1')).days).flat().length,1);
 d.getElementById('age').value='16';d.getElementById('age').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(d.getElementById('bcCamera'),null);
 dom.window.close();
});
test('camera shuts down on close and while a permission request is pending',async()=>{
 const dom=new JSDOM('<div id="mount"></div>',{url:'https://coach.test',runScripts:'outside-only'});const w=dom.window,d=w.document;let stopped=0,resolve;
 Object.defineProperty(w.navigator,'mediaDevices',{value:{getUserMedia:()=>new Promise(r=>resolve=r)}});
 w.ZXingBrowser={BrowserMultiFormatOneDReader:class {async decodeFromStream(){return{stop(){stopped++}}}}};
 w.eval(fs.readFileSync(path.join(client,'barcode-scanner.js'),'utf8'));w.CoachBarcode.mount(d.getElementById('mount'),{lang:'it',meal:0,meals:['A','B','C','D'],add(){}});
 d.getElementById('bcCamera').click();await tick();d.getElementById('bcStop').click();resolve({getTracks:()=>[{stop(){stopped++}}]});await tick();assert.equal(stopped,1);assert.equal(d.getElementById('bcVideo').hidden,true);
 d.getElementById('bcCamera').click();await tick();resolve({getTracks:()=>[{stop(){stopped++}}]});await tick();d.getElementById('bcStop').click();assert.equal(stopped,3);dom.window.close();
});
