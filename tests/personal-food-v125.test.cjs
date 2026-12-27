const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const client = path.join(__dirname, '..');
const key = 'coachMarcoFoodTrackerV1';
function setup(saved, translate) {
  const dom = new JSDOM(fs.readFileSync(path.join(client,'nutrition.html'),'utf8'),
    {url:'https://coach.test/nutrition.html',runScripts:'outside-only'});
  const w = dom.window;
  if(saved) w.localStorage.setItem(key,saved);
  w.fetch = async url => url.endsWith('translate-food')
    ? translate() : {ok:true,json:async()=>({available:false})};
  for(const script of ['food-data.js','micronutrients.js','barcode-scanner.js','food-tracker.js'])
    w.eval(fs.readFileSync(path.join(client,script),'utf8'));
  return dom;
}
function save(w,name,grams,kcal,p,c,f) {
  const form=w.document.getElementById('manualFoodForm');
  for(const [field,value] of Object.entries({name,grams,kcal,p,c,f})) form.elements[field].value=value;
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
}
const read=w=>JSON.parse(w.localStorage.getItem(key));
const meals=state=>Object.values(state.days).flat();
test('manual entry saves diary and reusable catalog atomically; catalog translation and quantity survive reload',()=>{
  const dom=setup(null,()=>{throw Error('unexpected translation request')});
  const w=dom.window;
  try{
    save(w,'Petto di pollo cotto',200,330,62,0,7.2);
    const first=read(w);
    assert.equal(first.custom.length,1);
    const food=first.custom[0];
    assert.equal(food.en,'Chicken breast, cooked');
    assert.equal(food.de,'Hähnchenbrust, gegart');
    assert.equal(food.kcal,165);
    assert.equal(meals(first)[0].food.id,food.id);
    save(w,'Petto di pollo cotto',100,165,31,0,3.6);
    const second=read(w);
    assert.equal(second.custom.length,1);
    assert.equal(meals(second).length,2);
    const restored=setup(JSON.stringify(second),()=>{throw Error('unexpected translation request')});
    try{
      const d=restored.window.document;
      d.getElementById('language').value='de';
      d.getElementById('language').dispatchEvent(new restored.window.Event('change',{bubbles:true}));
      const search=d.getElementById('foodSearch');
      search.value='Hähnchenbrust';
      search.dispatchEvent(new restored.window.Event('input',{bubbles:true}));
      assert.ok(d.querySelector('[data-id="'+food.id+'"]'));
      assert.equal(read(restored.window).custom.length,1);
    }finally{restored.window.close()}
  }finally{w.close()}
});
test('unknown names are saved before translation and later translated without changing recorded nutrition',async()=>{
  const dom=setup(null,async()=>({ok:true,json:async()=>({it:'Pollo di Marco',de:'Marcos Hähnchen',en:"Marco's chicken"})}));
  const w=dom.window;
  try{
    save(w,'Pollo di Marco',125,200,25,5,8);
    let state=read(w);
    assert.equal(state.custom.length,1);
    assert.equal(meals(state)[0].grams,125);
    await new Promise(resolve=>setTimeout(resolve,0));
    state=read(w);
    assert.equal(state.custom[0].it,'Pollo di Marco');
    assert.equal(state.custom[0].de,'Marcos Hähnchen');
    assert.equal(meals(state)[0].food.en,"Marco's chicken");
    assert.equal(meals(state)[0].food.kcal,160);
  }finally{w.close()}
});
test('offline translation does not discard food or invent labels; manual correction persists',async()=>{
  const dom=setup(null,async()=>{throw Error('offline')});
  const w=dom.window;
  try{
    save(w,'Speciale Marco',100,200,10,20,9);
    await new Promise(resolve=>setTimeout(resolve,0));
    const state=read(w),id=state.custom[0].id;
    assert.equal(state.custom[0].de,undefined);
    assert.equal(meals(state).length,1);
    const form=w.document.querySelector('[data-food-translations="'+id+'"]');
    form.elements.de.value='Marco Spezial';
    form.elements.en.value='Marco special';
    form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
    assert.equal(read(w).custom[0].de,'Marco Spezial');
    assert.equal(meals(read(w))[0].food.en,'Marco special');
  }finally{w.close()}
});
