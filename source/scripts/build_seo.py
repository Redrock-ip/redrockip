"""Build search and sharing metadata for the preview and formal REDROCK site."""

import argparse
import json
import re
from pathlib import Path, PurePosixPath
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
from xml.etree import ElementTree as ET

from lxml import html


ORIGIN = 'https://redrock-ip.com'
SITE_NAME = 'REDROCK'
STYLE_REVISION = 'contrast'
LANGUAGES = {'en': 'en', 'zh': 'zh-CN'}
LOCALES = {'en': 'en_US', 'zh': 'zh_CN'}
SITEMAP_NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
XHTML_NS = 'http://www.w3.org/1999/xhtml'
HEAD = re.compile(r'<head\b[^>]*>.*?</head>', re.DOTALL | re.IGNORECASE)
TOOL_ROUTES = {tool: 'tools/' + tool for tool in (
    'proxy-checker', 'device-checker', 'proxy-shuffler', 'environment-checker', 'claude-checker',
)}
# The existing legal pages are served by the production application.
LEGAL_ROUTES = ('terms', 'privacy')


def public_path(route, language):
    prefix = '/zh' if language == 'zh' else ''
    return (prefix + '/' + route).rstrip('/') or '/'


def alternate_urls(route):
    urls = {tag: ORIGIN + public_path(route, language) for language, tag in LANGUAGES.items()}
    return {**urls, 'x-default': urls['en']}


def normalized_path(path):
    path = path.removesuffix('/index.html').removesuffix('.html')
    return path.rstrip('/') or '/'


def breadcrumbs(entries):
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': index, 'name': name, 'item': item}
        for index, (name, item) in enumerate(entries, 1)
    ]}


