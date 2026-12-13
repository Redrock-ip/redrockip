(() => {
  'use strict';
  const fallback = document.querySelector('a[data-language-switch]');
  if (!fallback) return;
  const languages = [
    ['zh-CN', '', '简中', '简体中文', '选择语言'],
    ['zh-Hant', 'zh-hant', '繁中', '繁體中文', '選擇語言'],
    ['en', 'en', 'EN', 'English', 'Choose language'],
    ['ja', 'ja', 'JA', '日本語', '言語を選択'],
    ['ko', 'ko', 'KO', '한국어', '언어 선택'],
    ['fr', 'fr', 'FR', 'Français', 'Choisir la langue'],
    ['de', 'de', 'DE', 'Deutsch', 'Sprache wählen']
  ];
  const current = languages.findIndex(([lang]) => lang === document.documentElement.lang);
  if (current < 0) return;
  const [, , short, name, label] = languages[current];
  const root = new URL('./', document.currentScript.src).pathname;
  const target = new URL(fallback.href).pathname;
  // Use the paired page link so deep URLs also work with and without .html.
  const paired = target.slice(target.startsWith(root) ? root.length : 1);
  // Public release pages use English at / and Simplified Chinese at /zh.
  // The preview and account pages use Simplified Chinese at / and English at /en/.
  const englishRoot = /^zh(?:\/|$)/.test(paired) ||
    (fallback.hreflang === 'en' && !/^en(?:\/|$)/.test(paired));
  const route = paired.replace(/^(?:en|zh)(?:\/|$)/, '');
  const homeLang = englishRoot ? 'en' : 'zh-CN';
  function prefixFor(lang, prefix) {
    if (!englishRoot) return prefix;
    if (lang === 'zh-CN') return 'zh';
    return lang === 'en' ? '' : prefix;
  }
  // A home link within the current language is an explicit choice too.
  if (document.documentElement.lang === homeLang) {
    for (const link of document.querySelectorAll('a[href="/"], a[href="./"]')) {
      if (link !== fallback && link.href === location.origin + root) {
        link.href = root + '?lang=' + homeLang;
      }
    }
  }
  const button = document.createElement('button');
  button.className = 'language-switch locale-trigger';
  button.type = 'button';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'locale-options');
  button.setAttribute('aria-label', label + ' · ' + name);
  button.title = label;
  button.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.2" ry="9.4"/><path d="M2.6 12h18.8"/></svg>';
  const code = document.createElement('span');
  code.textContent = short;
  button.append(code);
  fallback.replaceWith(button);
  const panel = document.createElement('div');
  panel.id = 'locale-options';
  panel.className = 'locale-options';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', label);
  panel.hidden = true;
  const options = languages.map(([lang, prefix, , title], index) => {
    const item = document.createElement('a');
    item.lang = item.hreflang = lang;
    item.textContent = title;
    const folder = prefixFor(lang, prefix);
    // Only the two primary release locales put checkers under /tools/.
    const path = englishRoot && folder && folder !== 'zh' ? route.replace(/^tools\//, '') : route;
    item.dataset.destination = root + (folder ? folder + '/' : '') + path;
    if (index === current) item.setAttribute('aria-current', 'page');
    panel.append(item);
    return item;
  });
  // Keep the menu above transformed navigation bars and inside modal dialogs.
  (button.closest('dialog') || document.body).append(panel);
  function sync() {
    const params = new URLSearchParams(location.search);
    const hadLanguage = params.has('lang');
    params.delete('lang');
    const query = hadLanguage ? (params.size ? '?' + params : '') : location.search;
    for (const item of options) {
      const home = item.dataset.destination === root;
      const override = home ? (query ? '&' : '?') + 'lang=' + item.lang : '';
      item.href = item.dataset.destination + query + override + location.hash;
    }
  }
  sync();
  function place() {
    if (panel.hidden) return;
    const rect = button.getBoundingClientRect();
    const x = Math.min(innerWidth - panel.offsetWidth - 12, Math.max(12, rect.right - panel.offsetWidth));
    panel.style.left = x + 'px';
    const above = !button.closest('#workspace-shell') && rect.bottom + 300 > innerHeight && rect.top > innerHeight - rect.bottom;
    panel.style.top = above ? 'auto' : rect.bottom + 10 + 'px';
    panel.style.bottom = above ? innerHeight - rect.top + 10 + 'px' : 'auto';
    panel.style.maxHeight = Math.max(80, (above ? rect.top : innerHeight - rect.bottom) - 22) + 'px';
  }
  function close(restore = false) {
    if (panel.hidden) return;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (restore) button.focus({preventScroll: true});
  }
  function open(keyboard) {
    sync();
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    place();
    if (keyboard) options[current].focus({preventScroll: true});
    options[current].scrollIntoView?.({block:'nearest'});
  }
  button.addEventListener('click', event => panel.hidden ? open(event.detail === 0) : close());
  button.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      open(true);
    } else if (event.key === 'Tab' && !panel.hidden && !event.shiftKey) {
      event.preventDefault();
      options[0].focus();
    }
  });
  panel.addEventListener('keydown', event => {
    const index = options.indexOf(event.target);
    if (event.key === 'Tab' && (event.shiftKey ? index === 0 : index === options.length - 1)) {
      close(true);
      if (event.shiftKey) event.preventDefault();
      return;
    }
    const next = {ArrowUp:index-1,ArrowDown:index+1,Home:0,End:options.length-1}[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    options[(next + options.length) % options.length].focus();
  });
  function remember(event) {
    if (!options.includes(event.target) || event.button > 1) return;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    try {
      document.cookie = 'rr_lang=' + event.target.lang + '; Path=' + root +
        '; Max-Age=31536000; SameSite=Lax' + secure;
    } catch {
      // Explicit locale URLs still work if the browser blocks cookies.
    }
  }
  panel.addEventListener('auxclick', remember);
  panel.addEventListener('click', event => {
    remember(event);
    if (event.target.getAttribute('aria-current') === 'page') {
      event.preventDefault();
      close(true);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      close(true);
    }
  });
  function dismiss(event) {
    if (!panel.contains(event.target) && !button.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('focusin', dismiss);
  window.addEventListener('resize', place);
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  window.addEventListener('scroll', () => close(), {passive:true});
  window.addEventListener('pagehide', () => close());
})();
