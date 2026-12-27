const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { JSDOM } = require('jsdom');
const script = fs.readFileSync('marco-waffles.js', 'utf8');

test('waffles calculate portions, salt, and toppings from ingredient weights', () => {
  const dom = new JSDOM('', {runScripts:'outside-only'});
  try {
    dom.window.eval(script);
    const {calculate} = dom.window.CoachMarcoWaffles;
    const standard = calculate(1,[0,0],.3);
    assert.ok(Math.abs(standard.kcal-684.01)<.01);
    assert.ok(Math.abs(standard.p-38.44504)<.001);
    assert.ok(Math.abs(standard.sodium-682.902)<.01);
    assert.ok(Math.abs(calculate(.5,[0,0],.15).kcal-standard.kcal/2)<.01);
    assert.ok(Math.abs(calculate(5,[100,0],1.5).kcal-standard.kcal*5-89)<.01);
  } finally { dom.window.close(); }
});

test('three languages, cooked weight, real intake, selected meal and favorites', () => {
  const dom = new JSDOM('<section></section>',{runScripts:'outside-only'});
  try {
    dom.window.eval(script);
    const {document,Event,CoachMarcoWaffles}=dom.window;
    const section=document.querySelector('section');
    let record;
    let favorite=false;
    for(const [lang,title] of [['it','Waffle proteici'],['de','Marcos Protein-Waffeln'],['en','Marco’s Premium']]) {
      section.replaceChildren();
      CoachMarcoWaffles.mount(section,{lang,meals:['A','B','C','D'],selectedMeal:0,
        add: row=>{record=row;return true;},favorite,toggleFavorite:()=>favorite=!favorite});
      assert.ok(section.querySelector('summary').textContent.startsWith(title));
      const form=section.querySelector('form');
      assert.equal(form.elements.portions.options.length,10);
      const input=(key,value)=>{
        const field=form.elements[key];
        field.value=value;
        field.dispatchEvent(new Event('input',{bubbles:true}));
      };
      input('portions','2');
      input('weight','500');
      input('consumed','100');
      input('meal','3');
      form.dispatchEvent(new Event('submit',{cancelable:true}));
      assert.equal(record.meal,3);
      assert.equal(record.grams,100);
      assert.ok(Math.abs(record.food.kcal-273.604)<.01);
      assert.ok(record.food.micronutrients['vitamin-b12']>0);
      section.querySelector('[data-favorite]').click();
      assert.equal(section.querySelector('[data-favorite]').getAttribute('aria-pressed'),String(favorite));
      input('consumed','501');
      assert.equal(form.querySelector('[type=submit]').disabled,true);
      input('consumed','100');
    }
  } finally { dom.window.close(); }
});
