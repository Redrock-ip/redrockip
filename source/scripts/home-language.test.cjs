const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const read = name => readFileSync(join(__dirname, '..', name), 'utf8');
const entry = read('dist/index.html').match(/<script data-home-language="">([\s\S]*?)<\/script>/)[1];
const rules = read('locales/home-language.js');
const cases = [
  ['CN', 'zh-CN'], ['TW', 'zh-Hant'], ['HK', 'zh-Hant'], ['MO', 'zh-Hant'],
  ['JP', 'ja'], ['KR', 'ko'], ['DE', 'de'], ['AT', 'de'], ['LI', 'de'],
  ['FR', 'fr'], ['MC', 'fr'], ['US', 'en'], ['GB', 'en'], ['SG', 'en'],
  ['CA', 'fr', 'fr-CA'], ['CA', 'en', 'en-CA'], ['CH', 'fr', 'fr-CH'],
  ['CH', 'de', 'de-CH'], ['BE', 'fr', 'fr-BE'], ['LU', 'de', 'de-LU']
];
const preview = 'https://preview.test';
async function visit({country = 'US', languages = ['zh-CN'], cookie = '', cache = new Map(),
                      url = '/', denied = false, mode = 'ok'} = {}) {
  const calls = [];
  let redirect;
  const document = {documentElement: {lang:'zh-CN', style:{}}, get cookie() {
    if (denied) throw Error('disabled');
    return cookie;
  }};
  const sessionStorage = {
    getItem(k) { if (denied) throw Error('disabled'); return cache.get(k); },
    setItem(k, v) { if (denied) throw Error('disabled'); cache.set(k, v); }
  };
  await vm.runInNewContext(entry, {
    URL, AbortController, clearTimeout, setTimeout, document, navigator: {languages}, sessionStorage,
    location: {href: preview + url, replace(value) {redirect = value;}},
    async fetch(path, init) {
      calls.push({path, init});
      if (mode === 'offline') throw Error('offline');
      if (mode === 'timeout') return new Promise((_, reject) =>
        init.signal.addEventListener('abort', () => reject(Error('timeout'))));
      return {ok:mode === 'ok', text: async () => 'ip=192.0.2.1\r\nloc=' + country + '\r\n'};
    }
  });
  assert.ok(!document.documentElement.style.visibility);
  if (calls.length) {
    assert.equal(calls[0].path, '/cdn-cgi/trace');
    assert.equal(calls[0].init.credentials, 'omit');
    assert.equal(calls[0].init.referrerPolicy, 'no-referrer');
    assert.equal(calls[0].init.cache, 'no-store');
  }
  return [redirect, calls.length];
}

function edge({country, lang, url = '/', cookie = '', method = 'GET'}) {
  let handler, result;
  vm.runInNewContext(rules + '\n' + read('deploy/edgeone-entry.js'), {
    URL, Response, addEventListener(name, fn) { handler = fn; }, fetch: () => 'passthrough'
  });
  const request = new Request(new URL(url, 'https://redrock-ip.com'), {
    method, headers: {'Accept-Language':lang || 'zh-CN', 'Cookie':cookie}
  });
  if (country) request.eo = {geo:{countryCodeAlpha2:country}};
  handler({request, respondWith(v) {result = v;}});
  if (result === 'passthrough') return;
  assert.equal(result.status, 302);
  assert.equal(result.headers.get('Cache-Control'), 'private, no-store');
  const destination = new URL(result.headers.get('Location'));
  assert.equal(destination.origin, 'https://redrock-ip.com');
  return destination.pathname + destination.search;
}

test('only the default homepage embeds the shared rules', () => {
  assert.ok(entry.includes(rules) && entry.includes(read('locales/home-entry.js')));
  for (const lang of ['en', 'ja', 'ko', 'fr', 'de', 'zh-hant']) {
    assert.doesNotMatch(read('dist/' + lang + '/index.html'), /data-home-language/);
  }
});
test('geographic defaults and multilingual exceptions on preview and EdgeOne', async () => {
  for (const [country, expected, lang = 'zh-CN'] of cases) {
    const path = '/' + expected.toLowerCase() + '/';
    assert.deepEqual(await visit({country, languages: [lang]}),
      [expected === 'zh-CN' ? undefined : preview + path, 1], country);
    assert.equal(edge({country, lang}), expected === 'en' ? undefined : expected === 'zh-CN' ? '/zh' : path, country);
  }
});
test('explicit language and saved settings bypass the network and preserve other parameters', async () => {
  assert.deepEqual(await visit({cookie:'rr_lang=de', url:'/?lang=zh-CN'}), [undefined, 0]);
  assert.deepEqual(await visit({cookie:'a=1; rr_lang=fr; b=x', url:'/?utm=1#p'}), [preview+'/fr/?utm=1#p', 0]);
  assert.deepEqual(await visit({cookie:'rr_lang=ko', url:'/?lang=zh-TW'}), [preview+'/zh-hant/?lang=zh-TW', 0]);
  assert.deepEqual(await visit({url:'/?lang=//example.org', country:'CN'}), [undefined, 1]);
  assert.deepEqual(await visit({url:'/de/products'}), [undefined, 0]);
  assert.deepEqual(await visit({denied:true, country:'FR', url:'/?a=1#p'}), [preview+'/fr/?a=1#p', 1]);
  assert.equal(edge({cookie:'rr_lang=ko', url:'/?lang=en', country:'CN'}), undefined);
  assert.equal(edge({cookie:'rr_lang=de', url:'/?via=1', country:'JP'}), '/de/?via=1');
});
test('cache only the language and expiry for a short time and prioritize later manual selection', async () => {
  const cache = new Map();
  assert.deepEqual(await visit({country:'HK', cache}), [preview+'/zh-hant/', 1]);
  assert.deepEqual(await visit({cache}), [preview+'/zh-hant/', 0]);
  const [[key, raw]] = cache;
  const [lang, expiry] = JSON.parse(raw);
  assert.equal(JSON.stringify([lang, expiry]), raw);
  assert.equal(lang, 'zh-Hant');
  assert.ok(expiry <= Date.now() + 1800000 && expiry > Date.now());
  assert.deepEqual(await visit({cache, cookie:'rr_lang=ja'}), [preview+'/ja/', 0]);
  cache.set(key, JSON.stringify(['fr', 1]));
  assert.deepEqual(await visit({country:'CN', cache}), [undefined, 1]);
});
test('missing data, timeouts and unsupported languages fall back without caching errors', async () => {
  const cache = new Map();
  for (const mode of ['offline', 'timeout', 'error', 'ok']) {
    assert.deepEqual(await visit({mode, country:'XX', languages:['es', 'zh-HK'], cache}), [preview+'/zh-hant/', 1]);
  }
  assert.equal(cache.size, 0);
  assert.deepEqual(await visit({country:'T1', languages:['es']}), [preview+'/en/', 1]);
  assert.equal(edge({lang:'ko;q=0, fr;q=0.3, ja-JP;q=0.9'}), '/ja/');
});
test('EdgeOne applies only on the public home GET or HEAD', () => {
  for (const url of ['/ja/', '/zh', '/dashboard', '/products', 'https://other.example/']) {
    assert.equal(edge({country:'JP', url}), undefined);
  }
  assert.equal(edge({method:'POST', country:'FR'}), undefined);
  assert.equal(edge({method:'HEAD', country:'FR'}), '/fr/');
});
