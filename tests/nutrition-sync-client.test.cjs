const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {webcrypto} = require('node:crypto');
const {test} = require('node:test');
const {JSDOM, VirtualConsole} = require('jsdom');

const source = readFileSync('nutrition-storage.js', 'utf8');
const key = 'coachMarcoFoodTrackerV1';
const scoped = key + ':profile:user:alice';
const seed = '{"favorites":["orange"]}';

async function device({state, local, legacy, fail = false, backup = true, cloudStatus, identifyStatus, putStatus}) {
  const {window} = new JSDOM('<main></main>', {url: 'https://coach.test/nutrition.html', runScripts: 'outside-only', virtualConsole: new VirtualConsole()});
  Object.defineProperty(window, 'crypto', {value: webcrypto});
  window.TextEncoder = TextEncoder;
  if (backup) window.CoachBackup = {mountLegacyNutrition() {}, recover() {}};
  Object.defineProperty(window.navigator, 'locks', {value: {request: async (_name, callback) => callback()}});
  if (local !== undefined) window.localStorage.setItem(scoped, local);
  if (legacy) window.localStorage.setItem(key, legacy);
  let offline = fail;
  let loseReceipt = false;
  let session = 'alice';
  const requests = [];
  window.fetch = async (path, options) => {
    if (path === '/api/account/training') {
      if (identifyStatus) return new Response('<html>not found</html>', {status: identifyStatus});
      return session ? Response.json({userKey: session}) : new Response(null, {status: 401});
    }
    if (cloudStatus) return new Response(null, {status: cloudStatus});
    if (offline) throw Error('network unavailable');
    if (!session) return new Response(null, {status: 401});
    const params = new URL(path,'https://coach.test').searchParams;
    const dataset = params.get('dataset');
    const current = state[dataset] ?? {revision: 0, payload: null, updatedAt: null};
    if (options.method !== 'PUT') {
      const revision = params.get('revision');
      if (revision !== null) {
        const historic = state.history?.[dataset]?.[revision];
        return historic ? Response.json({userKey: session,...historic}) : new Response(null,{status:404});
      }
      return Response.json({userKey: session, ...current});
    }
    if (putStatus) return new Response(null, {status: putStatus});
    const operation = JSON.parse(options.body);
    requests.push(operation);
    if (operation.baseRevision !== current.revision || operation.expectedOwner !== session) return new Response(null, {status: 409});
    state[dataset] = {revision: current.revision + 1, payload: operation.payload, updatedAt: '2026-11-21T10:00:00Z'};
    ((state.history??={})[dataset]??={})[state[dataset].revision]=state[dataset];
    if (loseReceipt) { loseReceipt = false; throw Error('receipt lost'); }
    return Response.json({userKey: session, ...state[dataset]});
  };
  window.eval(source);
  assert.equal(await window.CoachNutritionStorage.ready, true);
  window.CoachNutritionStorage.mountLegacyRecovery(window.document.querySelector('main'), 'it');
  const status = () => window.document.querySelector('[role=status]').textContent;
  async function sync(expected) {
    window.document.querySelector('button').click();
    for (let i = 0; i<75 && !status().includes(expected); i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.match(status(), new RegExp(expected));
  }
  return {window, requests, status, sync, reconnect() { offline = false; }, disconnect() { offline = true; }, loseReceipt() { loseReceipt = true; }, expire() {session = null;}};
}

test('cloud hydrates an empty device, leaves legacy keys untouched and protects a divergent device', async () => {
  const state = {};
  const first = await device({state, local: seed});
  const second = await device({state, legacy: '{"favorites":["legacy"]}'});
  const divergent = await device({state, local: '{"favorites":["pear"]}'});
  try {
    assert.equal(first.requests.length, 1);
    assert.equal(second.window.localStorage.getItem(scoped), seed);
    assert.equal(second.window.localStorage.getItem(key), '{"favorites":["legacy"]}');
    assert.equal(divergent.requests.length, 0);
    assert.match(divergent.status(), /Versioni diverse/);
    assert.equal(divergent.window.localStorage.getItem(scoped), '{"favorites":["pear"]}');
    assert.equal(state.diary.payload, seed);
  } finally { for (const item of [first, second, divergent]) item.window.close(); }
});

test('connectivity errors retain the local copy, retry saves it, and logout prevents another write', async () => {
  const state = {};
  const deviceA = await device({state, local: seed, fail: true});
  try {
    assert.match(deviceA.status(), /Errore/);
    assert.equal(deviceA.window.localStorage.getItem(scoped), seed);
    deviceA.reconnect();
    await deviceA.sync('Sincronizzato');
    assert.equal(state.diary.payload, seed);
    assert.equal(deviceA.window.CoachNutritionStorage.getItem(key), seed);
    deviceA.window.CoachNutritionStorage.setItem(key, '{"favorites":["apple"]}');
    deviceA.expire();
    await deviceA.sync('Errore');
    assert.equal(deviceA.requests.length, 1);
    assert.equal(deviceA.window.localStorage.getItem(scoped), '{"favorites":["apple"]}');
  } finally { deviceA.window.close(); }
});

test('conflicting data is written only after a confirmed choice against the current revision', async () => {
  const state = {diary: {revision: 1, payload: seed, updatedAt: '2026-11-21T10:00:00Z'}};
  const local = '{"favorites":["pear"]}';
  const testDevice = await device({state, local});
  try {
    const action = () => [...testDevice.window.document.querySelectorAll('button')]
      .find(button => button.textContent === 'Usa dati del dispositivo');
    testDevice.window.confirm = () => false;
    await action().onclick();
    assert.equal(testDevice.requests.length, 0);
    assert.equal(state.diary.payload, seed);
    testDevice.window.confirm = () => true;
    await action().onclick();
    assert.equal(testDevice.requests.length, 1);
    assert.equal(testDevice.requests[0].baseRevision, 1);
    assert.equal(state.diary.payload, local);
    assert.match(testDevice.status(), /Sincronizzato/);
  } finally { testDevice.window.close(); }
});

test('an acknowledged copy receives additions, edits and deletions in both directions', async () => {
  const date = '2026-11-21';
  const meal = {uid: 'meal-a', food: {id: 'orange', name: 'Orange'}, grams: 100, meal: 0};
  const diary = rows => JSON.stringify({days: {[date]: rows}});
  const state = {};
  const phone = await device({state, local: diary([]), backup: false});
  const tablet = await device({state, backup: false});
  try {
    async function edit(device, rows) {
      const storage = device.window.CoachNutritionStorage;
      storage.getItem(key);
      storage.setItem(key, diary(rows));
      await device.sync('Sincronizzato');
    }
    await edit(phone, [meal]);
    await tablet.sync('Sincronizzato');
    assert.equal(tablet.window.localStorage.getItem(scoped), diary([meal]));
    const edited = {...meal, grams: 200};
    // A real page reload after an incoming update remounts the diary.
    const freshTablet = await device({state, backup: false});
    try {
      await edit(freshTablet, [edited]);
      await phone.sync('Sincronizzato');
      assert.equal(phone.window.localStorage.getItem(scoped), diary([edited]));
    } finally { freshTablet.window.close(); }

    const freshPhone = await device({state, backup: false});
    try {
      await edit(freshPhone, []);
      await tablet.sync('Sincronizzato');
      assert.equal(tablet.window.localStorage.getItem(scoped), diary([]));
      assert.equal(state.diary.revision, 4);
    } finally { freshPhone.window.close(); }
  } finally { phone.window.close(); tablet.window.close(); }
});

test('missing cloud endpoint is visible even without the backup helper and keeps existing food', async () => {
  const phone = await device({state: {}, local: seed, backup: false, cloudStatus: 404});
  try {
    assert.match(phone.status(), /Servizio cloud non disponibile/);
    assert.equal(phone.window.document.querySelector('button').textContent, 'Riprova');
    assert.equal(phone.window.localStorage.getItem(scoped), seed);
  } finally { phone.window.close(); }
});


test('lost acknowledgement followed by another edit retries safely without a false conflict', async () => {
  const state = {};
  const phone = await device({state, local: seed});
  try {
    const storage = phone.window.CoachNutritionStorage;
    storage.getItem(key);
    phone.loseReceipt();
    storage.setItem(key, '{"favorites":["pear"]}');
    await phone.sync('Errore');
    assert.equal(state.diary.revision, 2);
    storage.setItem(key, '{"favorites":["pear","apple"]}');
    await phone.sync('Sincronizzato');
    assert.equal(state.diary.payload, '{"favorites":["pear","apple"]}');
    assert.equal(state.diary.revision, 3);
    assert.equal(phone.requests.length, 3);
  } finally { phone.window.close(); }
});


test('two devices merge independent dates and keep an archive of the original local copy',async()=>{
  const state={};
  const phone=await device({state,local:JSON.stringify({days:{}})});
  const tablet=await device({state});
  const meal=(uid)=>({uid,food:{id:'orange',name:'Orange'},grams:100,meal:0});
  const first=JSON.stringify({days:{'2026-11-21':[meal('phone')]}});
  const second=JSON.stringify({days:{'2026-11-22':[meal('tablet')]}});
  try{
    const a=phone.window.CoachNutritionStorage,b=tablet.window.CoachNutritionStorage;
    a.getItem(key); b.getItem(key);
    a.setItem(key,first); b.setItem(key,second);
    await phone.sync('Sincronizzato'); await tablet.sync('Sincronizzato');
    assert.deepEqual(JSON.parse(state.diary.payload).days,{'2026-11-21':[meal('phone')],'2026-11-22':[meal('tablet')]});
    assert.equal(state.diary.revision,3);
    assert.ok(Object.keys(tablet.window.localStorage).some(key=>key.includes(':archive:')&&tablet.window.localStorage.getItem(key)===second));
  }finally{phone.window.close();tablet.window.close()}
});

test('simultaneous edits to the same day remain a visible conflict with both copies intact',async()=>{
  const state={};
  const phone=await device({state,local:JSON.stringify({days:{'2026-11-21':[]}})});
  const tablet=await device({state});
  const content=uid=>JSON.stringify({days:{'2026-11-21':[{uid,food:{id:'orange',name:'Orange'},grams:100,meal:0}]}});
  try{
    const a=phone.window.CoachNutritionStorage,b=tablet.window.CoachNutritionStorage;
    a.getItem(key); b.getItem(key);
    a.setItem(key,content('phone')); b.setItem(key,content('tablet'));
    await phone.sync('Sincronizzato'); await tablet.sync('Versioni diverse');
    assert.equal(state.diary.payload,content('phone'));
    assert.equal(tablet.window.localStorage.getItem(scoped),content('tablet'));
    assert.equal(state.diary.revision,2);
  }finally{phone.window.close();tablet.window.close()}
});


test('duplicate session identifiers across dates block auto-merge',async()=>{
  const state={};
  const phone=await device({state,local:JSON.stringify({days:{}})});
  const tablet=await device({state});
  const content=date=>JSON.stringify({days:{[date]:[{uid:'same',food:{id:'orange',name:'Orange'},grams:100,meal:0}]}});
  try{
    const a=phone.window.CoachNutritionStorage,b=tablet.window.CoachNutritionStorage;
    a.getItem(key);b.getItem(key);
    a.setItem(key,content('2026-11-21'));b.setItem(key,content('2026-11-22'));
    await phone.sync('Sincronizzato');await tablet.sync('Versioni diverse');
    assert.equal(state.diary.payload,content('2026-11-21'));
    assert.equal(tablet.window.localStorage.getItem(scoped),content('2026-11-22'));
  }finally{phone.window.close();tablet.window.close()}
});


test('absent backend (GitHub Pages) keeps the diary usable locally with an honest retry state', async () => {
  const phone = await device({state: {}, backup: false, identifyStatus: 404});
  try {
    assert.match(phone.status(), /Servizio cloud non disponibile/);
    assert.equal(phone.window.document.querySelector('button').textContent, 'Riprova');
    const storage = phone.window.CoachNutritionStorage;
    storage.getItem(key);
    storage.setItem(key, seed);
    assert.equal(storage.getItem(key), seed);
    assert.equal(phone.window.localStorage.getItem(key + ':profile:guest'), seed);
    phone.window.document.querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.match(phone.status(), /Servizio cloud non disponibile/);
    assert.equal(storage.getItem(key), seed);
  } finally { phone.window.close(); }
});

test('a payload rejected by the cloud is reported as rejected, local diary preserved', async () => {
  const phone = await device({state: {}, local: seed, backup: false, putStatus: 400});
  try {
    assert.match(phone.status(), /rifiutato i dati/);
    assert.equal(phone.window.document.querySelector('button').textContent, 'Riprova');
    assert.equal(phone.window.localStorage.getItem(scoped), seed);
  } finally { phone.window.close(); }
});

test('repeated saves do not postpone sync forever', async () => {
  const state = {};
  const phone = await device({state, local: seed, backup: false});
  try {
    const storage = phone.window.CoachNutritionStorage;
    storage.getItem(key);
    for (let i = 0; i < 10; i++) {
      storage.setItem(key, JSON.stringify({favorites: ['food-' + i]}));
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    await phone.sync('Sincronizzato');
    assert.ok(state.diary.revision >= 2);
  } finally { phone.window.close(); }
});
