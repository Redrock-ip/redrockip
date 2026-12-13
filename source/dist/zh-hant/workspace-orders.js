(() => {
 'use strict';
 const page = document.querySelector('main[data-workspace-page="orders"]');
 if (!page) return;
 const $ = selector => page.querySelector(selector);
 const products = {
  dynamic: '動態住宅代理', static: '靜態住宅代理', mobile: '動態行動住宅', datacenter: '資料中心代理',
  'static-daily': '靜態住宅日租', live: '直播專線', unlimited: '動態不限量', short: '短效住宅'
 };
 const orders = [
  { id: 'DEMO-20261118-1008', product: 'dynamic', specification: '5 GB 流量包', cents: 800, status: 'paid', method: '餘額（示例）', date: '2026-11-18', time: '14:32', location: '地區與會話按所選配置' },
  { id: 'DEMO-20261117-1007', product: 'static', specification: '1 IP · 10 天', cents: 400, status: 'paid', method: '餘額（示例）', date: '2026-11-17', time: '10:18', location: '美國馬里蘭州' },
  { id: 'DEMO-20261117-1006', product: 'mobile', specification: '3 GB 流量包', cents: 960, status: 'unpaid', method: '尚未付款', date: '2026-11-17', time: '09:06', location: '網路類型與地區按所選配置' },
  { id: 'DEMO-20261116-1005', product: 'datacenter', specification: '1 IP · 30 天', cents: 55, status: 'paid', method: 'USDT（示例）', date: '2026-11-16', time: '16:42', location: '西班牙' },
  { id: 'DEMO-20261115-1004', product: 'static-daily', specification: '10 IP · 1 天', cents: 500, status: 'unpaid', method: '尚未付款', date: '2026-11-15', time: '11:25', location: '美國' },
  { id: 'DEMO-20261114-1003', product: 'live', specification: '1 IP · 10 天', cents: 2400, status: 'paid', method: 'USDT（示例）', date: '2026-11-14', time: '15:04', location: '馬來西亞' },
  { id: 'DEMO-20261113-1002', product: 'unlimited', specification: '200M 頻寬檔位 · 1 小時', cents: 1500, status: 'unpaid', method: '尚未付款', date: '2026-11-13', time: '08:50', location: '地區與 KEY 按所選配置' },
  { id: 'DEMO-20261112-1001', product: 'short', specification: '60 IP 額度', cents: 600, status: 'paid', method: '餘額（示例）', date: '2026-11-12', time: '13:12', location: '有效期以生成記錄為準' }
 ];
 const search = $('#records-search'), status = $('#records-status'), product = $('#records-product');
 const from = $('#records-from'), to = $('#records-to'), mode = $('#records-mode');
 const prev = $('#records-prev'), next = $('#records-next'), body = $('#records-rows');
 const dialog = $('#records-dialog');
 const pageSize = 5;
 let sample = true, pageNumber = 1, selected = null, opener = null, backdropStart = false;
 const money = cents => '$' + (cents / 100).toFixed(2);
 const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim();
 function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
 }
 function filterOrders() {
  if (!sample || (from.value && to.value && from.value > to.value)) return [];
  const query = normalize(search.value);
  return orders.filter(order => (status.value === 'all' || order.status === status.value) &&
   (product.value === 'all' || order.product === product.value) &&
   (!from.value || order.date >= from.value) && (!to.value || order.date <= to.value) &&
   normalize(order.id + ' ' + products[order.product] + ' ' + order.specification).includes(query));
 }
 function render() {
  const rows = filterOrders();
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  pageNumber = Math.max(1, Math.min(pageNumber, pages));
  body.replaceChildren();
  rows.slice((pageNumber - 1) * pageSize, pageNumber * pageSize).forEach(order => {
   const row = make('tr'), name = make('td'), amount = make('td', money(order.cents), 'ws-record-money');
   name.append(make('strong', products[order.product]), make('small', order.id));
   const state = make('td'); state.append(make('span', order.status === 'paid' ? '已支付' : '未支付', 'ws-record-badge' + (order.status === 'unpaid' ? ' is-unpaid' : '')));
   const time = make('td'); time.append(make('span', order.date), make('small', order.time));
   const action = make('td'), button = make('button', '檢視詳情', 'ws-record-detail-button');
   button.type = 'button'; button.setAttribute('aria-label', `檢視示例訂單 ${order.id} 的詳情`);
   button.addEventListener('click', () => openDetails(order, button)); action.append(button);
   row.append(name, amount, state, make('td', order.method), time, action); body.append(row);
  });
  $('#records-table-wrap').hidden = rows.length === 0;
  $('#records-empty').hidden = rows.length > 0;
  $('#records-empty-title').textContent = sample ? '沒有匹配的示例訂單' : '訂單資料尚未接入';
  $('#records-empty-description').textContent = sample ? '試試其他關鍵詞，或重置篩選條件。' : '登入原站控制台後，可檢視真實訂單與付款狀態。';
  $('#records-count').textContent = sample ? `共 ${rows.length} 條示例訂單` : '等待真實訂單資料';
  $('#records-page').textContent = sample && rows.length ? `${pageNumber} / ${pages}` : '—';
  prev.disabled = !sample || pageNumber <= 1; next.disabled = !sample || pageNumber >= pages;
  $('#records-total-count').textContent = sample ? String(rows.length) : '—';
  $('#records-paid-count').textContent = sample ? String(rows.filter(order => order.status === 'paid').length) : '—';
  $('#records-unpaid-count').textContent = sample ? String(rows.filter(order => order.status === 'unpaid').length) : '—';
  $('#records-total-amount').textContent = sample ? money(rows.reduce((sum, order) => sum + order.cents, 0)) : '—';
  $('#records-filter-status').textContent = !sample ? '當前為未接入狀態，未查詢任何帳戶訂單。' : from.value && to.value && from.value > to.value ? '開始日期不能晚於結束日期，請調整日期範圍。' : `當前篩選匹配 ${rows.length} 條示例訂單。`;
 }
 function updateMode() {
  mode.setAttribute('aria-pressed', String(sample)); mode.textContent = sample ? '檢視未接入狀態' : '檢視示例資料';
  $('#records-mode-note').textContent = sample ? '示例資料 · 非真實帳戶。以下訂單僅用於展示篩選與詳情，未讀取或建立真實訂單。' : '未接入帳戶資料。真實訂單、付款狀態與訂單詳情，請前往原站控制台檢視。';
  $('#records-source-label').textContent = sample ? '示例訂單' : '未接入';
  [search,status,product,from,to,$('#records-reset')].forEach(control => { control.disabled = !sample; });
  pageNumber = 1; render();
 }
 function openDetails(order, trigger) {
  if (!sample || typeof dialog.showModal !== 'function') return;
  selected = order; opener = trigger; backdropStart = false;
  $('#records-detail-status').textContent = '';
  const fields = [
   ['訂單編號', order.id], ['產品', products[order.product]], ['套餐配置', order.specification],
   ['地區 / 說明', order.location], ['訂單金額', money(order.cents)], ['支付狀態', order.status === 'paid' ? '已支付' : '未支付'],
   ['支付方式', order.method], ['建立時間', order.date + ' ' + order.time], ['資料來源', '介面示例，非真實交易']
  ];
  const list = $('#records-detail-list'); list.replaceChildren();
  fields.forEach(([label, value]) => { const group = make('div'); group.append(make('dt', label), make('dd', value)); list.append(group); });
  dialog.showModal();
 }
 $('#records-filters').addEventListener('submit', event => event.preventDefault());
 [search,status,product,from,to].forEach(control => control.addEventListener(control === search ? 'input' : 'change', () => { pageNumber = 1; render(); }));
 $('#records-reset').addEventListener('click', () => { search.value = ''; status.value = 'all'; product.value = 'all'; from.value = ''; to.value = ''; pageNumber = 1; render(); search.focus(); });
 mode.addEventListener('click', () => { sample = !sample; if (dialog.open) dialog.close(); updateMode(); });
 prev.addEventListener('click', () => { pageNumber -= 1; render(); }); next.addEventListener('click', () => { pageNumber += 1; render(); });
 $('#records-dialog-close').addEventListener('click', () => dialog.close());
 const outside = event => { const box = dialog.getBoundingClientRect(); return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom; };
 dialog.addEventListener('pointerdown', event => { backdropStart = event.target === dialog && outside(event); });
 dialog.addEventListener('pointercancel', () => { backdropStart = false; });
 dialog.addEventListener('click', event => { if (backdropStart && event.target === dialog && outside(event)) dialog.close(); backdropStart = false; });
 dialog.addEventListener('close', () => { const trigger = opener; opener = null; if (trigger?.isConnected !== false) trigger?.focus({ preventScroll: true }); });
 $('#records-copy-id').addEventListener('click', async () => {
  if (!selected || !sample) return;
  try { if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(selected.id); $('#records-detail-status').textContent = '示例訂單號已複製。'; }
  catch { $('#records-detail-status').textContent = `請手動複製示例訂單號：${selected.id}`; }
 });
 updateMode();
})();
