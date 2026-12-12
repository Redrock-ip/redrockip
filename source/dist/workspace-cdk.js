(() => {
  'use strict';
  const $ = name => document.getElementById('cdk-' + name);
  const tabs = [...document.querySelectorAll('.cdk-tabs [role=tab]')];
  const product = $('product'), amount = $('amount'), count = $('count');
  const names = new Map([...product.options].map(item => [item.value, item.text]));
  const number = new Intl.NumberFormat(document.documentElement.lang, { maximumSignificantDigits: 12 });
  const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });
  const units = (value, type) => number.format(value) + ' ' + (type === 'short' ? '条 IP' : 'GB');
  const sampleEmail = 'demo@example.com';
  const pageSize = 10;
  let page = 1;
  let active = 'generate';

  // No account or API calls. Only locally issued demo codes can enter this store.
  const store = 'redrock-cdk-demo-v1';
  function read() {
    try {
      const data = JSON.parse(sessionStorage.getItem(store));
      if (Array.isArray(data)) return data.filter(row => row &&
        /^DEMO-[A-F0-9]{4}-[A-F0-9]{4}$/.test(row.key) && names.has(row.product) &&
        Number.isFinite(row.amount) && row.amount > 0 && Number.isFinite(new Date(row.created).getTime()) &&
        (row.used === null || Number.isFinite(new Date(row.used).getTime())));
    } catch { /* Storage may be blocked. */ }
    return [];
  }
  let records = read();
  let inMemory = false;
  function save() {
    try { sessionStorage.setItem(store, JSON.stringify(records)); }
    catch { inMemory = true; }
  }
  function notify(message) {
    $('status').textContent = message + (inMemory ? ' ' + '浏览器未允许存储，刷新后演示记录将丢失。' : '');
  }

  function showTab(key, focus = false) {
    const current = $('tab-' + key);
    active = key;
    for (const tab of tabs) {
      tab.tabIndex = tab === current ? 0 : -1;
      tab.setAttribute('aria-selected', String(tab === current));
    }
    const panel = document.getElementById(current.getAttribute('aria-controls'));
    for (const section of document.querySelectorAll('.ws-cdk [role=tabpanel]')) section.hidden = section !== panel;
    panel.setAttribute('aria-labelledby', current.id);
    $('status').textContent = '';
    $('filter').value = '';
    page = 1;
    if (key === 'list' || key === 'used') renderList();
    if (key !== 'apply') $('code').value = '';
    if (focus) current.focus();
  }
  tabs.forEach((tab, index) => {
    const select = target => showTab(target.id.slice('cdk-tab-'.length), true);
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(tabs[(target + tabs.length) % tabs.length]);
    });
  });

  function preview() {
    const perCode = amount.valueAsNumber, quantity = count.valueAsNumber;
    const valid = amount.validity.valid && count.validity.valid && Number.isFinite(perCode * quantity);
    $('preview-product').textContent = names.get(product.value);
    $('preview-quota').textContent = valid ? units(perCode, product.value) + ' × ' + quantity : '—';
    $('total').textContent = valid ? units(perCode * quantity, product.value) : '—';
    return valid;
  }
  function changeProduct() {
    const short = product.value === 'short';
    amount.min = short ? '5' : '1';
    amount.step = short ? '1' : 'any';
    if (short) amount.max = '10000';
    else amount.removeAttribute('max');
    amount.value = amount.min;
    $('unit-label').textContent = short ? '每码 IP 数量' : '每码流量（GB）';
    $('quota-note').textContent = short ? '每个 CDK 可含 5–10,000 条 IP' : '每个 CDK 至少 1 GB';
    preview();
  }
  product.addEventListener('change', changeProduct);
  amount.addEventListener('input', preview);
  count.addEventListener('input', preview);
  changeProduct();

  $('form').addEventListener('submit', event => {
    event.preventDefault();
    if (!preview()) return notify('请检查每码额度和生成数量。');
    const created = Date.now();
    const issued = new Set(records.map(row => row.key));
    const batch = Array.from({ length: count.valueAsNumber }, () => {
      let key;
      do {
        const parts = Array.from(crypto.getRandomValues(new Uint16Array(2)), n => n.toString(16).padStart(4, '0'));
        key = 'DEMO-' + parts.join('-').toUpperCase();
      } while (issued.has(key));
      issued.add(key);
      return { key, product: product.value, amount: amount.valueAsNumber, created, used: null };
    });
    records.unshift(...batch);
    save();
    showTab('list', true);
    notify('已生成 {count} 个演示码。'.replace('{count}', batch.length));
  });

  $('redeem').addEventListener('submit', event => {
    event.preventDefault();
    const key = $('code').value.trim().toUpperCase();
    const record = records.find(row => row.key === key);
    $('code').value = '';
    if (!record) return notify('未找到此演示码。真实 CDK 请在原站兑换。');
    if (record.used) return notify('该演示码已使用，请勿重复兑换。');
    record.used = Date.now();
    save();
    showTab('used', true);
    notify('已模拟兑换 {quota}，真实账户额度未改变。'.replace('{quota}', units(record.amount, record.product)));
  });

  function action(label, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
  }
  function renderList() {
    const used = active === 'used';
    const query = $('filter').value.trim().toLowerCase();
    const matches = records.filter(row => (!used || row.used) &&
      (row.key.toLowerCase().includes(query) || (row.used && sampleEmail.includes(query))));
    if (used) matches.sort((a, b) => b.used - a.used);
    const pages = Math.ceil(matches.length / pageSize);
    page = Math.max(1, Math.min(page, pages));
    $('state-label').textContent = used ? '使用者' : '状态';
    $('date-label').textContent = used ? '使用时间' : '创建时间';
    $('empty').hidden = !!matches.length;
    $('empty').textContent = query ? '没有匹配的记录。' : used ? '暂无已使用的 CDK。' : '暂无 CDK，生成后可在这里查看。';
    $('table').hidden = !matches.length;
    $('page').hidden = pages <= 1;
    $('position').textContent = page + ' / ' + pages;
    $('prev').disabled = page <= 1;
    $('next').disabled = page >= pages;
    const body = $('rows');
    body.replaceChildren();
    for (const row of matches.slice((page - 1) * pageSize, page * pageSize)) {
      const tr = body.insertRow();
      const cell = value => {
        const td = tr.insertCell();
        td.textContent = value;
        td.dataset.label = $('table').querySelectorAll('th')[td.cellIndex].textContent;
        return td;
      };
      const key = cell(row.key);
      cell(units(row.amount, row.product));
      cell(names.get(row.product));
      cell(used ? sampleEmail : row.used ? '已使用' : '未使用');
      cell(date.format(used ? row.used : row.created));
      const controls = cell('');
      controls.append(action('复制', async () => {
        try {
          await navigator.clipboard.writeText(row.key);
          notify('演示码已复制。');
        } catch {
          const selection = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(key);
          selection.removeAllRanges();
          selection.addRange(range);
          notify('已选中演示码，请手动复制。');
        }
      }));
      if (!row.used) controls.append(action('兑换', () => {
        showTab('apply');
        $('code').value = row.key;
        $('code').focus();
      }));
    }
  }
  $('filter').addEventListener('input', () => { page = 1; renderList(); });
  $('prev').addEventListener('click', () => { page--; renderList(); });
  $('next').addEventListener('click', () => { page++; renderList(); });
  $('refresh').addEventListener('click', () => {
    if (!inMemory) records = read();
    renderList();
    notify('演示记录已刷新。');
  });
})();
