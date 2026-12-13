(() => {
  'use strict';

  // Rule reference, public front-end module 4393 in 652-66d859040c91b7a3.js
  // SHA-256 080e6736f8ca5426105cc2f3c42f9fc5755532a4ac3f99da912b2bfbedd0cb8a
  // These are third-party heuristics, not an Anthropic API or account check.
  // No reads at load time. Keep all platform access in the probes so the
  // model can also be exercised with deterministic offline fixtures.
  function createChecker(env) {
    const weights = {
      zone: 26, language: 20, fonts: 17, locale: 8, offset: 6, emoji: 5,
      graphics: 5, display: 4, network: 3, plugins: 3, privacy: 3
    };
    const reading = (value, strength) => ({ value, strength });
    const missing = (value = "Indisponible") => ({ value, strength: 0, missing: true });
    const dateSettings = () => env.Intl.DateTimeFormat().resolvedOptions();
    const simplified = tag => tag === 'zh' || tag.startsWith('zh-cn') || tag.includes('hans');

    function zone() {
      const name = dateSettings().timeZone;
      if (!name) return missing();
      if (/^Asia\/(Shanghai|Urumqi|Chongqing|Chungking|Harbin|Kashgar)$/.test(name)) return reading(name, 1);
      return reading(name, /^Asia\/(Hong_Kong|Taipei|Macau)$/.test(name) ? 0.6 : 0);
    }

    function language() {
      const languages = env.navigator.languages;
      const list = (languages?.length ? Array.from(languages) : [env.navigator.language]).filter(Boolean);
      if (!list.length) return missing();
      const tags = list.map(tag => tag.toLowerCase());
      const first = tags[0];
      let strength = 0;
      if (simplified(first)) strength = 1;
      else if (/^zh-(tw|hk|mo)|hant/.test(first)) strength = 0.5;
      else if (tags.some(simplified)) strength = 0.7;
      else if (tags.some(tag => tag.startsWith('zh'))) strength = 0.4;
      return reading(list.join(', '), strength);
    }

    function fonts() {
      const context = env.document.createElement('canvas').getContext('2d');
      if (!context) return missing("Toile non disponible");
      const sc = [
        'Microsoft YaHei', 'Microsoft YaHei UI', 'SimSun', 'NSimSun', 'SimHei', 'KaiTi',
        'FangSong', 'DengXian', 'PingFang SC', 'Hiragino Sans GB', 'STHeiti', 'STSong',
        'Songti SC', 'Source Han Sans CN', 'Source Han Sans SC', 'Noto Sans CJK SC',
        'Noto Serif CJK SC', 'WenQuanYi Micro Hei', 'WenQuanYi Zen Hei'
      ];
      const tc = [
        'Microsoft JhengHei', 'PMingLiU', 'MingLiU', 'DFKai-SB',
        'PingFang TC', 'PingFang HK', 'Source Han Sans TW', 'Noto Sans CJK TC'
      ];
      function width(family) {
        context.font = '72px ' + family;
        const size = context.measureText('\u4e2d\u6587\u5b57\u4f53\u68c0\u6d4bABCabc012').width;
        if (!Number.isFinite(size) || size <= 0) throw new Error('Canvas measurement failed');
        return size;
      }
      const bases = ['monospace', 'sans-serif', 'serif'].map(name => [name, width(name)]);
      const matches = family => bases.some(([base, size]) =>
        Math.abs(width('"' + family + '", ' + base) - size) > 0.5);
      const a = sc.filter(matches);
      const b = tc.filter(matches);
      const strength = a.length ? Math.min(1, 0.75 + 0.08 * a.length) : b.length ? 0.5 : 0;
      const summary = "Chinois simplifié" + ' ' + a.length + ' · ' + "Chinois traditionnel" + ' ' + b.length;
      return reading([summary, ...a, ...b].join(' · '), strength);
    }

    function locale() {
      const value = dateSettings().locale;
      if (!value) return missing();
      const tag = value.toLowerCase();
      return reading(value, simplified(tag) ? 1 : tag.startsWith('zh') ? 0.5 : 0);
    }

    function offset() {
      const minutes = -new env.Date().getTimezoneOffset();
      if (!Number.isFinite(minutes)) return missing();
      const pad = n => String(n).padStart(2, '0');
      const time = pad(Math.floor(Math.abs(minutes) / 60)) + ':' + pad(Math.abs(minutes) % 60);
      return reading((minutes < 0 ? 'UTC−' : 'UTC+') + time, minutes === 480 ? 0.7 : 0);
    }

    function emoji() {
      const { platform, userAgent } = env.navigator;
      const hint = [platform, userAgent].join(' ');
      if (!hint.trim()) return missing();
      const options = [
        [/iphone|ipad|ipod|mac/i, 'Apple', 0.25],
        [/android/i, 'Google', 0.35],
        [/win/i, 'Microsoft', 0.4],
        [/cros/i, 'Google', 0.35],
        [/linux/i, 'Linux', 0.5]
      ];
      const match = options.find(([pattern]) => pattern.test(hint));
      return match ? reading(match[1] + ' · ' + "Estimation de la plateforme", match[2]) : reading("Plateforme inconnue", 0.4);
    }

    function graphics() {
      const canvas = env.document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) return missing("WebGL non disponible");
      try {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        if (!info) return reading("Informations limitées sur le soumissionnaire", 0.2);
        const vendor = gl.getParameter(info.UNMASKED_VENDOR_WEBGL);
        const device = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
        const value = [vendor, device].filter(Boolean).join(' · ');
        if (!value) return missing();
        const bands = [
          [/huawei|hisilicon|kirin|kunpeng/i, 0.8],
          [/zhaoxin|loongson|phytium|unisoc|allwinner|rockchip/i, 0.9],
          [/intel.*uhd|intel.*iris/i, 0.15],
          [/nvidia|amd|radeon|geforce/i, 0.1]
        ];
        return reading(value, bands.find(([pattern]) => pattern.test(value))?.[1] ?? 0);
      } finally {
        try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* optional */ }
      }
    }

    function display() {
      const { width, height } = env.screen;
      if (!(width > 0 && height > 0)) return missing();
      const key = Math.max(width, height) + 'x' + Math.min(width, height);
      const sizes = ['2160x1440', '2560x1600', '3000x2000', '2880x1800', '2240x1400', '2520x1680'];
      const scale = env.devicePixelRatio ? ' @' + env.devicePixelRatio + '×' : '';
      return reading(width + ' × ' + height + scale, sizes.includes(key) ? 0.5 : 0);
    }

    function network() {
      const info = env.navigator.connection;
      if (!info) return missing("API d'information réseau non disponible");
      const speed = Number.isFinite(info.downlink) ? info.downlink + ' Mbps' : '';
      const value = [info.effectiveType, speed].filter(Boolean).join(' · ');
      return reading(value || "API disponible, aucune estimation", 0.2);
    }

    function plugins() {
      const count = env.navigator.plugins?.length;
      const cpu = env.navigator.hardwareConcurrency;
      if (count == null) return missing();
      return reading("Greffons" + ' ' + count + ' · ' + "Noyaux logiques" + ' ' + (cpu || '—'), count ? 0 : 0.3);
    }

    function privacy() {
      const dnt = env.navigator.doNotTrack === '1';
      const gpc = !!env.navigator.globalPrivacyControl;
      const state = on => on ? "À" : "Déconnecté ou caché";
      return reading('DNT ' + state(dnt) + ' · GPC ' + state(gpc), gpc ? 0 : dnt ? 0.2 : 0.4);
    }

    const probes = { zone, language, fonts, locale, offset, emoji, graphics, display, network, plugins, privacy };
    function measure(id) {
      let item;
      try { item = probes[id](); } catch { item = missing(); }
      const weight = weights[id];
      return { ...item, weight, points: Math.round(weight * item.strength) };
    }
    const total = items => Math.min(100, items.reduce((n, item) => n + item.points, 0));
    // Public-domain IANA tzdb 2026c, zone.tab plus geographic backward links.
    // Keep zone.tab's country for cross-border links (e.g. Europe/Busingen).
    // UTC offsets, generic clock abbreviations and regionless languages are ambiguous.
    const zonesByRegion = {
      AD: 'Europe/Andorra',
      AE: 'Asia/Dubai',
      AF: 'Asia/Kabul',
      AG: 'America/Antigua',
      AI: 'America/Anguilla',
      AL: 'Europe/Tirane',
      AM: 'Asia/Yerevan',
      AO: 'Africa/Luanda',
      AQ: 'Antarctica/Casey Antarctica/Davis Antarctica/DumontDUrville Antarctica/Mawson Antarctica/McMurdo Antarctica/Palmer Antarctica/Rothera Antarctica/South_Pole Antarctica/Syowa Antarctica/Troll Antarctica/Vostok',
      AR: 'America/Argentina/Buenos_Aires America/Argentina/Catamarca America/Argentina/ComodRivadavia America/Argentina/Cordoba America/Argentina/Jujuy America/Argentina/La_Rioja America/Argentina/Mendoza America/Argentina/Rio_Gallegos America/Argentina/Salta America/Argentina/San_Juan America/Argentina/San_Luis America/Argentina/Tucuman America/Argentina/Ushuaia America/Buenos_Aires America/Catamarca America/Cordoba America/Jujuy America/Mendoza America/Rosario',
      AS: 'Pacific/Pago_Pago Pacific/Samoa US/Samoa',
      AT: 'Europe/Vienna',
      AU: 'Antarctica/Macquarie Australia/ACT Australia/Adelaide Australia/Brisbane Australia/Broken_Hill Australia/Canberra Australia/Currie Australia/Darwin Australia/Eucla Australia/Hobart Australia/LHI Australia/Lindeman Australia/Lord_Howe Australia/Melbourne Australia/NSW Australia/North Australia/Perth Australia/Queensland Australia/South Australia/Sydney Australia/Tasmania Australia/Victoria Australia/West Australia/Yancowinna',
      AW: 'America/Aruba',
      AX: 'Europe/Mariehamn',
      AZ: 'Asia/Baku',
      BA: 'Europe/Sarajevo',
      BB: 'America/Barbados',
      BD: 'Asia/Dacca Asia/Dhaka',
      BE: 'Europe/Brussels',
      BF: 'Africa/Ouagadougou',
      BG: 'Europe/Sofia',
      BH: 'Asia/Bahrain',
      BI: 'Africa/Bujumbura',
      BJ: 'Africa/Porto-Novo',
      BL: 'America/St_Barthelemy',
      BM: 'Atlantic/Bermuda',
      BN: 'Asia/Brunei',
      BO: 'America/La_Paz',
      BQ: 'America/Kralendijk',
      BR: 'America/Araguaina America/Bahia America/Belem America/Boa_Vista America/Campo_Grande America/Cuiaba America/Eirunepe America/Fortaleza America/Maceio America/Manaus America/Noronha America/Porto_Acre America/Porto_Velho America/Recife America/Rio_Branco America/Santarem America/Sao_Paulo Brazil/Acre Brazil/DeNoronha Brazil/East Brazil/West',
      BS: 'America/Nassau',
      BT: 'Asia/Thimbu Asia/Thimphu',
      BW: 'Africa/Gaborone',
      BY: 'Europe/Minsk',
      BZ: 'America/Belize',
      CA: 'America/Atikokan America/Blanc-Sablon America/Cambridge_Bay America/Coral_Harbour America/Creston America/Dawson America/Dawson_Creek America/Edmonton America/Fort_Nelson America/Glace_Bay America/Goose_Bay America/Halifax America/Inuvik America/Iqaluit America/Moncton America/Montreal America/Nipigon America/Pangnirtung America/Rainy_River America/Rankin_Inlet America/Regina America/Resolute America/St_Johns America/Swift_Current America/Thunder_Bay America/Toronto America/Vancouver America/Whitehorse America/Winnipeg America/Yellowknife Canada/Atlantic Canada/Central Canada/Eastern Canada/Mountain Canada/Newfoundland Canada/Pacific Canada/Saskatchewan Canada/Yukon',
      CC: 'Indian/Cocos',
      CD: 'Africa/Kinshasa Africa/Lubumbashi',
      CF: 'Africa/Bangui',
      CG: 'Africa/Brazzaville',
      CH: 'Europe/Zurich',
      CI: 'Africa/Abidjan',
      CK: 'Pacific/Rarotonga',
      CL: 'America/Coyhaique America/Punta_Arenas America/Santiago Chile/Continental Chile/EasterIsland Pacific/Easter',
      CM: 'Africa/Douala',
      CN: 'Asia/Chongqing Asia/Chungking Asia/Harbin Asia/Kashgar Asia/Shanghai Asia/Urumqi PRC',
      CO: 'America/Bogota',
      CR: 'America/Costa_Rica',
      CU: 'America/Havana Cuba',
      CV: 'Atlantic/Cape_Verde',
      CW: 'America/Curacao',
      CX: 'Indian/Christmas',
      CY: 'Asia/Famagusta Asia/Nicosia Europe/Nicosia',
      CZ: 'Europe/Prague',
      DE: 'Europe/Berlin Europe/Busingen',
      DJ: 'Africa/Djibouti',
      DK: 'Europe/Copenhagen',
      DM: 'America/Dominica',
      DO: 'America/Santo_Domingo',
      DZ: 'Africa/Algiers',
      EC: 'America/Guayaquil Pacific/Galapagos',
      EE: 'Europe/Tallinn',
      EG: 'Africa/Cairo Egypt',
      EH: 'Africa/El_Aaiun',
      ER: 'Africa/Asmara Africa/Asmera',
      ES: 'Africa/Ceuta Atlantic/Canary Europe/Madrid',
      ET: 'Africa/Addis_Ababa',
      FI: 'Europe/Helsinki',
      FJ: 'Pacific/Fiji',
      FK: 'Atlantic/Stanley',
      FM: 'Pacific/Chuuk Pacific/Kosrae Pacific/Pohnpei Pacific/Ponape Pacific/Truk Pacific/Yap',
      FO: 'Atlantic/Faeroe Atlantic/Faroe',
      FR: 'Europe/Paris',
      GA: 'Africa/Libreville',
      GB: 'Europe/Belfast Europe/London GB GB-Eire',
      GD: 'America/Grenada',
      GE: 'Asia/Tbilisi',
      GF: 'America/Cayenne',
      GG: 'Europe/Guernsey',
      GH: 'Africa/Accra',
      GI: 'Europe/Gibraltar',
      GL: 'America/Danmarkshavn America/Godthab America/Nuuk America/Scoresbysund America/Thule',
      GM: 'Africa/Banjul',
      GN: 'Africa/Conakry',
      GP: 'America/Guadeloupe',
      GQ: 'Africa/Malabo',
      GR: 'Europe/Athens',
      GS: 'Atlantic/South_Georgia',
      GT: 'America/Guatemala',
      GU: 'Pacific/Guam',
      GW: 'Africa/Bissau',
      GY: 'America/Guyana',
      HK: 'Asia/Hong_Kong Hongkong',
      HN: 'America/Tegucigalpa',
      HR: 'Europe/Zagreb',
      HT: 'America/Port-au-Prince',
      HU: 'Europe/Budapest',
      ID: 'Asia/Jakarta Asia/Jayapura Asia/Makassar Asia/Pontianak Asia/Ujung_Pandang',
      IE: 'Eire Europe/Dublin',
      IL: 'Asia/Jerusalem Asia/Tel_Aviv Israel',
      IM: 'Europe/Isle_of_Man',
      IN: 'Asia/Calcutta Asia/Kolkata',
      IO: 'Indian/Chagos',
      IQ: 'Asia/Baghdad',
      IR: 'Asia/Tehran Iran',
      IS: 'Atlantic/Reykjavik Iceland',
      IT: 'Europe/Rome',
      JE: 'Europe/Jersey',
      JM: 'America/Jamaica Jamaica',
      JO: 'Asia/Amman',
      JP: 'Asia/Tokyo Japan',
      KE: 'Africa/Nairobi',
      KG: 'Asia/Bishkek',
      KH: 'Asia/Phnom_Penh',
      KI: 'Pacific/Enderbury Pacific/Kanton Pacific/Kiritimati Pacific/Tarawa',
      KM: 'Indian/Comoro',
      KN: 'America/St_Kitts',
      KP: 'Asia/Pyongyang',
      KR: 'Asia/Seoul ROK',
      KW: 'Asia/Kuwait',
      KY: 'America/Cayman',
      KZ: 'Asia/Almaty Asia/Aqtau Asia/Aqtobe Asia/Atyrau Asia/Oral Asia/Qostanay Asia/Qyzylorda',
      LA: 'Asia/Vientiane',
      LB: 'Asia/Beirut',
      LC: 'America/St_Lucia',
      LI: 'Europe/Vaduz',
      LK: 'Asia/Colombo',
      LR: 'Africa/Monrovia',
      LS: 'Africa/Maseru',
      LT: 'Europe/Vilnius',
      LU: 'Europe/Luxembourg',
      LV: 'Europe/Riga',
      LY: 'Africa/Tripoli Libya',
      MA: 'Africa/Casablanca',
      MC: 'Europe/Monaco',
      MD: 'Europe/Chisinau Europe/Tiraspol',
      ME: 'Europe/Podgorica',
      MF: 'America/Marigot',
      MG: 'Indian/Antananarivo',
      MH: 'Kwajalein Pacific/Kwajalein Pacific/Majuro',
      MK: 'Europe/Skopje',
      ML: 'Africa/Bamako Africa/Timbuktu',
      MM: 'Asia/Rangoon Asia/Yangon',
      MN: 'Asia/Choibalsan Asia/Hovd Asia/Ulaanbaatar Asia/Ulan_Bator',
      MO: 'Asia/Macao Asia/Macau',
      MP: 'Pacific/Saipan',
      MQ: 'America/Martinique',
      MR: 'Africa/Nouakchott',
      MS: 'America/Montserrat',
      MT: 'Europe/Malta',
      MU: 'Indian/Mauritius',
      MV: 'Indian/Maldives',
      MW: 'Africa/Blantyre',
      MX: 'America/Bahia_Banderas America/Cancun America/Chihuahua America/Ciudad_Juarez America/Ensenada America/Hermosillo America/Matamoros America/Mazatlan America/Merida America/Mexico_City America/Monterrey America/Ojinaga America/Santa_Isabel America/Tijuana Mexico/BajaNorte Mexico/BajaSur Mexico/General',
      MY: 'Asia/Kuala_Lumpur Asia/Kuching',
      MZ: 'Africa/Maputo',
      NA: 'Africa/Windhoek',
      NC: 'Pacific/Noumea',
      NE: 'Africa/Niamey',
      NF: 'Pacific/Norfolk',
      NG: 'Africa/Lagos',
      NI: 'America/Managua',
      NL: 'Europe/Amsterdam',
      NO: 'Atlantic/Jan_Mayen Europe/Oslo',
      NP: 'Asia/Kathmandu Asia/Katmandu',
      NR: 'Pacific/Nauru',
      NU: 'Pacific/Niue',
      NZ: 'NZ NZ-CHAT Pacific/Auckland Pacific/Chatham',
      OM: 'Asia/Muscat',
      PA: 'America/Panama',
      PE: 'America/Lima',
      PF: 'Pacific/Gambier Pacific/Marquesas Pacific/Tahiti',
      PG: 'Pacific/Bougainville Pacific/Port_Moresby',
      PH: 'Asia/Manila',
      PK: 'Asia/Karachi',
      PL: 'Europe/Warsaw Poland',
      PM: 'America/Miquelon',
      PN: 'Pacific/Pitcairn',
      PR: 'America/Puerto_Rico',
      PS: 'Asia/Gaza Asia/Hebron',
      PT: 'Atlantic/Azores Atlantic/Madeira Europe/Lisbon Portugal',
      PW: 'Pacific/Palau',
      PY: 'America/Asuncion',
      QA: 'Asia/Qatar',
      RE: 'Indian/Reunion',
      RO: 'Europe/Bucharest',
      RS: 'Europe/Belgrade',
      RU: 'Asia/Anadyr Asia/Barnaul Asia/Chita Asia/Irkutsk Asia/Kamchatka Asia/Khandyga Asia/Krasnoyarsk Asia/Magadan Asia/Novokuznetsk Asia/Novosibirsk Asia/Omsk Asia/Sakhalin Asia/Srednekolymsk Asia/Tomsk Asia/Ust-Nera Asia/Vladivostok Asia/Yakutsk Asia/Yekaterinburg Europe/Astrakhan Europe/Kaliningrad Europe/Kirov Europe/Moscow Europe/Samara Europe/Saratov Europe/Ulyanovsk Europe/Volgograd W-SU',
      RW: 'Africa/Kigali',
      SA: 'Asia/Riyadh',
      SB: 'Pacific/Guadalcanal',
      SC: 'Indian/Mahe',
      SD: 'Africa/Khartoum',
      SE: 'Europe/Stockholm',
      SG: 'Asia/Singapore Singapore',
      SH: 'Atlantic/St_Helena',
      SI: 'Europe/Ljubljana',
      SJ: 'Arctic/Longyearbyen',
      SK: 'Europe/Bratislava',
      SL: 'Africa/Freetown',
      SM: 'Europe/San_Marino',
      SN: 'Africa/Dakar',
      SO: 'Africa/Mogadishu',
      SR: 'America/Paramaribo',
      SS: 'Africa/Juba',
      ST: 'Africa/Sao_Tome',
      SV: 'America/El_Salvador',
      SX: 'America/Lower_Princes',
      SY: 'Asia/Damascus',
      SZ: 'Africa/Mbabane',
      TC: 'America/Grand_Turk',
      TD: 'Africa/Ndjamena',
      TF: 'Indian/Kerguelen',
      TG: 'Africa/Lome',
      TH: 'Asia/Bangkok',
      TJ: 'Asia/Dushanbe',
      TK: 'Pacific/Fakaofo',
      TL: 'Asia/Dili',
      TM: 'Asia/Ashgabat Asia/Ashkhabad',
      TN: 'Africa/Tunis',
      TO: 'Pacific/Tongatapu',
      TR: 'Asia/Istanbul Europe/Istanbul Turkey',
      TT: 'America/Port_of_Spain',
      TV: 'Pacific/Funafuti',
      TW: 'Asia/Taipei ROC',
      TZ: 'Africa/Dar_es_Salaam',
      UA: 'Europe/Kiev Europe/Kyiv Europe/Simferopol Europe/Uzhgorod Europe/Zaporozhye',
      UG: 'Africa/Kampala',
      UM: 'Pacific/Midway Pacific/Wake',
      US: 'America/Adak America/Anchorage America/Atka America/Boise America/Chicago America/Denver America/Detroit America/Fort_Wayne America/Indiana/Indianapolis America/Indiana/Knox America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Tell_City America/Indiana/Vevay America/Indiana/Vincennes America/Indiana/Winamac America/Indianapolis America/Juneau America/Kentucky/Louisville America/Kentucky/Monticello America/Knox_IN America/Los_Angeles America/Louisville America/Menominee America/Metlakatla America/New_York America/Nome America/North_Dakota/Beulah America/North_Dakota/Center America/North_Dakota/New_Salem America/Phoenix America/Shiprock America/Sitka America/Yakutat Navajo Pacific/Honolulu Pacific/Johnston US/Alaska US/Aleutian US/Arizona US/Central US/East-Indiana US/Eastern US/Hawaii US/Indiana-Starke US/Michigan US/Mountain US/Pacific',
      UY: 'America/Montevideo',
      UZ: 'Asia/Samarkand Asia/Tashkent',
      VA: 'Europe/Vatican',
      VC: 'America/St_Vincent',
      VE: 'America/Caracas',
      VG: 'America/Tortola',
      VI: 'America/St_Thomas America/Virgin',
      VN: 'Asia/Ho_Chi_Minh Asia/Saigon',
      VU: 'Pacific/Efate',
      WF: 'Pacific/Wallis',
      WS: 'Pacific/Apia',
      YE: 'Asia/Aden',
      YT: 'Indian/Mayotte',
      ZA: 'Africa/Johannesburg',
      ZM: 'Africa/Lusaka',
      ZW: 'Africa/Harare'
    };
    const zoneCodes = new Map();
    for (const [code, names] of Object.entries(zonesByRegion)) {
      for (const name of names.split(' ')) zoneCodes.set(name, code);
    }
    function regionTag(tag) {
      if (!tag) return null;
      try {
        const code = new Intl.Locale(tag).region;
        return Object.hasOwn(zonesByRegion, code) || ['AX', 'BV', 'HM', 'XK'].includes(code) ? code : null;
      } catch { return null; }
    }

    function regionName(code) {
      if (code === 'CN') return "Chine continentale";
      try {
        return new Intl.DisplayNames('fr', { type: 'region' }).of(code) || code;
      } catch { return code; }
    }

    // This estimate is independent of the weighted score. Reuse only the three
    // readings already taken on this scan, including for the result costume.
    const costumes = new Set(['CN','HK','TW','JP','KR','SG','IN','GB','FR','DE','AU','CA','US']);
    function userRegion(zone, locale, languages) {
      const primary = languages?.split(',')[0]?.trim();
      const tz = zoneCodes.get(zone);
      const lang = regionTag(primary);
      const date = regionTag(locale);
      const mixed = !tz && lang && date && lang !== date;
      const code = mixed ? null : tz || lang || date;
      const motif = code === 'MO' ? 'hk' : costumes.has(code) ? code.toLowerCase() : 'world';
      const heading = code ? '{region}'.replace('{region}', regionName(code)) :
        mixed ? "Régions incohérentes" : "Région indéterminée";
      let detail;
      if (tz) {
        detail = "Basé sur votre fuseau horaire système ({zone}).".replace('{zone}', zone).replace('{region}', regionName(tz));
        if (lang && lang !== tz) {
          detail += " Votre langue préférée spécifie une région différente ({region}).".replace('{region}', regionName(lang));
        } else if (date && date !== tz) {
          detail += " Votre format de date spécifie une région différente ({region}).".replace('{region}', regionName(date));
        }
      } else if (mixed) {
        detail = "Votre langue préférée ({language}) et le format de date ({date}) pointent vers différentes régions. Le fuseau horaire ne résout pas la différence."
          .replace('{language}', regionName(lang)).replace('{date}', regionName(date));
      } else if (lang) {
        detail = "Le fuseau horaire ne donne pas de région. Cette estimation utilise seulement la balise de langue préférée {tag}.".replace('{tag}', primary);
      } else if (date) {
        detail = "Seule la date locale {tag} fournit une région pour cette estimation.".replace('{tag}', locale);
      } else {
        detail = "Le fuseau horaire, la langue préférée et la date locale ne spécifient pas une région.";
      }
      return { code, heading, detail, motif };
    }
    const scoreMood = score => score <= 30 ? 'relaxed' : score <= 60 ? 'curious' : 'party';
    const tiers = { relaxed: "Faible correspondance", curious: "Correspondance moyenne", party: "Forte correspondance" };
    const tier = score => tiers[scoreMood(score)];
    const mood = (score, regionCode) => regionCode === 'CN' ? 'sad' : scoreMood(score);
    return { weights, measure, total, tier, mood, userRegion };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = createChecker;
    return;
  }

  const $ = id => document.getElementById(id);
  const panel = $('cc-scan');
  if (!panel) return;
  const checker = createChecker(window);
  const rows = Array.from(panel.querySelectorAll('[data-signal]'), element => ({
    element,
    id: element.dataset.signal,
    label: element.querySelector('.cc-label').textContent,
    value: element.querySelector('.cc-value'),
    points: element.querySelector('.cc-points'),
    formula: element.querySelector('.cc-formula'),
    include: element.querySelector('input')
  }));
  const run = $('cc-run');
  const message = $('cc-message');
  const progress = $('cc-progress');
  const verdict = panel.querySelector('.cc-region');
  const regionTitle = $('cc-region-name');
  const regionDetail = $('cc-region-detail');
  const trial = $('cc-trial');
  const recalc = $('cc-recalc');
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const instant = () => document.documentElement.dataset.motion === 'off' || motion?.matches;
  const pause = ms => instant() ? Promise.resolve() : new Promise(resolve => setTimeout(resolve, ms));
  const arc = $('cc-arc');
  const display = $('cc-display');
  const stepDuration = 500;
  let result = null;
  let frame = 0;
  let drawnScore = 0;

  // One clock interpolates the native progress bar, the arc and its number.
  // A fresh scan resets instantly. Trial edits can interrupt a running tween.
  function dial(score, label, duration = 0, step = progress.value) {
    if (frame) cancelAnimationFrame(frame);
    $('cc-caption').textContent = label;
    if (panel.dataset.phase === 'done') panel.dataset.mood = checker.mood(score, result.region.code);
    const initialScore = drawnScore;
    const initialStep = progress.value;
    const start = performance.now();
    const paint = now => {
      const t = !duration || instant() ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
      const ease = t * t * (3 - 2 * t);
      drawnScore = t === 1 ? score : initialScore + (score - initialScore) * ease;
      const number = String(Math.round(drawnScore));
      if (number !== display.textContent) display.textContent = number;
      arc.style.strokeDashoffset = String(100 - drawnScore);
      if (step !== initialStep) progress.value = t === 1 ? step : initialStep + (step - initialStep) * t;
      frame = t < 1 ? requestAnimationFrame(paint) : 0;
    };
    paint(start);
  }

  function showReading(row, item) {
    const factor = Math.round(item.strength * 100);
    const band = factor >= 60 ? "Fort" : factor >= 25 ? 'Medium' : "Faible";
    row.element.dataset.state = item.missing ? 'missing' : 'done';
    row.element.style.setProperty('--strength', factor + '%');
    row.value.textContent = item.value;
    row.points.textContent = item.points + ' / ' + item.weight;
    row.formula.textContent = item.missing ? "Indisponible. Ce signal ajoute zéro point." :
      "Résistance" + ' · ' + band + '    ' + item.weight + ' × ' + factor + '% → ' + item.points + ' ' + "pts (arrondis)";
    row.formula.hidden = false;
    row.include.disabled = !item.points;
  }

  // The reference total is the sum of individually rounded contributions.
  // Experimenting changes only the preview and never the exported readings.
  function updateTrial() {
    const enabled = trial.getAttribute('aria-pressed') === 'true';
    panel.classList.toggle('cc-adjusting', enabled);
    recalc.hidden = !enabled;
    trial.textContent = enabled ? "Quitter l’aperçu" : "Simuler le score";
    rows.forEach(row => {
      if (!enabled) row.include.checked = true;
      row.element.classList.toggle('cc-excluded', !row.include.checked);
    });
    if (!result) return;
    const included = result.items.filter((_, i) => rows[i].include.checked);
    const score = checker.total(included);
    $('cc-adjusted').textContent = "Original: ANGLAIS" + ' ' + result.score + '   →   ' + "Prévisualiser le score" + ' ' + score + ' / 100';
    if (enabled) dial(score, "Prévisualiser le score", 340);
    else dial(result.score, checker.tier(result.score), 340);
  }

  trial.addEventListener('click', () => {
    trial.setAttribute('aria-pressed', String(trial.getAttribute('aria-pressed') !== 'true'));
    updateTrial();
  });
  $('cc-restore').addEventListener('click', () => {
    rows.forEach(row => { row.include.checked = true; });
    updateTrial();
  });
  for (const row of rows) row.include.addEventListener('change', updateTrial);

  async function scan() {
    if (run.disabled) return;
    run.disabled = true;
    result = null;
    verdict.hidden = true;
    regionTitle.textContent = regionDetail.textContent = '';
    delete panel.dataset.mood;
    panel.dataset.phase = 'scanning';
    message.setAttribute('aria-busy', 'true');
    run.querySelector('span').textContent = "Analyse en cours";
    trial.hidden = $('cc-manual').hidden = $('cc-copy').hidden = $('cc-save').hidden = true;
    trial.setAttribute('aria-pressed', 'false');
    updateTrial();
    $('cc-manual').value = message.textContent = '';
    $('cc-summary').textContent = "Analyse en cours";
    $('cc-stage').textContent = "Prêt";
    progress.value = 0;
    $('cc-count').textContent = '0 / ' + rows.length;
    dial(0, "Score de course");
    for (const row of rows) {
      row.element.dataset.state = 'idle';
      row.element.style.setProperty('--strength', '0%');
      row.value.textContent = '—';
      row.points.textContent = '— / ' + checker.weights[row.id];
      row.formula.textContent = '';
      row.formula.hidden = true;
    }
    const items = [];
    await pause(240);
    for (const row of rows) {
      row.element.dataset.state = 'checking';
      $('cc-stage').textContent = row.label;
      message.textContent = row.label + ' …';
      const item = checker.measure(row.id);
      items.push(item);
      const subtotal = checker.total(items);
      dial(subtotal, "Score de course", stepDuration, items.length);
      await pause(280);
      showReading(row, item);
      message.textContent = row.label + ' · ' + item.value + ' → +' + item.points;
      await pause(stepDuration - 280);
      // Finish exactly on the measured value even if the tab throttled frames.
      dial(subtotal, "Score de course", 0, items.length);
      $('cc-count').textContent = items.length + ' / ' + rows.length;
    }
    const count = items.filter(item => !item.missing).length;
    const score = checker.total(items);
    const coverage = "Signaux lus" + ' ' + count + ' / ' + rows.length;
    const valueOf = id => {
      const item = items[rows.findIndex(row => row.id === id)];
      return item?.missing ? null : item?.value;
    };
    const region = checker.userRegion(valueOf('zone'), valueOf('locale'), valueOf('language'));
    result = { items, score, region, text: checker.tier(score) + ' · ' + coverage };
    $('cc-motif').setAttribute('href', '#cc-motif-' + region.motif);
    regionTitle.textContent = region.heading;
    regionDetail.textContent = region.detail;
    panel.dataset.phase = 'done';
    verdict.hidden = false;
    dial(score, checker.tier(score));
    $('cc-summary').textContent = coverage;
    $('cc-stage').textContent = "Analyse terminée";
    message.textContent = "Classement des paramètres de la Chine continentale" + ' ' + score + ' / 100 · ' + result.text;
    message.removeAttribute('aria-busy');
    $('cc-copy').hidden = $('cc-save').hidden = trial.hidden = false;
    run.querySelector('span').textContent = "Relancer";
    run.disabled = false;
  }
  run.addEventListener('click', scan);

  $('cc-copy').addEventListener('click', async () => {
    if (!result) return;
    const current = result;
    const lines = rows.map((row, i) => {
      const item = current.items[i];
      return [row.label, item.value, item.points + ' / ' + item.weight, row.formula.textContent].join(' · ');
    });
    const report = [$('cc-title').textContent, "Région estimée" + ' · ' + current.region.heading,
      current.region.detail, "Classement des paramètres de la Chine continentale" + ' ' + current.score + ' / 100',
      current.text, '', ...lines, '', panel.querySelector('.cc-disclaimer').textContent].join('\n');
    const field = $('cc-manual');
    try {
      await navigator.clipboard.writeText(report);
      if (current !== result) return;
      field.hidden = true;
      message.textContent = "Le rapport a été copié.";
    } catch {
      if (current !== result) return;
      field.value = report;
      field.hidden = false;
      field.focus();
      field.select();
      message.textContent = "Rapport sélectionné. Copiez-le manuellement.";
    }
  });

  // Reuse the scanner's pixel art. Draw fixed, whole-pixel paths so a blink,
  // a trial score, or an unfinished animation cannot change the saved pose.
  function drawCardCrab(ctx, region, score) {
    const sprite = panel.querySelector('.cc-crab');
    const mood = checker.mood(score, region.code);
    const skip = ['defs', '.cc-search', '.cc-rest'];
    if (mood !== 'party') skip.push('.cc-cheer');
    if (mood === 'party' || mood === 'sad') skip.push('.cc-awake');
    for (const pose of ['relaxed', 'curious', 'party', 'sad']) {
      if (pose !== mood) skip.push('.cc-' + pose);
    }
    const hidden = skip.join(',');
    function paint(node) {
      if (node.matches(hidden)) return;
      ctx.save();
      if (node.hasAttribute('fill')) ctx.fillStyle = node.getAttribute('fill');
      if (node.hasAttribute('opacity')) ctx.globalAlpha *= Number(node.getAttribute('opacity'));
      if (node.localName === 'path') {
        ctx.fill(new Path2D(node.getAttribute('d')), node.getAttribute('fill-rule') || 'nonzero');
      } else if (node.localName === 'use') {
        const ref = node.id === 'cc-motif' ? '#cc-motif-' + region.motif : node.getAttribute('href');
        ctx.translate(Number(node.getAttribute('x')), Number(node.getAttribute('y')));
        paint(sprite.querySelector(ref));
      } else {
        for (const child of node.children) paint(child);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.scale(7, 7);
    ctx.translate(-28, -16);
    paint(sprite);
    ctx.restore();
  }

  function drawCardDial(ctx, color, scan) {
    ctx.save();
    ctx.translate(916, 277);
    const ring = (radius, width, shade, fraction = 1) => {
      ctx.beginPath();
      ctx.strokeStyle = color(shade);
      ctx.lineWidth = width;
      const start = fraction === 1 ? 0 : -Math.PI / 2;
      ctx.arc(0, 0, radius, start, start + 2 * Math.PI * fraction);
      ctx.stroke();
    };
    ring(222, 2, 'line');
    ctx.save();
    for (let tick = 0; tick < 120; tick++) {
      const major = tick % 30 === 0;
      ctx.fillStyle = color(major ? 'red' : 'control-line');
      if (major) ctx.fillRect(-2, -231, 4, 21);
      else ctx.fillRect(-1, -212, 2, 6);
      ctx.rotate(Math.PI / 60);
    }
    ctx.restore();
    ring(193, 7, 'line');
    ctx.lineCap = 'round';
    if (scan.score) ring(193, 7, 'red', scan.score / 100);
    drawCardCrab(ctx, scan.region, scan.score);
    ctx.restore();
  }

  // Include only the original summary and artwork, never the raw readings.
  $('cc-save').addEventListener('click', () => {
    if (!result) return;
    try {
      const card = document.createElement('canvas');
      card.width = 1200;
      card.height = 630;
      const ctx = card.getContext('2d');
      const tone = getComputedStyle(panel);
      const color = name => tone.getPropertyValue('--' + name).trim();
      const line = (value, x, y, size, shade, weight = 500, width = 594) => {
        ctx.font = weight + ' ' + size + 'px "DM Sans", "Noto Sans SC", "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = color(shade);
        ctx.fillText(value, x, y, width);
      };
      ctx.fillStyle = color('surface');
      ctx.fillRect(0, 0, card.width, card.height);
      ctx.fillStyle = color('red');
      ctx.fillRect(0, 0, card.width, 12);
      line('RED ROCK   /   BROWSER SCAN', 74, 95, 24, 'link', 700);
      line($('cc-title').textContent, 72, 177, 54, 'ink', 700);
      line("Classement des paramètres de la Chine continentale", 74, 265, 31, 'copy');
      const score = String(result.score);
      line(score, 66, 414, 150, 'red', 700);
      const scoreWidth = ctx.measureText(score).width;
      line('/ 100', 84 + scoreWidth, 414, 58, 'copy', 500);
      line(result.text, 74, 486, 30, 'ink');
      drawCardDial(ctx, color, result);
      ctx.fillStyle = color('line');
      ctx.fillRect(74, 534, 1052, 2);
      line("Vérification indépendante du navigateur. Ce n'est pas un résultat officiel de Claude.", 74, 586, 24, 'muted', 500, 1052);
      const link = document.createElement('a');
      link.download = 'redrock-claude-check.png';
      link.href = card.toDataURL('image/png');
      document.body.append(link);
      link.click();
      link.remove();
      message.textContent = "Carte sommaire créée sans lectures individuelles.";
    } catch {
      message.textContent = "Impossible d'enregistrer la carte. Copiez plutôt le rapport.";
    }
  });
})();
