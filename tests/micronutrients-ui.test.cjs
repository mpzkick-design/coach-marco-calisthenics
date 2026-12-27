const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require(process.env.COACH_TEST_JSDOM||'jsdom');

test('the four localized groups start closed, show each nutrient once and preserve supplement tracking',()=>{
 for(const [lang, labels] of Object.entries({
  it:['Micronutrienti','Vitamine','Minerali principali','Oligoelementi','Altri nutrienti'],
  de:['Mikronährstoffe','Vitamine','Mengenelemente','Spurenelemente','Weitere Nährstoffe'],
  en:['Micronutrients','Vitamins','Major minerals','Trace minerals','Other nutrients']
 })){
  const dom=new JSDOM('<div id="mount"></div>',{url:'https://coach.test',runScripts:'outside-only'});
  const w=dom.window;
  w.eval(fs.readFileSync(__dirname+'/../micronutrients.js','utf8'));
  const host=w.document.getElementById('mount');
  const state={days:{existing:[{food:{name:'Keep'}}]}};
  let saves=0;
  w.CoachMicros.mount(host,{state,date:'2026-10-19',entries:[],lang,persist:()=>{saves++;return true}});
  assert.equal(host.querySelector('h2').textContent,labels[0]);
  const groups=[...host.querySelectorAll('.micro-category')];
  assert.deepEqual(groups.map(group=>group.querySelector('summary span:last-child').textContent),labels.slice(1));
  assert.equal(groups.every(group=>!group.open),true);
  const ids=[...host.querySelectorAll('[data-nutrient]')].map(el=>el.dataset.nutrient);
  assert.equal(ids.length,27);
  assert.equal(new Set(ids).size,27);
  assert.equal(host.querySelectorAll('progress').length,0);
  groups[1].open=true;
  const form=host.querySelector('form');
  form.elements.name.value='Test';
  form.elements.calcium.value='200';
  form.dispatchEvent(new w.Event('submit',{cancelable:true}));
  assert.equal(saves,1);
  assert.equal(state.micronutrientSupplements['2026-10-19'][0].values.calcium,200);
  assert.equal(state.days.existing[0].food.name,'Keep');
  assert.equal(host.querySelector('[data-micro-panel="minerals"]').open,true);
  assert.equal(host.querySelector('[data-nutrient="calcium"] progress').value,25);
  dom.window.close();
 }
});
