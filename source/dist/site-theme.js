(() => {
  'use strict';

  const storageKey = 'redrock-theme';
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const nightColor = themeColor?.content;
  let toggle;

  // Set this before the parser reaches the logo masks, which ignore img loading="lazy".
  if ('IntersectionObserver' in window) {
    root.dataset.deferLogos = '';
    document.addEventListener('DOMContentLoaded', () => {
      const logos = document.querySelector('[data-solutions-logo-layer]');
      if (!logos) {
        delete root.dataset.deferLogos;
        return;
      }
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        delete root.dataset.deferLogos;
        observer.disconnect();
      }, { rootMargin: '360px 0px' });
      observer.observe(logos);
    }, { once: true });
  }

  // Keep the existing font families and weights, even on slow font connections.
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.media = 'print';
  fonts.addEventListener('load', () => { fonts.media = 'all'; }, { once: true });
  fonts.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700;800&family=Space+Grotesk:wght@700&display=swap';
  document.head.append(fonts);

  function applyTheme(theme) {
    const day = theme === 'day';
    root.dataset.theme = day ? 'day' : 'night';
    if (themeColor) themeColor.content = day ? '#f8fafc' : nightColor;
    if (!toggle) return;

    const labels = {
      en: ['Switch to day mode', 'Switch to night mode'],
      'zh-Hant': ['切換到日間模式', '切換到夜間模式'],
      ja: ['ライトモードに切り替え', 'ダークモードに切り替え'],
      ko: ['라이트 모드로 전환', '다크 모드로 전환'],
      fr: ['Passer au thème clair', 'Passer au thème sombre'],
      de: ['Zum hellen Design wechseln', 'Zum dunklen Design wechseln']
    };
    const label = (labels[root.lang] || ['切换到日间模式', '切换到夜间模式'])[Number(day)];
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  let storedTheme;
  try {
    storedTheme = localStorage.getItem(storageKey);
  } catch {
    // Themes can still switch for this page when browser storage is unavailable.
  }
  applyTheme(storedTheme);

  function mountToggle() {
    const actions = document.querySelector('.workspace-header-right, .auth-header-actions, .header-actions');
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'site-theme-toggle';
    toggle.innerHTML = `<svg class="site-theme-sun" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
    </svg><svg class="site-theme-moon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.7 14.1A8.8 8.8 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z"/>
    </svg>`;

    const languageSwitch = actions?.querySelector('.language-switch');
    if (languageSwitch) languageSwitch.after(toggle);
    else if (actions) actions.prepend(toggle);
    else {
      toggle.classList.add('site-theme-toggle--floating');
      document.body.append(toggle);
    }

    toggle.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'day' ? 'night' : 'day';
      applyTheme(nextTheme);
      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch {}
    });
    applyTheme(root.dataset.theme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountToggle, { once: true });
  } else {
    mountToggle();
  }

  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) applyTheme(event.newValue);
  });
})();
