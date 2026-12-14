(() => {
  'use strict';
  const $ = id => document.getElementById('ai-' + id);
  const labels = Object.fromEntries(Array.from($('labels').content.children, node => [node.dataset.key, node.textContent]));
  const product = document.getElementById('main').dataset.serviceProduct;
  const datacenter = product === 'datacenter';
  const selected = new Set();
  const term = Number($('plans').dataset.days);
  const price = Number($('plans').dataset.price);
  const day = 86400000;
  const pageSize = 10;
  const money = cents => '$' + (cents / 100).toFixed(2);
  const fragment = name => $(name).content.firstElementChild.cloneNode(true);
  const notify = message => { $('status').textContent = message; };
  const region = item => (document.documentElement.lang.startsWith('zh') && item.ispLocationCn) || item.ispLocation || '—';
  const typeName = item => Array.from($('type').options).find(opt => opt.value === String(item.ispType))?.text || '—';
  const expires = item => {
    const date = new Date(item.expireTime);
    if (!Number.isFinite(date.getTime())) return '—';
    const two = value => String(value).padStart(2, '0');
    return date.getFullYear() + '-' + two(date.getMonth()+1) + '-' + two(date.getDate()) +
      ' ' + two(date.getHours()) + ':' + two(date.getMinutes()) + ':' + two(date.getSeconds());
  };
  function stateOf(item) {
    if (item.status) return item.status;
    const remaining = Date.parse(item.expireTime) - Date.now();
    return remaining <= 0 ? 'exp' : remaining <= (term === 1 ? .5 : 3)*day ? 'expiringsoon' : 'valid';
  }

  // Inject window.redrockProxyProviders[product] before this script to use an authenticated
  // adapter. list() returns all authorized lines with the fields below. Optional
  // methods: saveRemark(id, text), devices(id), changeDevice(id, deviceId,
  // action), requestRenewal(id), requestBatchRenewal(ids). Live checkout
  // stays with the provider, including pricing and supported durations.
  // Only the isolated, documentation-range fixtures are saved in the browser.
  function demoProvider() {
    const key = 'redrock-' + product + '-lines-demo-v1';
    const base = {ai: 11, static: 31, live: 51, 'static-daily': 71, datacenter: 91}[product];
    const countries = datacenter ? ['ES', 'CA', 'US'] : ['US', 'US'];
    const names = new Intl.DisplayNames([document.documentElement.lang], {type:'region'});
    let data;
    try { data = JSON.parse(sessionStorage.getItem(key)); } catch {}
    if (!Array.isArray(data?.rows) || !Number.isInteger(data?.cents)) {
      data = {cents: Math.max(2000, price), rows: countries.map((country,i) => ({
        id: product.toUpperCase() + '-0' + (i+1), country, ispType: i,
        expireTime: new Date(Date.now() + (i === 2 ? -1 : i ? Math.min(term/2, 2) : term)*day).toISOString(),
        outIp: '198.51.100.' + (base+i),
        ip: '192.0.2.' + (base+i) + ':8080:demo:sample' + (i+1),
        directIp: '203.0.113.' + (base+10+i) + ':8080:demo:sample' + (i+1),
        remark: '', devices: i ? [] : [{id:'192.0.2.101', banned:false}, {id:'192.0.2.102', banned:false}]
      }))};
    }
    const persist = () => { try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {} };
    const find = id => data.rows.find(item => item.id === id);
    persist();
    return {
      list: () => data.rows.map(item => ({...item, ispLocation: datacenter ? names.of(item.country) : labels.us})),
      saveRemark(id, text) { find(id).remark = text; persist(); },
      devices: id => find(id).devices,
      changeDevice(id, deviceId, action) {
        const item = find(id);
        if (action === 'ban') item.devices.find(d => d.id === deviceId).banned = true;
        else item.devices = item.devices.filter(d => d.id !== deviceId);
        persist();
      },
      balance: () => data.cents,
      simulateRenew(ids, days, cost, method) {
        const now = Date.now();
        if (method === 'balance') data.cents -= cost;
        for (const id of ids) {
          const item = find(id);
          item.expireTime = new Date(Math.max(now, Date.parse(item.expireTime)) + days*day).toISOString();
        }
        persist();
      }
    };
  }
  const adapter = window.redrockProxyProviders?.[product] || (product === 'ai' && window.redrockAIProxies);
  const demo = !adapter;
  const provider = adapter || demoProvider();
  $('proxy-ip-preview').hidden = !demo;
  let records = [], matches = [], page = 1;
  let filters = {term:'', type:'all', state:'all'};

  async function copy(span) {
    try {
      await navigator.clipboard.writeText(span.textContent);
      notify(labels.copied);
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(span);
      notify(labels.select);
    }
  }

  // Every proxy list uses the same picker, anchored to the chosen address.
  const qrPanel = $('qr'), qrCode = $('code');
  const qrButtons = Array.from(qrPanel.querySelectorAll('[role=tab]'));
  const clashIndex = qrButtons.indexOf(document.getElementById('qr-clash'));
  let qrAnchor = null, qrFormats = [], qrIndex = 0;

  function placePanel() {
    const target = qrAnchor.getBoundingClientRect();
    const w = qrPanel.offsetWidth, h = qrPanel.offsetHeight;
    const width = document.documentElement.clientWidth || innerWidth;
    const height = document.documentElement.clientHeight || innerHeight;
    const gap = 4, pad = 16;
    const above = target.top - gap - pad, below = height - target.bottom - gap - pad;
    const top = above >= h || above > below;
    const x = target.left + (target.width - w) / 2;
    const y = top ? target.top - gap - h : target.bottom + gap;
    qrPanel.style.left = Math.max(pad, Math.min(x, width - w - pad)) + 'px';
    qrPanel.style.top = Math.max(pad, Math.min(y, height - h - pad)) + 'px';
    qrPanel.dataset.side = top ? 'top' : 'bottom';
  }
  function closeQR() {
    if (!qrAnchor) return;
    qrAnchor.setAttribute('aria-expanded', 'false');
    qrPanel.hidePopover?.();
    qrPanel.hidden = true;
    qrAnchor = null;
    qrFormats = [];
    qrCode.replaceChildren();
    qrCode.removeAttribute('data-clash');
    qrPanel.setAttribute('aria-labelledby', 'ai-qr-title');
  }
  function followAnchor() {
    if (!qrAnchor) return;
    const rect = qrAnchor.getBoundingClientRect(), clip = $('scroll').getBoundingClientRect();
    if (!qrAnchor.isConnected || rect.bottom <= 0 || rect.top >= innerHeight ||
        rect.right <= Math.max(0, clip.left) || rect.left >= Math.min(innerWidth, clip.right)) return closeQR();
    placePanel();
  }
  document.addEventListener('scroll', followAnchor, true);
  window.addEventListener('resize', followAnchor);
  if (window.ResizeObserver) new ResizeObserver(followAnchor).observe(qrPanel);
  function outside(event) {
    if (qrAnchor && !qrPanel.contains(event.target) && !qrAnchor.contains(event.target)) closeQR();
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('click', outside, true);
  document.addEventListener('focusin', outside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !qrAnchor) return;
    event.preventDefault();
    const anchor = qrAnchor;
    closeQR();
    anchor.focus({preventScroll:true});
  });

  async function showClash(selection) {
    const view = fragment('clash');
    const download = view.querySelector('[data-download]');
    const copyConfig = view.querySelector('[data-copy-config]');
    const status = view.querySelector('[role=status]');
    const access = selection.key === 'directIp' ? labels.gateway : labels.original;
    view.querySelector('[data-access]').textContent = [access, selection.region].join(' · ');
    qrCode.append(view);
    qrPanel.setAttribute('aria-labelledby', 'ai-clash-title');
    let clash, profile;
    try { clash = await import('/assets/clash-profile.js'); }
    catch { status.textContent = labels.failed; return; }
    if (!qrCode.contains(view)) return;
    try { profile = clash.createProfile(selection); }
    catch { status.textContent = labels.invalidNode; return; }
    view.querySelector('[data-protocol]').textContent = profile.protocol;
    download.disabled = copyConfig.disabled = false;
    download.addEventListener('click', () => {
      try {
        clash.downloadProfile(profile);
        status.textContent = labels.downloading;
      } catch { status.textContent = labels.failed; }
    });
    copyConfig.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(profile.serialize());
        status.textContent = labels.copied;
      } catch { status.textContent = labels.copyFailed; }
    });
  }

  // Encode locally, with no QR service requests or credentials in the URL bar.
  async function showQR(index) {
    qrIndex = index;
    qrButtons.forEach((button,i) => {
      button.hidden = !qrFormats[i];
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
    qrCode.setAttribute('aria-labelledby', qrButtons[index].id);
    const payload = qrFormats[index];
    qrCode.replaceChildren();
    qrCode.toggleAttribute('data-clash', index === clashIndex);
    if (index === clashIndex) return showClash(payload);
    qrPanel.setAttribute('aria-labelledby', 'ai-qr-title');
    try {
      const {default: qrcode} = await import('/assets/vendor/qrcode-generator.js');
      if (qrFormats[index] !== payload || qrIndex !== index) return;
      const code = qrcode(0, 'M');
      code.addData(payload);
      code.make();
      // Draw complete modules at high resolution. The white surround is in CSS.
      const size = code.getModuleCount(), unit = Math.ceil(400/size);
      const canvas = document.createElement('canvas');
      const name = qrButtons[index].textContent;
      canvas.setAttribute('aria-label', name + ' ' + $('qr-title').textContent);
      canvas.setAttribute('role','img');
      canvas.width = canvas.height = unit*size;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = '#000';
      for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
        if (code.isDark(y,x)) ctx.fillRect(x*unit,y*unit,unit,unit);
      }
      qrCode.replaceChildren(canvas);
    } catch {
      if (qrFormats[index] === payload && qrIndex === index) qrCode.textContent = labels.failed;
    }
  }
  qrButtons.forEach((button,i) => {
    button.addEventListener('click', () => showQR(i));
    button.addEventListener('keydown', event => {
      const available = qrButtons.filter(tab => !tab.hidden);
      const count = available.length, current = available.indexOf(button);
      const next = {ArrowLeft:(current+count-1)%count, ArrowRight:(current+1)%count, Home:0, End:count-1}[event.key];
      if (next == null) return;
      event.preventDefault();
      available[next].focus({preventScroll:true});
      showQR(qrButtons.indexOf(available[next]));
    });
  });
  function bindQR(button, formats) {
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',qrPanel.id);
    button.addEventListener('click', () => {
      if (qrAnchor === button) return closeQR();
      closeQR();
      qrAnchor = button;
      qrFormats = formats;
      const index = formats.findIndex(Boolean);
      showQR(index);
      button.setAttribute('aria-expanded', 'true');
      qrPanel.hidden = false;
      qrPanel.showPopover?.();
      placePanel();
      qrButtons[index].focus({preventScroll:true});
    });
  }

  function qrLinks(value, location) {
    const [host,port,user,...rest] = value.split(':');
    const secret = rest.join(':');
    if (!host || !user || !secret || !/^\d+$/.test(port) || +port<1 || +port>65535) return null;
    const tag = encodeURIComponent(location + '-' + host + ':' + port);
    const credentials = user + ':' + secret + '@' + host + ':' + port;
    const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(credentials)));
    return [
      'socks://' + encoded + '?obfs=none&remarks=' + tag + '&group=REDROCK',
      'socks5://' + encodeURIComponent(user) + ':' + encodeURIComponent(secret) + '@' + host + ':' + port + '#' + tag,
      'socks://' + encoded + '#' + tag
    ];
  }
  function addressText(value) {
    if (!value || typeof value === 'string') return value;
    return [value.server || value.host || value.ip, value.port].filter(Boolean).join(':');
  }
  function clientFormats(item, key, number) {
    // Preserve the expiry date in existing datacenter QR labels.
    const location = datacenter ? region(item) + '-' + expires(item).slice(0,10) : region(item);
    const value = item[key];
    const formats = (typeof value === 'string' && qrLinks(value, location)) || [];
    if (value && key !== 'outIp') {
      formats[clashIndex] = {
        item, key, number, region:region(item),
        product:document.querySelector('#main h1').textContent.trim()
      };
    }
    return formats;
  }
  function address(cell, item, key, number) {
    const value = addressText(item[key]);
    if (!value) { cell.textContent = '—'; return; }
    const box = fragment('address'), span = box.querySelector('span');
    box.dataset.address = key;
    span.textContent = value;
    box.querySelector('.ai-copy').addEventListener('click', () => copy(span));
    cell.append(box);
    const formats = clientFormats(item,key,number), qr = box.querySelector('.ai-qr');
    if (formats.length) bindQR(qr,formats);
    else qr.remove();
  }

  function editNote(button, item) {
    const form = fragment('edit'), input = form.querySelector('input');
    const cancel = () => { form.replaceWith(button); button.focus(); };
    input.value = item.remark || '';
    form.querySelector('[type=button]').addEventListener('click', cancel);
    input.addEventListener('keydown', event => { if (event.key === 'Escape' && !input.disabled) cancel(); });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      for (const control of form.elements) control.disabled = true;
      try {
        await provider.saveRemark(item.id, input.value.trim());
        item.remark = input.value.trim();
        filter();
        notify(labels.saved);
      } catch {
        for (const control of form.elements) control.disabled = false;
        notify(labels.failed);
      }
    });
    button.replaceWith(form);
    input.focus();
  }
  const visibleRows = () => matches.slice((page-1)*pageSize,page*pageSize);
  function updateSelection() {
    const current = visibleRows();
    const count = current.filter(item => selected.has(item.id)).length;
    const all = document.getElementById('dc-all');
    all.checked = count > 0 && count === current.length;
    all.indeterminate = count > 0 && !all.checked;
    document.getElementById('dc-count').textContent = '(' + selected.size + ')';
    const batch = document.getElementById('dc-batch');
    batch.hidden = !selected.size;
    batch.disabled = !demo && !provider.requestBatchRenewal;
  }
  if (datacenter) {
    document.getElementById('dc-all').addEventListener('change', event => {
      for (const item of visibleRows()) {
        if (event.target.checked) selected.add(item.id);
        else selected.delete(item.id);
      }
      render();
    });
    document.getElementById('dc-batch').addEventListener('click', async event => {
      const items = matches.filter(item => selected.has(item.id));
      if (!items.length) return;
      if (demo) return openRenew(items, true);
      const button = event.currentTarget;
      button.disabled = true;
      try { await provider.requestBatchRenewal(items.map(item => item.id)); await load(); }
      catch { notify(labels.failed); }
      finally { button.disabled = false; }
    });
  }
  function datacenterFields(row, item, number) {
    const select = row.querySelector('.dc-select');
    select.checked = selected.has(item.id);
    select.setAttribute('aria-label', select.getAttribute('aria-label') + ' ' + String(item.ip || item.id).split(':')[0]);
    select.addEventListener('change', () => {
      if (select.checked) selected.add(item.id);
      else selected.delete(item.id);
      updateSelection();
    });
    row.cells[1].textContent = region(item);
    address(row.cells[3],item,'ip',number);
  }
  function makeRow(item, index) {
    const row = fragment('row'), cells = row.cells;
    const number = (page-1)*pageSize + index + 1;
    if (datacenter) datacenterFields(row,item,number);
    else {
      cells[0].textContent = region(item);
      cells[1].textContent = typeName(item);
      ['outIp', 'ip', 'directIp'].forEach((key,i) => address(cells[i+3],item,key,number));
      const devices = row.querySelector('[data-devices]');
      devices.disabled = !provider.devices;
      devices.addEventListener('click', () => openDevices(item));
    }
    const time = row.querySelector('time');
    time.textContent = expires(item);
    time.dataset.state = stateOf(item);
    time.title = Array.from($('state').options).find(opt => opt.value === time.dataset.state)?.text || '';
    if (time.textContent !== '—') time.dateTime = new Date(item.expireTime).toISOString();
    const note = row.querySelector('.ai-note');
    note.textContent = item.remark || '—';
    note.disabled = !provider.saveRemark;
    note.addEventListener('click', () => editNote(note,item));
    const renew = row.querySelector('[data-renew]');
    renew.disabled = !demo && !provider.requestRenewal;
    renew.addEventListener('click', async () => {
      if (demo) return openRenew([item], false);
      renew.disabled = true;
      try { await provider.requestRenewal(item.id); await load(); }
      catch { notify(labels.failed); }
      finally { renew.disabled = false; }
    });
    return row;
  }
  function render() {
    closeQR();
    const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.max(1, Math.min(totalPages, page));
    $('rows').replaceChildren(...visibleRows().map(makeRow));
    if (datacenter) updateSelection();
    $('proxy-ip-count').textContent = matches.length;
    $('empty').hidden = matches.length !== 0;
    $('scroll').hidden = $('export').disabled = !matches.length;
    $('pages').hidden = totalPages <= 1;
    $('page').textContent = page + ' / ' + totalPages;
    $('prev').disabled = page === 1;
    $('next').disabled = page === totalPages;
  }
  function filter() {
    const {term,type,state} = filters;
    selected.clear();
    matches = records.filter(item =>
      (type === 'all' || String(item.ispType) === type) &&
      (state === 'all' || stateOf(item) === state) &&
      (datacenter ? [item.ip,item.remark] : [item.outIp,item.ip,item.directIp,item.remark]).some(value => String(value || '').toLowerCase().includes(term))
    );
    render();
  }
  async function load(refresh=false) {
    $('refresh').disabled = $('export').disabled = true;
    $('list').setAttribute('aria-busy','true');
    notify('');
    try {
      const lines = await provider.list();
      if (!Array.isArray(lines)) throw new TypeError();
      records = lines;
      filter();
      if (refresh) notify(labels.refreshed);
    } catch {
      records = [];
      filter();
      $('empty').hidden = true;
      $('proxy-ip-count').textContent = '—';
      notify(labels.failed);
    } finally {
      $('list').removeAttribute('aria-busy');
      $('refresh').disabled = false;
      $('loading').hidden = true;
    }
  }
  $('refresh').addEventListener('click', () => load(true));
  $('filters').addEventListener('submit', event => {
    event.preventDefault();
    filters = {term:$('keyword').value.trim().toLowerCase(), type:$('type')?.value || 'all', state:$('state').value};
    page = 1;
    notify('');
    filter();
  });
  $('prev').addEventListener('click', () => { page--; render(); });
  $('next').addEventListener('click', () => { page++; render(); });
  $('export').addEventListener('click', () => {
    const columns = Array.from($('scroll').querySelectorAll('th'), th => th.textContent);
    const header = columns.slice(datacenter ? 1 : 0, -1);
    const lines = matches.map(row => datacenter ? [region(row),expires(row),row.ip,row.remark] :
      [region(row), typeName(row), expires(row), row.outIp, row.ip, row.directIp, row.remark]);
    const quote = value => {
      const text = String(value ?? '');
      return '"' + (/^\s*[=+@-]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"';
    };
    const csv = [header,...lines].map(line => line.map(quote).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.download = document.getElementById('main').dataset.workspacePage + '.csv';
    link.href = URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  for (const button of document.querySelectorAll('#main .ai-close, #main .ai-cancel')) {
    button.addEventListener('click', () => {
      button.closest('dialog').close();
    });
  }
  const lineName = item => [region(item),item.outIp,demo && $('proxy-ip-preview').textContent].filter(Boolean).join(' · ');
  function choose(buttons, selected) {
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
  }
  const deviceTabs = Array.from($('devices')?.querySelectorAll('.ai-options button') || []);
  let activeLine, deviceTab, deviceRequest = 0;
  function openDevices(item) {
    activeLine = item;
    $('devices').querySelector('.ai-which').textContent = lineName(item);
    $('devices').showModal();
    deviceList(0);
  }
  deviceTabs.forEach((button,i) => button.addEventListener('click', () => deviceList(i)));
  function actionButton(name, handle) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = labels[name];
    button.className = 'ws-button';
    button.addEventListener('click', handle);
    return button;
  }
  function deviceRow(device) {
    const row = document.createElement('div'), actions = document.createElement('div');
    row.className = 'ai-device';
    actions.className = 'ai-actions';
    row.append(device.name || device.id, actions);
    if (!provider.changeDevice) return row;
    const line = activeLine;
    function confirmAction(action) {
      const confirm = actionButton('confirm', async () => {
        confirm.disabled = true;
        try {
          await provider.changeDevice(line.id,device.id,action);
          if (activeLine === line) deviceList(deviceTab);
        } catch {
          confirm.disabled = false;
          $('devices').querySelector('[role=status]').textContent = labels.failed;
        }
      });
      confirm.classList.add('primary');
      actions.replaceChildren(labels[action] + '?', actionButton('cancel', buttons), confirm);
      confirm.focus();
    }
    function buttons() {
      actions.replaceChildren(...(device.banned ? ['unban'] : ['remove','ban']).map(name =>
        actionButton(name, () => confirmAction(name))));
    }
    buttons();
    return row;
  }
  async function deviceList(index) {
    const request = ++deviceRequest;
    deviceTab = index;
    choose(deviceTabs,index);
    const list = $('device-list'), status = $('devices').querySelector('[role=status]');
    list.replaceChildren();
    status.textContent = $('loading').textContent;
    try {
      const all = await provider.devices(activeLine.id);
      if (request !== deviceRequest) return;
      const devices = all.filter(d => Boolean(d.banned) === Boolean(index));
      list.classList.toggle('ws-empty', !devices.length);
      if (devices.length) list.replaceChildren(...devices.map(deviceRow));
      else list.textContent = index ? labels.noBans : labels.none;
      status.textContent = '';
    } catch { if (request === deviceRequest) status.textContent = labels.failed; }
  }

  const plans = $('plans');
  if (product === 'static-daily') {
    for (const el of plans.querySelectorAll('label[for="ai-promo"], .ai-promo, #ai-discount')) el.hidden = true;
  }
  const promoHint = $('discount').textContent, terms = $('terms').textContent;
  let renewal, cost;
  const singleTitle = $('renew-title').textContent, singlePlan = plans.querySelector('legend').textContent;
  function openRenew(items, batch) {
    renewal = items.map(item => item.id);
    $('renew-title').textContent = batch ? labels.batch : singleTitle;
    plans.querySelector('legend').textContent = batch ? labels.days : singlePlan;
    $('renew').querySelector('.ai-which').textContent = batch ?
      labels.selected.replace('{count}',items.length) :
      datacenter ? [region(items[0]), items[0].ip?.split(':')[0], $('proxy-ip-preview').textContent].join(' · ') : lineName(items[0]);
    plans.reset();
    updateCost(false);
    $('renew').showModal();
  }
  function updateCost(apply) {
    const valid = product !== 'static-daily' && apply && $('promo').value.trim().toUpperCase() === 'REDROCK10';
    const unitPrice = datacenter ? Number(plans.querySelector('[name=plan]:checked').dataset.cents) : price;
    const total = unitPrice * renewal.length;
    cost = valid ? Math.round(total*0.9) : total;
    $('discount').textContent = apply ? (valid ? labels.valid : labels.invalid) : promoHint;
    $('total').textContent = money(cost);
    $('balance').textContent = money(provider.balance());
    checkBalance();
  }
  function checkBalance() {
    const insufficient = plans.elements.payment.value === 'balance' && provider.balance() < cost;
    $('terms').textContent = insufficient ? labels.funds : terms;
    plans.querySelector('[type=submit]').disabled = insufficient;
    return !insufficient;
  }
  $('promo').addEventListener('input', () => updateCost(false));
  $('promo').addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); updateCost(true); }
  });
  $('apply').addEventListener('click', () => updateCost(true));
  plans.addEventListener('change', event => {
    if (event.target.name === 'plan') updateCost(false);
    else checkBalance();
  });
  plans.addEventListener('submit', event => {
    event.preventDefault();
    if (!demo || !renewal || !checkBalance()) return;
    const days = datacenter ? Number(plans.elements.plan.value) : term;
    provider.simulateRenew(renewal, days, cost, plans.elements.payment.value);
    renewal = null;
    $('renew').close();
    load().then(() => notify(days === 90 ? labels.extended : labels.renewed));
  });
  load();
})();
