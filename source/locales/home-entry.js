async function routeHome() {
  // The preview has Simplified Chinese at / and separate URLs for all other locales.
  const url = new URL(location.href);
  if (url.pathname !== '/' || document.documentElement.lang !== 'zh-CN') return;
  const key = 'rr:home:v1';
  const now = Date.now();
  const ttl = 30 * 60 * 1000;
  let cookies = '';
  try { cookies = document.cookie; } catch {}
  const manual = manualLanguage(url, cookies);
  function show(lang) {
    if (lang === 'zh-CN') return;
    url.pathname = '/' + lang.toLowerCase() + '/';
    location.replace(url.href);
  }
  if (manual) return show(manual);
  try {
    const [locale, expires] = JSON.parse(sessionStorage.getItem(key) || '[]');
    if (expires > now && locale && locale === preferredLanguage(locale)) return show(locale);
  } catch {}

  // Start the same-origin CDN lookup before the page paints. Never store the trace or IP.
  const root = document.documentElement;
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  if (typeof AbortController === 'undefined' || typeof fetch === 'undefined') {
    return show(regionalLanguage(null, languages));
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 900);
  root.style.visibility = 'hidden';
  let region;
  try {
    const result = await fetch('/cdn-cgi/trace', {
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      mode: 'same-origin', signal: controller.signal
    });
    if (result.ok) region = /^loc=([A-Z]{2})\r?$/m.exec(await result.text())?.[1];
  } catch {
    // Missing or blocked CDN metadata falls back to the browser's languages.
  } finally {
    clearTimeout(timeout);
    root.style.visibility = '';
  }
  const lang = regionalLanguage(region, languages);
  if (region && region !== 'XX') {
    try { sessionStorage.setItem(key, JSON.stringify([lang, now + ttl])); } catch {}
  }
  show(lang);
}
