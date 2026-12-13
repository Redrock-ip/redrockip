# English edition

The Chinese HTML files in `dist/` remain the source pages. English pages and localized scripts are generated into `dist/en/`, with the same page names, IDs, anchors, product routes and interactions.

Run from the repository root after editing source content or translation maps:

```sh
python locales/build-english.py
```

Maps are merged in this order: marketing, company, account, tools, navigation, common, corrections. Longer source strings match first, in one pass. Keep template expressions and markup intact when adding translations. English scripts must pass `node --check`; review translated attributes and runtime messages as well as visible copy.

Images, downloads and CSS are shared. Navigation stays within the selected language; the header switch links to the matching page and preserves its query and fragment. `locale.css` contains English layout adjustments, the translated FAQ CSS hint and the shared footer columns.

Both editions remain visual previews with the same backend limitations. The contact component uses Telegram `@RedrockIP` and the existing support email. The enterprise WeChat QR code is pending the correct source asset; no substitute code or account has been added.

The generator first runs `scripts/build-nav-menus.py`. It builds the eight-product pricing menu, two-tool menu and pricing overview from `catalog-products.json` and the checked public package references in `data/pricing-reference.json`. Starting prices use the lowest listed unit rates and summarize coverage. Exact package amounts are shown when customers choose a package. Display amounts use the original site’s `$` symbol. Refresh and verify the reference data before regenerating updated prices. Hover is an enhancement; native details/summary keeps both menus usable with click, keyboard and touch.

Workspace pages live at `/dashboard/purchase`, `/dashboard/recharge`, `/dashboard/orders`, `/dashboard/affiliate`, `/dashboard/usage` and `/dashboard/cdk`, with matching `/en/dashboard/…` routes. Their source bodies are in `workspace-templates/`; `scripts/build-workspace-pages.py` assembles the shared sidebar/header/footer before translation. Workspace translation maps are loaded before common overrides. The generator resolves nested page assets and preserves language within navigation. CDK generation and redemption use demo codes stored only in the current tab. The official CDK link opens the authenticated site for real operations. Real payment, purchase, account and referral operations remain on the original site; all new local interactions clearly identify their preview or sample states.

## Additional languages

The header switches between Simplified Chinese, Traditional Chinese, English, Japanese, Korean, French and German. The shared menu uses the paired page URL as its route and preserves the query string and fragment. Root and English pages remain the source documents. New locale pages have their own URLs and do not call a translation service.

Edit the checked-in dictionaries in `locales/international/`. Traditional Chinese uses the Simplified Chinese text as its source. Japanese, Korean, French and German use English. The dictionaries include machine translations with editorial revisions. Keep tokens in braces, prices and product identifiers intact. Add new translatable script literals to `script-strings.json` under the matching filename, excluding program identifiers, selectors and URLs.

Run `python -B scripts/build-locales.py` to regenerate just the five additional trees. A full `python -B locales/build-english.py` rebuild also runs this step after the original pages have been generated. The additional pages inherit the preview's noindex policy.

## Homepage language selection

Only the unprefixed preview homepage runs automatic language selection. Build it with `python -B scripts/build-locales.py`. The builder inlines `home-language.js` and `home-entry.js` in that page only. Test the built script and the production handler with `node --test scripts/home-language.test.cjs`.

A supported `?lang=` value overrides the saved language for a visit. The menu saves explicit choices in a host-only `rr_lang` cookie for up to a year. Automatic selection uses only the same-origin CDN trace region, with a 900 ms timeout and a browser language fallback. Only the locale and expiry are stored in the tab's session storage for 30 minutes. Localized URLs, tools, login, product pages and dashboard pages skip the lookup.

The public production release has a different route layout. Once the seven homepages are deployed at `/` (English), `/zh`, `/zh-hant/`, `/ja/`, `/ko/`, `/fr/` and `/de/`, bundle the matching EdgeOne handler from the repository root.

```sh
cat locales/home-language.js deploy/edgeone-entry.js > edgeone-home-language.js
```

Bind the function to the exact root path on redrock-ip.com before the shared page cache. It uses the country code already available in the request. No trace call or IP lookup is required there. The handler is independent of the static preview deployment.
