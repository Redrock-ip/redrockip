(() => {
  'use strict';
  const key = 'redrock-preview-journey-v1';
  const initial = () => ({ balanceCents: 2000, nextOrder: 1, orders: [] });
  const products = {
    dynamic: "회전형 가정용 프록시", mobile: "회전형 모바일 가정용 프록시", static: "고정 가정용 프록시", ai: "AI 전용 회선",
    live: "라이브 방송 전용 회선", datacenter: "데이터센터 프록시", 'static-daily': "일일 가정용 프록시",
    unlimited: "대역폭 요금제", short: "단기 가정용 프록시"
  };
  const serviceRoutes = {
    dynamic: 'proxy-generator', mobile: 'mobile-generator', static: 'static-proxies', ai: 'ai-dedicated-line',
    live: 'live-proxies', datacenter: 'datacenter-proxies', 'static-daily': 'static-daily-proxies',
    unlimited: 'unlimited-proxies', short: 'short-dynamic-proxies'
  };
  const money = cents => '$' + (cents / 100).toFixed(2);
  const gb = mb => (mb / 1000).toFixed(2) + ' GB';
  const isCount = n => Number.isSafeInteger(n) && n >= 0;

  function demoStore(storage, now = () => new Date()) {
    function read() {
      try {
        const state = JSON.parse(storage.getItem(key));
        if (state && isCount(state.balanceCents) && isCount(state.nextOrder) && state.nextOrder > 0 &&
            Array.isArray(state.orders) && state.orders.every(order => order && Object.hasOwn(products, order.productId) &&
              typeof order.id === 'string' && typeof order.createdAt === 'string' && isCount(order.costCents) &&
              isCount(order.quotaMB) && isCount(order.usedMB) && order.usedMB <= order.quotaMB && isCount(order.runs))) {
          return state;
        }
      } catch { /* The flow can still be browsed if local storage is unavailable. */ }
      return initial();
    }
    function save(state) {
      try {
        storage.setItem(key, JSON.stringify(state));
        return { ok: true, state };
      } catch {
        return { ok: false, reason: 'storage' };
      }
    }
    function purchase(productId, plan) {
      if (!Object.hasOwn(products, productId) || !plan || !Number.isFinite(plan.total) || plan.total <= 0) return { ok: false };
      const state = read();
      const costCents = Math.round(plan.total * 100);
      if (costCents > state.balanceCents) return { ok: false, reason: 'balance' };
      const traffic = productId === 'dynamic' || productId === 'mobile';
      const quotaMB = traffic ? Math.round(Number.parseFloat(plan.quantity.replaceAll(',', '')) * 1000) : 0;
      if (!isCount(quotaMB) || (traffic && !quotaMB)) return { ok: false };
      const order = {
        id: 'DEMO-' + String(state.nextOrder).padStart(4, '0'),
        productId, costCents, quotaMB, usedMB: 0, runs: 0,
        planId: plan.id, units: plan.units || 1, termHours: plan.durationOrder, country: plan.countryCode,
        createdAt: now().toISOString()
      };
      state.balanceCents -= costCents;
      state.nextOrder++;
      state.orders.push(order);
      return { ...save(state), order };
    }
    function recharge(amount) {
      const cents = Math.round(amount * 100);
      if (!isCount(cents) || cents < 1000 || cents > 200000) return { ok: false };
      const state = read();
      state.balanceCents += cents;
      return save(state);
    }
    function consume(id) {
      const state = read();
      const order = state.orders.find(item => item.id === id);
      if (!order || (order.quotaMB && order.usedMB >= order.quotaMB)) return { ok: false, reason: 'quota' };
      const increment = Math.min(500, order.quotaMB - order.usedMB);
      order.usedMB += increment;
      order.runs++;
      return { ...save(state), order, increment };
    }
    function reset() {
      return save(initial());
    }
    return { read, purchase, recharge, consume, reset };
  }

  if (typeof module === 'object' && module.exports) module.exports = { demoStore };
  if (typeof window === 'undefined') return;
  const query = new URLSearchParams(window.location.search);
  if (query.get('demo') !== '1') return;
  const main = document.querySelector('main[data-workspace-page]');
  if (!main || !['purchase','recharge','orders','usage'].includes(main.dataset.workspacePage)) return;
  const page = main.dataset.workspacePage;
  const prefix = '/ko';
  const store = demoStore({
    getItem: name => window.localStorage.getItem(name),
    setItem: (name, value) => window.localStorage.setItem(name, value)
  });
  const url = (route, params = {}) => {
    const search = new URLSearchParams({ demo: '1', ...params });
    return prefix + route + '?' + search;
  };
  const selectedPlan = () => {
    const current = new URLSearchParams(window.location.search);
    return Object.fromEntries(['tab','plan','quantity','promo'].filter(field => current.has(field)).map(field => [field,current.get(field)]));
  };
  const message = result => result.reason === 'storage'
    ? "귀하의 브라우저는 데모를 저장할 수 없습니다. 이 사이트에 대한 로컬 저장을 허용합니다."
    : "이 행동은 완료 될 수 없었다. 다시 선택하고 철회.";
  main.dataset.demo = 'active';

  for (const link of document.querySelectorAll('a[href]')) {
    const target = new URL(link.getAttribute('href'), window.location.href);
    if (target.origin === window.location.origin &&
        /\/dashboard\/(purchase|recharge|orders|usage)(?:\.html)?\/?$/.test(target.pathname)) {
      target.searchParams.set('demo', '1');
      link.href = target.pathname + target.search + target.hash;
    }
  }

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function link(label, href, className = 'workspace-secondary') {
    const anchor = node('a',label,className);
    anchor.href = href;
    return anchor;
  }
  const guide = node('section',null,'ws-panel demo-guide');
  guide.setAttribute('aria-label',"Walkthrough 구매하기");
  const guideTop = node('div',null,'demo-guide-top');
  const lead = node('div');
  lead.append(node('h2',"Walkthrough 구매하기"),
    node('p',"계획을 선택하려면 데모 잔액을 사용합니다. 주문 및 사용은이 브라우저에 남아 있습니다."));
  const balance = node('strong',"데모 잔액 " + money(store.read().balanceCents),'demo-balance');
  window.RedRockDemo = {
    ...store, url, selectedPlan, money, message,
    purchase(productId, plan) {
      const result = store.purchase(productId, plan);
      if (result.ok) balance.textContent = "데모 잔액 " + money(result.state.balanceCents);
      return result;
    }
  };
  guideTop.append(lead,balance);
  guide.append(guideTop);
  const steps = node('div',null,'demo-links');
  steps.append(link("브라우저 제품",prefix+'/products?demo=1#product-solutions'));
  for (const [stage, label] of [['purchase',"계획을 선택하기"],['orders',"주문 보기"],['usage',"사용량 보기"]]) {
    const action = link(label,url('/dashboard/'+stage));
    if (page === stage) action.setAttribute('aria-current','step');
    steps.append(action);
  }
  const rechargeLink = link("TOP-UP를 시뮬레이션",url('/dashboard/recharge',selectedPlan()));
  rechargeLink.addEventListener('click',() => {
    rechargeLink.href = url('/dashboard/recharge',selectedPlan());
  });
  steps.append(rechargeLink);
  guide.append(steps);
  const foot = node('div',null,'demo-links demo-guide-foot');
  const reset = node('button',"데모 레코드 재설정",'workspace-secondary');
  reset.type = 'button';
  const guideStatus = node('p',null,'demo-status');
  guideStatus.setAttribute('role','status');
  let refreshing = () => {};
  reset.addEventListener('click',() => {
    if (!window.confirm("명확한 데모 주문 및이 브라우저에서 사용하고 데모 잔액을 복원?")) return;
    const result = store.reset();
    if (result.ok) {
      balance.textContent = "데모 잔액 " + money(result.state.balanceCents);
      refreshing();
      guideStatus.textContent = "데모는 다시 설정되었습니다.";
    } else guideStatus.textContent = message(result);
  });
  const exit = link("데모 종료",prefix+'/dashboard/'+page);
  exit.addEventListener('click',() => {
    const params = new URLSearchParams(selectedPlan());
    if (params.size) exit.search = params.toString();
  });
  foot.append(exit,reset);
  guide.append(foot,guideStatus);

  if (page === 'orders' || page === 'usage') {
    for (const child of main.children) child.hidden = true;
    const section = node('section',null,'ws-panel demo-records');
    const title = node('h1',page === 'orders' ? "데모 주문" : "데모 사용");
    title.tabIndex = -1;
    const status = node('p',null,'demo-status');
    status.setAttribute('role','status');
    const content = node('div',null,'demo-record-list');
    section.append(title,content,status);
    main.append(section);
    let selectedOrder = query.get('order');
    refreshing = () => {
      const orders = [...store.read().orders].reverse();
      content.replaceChildren();
      if (!orders.length) {
        const empty = node('div',null,'ws-empty');
        empty.append(node('h3',"아직 데모 주문이 없습니다."),node('p',"그것의 순서와 사용을 볼 수있는 계획을 선택합니다."),
          link("계획을 선택하기",url('/dashboard/purchase'),'button'));
        content.append(empty);
        return;
      }

      if (page === 'orders') {
        for (const order of orders) {
          const card = node('article',null,'demo-record');
          const details = node('div');
          const shipDate = new Date(order.createdAt).toLocaleString(document.documentElement.lang);
          details.append(node('h2',products[order.productId]),
            node('p',order.id+' · '+shipDate),node('p',"Demo 구매 완료 · "+money(order.costCents)));
          if (/^[A-Z]{2}$/.test(order.country) && Number.isSafeInteger(order.termHours) && order.termHours > 0 && order.termHours % 24 === 0 && isCount(order.units)) {
            const language = document.documentElement.lang;
            const country = typeof Intl.DisplayNames === 'function'
              ? new Intl.DisplayNames([language], {type:'region'}).of(order.country) : order.country;
            const term = new Intl.NumberFormat(language,{style:'unit',unit:'day',unitDisplay:'long'}).format(order.termHours / 24);
            details.append(node('p',[country,term,order.units+' IP'].join(' · ')));
          }
          const actions = node('div',null,'demo-links');
          actions.append(link("설정을 예보하기",url('/dashboard/'+serviceRoutes[order.productId],{order:order.id})),
            link("보기 및 사용 시뮬레이션",url('/dashboard/usage',{order:order.id}),'button'));
          card.append(details,actions);
          content.append(card);
        }
        return;
      }

      const order = orders.find(item => item.id === selectedOrder) || orders[0];
      selectedOrder = order.id;
      const field = node('div',null,'ws-field');
      const label = node('label',"Demo 명령을 선택합니다.");
      label.htmlFor = 'demo-usage-order';
      const select = node('select');
      select.id = 'demo-usage-order';
      for (const item of orders) {
        const option = node('option',products[item.productId]+' · '+item.id);
        option.value = item.id;
        option.selected = item.id === selectedOrder;
        select.append(option);
      }
      select.addEventListener('change',() => {
        selectedOrder = select.value;
        status.textContent = '';
        refreshing();
        content.querySelector('select').focus();
      });
      field.append(label,select);
      content.append(field);
      const metrics = node('div',null,'demo-metrics');
      const metric = (label, value) => {
        const cell = node('div',null,'ws-kpi');
        cell.append(node('span',label),node('strong',value));
        return cell;
      };
      if (order.quotaMB) {
        metrics.append(metric("계획 지원",gb(order.quotaMB)),metric("사용된 데이터",gb(order.usedMB)),
          metric("데이터 남아있다",gb(order.quotaMB-order.usedMB)));
        const progress = node('progress');
        progress.max = order.quotaMB;
        progress.value = order.usedMB;
        progress.setAttribute('aria-label',"데이터 사용 진행");
        content.append(metrics,progress);
      } else {
        metrics.append(metric("시뮬레이션 연결",String(order.runs)));
        content.append(metrics);
      }
      const remaining = order.quotaMB - order.usedMB;
      const available = !order.quotaMB || remaining > 0;
      const usageAmount = Math.min(500, remaining);
      const actionLabel = order.quotaMB ? "시뮬레이션 "+usageAmount+' MB' : "연결을 시뮬레이션";
      const consume = node('button',available ? actionLabel : "Demo 허가가 사용되었습니다.",'button');
      consume.type = 'button';
      consume.disabled = !available;
      consume.addEventListener('click',() => {
        const result = store.consume(order.id);
        if (result.ok) {
          status.textContent = result.increment ? "데모 사용 기록 "+result.increment+' MB.' : "한 번의 시뮬레이션 연결을 기록했습니다.";
          refreshing();
          const next = content.querySelector('button');
          if (!next.disabled) next.focus();
          else title.focus();
        } else status.textContent = message(result);
      });
      const actions = node('div',null,'demo-links');
      actions.append(consume,link("주문으로 돌아가기",url('/dashboard/orders')));
      content.append(actions);
    };
    refreshing();
  }
  main.prepend(guide);
  window.addEventListener('pageshow',event => {
    if (!event.persisted) return;
    balance.textContent = "데모 잔액 " + money(store.read().balanceCents);
    refreshing();
  });
})();
