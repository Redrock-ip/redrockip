"""Prepare the release's static files for a GitHub Pages project URL."""

import argparse
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit

from lxml import html


ASSET_URL = re.compile(r"""(url\(\s*['"]?)(/(?!/)[^\s'")]+)""", re.IGNORECASE)
DEMO_STYLES = {'/workspace-demo.css', '/payment-preview.css'}


def pages_url(value, page, base):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path or value.startswith('//'):
        return value
    path = urlsplit(urljoin(page, value)).path
    return urlunsplit(url._replace(path=base + path))


def stylesheet(source, base):
    return ASSET_URL.sub(lambda match: match[1] + base + match[2], source)


def update_page(file, root, base):
    page = '/' + file.relative_to(root).as_posix()
    document = html.document_fromstring(file.read_bytes(), parser=html.HTMLParser(encoding='utf-8'))
    for link in document.xpath('//link[@rel="stylesheet"][@href]'):
        path = urlsplit(urljoin(page, link.get('href'))).path
        if path in DEMO_STYLES and not (root / path.lstrip('/')).is_file():
            link.getparent().remove(link)

    for element in document.xpath('//*[@href or @src or @action or @poster or @style]'):
        for attribute in ('href', 'src', 'action', 'poster'):
            value = element.get(attribute)
            if value:
                element.set(attribute, pages_url(value, page, base))
        inline_style = element.get('style')
        if inline_style:
            element.set('style', stylesheet(inline_style, base))

    for style in document.xpath('//style[text()]'):
        style.text = stylesheet(style.text, base)

    head = document.find('head')
    for meta in head.xpath('./meta[@name="robots"]'):
        head.remove(meta)
    head.append(html.Element('meta', name='robots', content='noindex, follow'))
    file.write_text(html.tostring(document, encoding='unicode', doctype='<!doctype html>'), encoding='utf-8')


def replace_once(file, old, new):
    source = file.read_text(encoding='utf-8')
    if source.count(old) != 1:
        raise ValueError(f'Expected one runtime path in {file}')
    file.write_text(source.replace(old, new, 1), encoding='utf-8')


def build(source, output, base):
    base = base.rstrip('/')
    if not re.fullmatch(r'(?:/[A-Za-z0-9._-]+)*', base) or any(
        part in ('.', '..') for part in base.split('/')
    ):
        raise ValueError(f'Invalid Pages base path: {base}')
    shutil.copytree(source, output)
    for page in output.rglob('*.html'):
        update_page(page, output, base)

    # Pages ignores _redirects. Keep existing bookmarks for the merged pricing catalogue.
    labels = {'': 'Products and pricing', 'en': 'Products and pricing', 'zh': '产品与价格',
              'zh-hant': '產品與價格', 'ja': '製品と料金', 'ko': '제품 및 요금',
              'fr': 'Produits et tarifs', 'de': 'Produkte und Preise'}
    for locale, label in labels.items():
        destination = '' if locale in ('', 'en') else '/' + locale
        target = base + destination + '/products'
        redirect = (
            '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex, follow">'
            f'<title>{label} | REDROCK</title>'
            f'<script>location.replace({json.dumps(target)} + location.search + location.hash)</script>'
            f'<meta http-equiv="refresh" content="0;url={target}"><a href="{target}">{label}</a>\n'
        )
        for filename in ('pricing.html', 'pricing/index.html'):
            path = output / locale / filename
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(redirect, encoding='utf-8')

    if base:
        for style in output.rglob('*.css'):
            original = style.read_text(encoding='utf-8')
            updated = stylesheet(original, base)
            if updated != original:
                style.write_text(updated, encoding='utf-8')

        # These paths are created at runtime, after the static HTML has been rewritten.
        for script in output.rglob('*.js'):
            source_js = script.read_text(encoding='utf-8')
            updated = source_js.replace("'/assets/", "'" + base + "/assets/")
            if updated != source_js:
                script.write_text(updated, encoding='utf-8')

        base_literal = json.dumps(base)
        replace_once(output / 'release-runtime.js',
                     "const local = path => prefix + path;",
                     f"const local = path => {base_literal} + prefix + path;")
        prefix = re.escape(base).replace('/', r'\/')
        for script in output.rglob('navigation-loading.js'):
            replace_once(script, 'const route = path => path.replace(',
                         f"const route = path => path.replace(/^{prefix}(?=\\/|$)/, '').replace(")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('base')
    args = parser.parse_args()
    build(args.source, args.output, args.base)
