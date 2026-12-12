'use strict';

// Run from the repository root with node --test scripts/claude-checker.test.cjs.
// Tests use local fixtures only, never a real browser profile or a remote URL.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

function fixture() {
  const nav = {
    languages: ['zh-CN', 'en-US'], language: 'en',
    platform: 'Win32', userAgent: 'Windows', plugins: { length: 5 },
    hardwareConcurrency: 8, connection: { effectiveType: '4g', downlink: 4.2 }
  };
  const options = { timeZone: 'Asia/Shanghai', locale: 'zh-Hans' };
  const ctx = {
    font: '',
    widths: { SimSun: 2 },
    measureText(text) {
      assert.match(text, /[\u4e00-\u9fff]/);
      const [, family] = this.font.match(/"([^"]+)"/) || [];
      const base = this.font.endsWith('monospace') ? 500 : this.font.endsWith('sans-serif') ? 630 : 620;
      return { width: base + (this.widths[family] || 0) };
    }
  };
  const gpu = {
    released: 0, restricted: false, vendor: 'Intel', renderer: 'Iris Xe',
    getExtension(name) {
      if (name === 'WEBGL_lose_context') return { loseContext: () => this.released++ };
      assert.equal(name, 'WEBGL_debug_renderer_info');
      return this.restricted ? null : { UNMASKED_RENDERER_WEBGL: 'renderer', UNMASKED_VENDOR_WEBGL: 'vendor' };
    },
    getParameter(name) { return this[name]; }
  };
  const env = {
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => options }) },
    Date: class { getTimezoneOffset() { return -480; } },
    document: { createElement: () => ({ getContext: type => type === '2d' ? ctx : gpu }) },
    navigator: nav, screen: { width: 1440, height: 2160 }, devicePixelRatio: 2
  };
  return { env, nav, options, ctx, gpu };
}

