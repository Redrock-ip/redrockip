(() => {
  'use strict';
  const $ = name => document.getElementById('cdk-' + name);
  const tabs = [...document.querySelectorAll('.cdk-tabs [role=tab]')];
  const product = $('product'), amount = $('amount'), count = $('count');
  const names = new Map([...product.options].map(item => [item.value, item.text]));
  const number = new Intl.NumberFormat(document.documentElement.lang, { maximumSignificantDigits: 12 });
  const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });
  const units = (value, type) => number.format(value) + ' ' + (type === 'short' ? 'IPs' : 'GB');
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
    $('status').textContent = message + (inMemory ? ' ' + "저장소가 사용할 수 없습니다. refreshing은 이러한 데모 레코드를 청소합니다." : '');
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
    $('unit-label').textContent = short ? "IPs 코드" : "코드당 용량(GB)";
    $('quota-note').textContent = short ? "코드 당 5~10,000 IPs" : "코드 당 최소 1GB";
    preview();
  }
  product.addEventListener('change', changeProduct);
  amount.addEventListener('input', preview);
  count.addEventListener('input', preview);
  changeProduct();

  $('form').addEventListener('submit', event => {
    event.preventDefault();
    if (!preview()) return notify("코드 수와 코드 수를 확인하십시오.");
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
    notify("생성한 데모 코드 · {count}개".replace('{count}', batch.length));
  });

  $('redeem').addEventListener('submit', event => {
    event.preventDefault();
    const key = $('code').value.trim().toUpperCase();
    const record = records.find(row => row.key === key);
    $('code').value = '';
    if (!record) return notify("데모 코드를 찾을 수 없습니다. 실제 CDK는 공식 사이트에서 등록하세요.");
    if (record.used) return notify("이미 사용한 데모 코드입니다.");
    record.used = Date.now();
    save();
    showTab('used', true);
    notify("데모에서 {quota}를 등록했습니다. 실제 계정 한도는 변동되지 않습니다.".replace('{quota}', units(record.amount, record.product)));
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
    $('state-label').textContent = used ? "사용자" : "상태";
    $('date-label').textContent = used ? "사용 일시" : "생성 일시";
    $('empty').hidden = !!matches.length;
    $('empty').textContent = query ? "코드와 일치하지 않습니다." : used ? "코드는 아직 구제되지 않았습니다." : "당신의 코드는 당신이 그들을 생성 한 후에 여기에 나타납니다.";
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
      cell(used ? sampleEmail : row.used ? "사용됨" : "미사용");
      cell(date.format(used ? row.used : row.created));
      const controls = cell('');
      controls.append(action("복사", async () => {
        try {
          await navigator.clipboard.writeText(row.key);
          notify("데모 코드 복사");
        } catch {
          const selection = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(key);
          selection.removeAllRanges();
          selection.addRange(range);
          notify("데모 코드 선택. 수동으로 복사합니다.");
        }
      }));
      if (!row.used) controls.append(action("등록", () => {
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
    notify("데모 레코드가 새롭게 정리되었습니다.");
  });
})();
