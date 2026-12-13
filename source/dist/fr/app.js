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
    motionButton.setAttribute('aria-label', motionEnabled ? "Suspendre les animations" : "Activer les animations de page");
    motionLabel.textContent = motionEnabled ? "Pause" : "Animer";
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
    menu.setAttribute('aria-label', "Ouvrir le menu");
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? "Fermer le menu" : "Ouvrir le menu");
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
    ["ÉTUDE DE MARCHÉ","Explorez les marchés<br>de différentes régions","Observer l'information sur les produits publics et les prix dans les différentes régions, dans les limites des règles d'accès autorisées, pour éclairer les études de marché.",["Choisir une région","Visiter les pages publiques","Analyser les résultats"]],
    ["Vérification","Voir comment les annonces apparaissent<br>dans différentes régions.","Consultez les annonces et les pages d'atterrissage d'un environnement réseau sélectionné pour vérifier l'expérience de livraison et de page régionale.",["Sélection de régions cibles","Examen de la publication de la publicité","Vérifiez les pages d'atterrissage"]],
    ["Observation de recherche","Observez les résultats de recherche.<br>Comprendre les différences régionales.","Examiner les résultats de la recherche publique dans les régions et suivre la visibilité de la marque, les classements et les changements de contenu pour la recherche.",["Choisir une région","Afficher les résultats de la recherche","Comparer les changements"]],
    ["Essais d'application","Tester l'expérience utilisateur<br>les réseaux.","Tester les sites Web et les applications à travers différentes sorties de réseau pour identifier les problèmes de compatibilité et d'accès régionaux.",["Choisir un environnement de test","Effectuer des essais autorisés","Enregistrez et étudiez les problèmes"]]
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
    document.querySelector('#email-link').href = 'mailto:support@redrock-ip.com?subject=' + encodeURIComponent("Demande de renseignements sur les produits : " + link.dataset.product);
  }));
  document.querySelector('#copy-email').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText('support@redrock-ip.com');
      status.textContent = "Adresse électronique copiée";
    } catch {
      status.textContent = "Copiez cette adresse · support@redrock-ip.com";
    }
  });
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
