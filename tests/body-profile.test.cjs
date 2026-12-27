const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const source = fs.readFileSync('body-profile.js','utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));

for (const [lang, label] of [['it','Circonferenza spalle (cm)'], ['de','Schulterumfang (cm)'], ['en','Shoulder circumference (cm)']]) {
  test('account measurements: ownership, validation, export and retry in ' + lang, async () => {
    const dom = new JSDOM('<main></main>', {url:'https://coach.test', runScripts:'outside-only'});
    const w = dom.window;
    try {
      const host = w.document.querySelector('main');
      const accounts = {one: new Map(), two: new Map()};
      let user = 'one';
      let fail = false;
      w.fetch = async (_, options) => {
        if (options.method === 'PUT') {
          if (fail) return {ok:false, status:503};
          const {userKey, id, record} = JSON.parse(options.body);
          assert.equal(userKey, user);
          accounts[user].set(id, record);
        }
        return {ok:true, json:async () => ({userKey:user, records:[...accounts[user].values()]})};
      };
      w.eval(source);
      w.localStorage.setItem('cm-body-history-v1', '[{"date":"2026-11-17","muscle":52}]');
      const mount = async () => {
        host.replaceChildren();
        w.mountBodyProfile(host,lang);
        await settle();
        return host.querySelector('form');
      };
      let form = await mount();
      const submit = async () => {
        form.dispatchEvent(new w.Event('submit',{cancelable:true}));
        await settle();
      };
      assert.equal(form.elements.muscle, undefined);
      assert.equal(form.elements.shoulders.labels[0].textContent, label);
      await submit();
      assert.equal(accounts.one.size, 0);
      form.elements.shoulders.value = '115.5';
      form.elements.weight.value = '999';
      await submit();
      assert.equal(accounts.one.size, 0);
      form.elements.weight.value = '78.5';
      fail = true;
      await submit();
      assert.equal(form.elements.weight.value, '78.5');
      assert.equal(host.querySelectorAll('.measureRow').length, 0);
      fail = false;
      await submit();
      assert.equal([...accounts.one.values()][0].shoulders, 115.5);
      form = await mount();
      assert.equal(host.querySelectorAll('.measureRow').length, 1);
      let blob, download;
      w.URL.createObjectURL = b => (blob = b, 'blob:test');
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () { download = this.download; };
      host.querySelector('#exportMetrics').click();
      assert.equal(blob.type,'application/json');
      assert.equal(download,'coach-marco-misure-corporee.json');
      user = 'two';
      await mount();
      assert.equal(host.querySelectorAll('.measureRow').length, 0);
      assert.match(w.localStorage.getItem('cm-body-history-v1'), /"muscle":52/);
    } finally { w.close(); }
  });
}

test('existing app profile mounts measurements and its Premium card', () => {
  const html = fs.readFileSync('index.html','utf8');
  assert.ok(html.includes('mountBodyProfile(app,data.lang)'));
  assert.ok(html.includes('${premiumCard()}'));
  assert.ok(html.includes('/body-profile.js?v=116'));
});

test('restore is available to a signed-in account and sends a backup only after confirmation', async () => {
  const dom = new JSDOM('<main></main>', {url:'https://coach.test', runScripts:'outside-only'});
  const w = dom.window;
  try {
    const host = w.document.querySelector('main');
    const record = {date:'2026-11-17', created:'2026-11-17T09:00:00Z', weight:78, muscle:49};
    const body = {format:'coach-marco-body-metrics-v1', measurements:[record]};
    let confirm = false, sent = null;
    w.confirm = () => confirm;
    w.fetch = async (_, options) => {
      if (options.method === 'PUT') sent = JSON.parse(options.body);
      return {ok:true, json:async () => ({userKey:'a', records:sent ? sent.legacy : []})};
    };
    w.eval(source);
    w.mountBodyProfile(host, 'it');
    await settle();
    const input = host.querySelector('input[type=file]');
    Object.defineProperty(input, 'files', {value:[{size:200, text:async () => JSON.stringify(body)}]});
    input.dispatchEvent(new w.Event('change'));
    await settle();
    assert.equal(sent, null);
    confirm = true;
    input.dispatchEvent(new w.Event('change'));
    await settle();
    assert.deepEqual(sent, {userKey:'a', legacy:[record]});
    assert.match(host.querySelector('#metricsHistory').textContent, /2026-11-17.*78/);
    assert.doesNotMatch(host.querySelector('#metricsHistory').textContent, /49/);
  } finally { w.close(); }
});
