// Shared by the static homepage and the EdgeOne entry. Only return supported locales.
function preferredLanguage(value) {
  const tag = (value || '').trim().toLowerCase().replace(/_/g, '-');
  if (/^zh(?:-|$)/.test(tag)) {
    return /^zh-(?:hant|tw|hk|mo)(?:-|$)/.test(tag) ? 'zh-Hant' : 'zh-CN';
  }
  return /^(en|ja|ko|fr|de)(?:-|$)/.exec(tag)?.[1];
}

function manualLanguage(url, cookies) {
  return preferredLanguage(url.searchParams.get('lang')) ||
    preferredLanguage(/(?:^|;\s*)rr_lang=([^;]*)/.exec(cookies)?.[1]);
}

function regionalLanguage(code, languages) {
  const region = (code || '').trim().toUpperCase();
  const byRegion = {
    CN: 'zh-CN', HK: 'zh-Hant', MO: 'zh-Hant', TW: 'zh-Hant',
    JP: 'ja', KR: 'ko', FR: 'fr', MC: 'fr', DE: 'de', AT: 'de', LI: 'de'
  };
  if (Object.hasOwn(byRegion, region)) return byRegion[region];
  const first = languages.map(preferredLanguage).find(Boolean);
  // For multilingual regions, use a matching browser language to refine the choice.
  if (region === 'CH') return first === 'fr' ? 'fr' : 'de';
  if (region === 'CA') return first === 'fr' ? 'fr' : 'en';
  if (region === 'BE' || region === 'LU') return first === 'fr' || first === 'de' ? first : 'en';
  if (!/^[A-Z]{2}$/.test(region) || region === 'XX') return first || 'en';
  return 'en';
}
// Bundle with locales/home-language.js after deploying all seven public homepages.
// On the production domain English lives at / and Simplified Chinese lives at /zh.
addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.hostname !== 'redrock-ip.com' || url.pathname !== '/' ||
      !['GET', 'HEAD'].includes(request.method)) {
    event.respondWith(fetch(request));
    return;
  }

  const explicit = manualLanguage(url, request.headers.get('Cookie') || '');
  const languages = (request.headers.get('Accept-Language') || '').split(',')
    .map(item => {
      const [tag, weight] = item.trim().split(/;\s*q=/i);
      return {tag, weight: weight === undefined ? 1 : Number(weight)};
    })
    .filter(item => item.weight > 0 && item.weight <= 1)
    .sort((a, b) => b.weight - a.weight).map(item => item.tag);
  const lang = explicit || regionalLanguage(request.eo?.geo?.countryCodeAlpha2, languages);
  if (lang === 'en') {
    event.respondWith(fetch(request));
    return;
  }
  url.pathname = lang === 'zh-CN' ? '/zh' : '/' + lang.toLowerCase() + '/';
  event.respondWith(new Response(null, {
    status: 302,
    headers: { Location: url.href, 'Cache-Control': 'private, no-store' }
  }));
});
