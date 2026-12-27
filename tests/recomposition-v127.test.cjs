const {test}=require('node:test');const assert=require('node:assert/strict');const {targets,trend}=require('../recomposition-rules.js');
const p={age:55,weight:78,height:176,level:'advanced',maintenance:2500};
const q={weeks:3,weightStart:78,weightEnd:77.7,waistStart:85,waistEnd:83,strength:'stable',recovery:'good'};
test('adult ranges and modest deficit',()=>assert.deepEqual(targets(p),{status:'ok',proteinLow:140,proteinHigh:172,calories:2375,deficitPercent:5}));
test('minor is blocked',()=>assert.equal(targets({...p,age:17}).status,'adultOnly'));
test('underweight is blocked',()=>assert.equal(targets({...p,weight:50}).status,'review'));
test('special needs block targets',()=>assert.equal(targets({...p,restricted:true}).status,'review'));
test('unknown level is blocked',()=>assert.equal(targets({...p,level:'toString'}).status,'missing'));
test('missing weight is blocked',()=>assert.equal(targets({...p,weight:NaN}).status,'missing'));
test('no guessed maintenance',()=>assert.equal(targets({...p,maintenance:NaN}).calories,null));
test('no low calorie target',()=>assert.equal(targets({...p,maintenance:1300}).calories,null));
test('favorable trend',()=>assert.equal(trend(q),'favorable'));
test('early assessment prevented',()=>assert.equal(trend({...q,weeks:2}),'insufficient'));
test('missing recovery prevented',()=>assert.equal(trend({...q,recovery:'blank'}),'insufficient'));
test('poor recovery overrides favorable trend',()=>assert.equal(trend({...q,recovery:'poor'}),'reviewRecovery'));
test('falling strength overrides favorable trend',()=>assert.equal(trend({...q,strength:'down'}),'reviewRecovery'));
test('rapid loss triggers review',()=>assert.equal(trend({...q,weightEnd:75}).toString(),'reviewRecovery'));
test('stable measurements and strength trigger review',()=>assert.equal(trend({...q,waistEnd:85}),'reviewInputs'));
test('other trends remain observational',()=>assert.equal(trend({...q,waistEnd:85,strength:'up'}),'observe'));
test('does not mutate inputs',()=>{const before=JSON.stringify(p);targets(p);assert.equal(JSON.stringify(p),before);});
test('large maintenance estimates cannot create a reduction above 400 kcal',()=>{
  const result=targets({...p,level:'beginner',maintenance:6000});
  assert.equal(result.calories,5600);
  assert.equal(result.deficitPercent,6.7);
});

test('rapid absolute loss takes priority at higher starting weights',()=>{
  assert.equal(trend({...q,weightStart:200,weightEnd:196.9}),'reviewRecovery');
});

test('module mounts on the existing nutrition screen and follows its three languages without saving data',()=>{
  const {readFileSync}=require('node:fs');
  const {JSDOM}=require('jsdom');
  const source=name=>readFileSync(''+name,'utf8');
  const {window}=new JSDOM(source('nutrition.html'),{url:'https://coach.test/nutrition.html',runScripts:'outside-only'});
  return (async()=>{
    try{
      const titles={it:'Ricomposizione corporea',de:'Körperrekomposition',en:'Body recomposition'};
      const profile={age:'55',weight:'78',height:'176',level:'advanced'};
      for(const [key,value] of Object.entries(profile))window.document.getElementById(key).value=value;
      window.localStorage.setItem('test-existing','keep');
      window.eval(source('recomposition-rules.js'));
      window.eval(source('recomposition-ui.js'));
      const module=window.document.querySelector('#coach-recomp-v127');
      assert.ok(module);
      for(const [language,title] of Object.entries(titles)){
        window.document.documentElement.lang=language;
        await Promise.resolve();
        assert.equal(module.querySelector('summary').textContent,title);
      }
      const maintenance=module.querySelector('input[type=number]');
      maintenance.value='1300';
      maintenance.dispatchEvent(new window.Event('input',{bubbles:true}));
      assert.match(module.querySelector('[aria-live]').textContent,/No calorie target/);
      assert.equal(window.localStorage.length,1);
      assert.equal(window.localStorage.getItem('test-existing'),'keep');
    }finally{window.close();}
  })();
});