class SiteSeo:
    def __init__(self, root):
        data = root / 'data'
        self.pages = json.loads((data / 'seo-pages.json').read_text(encoding='utf-8'))
        products = json.loads((data / 'product-pages.json').read_text(encoding='utf-8'))
        for product in products.values():
            self.pages['products/' + product['slug']] = {
                language: (product[language]['title'], product[language]['summary'])
                for language in LANGUAGES
            }
        self.posts = {
            'blog/' + post['slug']: post
            for post in json.loads((data / 'blog-posts.json').read_text(encoding='utf-8'))
        }
        self.routes = {*self.pages, *self.posts}

    def identify(self, relative):
        parts = relative.parts
        english = parts[0] == 'en'
        local = PurePosixPath(*parts[1:]) if english else PurePosixPath(*parts)
        route = '' if local == PurePosixPath('index.html') else local.with_suffix('').as_posix()
        return TOOL_ROUTES.get(route, route), 'en' if english else 'zh'

    def published_file(self, relative):
        route, language = self.identify(relative)
        if route not in self.routes:
            return relative
        directory = PurePosixPath('zh') if language == 'zh' else PurePosixPath()
        return directory / (route + '.html' if route else 'index.html')

    def rewrite_release_links(self, document, relative):
        """Resolve links from their original location before public HTML files move."""
        source_path = '/' + relative.as_posix()
        _, language = self.identify(relative)
        moved = self.published_file(relative) != relative
        for element, attribute in (
            *((node, 'href') for node in document.xpath('//a[@href] | //link[@href]')),
            *((node, 'src') for node in document.xpath('//script[@src] | //img[@src] | //iframe[@src] | //source[@src]')),
            *((node, 'action') for node in document.xpath('//form[@action]')),
        ):
            value = element.get(attribute)
            old = urlsplit(value)
            if old.scheme or old.netloc or not old.path:
                continue
            url = urlsplit(urljoin(source_path, value))
            route_path = normalized_path(url.path)
            page_language = 'en' if route_path == '/en' or route_path.startswith('/en/') else 'zh'
            raw_route = route_path.removeprefix('/en') if page_language == 'en' else route_path
            route = raw_route.lstrip('/')
            route = TOOL_ROUTES.get(route, route)
            if element.tag == 'a' and route in self.routes:
                path = public_path(route, page_language)
            elif element.tag == 'a' and route in LEGAL_ROUTES:
                path = public_path(route, language)
            elif moved:
                path = url.path
            else:
                continue
            element.set(attribute, urlunsplit(url._replace(path=path)))

    def update_head(self, head, relative, production):
        route, language = self.identify(relative)
        public = route in self.routes
        workspace = route == 'dashboard' or route.startswith('dashboard/')
        style_revision = 'workspace-palette' if workspace else STYLE_REVISION
        for node in head.xpath('./script[@data-site-theme] | ./link[@data-site-theme] | ./script[@data-workspace-select]'):
            head.remove(node)
        stylesheets = head.xpath('./link[@rel="stylesheet" and @href]')
        theme_script = html.Element('script', src='/site-theme.js?v=1', attrib={'data-site-theme': ''})
        if stylesheets:
            stylesheets[0].addprevious(theme_script)
        else:
            head.append(theme_script)
        if workspace:
            theme_script.addnext(html.Element('script', src='/workspace-select.js', defer='defer',
                                              attrib={'data-workspace-select': ''}))
        for node in stylesheets:
            url = urlsplit(node.get('href'))
            if url.scheme or url.netloc or not url.path.endswith('.css'):
                continue
            query = [(key, value) for key, value in parse_qsl(url.query, keep_blank_values=True) if key != 'theme']
            query.append(('theme', style_revision))
            node.set('href', urlunsplit(url._replace(query=urlencode(query))))
        theme_revision = style_revision if workspace else '1'
        head.append(html.Element('link', rel='stylesheet', href=f'/site-theme.css?v={theme_revision}', attrib={'data-site-theme': ''}))
        for node in head.xpath(
            './meta[@name="robots" or starts-with(@name,"twitter:") or starts-with(@property,"og:")]'
            ' | ./link[@rel="canonical" or (@rel="alternate" and @hreflang)]'
            ' | ./script[@type="application/ld+json" and @data-rr-seo]'
        ):
            head.remove(node)
        robots = 'index, follow, max-image-preview:large' if production and public else 'noindex, follow'
        head.append(html.Element('meta', name='robots', content=robots))
        if not public:
            for node in head.xpath('./title | ./meta[@name="description"]'):
                key = 'content' if node.tag == 'meta' else None
                text = node.get(key) if key else node.text
                updated = (text or '').replace('RED ROCK', SITE_NAME)
                if key:
                    node.set(key, updated)
                else:
                    node.text = updated
            return

        post = self.posts.get(route)
        if post:
            item = post[language]
            heading, description = item['title'], item['description']
            image = f'{ORIGIN}/assets/blog/{post["cover"]}.webp'
        else:
            heading, description = self.pages[route][language]
            image = ORIGIN + '/assets/logo.jpg'
        title = heading + ' | ' + SITE_NAME if SITE_NAME not in heading else heading
        for node in head.xpath('./title | ./meta[@name="description"]'):
            head.remove(node)
        title_element = html.Element('title')
        title_element.text = title
        head.append(title_element)
        head.append(html.Element('meta', name='description', content=description))

        urls = alternate_urls(route)
        canonical = urls[LANGUAGES[language]]
        head.append(html.Element('link', rel='canonical', href=canonical))
        for tag, url in urls.items():
            head.append(html.Element('link', rel='alternate', hreflang=tag, href=url))

        social = {
            'site_name': SITE_NAME, 'title': title, 'description': description,
            'url': canonical, 'type': 'article' if post else 'website',
            'locale': LOCALES[language], 'locale:alternate': LOCALES['zh' if language == 'en' else 'en'],
            'image': image, 'image:alt': post[language]['alt'] if post else SITE_NAME,
        }
        for key, value in social.items():
            head.append(html.Element('meta', property='og:' + key, content=value))
        head.append(html.Element('meta', name='twitter:card', content='summary_large_image' if post else 'summary'))

        schema = self.structured_data(route, language, canonical, heading, description, image, post)
        if schema:
            node = html.Element('script', type='application/ld+json', **{'data-rr-seo': ''})
            node.text = json.dumps(schema, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
            head.append(node)

    def structured_data(self, route, language, url, heading, description, image, post):
        locale = LANGUAGES[language]
        organization = {'@type': 'Organization', '@id': ORIGIN + '/#organization', 'name': SITE_NAME,
                        'url': ORIGIN + '/', 'logo': ORIGIN + '/assets/logo.jpg'}
        if not route:
            graph = [organization, {
                '@type': 'WebSite', '@id': url + '#website', 'url': url, 'name': SITE_NAME,
                'inLanguage': locale, 'publisher': {'@id': organization['@id']},
            }]
        elif post:
            blog_url = ORIGIN + public_path('blog', language)
            crumbs = [
                ('首页' if language == 'zh' else 'Home', ORIGIN + public_path('', language)),
                ('博客' if language == 'zh' else 'Blog', blog_url),
                (heading, url),
            ]
            graph = [organization, {
                '@type': 'BlogPosting', '@id': url + '#article', 'mainEntityOfPage': url,
                'headline': heading, 'description': description, 'inLanguage': locale,
                'datePublished': post[language]['datetime'], 'image': image,
                'publisher': {'@id': organization['@id']}, 'isPartOf': {'@type': 'Blog', 'url': blog_url},
            }, breadcrumbs(crumbs)]
        elif route == 'blog':
            graph = [{'@type': 'Blog', 'url': url, 'name': heading, 'description': description, 'inLanguage': locale}]
        elif route.startswith('products/'):
            crumbs = [
                ('首页' if language == 'zh' else 'Home', ORIGIN + public_path('', language)),
                ('产品' if language == 'zh' else 'Products', ORIGIN + public_path('products', language)),
                (heading, url),
            ]
            graph = [breadcrumbs(crumbs)]
        else:
            return None
        return {'@context': 'https://schema.org', '@graph': graph}

    def write_sitemaps(self, dist):
        ET.register_namespace('', SITEMAP_NS)
        ET.register_namespace('xhtml', XHTML_NS)

        def sitemap_element(name):
            return f'{{{SITEMAP_NS}}}{name}'

        index = ET.Element(sitemap_element('sitemapindex'))
        sections = [
            ('sitemap-pages.xml', [route for route in self.pages if route != 'blog'] + list(LEGAL_ROUTES)),
            ('sitemap-blog.xml', ['blog', *self.posts]),
        ]
        for filename, routes in sections:
            listing = ET.Element(sitemap_element('urlset'))
            for language in LANGUAGES:
                for route in routes:
                    alternate = alternate_urls(route)
                    page = ET.SubElement(listing, sitemap_element('url'))
                    ET.SubElement(page, sitemap_element('loc')).text = alternate[LANGUAGES[language]]
                    for tag, url in alternate.items():
                        ET.SubElement(page, f'{{{XHTML_NS}}}link', rel='alternate', hreflang=tag, href=url)
            ET.indent(listing)
            ET.ElementTree(listing).write(dist / filename, encoding='utf-8', xml_declaration=True)
            entry = ET.SubElement(index, sitemap_element('sitemap'))
            ET.SubElement(entry, sitemap_element('loc')).text = ORIGIN + '/' + filename
        ET.indent(index)
        ET.ElementTree(index).write(dist / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
        (dist / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n', encoding='utf-8')


def build_preview(root):
    site = SiteSeo(root)
    dist = root / 'dist'
    for page in sorted(dist.rglob('*.html')):
        if page.relative_to(dist).parts[0] in {'ja', 'ko', 'zh-hant', 'fr', 'de'}:
            continue
        source = page.read_text(encoding='utf-8')

        def rewrite_head(match):
            head = html.document_fromstring(match.group()).find('head')
            site.update_head(head, page.relative_to(dist), production=False)
            return html.tostring(head, encoding='unicode')

        updated = HEAD.sub(rewrite_head, source, count=1)
        if updated != source:
            page.write_text(updated, encoding='utf-8')
    (dist / 'robots.txt').write_text('User-agent: *\nAllow: /\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
    build_preview(parser.parse_args().root.resolve())
