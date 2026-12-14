"""Regression checks for the built preview. Run with python -B scripts/test_catalogue.py."""
import json
import unittest
from pathlib import Path
from urllib.parse import parse_qs, urlsplit, urljoin

from lxml import html

from pricing_display import ai_rate, purchase_catalogue

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
LANGUAGES = ('', 'en', 'zh-hant', 'ja', 'ko', 'fr', 'de')
PRODUCTS = json.loads((ROOT / 'data/product-pages.json').read_text())


def page(relative):
    return html.fromstring((DIST / relative).read_text())


class CatalogueTest(unittest.TestCase):
    def test_shared_proxy_client_picker(self):
        routes = ('static-proxies', 'static-daily-proxies', 'datacenter-proxies',
                  'ai-dedicated-line', 'live-proxies')
        for lang in LANGUAGES:
            for route in routes:
                with self.subTest(locale=lang, route=route):
                    doc = page(Path(lang) / 'dashboard' / (route + '.html'))
                    self.assertEqual(doc.xpath('//*[@id="ai-address"]//button/@class'),
                                     ['ai-icon ai-copy', 'ai-icon ai-qr'])
                    self.assertEqual(doc.xpath('//*[@id="ai-qr"]//*[@role="tab"]/@id'),
                                     ['qr-sr', 'qr-nb', 'qr-v2', 'qr-clash'])
                    self.assertEqual(len(doc.xpath('//*[@id="ai-clash"]//button')), 2)
                    self.assertFalse(doc.xpath('//*[@id="ai-more" or @class="dc-link" or @data-clash]'))
                    self.assertEqual(len(doc.xpath('//*[@id="ai-row"]//td')),
                                     len(doc.xpath('//*[@id="ai-scroll"]//th')))
                    if route == 'datacenter-proxies':
                        self.assertTrue(doc.xpath('//*[@id="dc-all"]'))
                        self.assertTrue(doc.xpath('//*[@id="dc-batch"]'))

    def test_product_destinations(self):
        for lang in LANGUAGES:
            with self.subTest(locale=lang):
                path = '/' + lang if lang else ''
                root = page(Path(lang) / 'products.html')
                cards = {node.get('id'): node for node in root.xpath('//article[@data-product-family]')}
                self.assertEqual(set(cards), set(PRODUCTS))
                self.assertEqual(len(root.xpath('//*[@id="all-product-pricing"]//tbody')), 4)
                self.assertEqual(cards['ai'].get('data-product-family'), 'static')
                self.assertEqual(cards['live'].get('data-product-family'), 'static')
                for key, product in PRODUCTS.items():
                    detail = path + '/products/' + product['slug']
                    self.assertEqual(root.xpath('//*[@data-mega-product=$key]/@href', key=key), [detail])
                    self.assertEqual(root.xpath('//*[@id=$row]//a/@href', row='price-' + key), [detail])
                    links = cards[key].xpath('.//*[@class="catalog-product-actions"]/a/@href')
                    self.assertEqual(links[0], detail)
                    product_doc = page(detail.lstrip('/') + '.html')
                    self.assertEqual(product_doc.xpath('//main/section[1]//a[@class="button"]/@href'), [links[-1]])
                    self.assertEqual(urlsplit(links[-1]).path, path + '/dashboard/purchase')
                    self.assertEqual(parse_qs(urlsplit(links[-1]).query), {'tab': [key], 'demo': ['1']})
                self.assertIn(ai_rate(ROOT), root.get_element_by_id('price-ai').text_content())
                old = page(Path(lang) / 'pricing.html')
                self.assertEqual(old.xpath('//a/@href'), [path + '/products'])
                self.assertIn('location.search + location.hash', old.xpath('//script/text()')[0])

    def test_country_flags(self):
        from purchase_display import plan_country
        flags = (DIST / 'assets/plan-flags.svg').read_text()
        for plans in purchase_catalogue(ROOT)['products'].values():
            for plan in plans:
                if plan['location']:
                    country = plan_country(plan['location'])
                    self.assertIsNotNone(country, plan['location'])
                    self.assertIn(f'id="{country}"', flags)

    def test_login_and_brand(self):
        for lang in LANGUAGES:
            with self.subTest(locale=lang):
                home = page(Path(lang) / 'index.html')
                graph = json.loads(home.xpath('//script[@data-rr-seo]/text()')[0])['@graph']
                self.assertEqual({n['@type'] for n in graph}, {'WebSite', 'Organization'})
                self.assertEqual(home.xpath('//meta[@property="og:site_name"]/@content'), ['REDROCK'])
                titles = {page(Path(lang) / (name + '.html')).findtext('head/title')
                          for name in ('register', 'login', 'forgot-password')}
                self.assertEqual(len(titles), 3)
                login = page(Path(lang) / 'login.html')
                self.assertEqual(set(login.xpath('//*[@data-signin-provider]/@data-signin-provider')),
                                 {'google', 'github', 'discord'})
                self.assertEqual(login.xpath('//*[@id="provider-demo"]//a/@href'),
                                 [('/' + lang if lang else '') + '/dashboard'])

    def test_preview_links(self):
        failures = []
        for file in DIST.rglob('*.html'):
            doc = page(file)
            self.assertIn('REDROCK', doc.findtext('head/title'), file)
            self.assertEqual(doc.xpath('//meta[@name="robots"]/@content'), ['noindex, follow'], file)
            if doc.xpath('//*[@id="workspace-shell"]//select'):
                self.assertEqual(doc.xpath('//script[@data-workspace-select]/@src'), ['/workspace-select.js'], file)
            base = '/' + file.relative_to(DIST).as_posix()
            for url in doc.xpath('//a/@href | //script/@src | //img/@src | //link[@rel="stylesheet"]/@href'):
                link = urlsplit(urljoin(base, url))
                if link.scheme or link.netloc or not link.path:
                    continue
                target = DIST / link.path.lstrip('/')
                if not any(p.is_file() for p in (target, target / 'index.html', target.with_suffix('.html'))):
                    failures.append((base, url))
        self.assertFalse(failures, failures[:5])


if __name__ == '__main__':
    unittest.main()
