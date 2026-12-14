(() => {
 'use strict';
 const page = document.querySelector('main[data-workspace-page="orders"]');
 if (!page) return;
 const $ = selector => page.querySelector(selector);
 const products = {
  dynamic: "회전형 가정용 프록시", static: "고정 가정용 프록시", mobile: "회전형 모바일 가정용 프록시", datacenter: "데이터센터 프록시",
  'static-daily': "일일 가정용 프록시", live: "라이브 방송 전용 회선", unlimited: "대역폭 요금제", short: "단기 가정용 프록시"
 };
 const orders = [
  { id: 'DEMO-20261118-1008', product: 'dynamic', specification: "5GB 데이터 패키지", cents: 800, status: 'paid', method: "잔액 ( 샘플 )", date: '2026-11-18', time: '14:32', location: "위치 및 세션은 선택한 구성에 따라" },
  { id: 'DEMO-20261117-1007', product: 'static', specification: "1 IP · 10 일", cents: 400, status: 'paid', method: "잔액 ( 샘플 )", date: '2026-11-17', time: '10:18', location: "메릴랜드, 미국" },
  { id: 'DEMO-20261117-1006', product: 'mobile', specification: "3GB 데이터 패키지", cents: 960, status: 'unpaid', method: "아직 지불하지 않음", date: '2026-11-17', time: '09:06', location: "네트워크 유형 및 위치는 선택한 구성에 따라" },
  { id: 'DEMO-20261116-1005', product: 'datacenter', specification: "1 IP · 30 일", cents: 55, status: 'paid', method: "샘플 (Sample )", date: '2026-11-16', time: '16:42', location: "스페인" },
  { id: 'DEMO-20261115-1004', product: 'static-daily', specification: "10 IPs · 1 일", cents: 500, status: 'unpaid', method: "아직 지불하지 않음", date: '2026-11-15', time: '11:25', location: 'US' },
  { id: 'DEMO-20261114-1003', product: 'live', specification: "1 IP · 10 일", cents: 2400, status: 'paid', method: "샘플 (Sample )", date: '2026-11-14', time: '15:04', location: "말레이시아" },
  { id: 'DEMO-20261113-1002', product: 'unlimited', specification: "200m 밴드 폭 층 · 1 시간", cents: 1500, status: 'unpaid', method: "아직 지불하지 않음", date: '2026-11-13', time: '08:50', location: "위치 및 키는 선택한 구성을 따르십시오." },
  { id: 'DEMO-20261112-1001', product: 'short', specification: "60 IP", cents: 600, status: 'paid', method: "잔액 ( 샘플 )", date: '2026-11-12', time: '13:12', location: "유효성은 생성된 기록을 따릅니다." }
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
   const state = make('td'); state.append(make('span', order.status === 'paid' ? "결제 완료" : "미결제", 'ws-record-badge' + (order.status === 'unpaid' ? ' is-unpaid' : '')));
   const time = make('td'); time.append(make('span', order.date), make('small', order.time));
   const action = make('td'), button = make('button', "자세한 내용 보기", 'ws-record-detail-button');
   button.type = 'button'; button.setAttribute('aria-label', `View details for sample order ${order.id}`);
   button.addEventListener('click', () => openDetails(order, button)); action.append(button);
   row.append(name, amount, state, make('td', order.method), time, action); body.append(row);
  });
  $('#records-table-wrap').hidden = rows.length === 0;
  $('#records-empty').hidden = rows.length > 0;
  $('#records-empty-title').textContent = sample ? "일치하는 샘플 주문이 없습니다" : "주문 데이터가 연결되어 있지 않습니다.";
  $('#records-empty-description').textContent = sample ? "다른 키워드를 시도하거나 필터를 다시 설정합니다." : "실제 주문 및 지불 상태를 보려면 원래 다이어트에 로그인하십시오.";
  $('#records-count').textContent = sample ? `Sample orders: ${rows.length}` : "실제 주문 데이터를 기다리는";
  $('#records-page').textContent = sample && rows.length ? `${pageNumber} / ${pages}` : '—';
  prev.disabled = !sample || pageNumber <= 1; next.disabled = !sample || pageNumber >= pages;
  $('#records-total-count').textContent = sample ? String(rows.length) : '—';
  $('#records-paid-count').textContent = sample ? String(rows.filter(order => order.status === 'paid').length) : '—';
  $('#records-unpaid-count').textContent = sample ? String(rows.filter(order => order.status === 'unpaid').length) : '—';
  $('#records-total-amount').textContent = sample ? money(rows.reduce((sum, order) => sum + order.cents, 0)) : '—';
  $('#records-filter-status').textContent = !sample ? "계정이 분리되었습니다. 계정 명령은 요청되지 않았습니다." : from.value && to.value && from.value > to.value ? "시작 날짜는 끝 날짜를 초과하지 않아야합니다. 일정 범위를 조정합니다." : `Sample orders matching the current filters: ${rows.length}.`;
 }
 function updateMode() {
  mode.setAttribute('aria-pressed', String(sample)); mode.textContent = sample ? "분리된 상태를 표시합니다." : "샘플 데이터 보기";
  $('#records-mode-note').textContent = sample ? "샘플 데이터 · 실제 계정이 아닙니다. 이 명령은 필터와 세부 사항을 표시합니다; 실제 명령은 읽거나 만들어지지 않았습니다." : "계정 데이터가 연결되지 않습니다. 실제 주문, 지불 상태 및 주문 세부 사항을 원본 다스크보드에서 확인합니다.";
  $('#records-source-label').textContent = sample ? "샘플 주문" : "분리된";
  [search,status,product,from,to,$('#records-reset')].forEach(control => { control.disabled = !sample; });
  pageNumber = 1; render();
 }
 function openDetails(order, trigger) {
  if (!sample || typeof dialog.showModal !== 'function') return;
  selected = order; opener = trigger; backdropStart = false;
  $('#records-detail-status').textContent = '';
  const fields = [
   ["주문 ID", order.id], ["제품", products[order.product]], ["계획 구성", order.specification],
   ["위치 / 노트", order.location], ["주문 금액", money(order.cents)], ["지불 상태", order.status === 'paid' ? "결제 완료" : "미결제"],
   ["지불 방법", order.method], ['Created', order.date + ' ' + order.time], ["데이터 출처", "인터페이스 샘플, 실제 거래 없음"]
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
  try { if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(selected.id); $('#records-detail-status').textContent = "샘플 주문 ID 복사."; }
  catch { $('#records-detail-status').textContent = `Copy the sample order ID manually: ${selected.id}`; }
 });
 updateMode();
})();
