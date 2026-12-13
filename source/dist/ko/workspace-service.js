(() => {
  'use strict';
  const page = document.querySelector('main[data-workspace-page="service"]');
  if (!page) return;
  const mode = page.dataset.serviceMode;
  const product = page.dataset.serviceProduct;
  const $ = s => page.querySelector(s);
  const result = $('#service-result');
  const sample = $('#service-sample');
  const status = $('#service-status');
  const choice = id => $(id).value;
  const order = new URLSearchParams(window.location.search).get('order');
  if (order && /^DEMO-\d+$/.test(order)) {
    const usage = $('#service-usage');
    if (usage && !usage.getAttribute('href').startsWith('#')) {
      const target = new URL(usage.href);
      target.searchParams.set('order',order);
      usage.href = target.pathname + target.search;
    }
  }
  for (const field of page.querySelectorAll('[data-service-fields]')) {
    field.hidden = !field.dataset.serviceFields.split(' ').includes(mode);
  }

  function detail(label,value) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term,description);
    return row;
  }
  $('#service-form').addEventListener('submit',event => {
    event.preventDefault();
    const protocol = choice('#service-protocol');
    const port = protocol === 'socks5' ? 1080 : 8080;
    const orderType = mode === 'resources' ? choice('#service-resource') : '';
    const count = mode === 'batch' ? Number(choice('#service-quantity')) : 1;
    const lines = Array.from({length:count},(_,i) => {
      const host = mode === 'resources' ? '192.0.2.'+(10+Number(orderType)) : product+'-'+(i+1)+'.example.invalid';
      return protocol+'://'+host+':'+port;
    });
    const rows = [detail("예를 들어 지역",choice('#service-region')),detail("프로토콜",protocol.toUpperCase())];
    if (mode === 'generate' || mode === 'bandwidth') rows.push(detail("세션 모드",choice('#service-session')));
    if (mode === 'bandwidth') rows.push(detail("밴드 폭의 예",choice('#service-bandwidth')));
    if (mode === 'batch') rows.push(detail("예를 들어 양",String(count)));
    if (mode === 'resources') rows.push(detail("예제 자원",orderType === '1' ? "샘플 경로 01" : "예를 들면 경로 02"));
    $('#service-details').replaceChildren(...rows);
    sample.value = lines.join('\n');
    $('#service-empty').hidden = true;
    result.hidden = false;
    status.textContent = "연결 형식 예제가 업데이트되었습니다.";
  });

  $('#service-copy').addEventListener('click',async () => {
    try {
      await navigator.clipboard.writeText(sample.value);
      status.textContent = "복사된 예를 들어";
    } catch {
      sample.focus();
      sample.select();
      status.textContent = "샘플은 선택되고 복사 할 준비가되어 있습니다.";
    }
  });
})();
