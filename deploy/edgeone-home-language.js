const chineseRegions = new Set(['CN', 'HK', 'MO', 'TW']);

addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const country = request.eo?.geo?.countryCodeAlpha2;

  if (
    url.hostname !== 'redrock-ip.com' ||
    url.pathname !== '/' ||
    (request.method !== 'GET' && request.method !== 'HEAD') ||
    !chineseRegions.has(country) ||
    url.searchParams.get('lang') === 'en'
  ) {
    event.respondWith(fetch(request));
    return;
  }

  url.pathname = '/zh';
  event.respondWith(new Response(null, {
    status: 302,
    headers: {
      Location: url.href,
      'Cache-Control': 'private, no-store'
    }
  }));
});
