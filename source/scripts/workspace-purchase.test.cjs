const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const snapshot = require('../data/purchase-plans.json').products;

for (const locale of ['', 'en', 'zh-hant', 'ja', 'ko', 'fr', 'de']) {
  const root = join(__dirname, '..', 'dist', locale);
  const page = readFileSync(join(root, 'dashboard/purchase.html'), 'utf8');
  const {products, readSelection} = require(join(root, 'workspace-purchase.js'));
  const {demoStore} = require(join(root, 'workspace-demo.js'));
  const lang = locale || 'zh-CN';

  test(lang + ' expanded catalogue retains all plan IDs, prices, terms and availability', () => {
    for (const [id, source] of Object.entries(snapshot)) {
      // The published snapshot lists AI plans alongside static residential plans.
      const plans = products.filter(p => p.id === id || (id === 'static' && p.id === 'ai'))
        .flatMap(p => p.plans);
      const byId = (a, b) => a[0].localeCompare(b[0]);
      assert.deepEqual(
        plans.map(p => [p.id, p.total, p.durationOrder, p.soldOut]).sort(byId),
        source.map(p => [p.id, p.total, p.days * 24 || p.hours || 0, p.soldOut]).sort(byId),
        id
      );
    }
  });

  test(lang + ' purchase tabs match the sidebar and select the correct product', () => {
    const tabs = [...page.matchAll(/data-purchase-tab="([^"]+)"/g)].map(m => m[1]);
    const iconIds = markup => [...markup.matchAll(/data-icon="([^"]+)"/g)].map(m => m[1]);
    const sidebar = page.match(/<nav class="workspace-nav"[^]*?<\/details>/)[0];
    const tablist = page.match(/<div class="ws-purchase-tabs"[^]*?<\/div>/)[0];
    assert.deepEqual(iconIds(tablist), iconIds(sidebar));
    assert.deepEqual(tabs, ['dynamic','mobile','static','ai','live','datacenter','static-daily','unlimited','short']);
    assert.deepEqual(products.map(p => p.id), tabs);
    for (const tab of tabs) {
      const {product, plan} = readSelection('?tab=' + tab);
      assert.equal(product.id, tab);
      assert.ok(plan && !plan.soldOut);
    }
  });

  test(lang + ' AI line supports static IP quantities and preview orders', () => {
    const {product, plan, quantity} = readSelection('?tab=ai&quantity=3');
    assert.equal(product.id, 'ai');
    assert.equal(plan.countryCode, 'US');
    assert.equal(plan.durationOrder, 30 * 24);
    assert.equal(plan.total, 9);
    assert.deepEqual(product.plans.map(item => [item.durationOrder / 24, item.total]),
      [[30,9], [60,17.1], [120,33.48], [360,97.2]]);
    for (const item of product.plans) {
      const selection = readSelection('?tab=static&plan=' + item.id + '&quantity=2');
      assert.equal(selection.product.id, 'ai');
      assert.equal(selection.plan.id, item.id);
      assert.equal(selection.quantity, 2);
      assert.ok(!products.find(p => p.id === 'static').plans.some(p => p.id === item.id));
    }
    assert.equal(quantity, 3);
    for (const n of [0, 1, 25, 105]) {
      assert.equal(readSelection('?tab=ai&quantity=' + n).quantity, readSelection('?tab=static&quantity=' + n).quantity);
    }
    let data;
    const store = demoStore({getItem: () => data, setItem: (_, value) => { data = value; }});
    assert.ok(store.purchase(product.id, plan).ok);
    assert.equal(store.read().orders[0].productId, 'ai');
    assert.equal(store.read().orders[0].costCents, 900);
  });
}
