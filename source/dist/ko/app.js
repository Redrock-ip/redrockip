(() => {
  'use strict';
  const root = document.documentElement;
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  const header = document.querySelector('header');
  const motionButton = document.querySelector('.motion-control');
  const motionLabel = document.querySelector('#motion-label');
  const motionIcon = document.querySelector('.motion-icon');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let storedMotion;
  try { storedMotion = localStorage.getItem('redrock-motion'); } catch { /* Storage may be unavailable. */ }
  let motionEnabled = storedMotion ? storedMotion === 'on' : !reducedMotion.matches;
  const activeAnimations = new Set();

  function applyMotion() {
    root.dataset.motion = motionEnabled ? 'on' : 'off';
    motionButton.setAttribute('aria-pressed', String(motionEnabled));
    motionButton.setAttribute('aria-label', motionEnabled ? "애니메이션 일시 정지" : "페이지 애니메이션 가능");
    motionLabel.textContent = motionEnabled ? "애니메이션 정지" : "애니메이션 재생";
    motionIcon.textContent = motionEnabled ? 'Ⅱ' : '▷';
    if (!motionEnabled) {
      activeAnimations.forEach(animation => animation.cancel());
      activeAnimations.clear();
    }
  }
  applyMotion();
  motionButton.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    storedMotion = motionEnabled ? 'on' : 'off';
    try { localStorage.setItem('redrock-motion', storedMotion); } catch { /* Keep session preference. */ }
    applyMotion();
  });
  reducedMotion.addEventListener('change', () => {
    if (storedMotion === null || storedMotion === undefined) {
      motionEnabled = !reducedMotion.matches;
      applyMotion();
    }
  });

  const dropdowns = [...document.querySelectorAll('.nav-dropdown')];
  function closeDropdown(detail) {
    if (typeof window.redrockCloseNavMenu === 'function') window.redrockCloseNavMenu(detail);
    else detail.open = false;
  }
  function closeDropdowns() { dropdowns.forEach(closeDropdown); }
  function closeMenu() {
    closeDropdowns();
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', "메뉴 열기");
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? "메뉴 닫기" : "메뉴 열기");
    nav.classList.toggle('open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const dropdown = dropdowns.find(detail => detail.open && !detail.dataset?.navClosing);
      if (dropdown) { closeDropdown(dropdown); dropdown.querySelector('summary').focus(); return; }
    }
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMenu();
    else if (!event.target.closest?.('.nav-dropdown')) closeDropdowns();
  });

  // One-shot reveals; observing continues while paused so switching motion back on never hides read content.
  const revealGroups = [
    ['.section-head', 0],
    ['.product', 90],
    ['.usecase-nav, .case-panel', 100],
    ['.guide>div, .guide li', 80],
    ['.faq details', 60],
    ['.contact>div', 100]
  ];
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealGroups.forEach(([selector, stagger]) => {
      document.querySelectorAll(selector).forEach((element, index) => {
        element.classList.add('reveal');
        element.style.setProperty('--reveal-delay', `${Math.min(index * stagger, 240)}ms`);
        revealObserver.observe(element);
      });
    });
  }
  root.classList.add('motion-ready');

  // Scroll progress and current section use a single animation frame per scroll update.
  const navLinks = [...nav.querySelectorAll('a')];
  const sections = navLinks.map(link => { const href = link.getAttribute('href'); return href?.startsWith('#') ? document.querySelector(href) : null; });
  let scrollQueued = false;
  function updateScroll() {
    const y = window.scrollY;
    const travel = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll', travel > 0 ? String(Math.min(1, Math.max(0, y / travel))) : '0');
    header.classList.toggle('is-scrolled', y > 12);
    let current = -1;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= 170) current = index;
    });
    navLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scrollQueued = false;
  }
  function queueScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1040) closeMenu();
    queueScroll();
  }, { passive: true });
  updateScroll();

  // Track the pointer locally, avoiding global mouse handlers and layout work on touch devices.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.product').forEach(element => {
      let frame = 0;
      let pointer = null;
      element.addEventListener('pointermove', event => {
        if (!motionEnabled) return;
        pointer = { x: event.clientX, y: event.clientY };
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          if (!motionEnabled || !pointer) return;
          const rect = element.getBoundingClientRect();
          const x = (pointer.x - rect.left) / rect.width;
          const y = (pointer.y - rect.top) / rect.height;
          element.style.setProperty('--pointer-x', `${x * 100}%`);
          element.style.setProperty('--pointer-y', `${y * 100}%`);
        });
      }, { passive: true });
      element.addEventListener('pointerleave', () => {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        pointer = null;
      });
    });
  }

  function animateContent(element) {
    if (!motionEnabled || !element.animate) return;
    const animation = element.animate([
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    activeAnimations.add(animation);
    animation.onfinish = () => activeAnimations.delete(animation);
    animation.oncancel = () => activeAnimations.delete(animation);
  }
  const cases = [
    ["시장 조사","지역별 시장을<br>비교하세요","공공 제품 정보 및 가격을 허용된 액세스 규칙 내에서 각 지역에 따라 관찰하여 시장 연구를 통보하십시오.",["지역 선택","공개 페이지 방문","결과 검토"]],
    ["AD 검증","광고가 어떻게 나타나는지 보세요.<br>다양한 지역에서","선택한 네트워크 환경에서 광고 및 착륙 페이지를 볼 수 있으며 지역 배달 및 페이지 경험을 확인할 수 있습니다.",["목표 지역 선택","Ad Delivery 리뷰","착륙 페이지 확인"]],
    ["검색 관찰","검색 결과를 참조하십시오.<br>지역적 차이를 이해한다.","지역에 걸쳐 공개 검색 결과를 검토하고 브랜드 시야, 순위 및 연구 내용의 변화를 추적합니다.",["지역 선택","검색 결과 보기","변화 비교"]],
    ["응용 테스트","사용자 경험 테스트<br>네트워크에 걸쳐","다양한 네트워크 접속 지점를 통해 웹 사이트 및 앱을 테스트하여 지역 호환성 및 액세스 문제를 확인합니다.",["테스트 환경 선택","허가된 테스트를 실행","문제를 기록하고 조사하기"]]
  ];
  const tabs = [...document.querySelectorAll('[data-case]')];
  const panel = document.querySelector('#case-panel');
  function selectCase(index) {
    if (tabs[index].getAttribute('aria-selected') === 'true') return;
    tabs.forEach((tab, tabIndex) => {
      tab.setAttribute('aria-selected', String(index === tabIndex));
      tab.setAttribute('tabindex', index === tabIndex ? '0' : '-1');
    });
    const content = cases[index];
    document.querySelector('#case-tag').textContent = content[0];
    document.querySelector('#case-title').innerHTML = content[1];
    document.querySelector('#case-desc').textContent = content[2];
    document.querySelector('#case-flow').innerHTML = content[3].join(' <b>→</b> ');
    panel.setAttribute('aria-labelledby', tabs[index].id);
    activeAnimations.forEach(animation => animation.cancel());
    [...panel.children].forEach(animateContent);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectCase(index));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      selectCase(next);
    });
  });
  document.querySelectorAll('.faq details').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (detail.open) animateContent(detail.querySelector('p'));
    });
  });
  document.querySelectorAll('[data-product]').forEach(link => link.addEventListener('click', () => {
    document.querySelector('#email-link').href = 'mailto:support@redrock-ip.com?subject=' + encodeURIComponent("제품 검색 : " + link.dataset.product);
  }));
  document.querySelector('#copy-email').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText('support@redrock-ip.com');
      status.textContent = "이메일 주소 복사";
    } catch {
      status.textContent = "이메일 주소를 직접 복사하세요 · support@redrock-ip.com";
    }
  });
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
