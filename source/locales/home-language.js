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
