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
  const title = $('title').textContent;
  const provider = window.redrockProxyProviders?.[product];
  const release = window.RedRockRelease;
  const hasKeys = !short && release?.has?.('loadUnlimitedKeys');
  const pageSize = 10;
  const selected = new Set();
  let current = 1, keyword = '', status = 'all', output = '', rows = [], matches = [], visible = [];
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
      const values = await provider.generate(options);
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
    const ready = enabled && provider?.generate && (short || Boolean($('key').value));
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
    renew.disabled = !provider?.requestRenewal;
    renew.addEventListener('click',()=>openRenew([item]));
    cell(row,renew);
    return row;
  }
  function syncSelection() {
    const checked = visible.filter(item=>selected.has(item.id)).length;
    $('all').checked = checked > 0 && checked === visible.length;
    $('all').indeterminate = checked > 0 && checked < visible.length;
    $('renew').disabled = !selected.size || (!provider?.requestRenewal);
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
      const data = provider ? await provider.list() : hasKeys ? await release.call('loadUnlimitedKeys',{}) : {rows:[],remaining:'—'};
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
    $('redeem').disabled = !provider?.redeem;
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
        const ok = await provider.redeem(code);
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
    try { await provider.requestRenewal(items.map(item=>item.id)); await refresh(); }
    catch { $('history-status').textContent = text.error; }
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
  }
  const cancel = document.querySelector('#main .setup-cancel');
  cancel?.addEventListener('click',()=>cancel.closest('dialog').close());
  if (short) initShort(); else initUnlimited();
  setFormEnabled(false);
  refresh().then(ok=>setFormEnabled(ok));
})();