for (const lang of ['', 'en/']) {
  const prefix = lang || 'zh/';
  const checker = require('../dist/' + lang + 'claude-checker.js');
  test(prefix + 'model weights match the page, and each contribution rounds separately', () => {
    const { env } = fixture();
    const model = checker(env);
    const markup = fs.readFileSync(__dirname + '/../dist/' + lang + 'claude-checker.html', 'utf8');
    const table = Array.from(markup.matchAll(/data-signal="(\w+)"[^]*?class="cc-points">— \/ (\d+)</g),
      ([, key, weight]) => [key, Number(weight)]);
    assert.deepEqual(table, Object.entries(model.weights));
    assert.equal(table.reduce((n, [, w]) => n + w, 0), 100);
    const items = table.map(([key]) => model.measure(key));
    assert.deepEqual(items.map(item => item.points), [26,20,14,8,4,2,1,2,1,0,1]);
    assert.equal(model.total(items), 79);
    assert.equal(model.total([...items, ...items]), 100);
    assert.equal(model.total([{points: 1}, {points: 1}]), 2);
    assert.equal(model.tier(0), model.tier(30));
    assert.notEqual(model.tier(30), model.tier(31));
    assert.equal(model.tier(31), model.tier(60));
    assert.notEqual(model.tier(60), model.tier(61));
  });
  test(prefix + 'maximum per-signal contributions sum to 88 despite 100 total weight', () => {
    const { env, ctx, gpu, nav } = fixture();
    ctx.widths = { SimHei: 1, SimSun: 2, KaiTi: 3, FangSong: 2 };
    gpu.vendor = 'Loongson';
    nav.platform = 'Linux';
    nav.userAgent = 'Linux';
    nav.plugins.length = 0;
    const { weights, measure, total } = checker(env);
    const readings = Object.keys(weights).map(measure);
    assert.deepEqual(readings.map(r => r.points), [26,20,17,8,4,3,5,2,1,1,1]);
    assert.equal(total(readings), 88);
  });

  test(prefix + 'result poses track the score and regional artwork uses only existing hints', () => {
    const { env } = fixture();
    const { mood, userRegion } = checker(env);
    const motif = (...hints) => userRegion(...hints).motif;
    const html = fs.readFileSync(__dirname + '/../dist/' + lang + 'claude-checker.html', 'utf8');
    const cases = {
      'Asia/Shanghai': 'cn', 'Asia/Hong_Kong': 'hk', 'Asia/Taipei': 'tw',
      'Asia/Tokyo': 'jp', 'Asia/Seoul': 'kr', 'Asia/Calcutta': 'in',
      'America/New_York': 'us', 'America/Toronto': 'ca', 'Australia/Sydney': 'au',
      'Europe/London': 'gb', 'Europe/Paris': 'fr', 'Europe/Berlin': 'de',
      'Asia/Singapore': 'sg', 'America/Sao_Paulo': 'world'
    };
    for (const [zone, expected] of Object.entries(cases)) {
      assert.equal(motif(zone, 'en-GB', 'en-GB'), expected);
      assert(html.includes('id="cc-motif-' + expected + '"'));
    }
    assert.equal(motif('Etc/UTC', 'zh-Hans-CN'), 'cn');
    assert.equal(motif('UTC', 'en', 'ja-JP, en-US'), 'jp');
    assert.equal(motif(null, null, null), 'world');
    assert.equal(motif('UTC', 'en', 'unrecognized#!'), 'world');
    for (const [score, expected] of [[30,'relaxed'],[31,'curious'],[60,'curious'],[61,'party']]) {
      assert.equal(mood(score), expected);
      assert(html.includes('class="cc-' + expected + '"'));
    }
  });

  test(prefix + 'only a mainland China result overrides the crab pose, never the score tier', () => {
    const { mood, tier, userRegion } = checker(fixture().env);
    const cn = userRegion('Asia/Shanghai', 'en-US', 'en-US');
    const fallback = userRegion('UTC', 'zh-CN', 'zh-CN');
    const us = userRegion('America/New_York', 'zh-CN', 'zh-CN');
    for (const score of [0, 30, 31, 60, 61, 88]) {
      assert.equal(mood(score, cn.code), 'sad');
      assert.equal(mood(score, fallback.code), 'sad');
      for (const region of [us.code, 'HK', 'MO', 'TW', null]) {
        assert.equal(mood(score, region), mood(score));
      }
    }
    assert.equal(tier(88), lang ? 'High match' : '高匹配');
  });

  test(prefix + 'region results distinguish time zone, explicit locale and conflicting hints', () => {
    const { userRegion } = checker(fixture().env);
    const us = userRegion('America/New_York', 'zh-CN', 'zh-CN, en-US');
    assert.equal(us.code, 'US');
    assert.equal(us.heading, lang ? 'United States' : '更像美国用户');
    assert.match(us.detail, /America\/New_York/);
    assert(us.detail.includes(lang ? 'Mainland China' : '中国大陆'));
    assert.equal(userRegion('Asia/Shanghai', 'en-US', 'en-US').code, 'CN');
    assert.equal(userRegion('Asia/Kashgar').code, 'CN');
    assert.equal(userRegion('America/Sao_Paulo').code, 'BR');
    assert.equal(userRegion('Europe/Busingen').code, 'DE');
    assert.equal(userRegion('Asia/Calcutta').code, 'IN');
    assert.equal(userRegion('Australia/Eucla').code, 'AU');
    assert.equal(userRegion('Etc/GMT-8', null, 'en-SG, en-US').code, 'SG');
    assert.equal(userRegion('UTC', 'ja-JP', 'zh').code, 'JP');
    assert.equal(userRegion('UTC', 'en-US', 'zh-Hans-CN').code, null);
    assert.equal(userRegion(null, 'zh', 'en, en-US').code, null);
    assert.equal(userRegion('UTC', 'es-419', 'zh-Hant').code, null);
    assert.equal(userRegion('CET', null, null).code, null);
    assert.equal(userRegion('UTC', null, null).heading, lang ? 'Region unavailable' : '暂时无法判断地区');
    assert.equal(userRegion('UTC', 'en-US', 'zh-CN').heading, lang ? 'Conflicting regions' : '地区设置不一致');
  });

  test(prefix + 'time zone aliases, script, language order and offsets', () => {
    const { env, nav, options } = fixture();
    const { measure } = checker(env);
    for (const [zone, score] of [['Asia/Kashgar',26],['Asia/Macau',16],['Asia/Taipei',16],['Asia/Singapore',0],['UTC',0]]) {
      options.timeZone = zone;
      assert.equal(measure('zone').points, score);
    }
    for (const [list, score] of [
      [['zh'],20], [['zh-Hans-SG'],20], [['zh-TW','zh-CN'],10], [['zh-Hant'],10],
      [['en','zh-CN'],14], [['en','zh-HK'],8], [['zh-SG'],8], [['fr-CA'],0], [[],0]
    ]) {
      nav.languages = list;
      assert.equal(measure('language').points, score);
    }
    nav.language = 'zh-CN';
    assert.equal(measure('language').points, 20);
    options.locale = 'zh-Hant';
    assert.equal(measure('locale').points, 4);
    options.locale = 'ja';
    assert.equal(measure('locale').points, 0);
    env.Date = class { getTimezoneOffset() { return -345; } };
    assert.equal(measure('offset').value, 'UTC+05:45');
    assert.equal(measure('offset').points, 0);
  });
  test(prefix + 'font widths, WebGL vendors, cleanup and unavailable APIs', () => {
    const { env, ctx, gpu, nav } = fixture();
    const { measure } = checker(env);
    ctx.widths = { SimSun: 0.5 };
    assert.equal(measure('fonts').points, 0);
    ctx.widths = { PMingLiU: -0.51 };
    assert.equal(measure('fonts').points, 9);
    ctx.widths = { SimHei: 1, SimSun: 2, PMingLiU: 5 };
    assert.equal(measure('fonts').points, 15);
    ctx.widths = { SimHei: 1, SimSun: 2, KaiTi: 3, FangSong: 2 };
    assert.equal(measure('fonts').strength, 1);
    for (const [vendor, points] of [['HiSilicon',4],['Loongson',5],['AMD',1],['Apple',0]]) {
      gpu.vendor = vendor;
      assert.equal(measure('graphics').points, points);
    }
    gpu.restricted = true;
    assert.equal(measure('graphics').points, 1);
    gpu.restricted = false;
    gpu.getParameter = () => { throw Error('blocked'); };
    assert(measure('graphics').missing);
    assert.equal(gpu.released, 6);
    env.document.createElement = () => ({ getContext: () => null });
    delete nav.connection;
    for (const id of ['graphics','network','fonts']) {
      assert(measure(id).missing);
      assert.equal(measure(id).points, 0);
    }
    Object.defineProperty(nav, 'languages', { get() { throw Error('blocked'); } });
    assert(measure('language').missing);
    assert.equal(measure('zone').points, 26);
  });
  test(prefix + 'inferred platform, screen orientation, plug-ins and privacy preferences', () => {
    const { env, nav } = fixture();
    const { measure, total } = checker(env);
    nav.platform = 'Linux';
    nav.userAgent = 'Android';
    assert.equal(measure('emoji').strength, 0.35);
    nav.userAgent = '';
    assert.equal(measure('emoji').points, 3);
    nav.platform = 'MacIntel';
    assert.equal(measure('emoji').points, 1);
    assert.equal(measure('display').points, 2);
    env.screen = {width: 2160, height: 1440};
    assert.equal(measure('display').points, 2);
    env.screen = {width: 1920, height: 1080};
    assert.equal(measure('display').points, 0);
    nav.plugins.length = 0;
    assert.equal(measure('plugins').points, 1);
    nav.doNotTrack = '1';
    assert.equal(measure('privacy').strength, 0.2);
    // 0.6 and 0.6 give 2 points. Rounding the combined value would give 1.
    assert.equal(total([measure('privacy'), measure('network')]), 2);
    nav.globalPrivacyControl = true;
    assert.equal(measure('privacy').points, 0);
  });
}
