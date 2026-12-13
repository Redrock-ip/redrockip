(() => {
  'use strict';
  const $ = name => document.getElementById('setup-' + name);
  const product = document.getElementById('main').dataset.serviceProduct;
  const short = product === 'short';
  const text = Object.fromEntries(Array.from($('text').content.children, el => [el.dataset.key, el.textContent]));
  const locale = document.documentElement.lang;
  const regions = new Intl.DisplayNames([locale], {type:'region'});
  const formatHour = new Intl.NumberFormat(locale, {style:'unit',unit:'hour',unitDisplay:'short'});
  const stamp = new Intl.DateTimeFormat(locale, {dateStyle:'medium', timeStyle:'short'});
  const hour = 3600000;
  const money = cents => '$' + (cents/100).toFixed(2);
  const title = $('title').textContent;
  const store = 'redrock-setup-demo-' + product + '-v1';
  const provider = window.redrockProxyProviders?.[product];
  const release = window.RedRockRelease;
  const hasKeys = !short && release?.has?.('loadUnlimitedKeys');
  const demo = !provider && !hasKeys;
  const pageSize = 10;
  const selected = new Set();
  let current = 1, keyword = '', status = 'all', output = '', rows = [], matches = [], visible = [];
  let sample, checkout;
  // The demo uses reserved addresses and non-routable domains. It never sends
  // keys, connection strings or redemption codes to an external service.
  function readSample() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(store));
      if (Array.isArray(saved?.rows)) return saved;
    } catch {}
    if (short) return {rows:[], remaining:60, sequence:0};
    return {cents:2000, rows:[0,1].map(i => ({
      id:i ? 'sample-past' : 'sample-current',
      label:'DEMO-UNLIMITED-0'+(i+1), bandwidth:200, hours:1, priceCents:1500,
      order:'DEMO-000'+(i+1), created:Date.now()-hour*(i ? 25 : .15),
      expires:Date.now()+hour*(i ? -24 : .85)
    }))};
  }
  function saveSample() {
    try { sessionStorage.setItem(store, JSON.stringify(sample)); } catch {}
  }
  if (demo) {
    sample = readSample();
    saveSample();
  }
  $('demo').hidden = !demo;
  const node = (tag, content, className) => {
    const el = document.createElement(tag);
    if (content != null) el.textContent = content;
    if (className) el.className = className;
    return el;
  };
  const asTime = value => {
    const date = new Date(value);
    if (!Number.isFinite(date.valueOf())) return node('span','—');
    const el = node('time',stamp.format(date));
    el.dateTime = date.toISOString();
    el.title = date.toLocaleString(locale);
    return el;
  };
  function cell(row, ...items) {
    const td = row.insertCell();
    td.append(...items);
    return td;
  }
  async function copy(value, message) {
    try {
      await navigator.clipboard.writeText(value);
      message.textContent = text.copied;
    } catch {
      const area = node('textarea');
      area.value = value;
      area.readOnly = true;
      message.replaceChildren(text.manual,area);
      area.focus();
      area.select();
    }
  }
  function line(value, message) {
    const box = node('div',null,'setup-line');
    const button = $('clipboard').content.firstElementChild.cloneNode(true);
    button.addEventListener('click',()=>copy(value,message));
    box.append(node('code',value),button);
    return box;
  }
  function download(data, filename, type) {
    const el = node('a');
    el.href = URL.createObjectURL(new Blob([data],{type}));
    el.download = filename;
    el.click();
    setTimeout(()=>URL.revokeObjectURL(el.href),1000);
  }

  // Configuration form and results
  const states = {
    US:['California','Florida','Illinois','Indiana','Maryland','New York','Texas','Virginia','Washington'],
    CA:['Alberta','British Columbia','Ontario','Québec'], GB:['England','Scotland','Wales'],
    DE:['Bayern','Berlin','Hessen'], FR:['Île-de-France','Normandie'], JP:['Osaka','Tokyo'],
    AU:['New South Wales','Queensland','Victoria'], BR:['Rio de Janeiro','São Paulo'],
    KR:['Seoul','Busan'], SG:['Singapore'], NL:['Noord-Holland','Zuid-Holland'], IT:['Lazio','Lombardia']
  };
  const countries = short ? Object.keys(states) :
    'US CA GB DE FR JP AU BR KR SG NL IT AT AR BE CH CL CO CZ DK ES FI GR HK HU ID IE IL IN MX MY NO NZ PE PH PL PT RO SE TH TR TW UA VN ZA'.split(' ');
  for (const code of countries) $('country').add(new Option(regions.of(code),code));
  if (short) $('country').addEventListener('change', () => {
    const list = states[$('country').value] || [];
    $('state').length = 1;
    for (const state of list) $('state').add(new Option(state,state));
    $('state').disabled = !list.length;
    $('state').value = '';
  });

  function generated(values, api) {
    output = values.join('\n');
    $('empty').hidden = Boolean(output);
    $('results').hidden = !output || api;
    $('actions').hidden = !output;
    $('feedback').replaceChildren();
    $('title').textContent = api ? 'API URL' : title;
    if (!short) {
      $('url').hidden = !api;
      $('url').value = api ? output : '';
    }
    $('results').replaceChildren(...(api ? [] : values.map(v => line(v,$('feedback')))));
    $('results').scrollTop = 0;
  }
  function generateShort({quantity,country,state}) {
    const start = Date.now();
    const batch = Array.from({length:quantity},(_,i)=>{
      const index = sample.sequence++;
      const ip = ['192.0.2.','198.51.100.','203.0.113.'][Math.floor(index/250)%3] + (index%250+1);
      return {ip, country, state:state || states[country][i%states[country].length],
        isp:'Example ISP', asn:'AS64496', proxy:ip+':8080:demo:sample'+(index+1),
        created:start, expires:start+24*hour};
    });
    sample.remaining -= quantity;
    sample.rows.unshift(...batch);
    saveSample();
    return batch.map(item => item.proxy);
  }
  function generateUnlimited(options) {
    const {country,protocol,quantity,sticky,format,keyId,api} = options;
    if (api) {
      const url = new URL('https://api.example.invalid/unlimited');
      url.search = new URLSearchParams({key:keyId,country,protocol,quantity,sticky,format});
      return [url.href];
    }
    const host = 'gateway.example.invalid:' + (protocol === 'http' ? '8080' : '1080');
    const token = Date.now().toString(36);
    return Array.from({length:quantity},(_,i) => {
      const login = ['demo',keyId,country,sticky,token,i+1].join('-') + ':sample';
      return [host+':'+login, login+'@'+host, login+':'+host][format];
    });
  }
  $('form').addEventListener('submit',async event => {
    event.preventDefault();
    const api = event.submitter?.value === 'api';
    const quantity = $('count').valueAsNumber;
    const country = $('country').value;
    if (!$('form').reportValidity()) return;
    if (short && quantity > Number($('quota').textContent)) {
      $('status').textContent = text.quota;
      return;
    }
    if (!short && !rows.some(row => row.id === $('key').value && isActive(row))) {
      updateKeyOptions();
      $('status').textContent = $('unavailable').textContent;
      return;
    }
    const options = short ? {quantity,country,state:$('state').value} : {
      quantity,country,api,keyId:$('key').value,protocol:$('protocol').value,
      sticky:$('sticky').value,format:$('format').value
    };
    $('status').textContent = '';
    setFormEnabled(false);
    try {
      const values = demo ? (short ? generateShort(options) : generateUnlimited(options))
        : await provider.generate(options);
      if (!Array.isArray(values) || !values.length) throw new Error();
      generated(values,api);
      if (short) {
        keyword = $('query').value = '';
        current = 1;
        await refresh();
      }
    } catch { $('status').textContent = text.error; }
    finally { setFormEnabled(true); }
  });
  function setFormEnabled(enabled) {
    const ready = enabled && (demo || provider?.generate) && (short || Boolean($('key').value));
    for (const button of $('form').querySelectorAll('button[type=submit]')) button.disabled = !ready;
  }
  $('copy').addEventListener('click',()=>copy(output,$('feedback')));
  $('download')?.addEventListener('click',()=>download(output,'unlimited.txt','text/plain;charset=utf-8'));

  // Shared list navigation
  function isActive(item) { return new Date(item.expires).valueOf() > Date.now(); }
  function shortRow(item) {
    const row = node('tr');
    cell(row,item.ip);
    cell(row,node('div',item.state||'—'),node('small',regions.of(item.country),'setup-table-muted'));
    cell(row,node('div',item.isp||'—'),node('small',item.asn,'setup-table-muted'));
    cell(row,line(item.proxy,$('history-status')));
    cell(row,asTime(item.created));
    cell(row,asTime(item.expires));
    return row;
  }
  function keyRow(item) {
    const row = node('tr');
    const checkbox = node('input');
    checkbox.type = 'checkbox';
    checkbox.setAttribute('aria-label',text.select + ' ' + item.label);
    checkbox.checked = selected.has(item.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selected.add(item.id); else selected.delete(item.id);
      syncSelection();
    });
    cell(row,checkbox);
    cell(row,line(item.label,$('history-status')));
    cell(row,item.bandwidth ? item.bandwidth+'M' : '—');
    cell(row,item.hours ? formatHour.format(item.hours) : '—');
    cell(row,asTime(item.expires));
    const badge = node('span',isActive(item) ? text.valid : text.expired,'ws-badge');
    badge.dataset.valid = String(isActive(item));
    cell(row,badge);
    cell(row,item.order||'—');
    cell(row,asTime(item.created));
    const renew = node('button',text.renew,'ws-button');
    renew.type = 'button';
    renew.disabled = !demo && !provider?.requestRenewal;
    renew.addEventListener('click',()=>openRenew([item]));
    cell(row,renew);
    return row;
  }
  function syncSelection() {
    const checked = visible.filter(item=>selected.has(item.id)).length;
    $('all').checked = checked > 0 && checked === visible.length;
    $('all').indeterminate = checked > 0 && checked < visible.length;
    $('renew').disabled = !selected.size || (!demo && !provider?.requestRenewal);
    $('selected').textContent = selected.size ? '(' + selected.size + ')' : '';
  }
  function render() {
    matches = rows.filter(item => short ? item.ip.includes(keyword) :
      (item.label + ' ' + (item.order || '')).toLowerCase().includes(keyword) &&
      (status === 'all' || isActive(item) === (status === 'valid')));
    const last = Math.max(1,Math.ceil(matches.length/pageSize));
    current = Math.max(1,Math.min(current,last));
    visible = matches.slice((current-1)*pageSize,current*pageSize);
    $('rows').replaceChildren(...visible.map(short ? shortRow : keyRow));
    $('inventory').hidden = !matches.length;
    $('no-rows').hidden = Boolean(matches.length);
    $('pagination').hidden = last <= 1;
    $('page').textContent = current+' / '+last;
    $('prev').disabled = current === 1;
    $('next').disabled = current === last;
    if (short) $('csv').disabled = $('xlsx').disabled = !matches.length;
    else syncSelection();
  }
  $('search').addEventListener('submit',event=>{
    event.preventDefault();
    keyword = $('query').value.trim().toLowerCase();
    status = $('filter')?.value || 'all';
    current = 1;
    selected.clear();
    $('history-status').replaceChildren();
    render();
  });
  $('prev').addEventListener('click',()=>{ current--; render(); });
  $('next').addEventListener('click',()=>{ current++; render(); });
  $('refresh').addEventListener('click',()=>refresh(true));

  function updateKeyOptions() {
    const menu = $('key'), usage = document.getElementById('traffic-key');
    const old = menu.value, history = usage.value;
    menu.replaceChildren();
    usage.length = 1;
    for (const item of rows) {
      if (isActive(item)) menu.add(new Option(item.label + (item.bandwidth ? ' · '+item.bandwidth+'M' : ''),item.id));
      usage.add(new Option(item.label,item.id));
    }
    if (rows.some(item=>item.id === old && isActive(item))) menu.value = old;
    if (rows.some(item=>item.id === history)) usage.value = history;
    usage.disabled = !rows.length;
    menu.disabled = !menu.length;
    showKey();
  }
  function showKey() {
    const item = rows.find(item=>item.id === $('key').value);
    $('current').parentNode.hidden = $('expires').parentNode.hidden = !item;
    $('unavailable').hidden = Boolean(item);
    if (item) {
      $('current').textContent = item.label;
      $('expires').textContent = stamp.format(new Date(item.expires));
    }
    setFormEnabled(true);
  }
  let generation = 0;
  async function refresh(explicit=false) {
    const id = ++generation;
    $('refresh').disabled = true;
    try {
      const data = demo ? sample : provider ? await provider.list() : await release.call('loadUnlimitedKeys',{});
      if (generation !== id) return;
      rows = Array.isArray(data.rows) ? data.rows : data.keys.map(key => ({
        ...key, id:String(key.id), created:key.purchasedAt, expires:key.expiresAt
      }));
      if (short) $('quota').textContent = data.remaining;
      else updateKeyOptions();
      selected.clear();
      render();
      if (explicit) $('history-status').textContent = text.refresh;
      return true;
    } catch {
      if (generation !== id) return;
      $('history-status').textContent = $('status').textContent = text.error;
      return false;
    } finally { if (generation === id) $('refresh').disabled = false; }
  }

  // Short-term quota and history. Only consume demo codes issued in this tab.
  function redeemSample(code) {
    const key = 'redrock-cdk-demo-v1';
    const issued = JSON.parse(sessionStorage.getItem(key) || '[]');
    const record = issued.find(item=>item.key === code && item.product === 'short' && !item.used);
    if (!record || !Number.isSafeInteger(record.amount) || record.amount < 5 || record.amount > 10000) return false;
    record.used = Date.now();
    sessionStorage.setItem(key,JSON.stringify(issued));
    sample.remaining += record.amount;
    saveSample();
    return true;
  }
  async function exportHistory(excel) {
    $('export').open = false;
    const header = Array.from($('inventory').querySelectorAll('th'), th=>th.textContent);
    const table = [header,...matches.map(item=>[
      item.ip, [regions.of(item.country),item.state].filter(Boolean).join(' / '),
      [item.isp,item.asn].filter(Boolean).join(' '), item.proxy,
      stamp.format(new Date(item.created)),stamp.format(new Date(item.expires))
    ])];
    try {
      if (excel) {
        const {sheet} = await import('/export-sheet.js');
        download(sheet(table),'short-ips.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      } else {
        const quote = value => '"' + (/^\s*[+@=-]/.test(value) ? "'" : '') + String(value).replaceAll('"','""') + '"';
        const csv = table.map(row=>row.map(quote).join(',')).join('\r\n');
        download('\ufeff'+csv,'short-ips.csv','text/csv;charset=utf-8');
      }
    } catch { $('history-status').textContent = text.error; }
  }
  function initShort() {
    $('redeem').disabled = !demo && !provider?.redeem;
    $('redeem').addEventListener('click',()=>{
      $('claim-status').textContent = '';
      $('code').value = '';
      $('cdk').showModal();
      $('code').focus();
    });
    $('claim').addEventListener('submit',async event=>{
      event.preventDefault();
      const code = $('code').value.trim().toUpperCase();
      const button = $('claim').querySelector('[type=submit]');
      button.disabled = true;
      try {
        const ok = demo ? redeemSample(code) : await provider.redeem(code);
        if (!ok) { $('claim-status').textContent = text.invalid; return; }
        $('cdk').close();
        if (await refresh()) $('status').textContent = text.redeemed;
      } catch { $('claim-status').textContent = text.error; }
      finally { button.disabled = false; }
    });
    $('csv').addEventListener('click',()=>exportHistory(false));
    $('xlsx').addEventListener('click',()=>exportHistory(true));
    document.addEventListener('click',e=>{ if (!$('export').contains(e.target)) $('export').open = false; });
    $('export').addEventListener('keydown',e=>{
      if (e.key === 'Escape') { $('export').open = false; $('export').querySelector('summary').focus(); }
    });
  }

  // Unlimited KEY renewal: production checkout stays in the product adapter.
  async function openRenew(items) {
    if (!items.length) return;
    if (!demo) {
      try { await provider.requestRenewal(items.map(item=>item.id)); await refresh(); }
      catch { $('history-status').textContent = text.error; }
      return;
    }
    const cost = items.reduce((sum,item)=>sum + item.priceCents,0);
    checkout = {items,cost};
    $('keys-count').textContent = items.length;
    $('duration').textContent = formatHour.format(items.reduce((sum,item)=>sum + item.hours,0));
    $('bill').replaceChildren(...items.map(item=>{
      const div = node('div');
      div.append(node('span',item.label+' · '+item.bandwidth+'M · +'+formatHour.format(item.hours)),
        node('strong',money(item.priceCents)));
      return div;
    }));
    $('balance').textContent = money(sample.cents);
    $('total').textContent = money(cost);
    $('payment').reset();
    checkBalance();
    $('checkout').showModal();
  }
  function checkBalance() {
    const low = $('payment').elements.method.value === 'balance' && checkout.cost > sample.cents;
    $('warning').hidden = !low;
    $('payment').querySelector('[type=submit]').disabled = low;
    return !low;
  }
  function initUnlimited() {
    $('key').addEventListener('change',()=>{ showKey(); generated([],false); });
    $('all').addEventListener('change',()=>{
      for (const item of visible) {
        if ($('all').checked) selected.add(item.id); else selected.delete(item.id);
      }
      render();
    });
    $('renew').addEventListener('click',()=>openRenew(rows.filter(item=>selected.has(item.id))));
    $('payment').addEventListener('change',checkBalance);
    $('payment').addEventListener('submit',async event=>{
      event.preventDefault();
      if (!demo || !checkout || !checkBalance()) return;
      if ($('payment').elements.method.value === 'balance') sample.cents -= checkout.cost;
      for (const key of checkout.items) {
        key.expires = Math.max(key.expires,Date.now()) + key.hours*hour;
      }
      saveSample();
      checkout = null;
      $('checkout').close();
      if (await refresh()) $('history-status').textContent = text.renewed;
    });
  }
  const cancel = document.querySelector('#main .setup-cancel');
  cancel.addEventListener('click',()=>cancel.closest('dialog').close());
  if (short) initShort(); else initUnlimited();
  setFormEnabled(false);
  refresh().then(ok=>setFormEnabled(ok));
})();
