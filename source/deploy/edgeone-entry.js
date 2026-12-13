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
