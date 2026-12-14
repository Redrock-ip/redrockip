"""Render the additional static locales from the existing paired pages and checked-in messages."""
import argparse
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit

from lxml import html

from build_seo import SITE_NAME

LOCALES = {'ja': 'ja', 'ko': 'ko', 'zh-hant': 'zh-Hant', 'fr': 'fr', 'de': 'de'}
SVG = re.compile(r'<svg\b[^>]*>.*?</svg>', re.S | re.I)
HAN = re.compile(r'[\u3400-\u9fff]+')
UI_FIELDS = ('aria-label', 'aria-description', 'placeholder', 'alt', 'title', 'data-contact-product', 'data-label', 'data-copy-label')
SHARED = {'language-switch.js', 'site-theme.js', 'solutions-logos.js', 'residential-world.js', 'mesa-scenes.js', 'mesa-cast.js'}


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def translate(value, messages, traditional):
    if not value or not value.strip():
        return value
    if traditional:
        return HAN.sub(lambda m: messages.get(m[0], m[0]), value)
    text = ' '.join(value.split())
    result = messages.get(text)
    if not result or text == result:
        return value
    return value[:len(value)-len(value.lstrip())] + result + value[len(value.rstrip()):]


def render_page(source, relative, locale, messages, pages, scripts, page_labels=None):
    traditional = locale == 'zh-hant'
    def translate_text(value):
        if page_labels and value and value.strip() in page_labels:
            return value.replace(value.strip(), page_labels[value.strip()])
        return translate(value, messages, traditional)
    svgs = []

    def keep_svg(match):
        svgs.append(match[0])
        return f'<span data-local-svg="{len(svgs)-1}"></span>'

    doc = html.document_fromstring(SVG.sub(keep_svg, source))
    for node in doc.xpath('//script[@data-home-language]'):
        node.getparent().remove(node)
    doc.set('lang', LOCALES[locale])
    base = ('/' if traditional else '/en/') + relative.as_posix()
    for el in doc.iter():
        if not isinstance(el.tag, str):
            continue
        if el.tag not in {'script', 'style', 'code', 'pre', 'kbd', 'samp'} and el.get('class') != 'en' and not el.xpath('ancestor::pre|ancestor::code'):
            el.text = translate_text(el.text)
        el.tail = translate_text(el.tail)
        for key in UI_FIELDS:
            if el.get(key):
                el.set(key, translate_text(el.get(key)))
        if el.tag == 'meta' and el.get('name') == 'description':
            el.set('content', translate_text(el.get('content')))
        for attr in ('href', 'src', 'poster', 'action'):
            value = el.get(attr)
            if not value:
                continue
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            resolved = urlsplit(urljoin(base, value)).path
            route = resolved.removeprefix('/en/').lstrip('/')
            key = route.removesuffix('.html').removesuffix('/')
            if key in ('index', 'en'):
                key = ''
            if el.get('data-language-switch') is not None:
                target = relative.with_suffix('').as_posix()
                el.set('href', '/en/' + (target if target != 'index' else ''))
                el.set('lang', 'en')
                el.set('hreflang', 'en')
                el.set('aria-label', 'English')
                el.text = 'EN'
            elif el.tag == 'a' and key in pages:
                el.set(attr, urlunsplit(url._replace(path=f'/{locale}/{key}')))
            elif el.tag == 'script' and route in scripts:
                el.set(attr, urlunsplit(url._replace(path=f'/{locale}/{route}')))
            else:
                el.set(attr, urlunsplit(url._replace(path=resolved)))

    if relative.parts[0] in {'dashboard', 'dashboard.html'}:
        heading = doc.find('.//main//h1')
        if heading is not None:
            doc.find('head/title').text = heading.text_content().strip() + ' · REDROCK'

    # Share the translated title and the brand without inheriting another
    # language's URL or allowing the demo pages to be indexed.
    public = bool(doc.xpath('//head/meta[@property="og:site_name"]'))
    home_schema = doc.xpath('//head/script[@data-rr-seo]/text()') if relative == Path('index.html') else []
    for node in doc.xpath('//head/link[@rel="canonical" or @hreflang] | //head/meta[starts-with(@property,"og:") or starts-with(@name,"twitter:")] | //head/script[@type="application/ld+json"]'):
        node.getparent().remove(node)
    if public:
        head = doc.find('head')
        social = {'site_name': SITE_NAME, 'title': head.findtext('title'),
                  'description': head.find('meta[@name="description"]').get('content'),
                  'type': 'article' if relative.parts[0] == 'blog' else 'website'}
        for key, value in social.items():
            head.append(html.Element('meta', property='og:' + key, content=value))
        if home_schema:
            data = json.loads(home_schema[0])
            for node in data['@graph']:
                if node['@type'] == 'WebSite':
                    node.update({'inLanguage': LOCALES[locale], '@id': '#website', 'url': './'})
            schema = html.Element('script', type='application/ld+json', **{'data-rr-seo': ''})
            schema.text = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
            head.append(schema)
    result = html.tostring(doc, encoding='unicode', method='html', doctype='<!doctype html>')
    return re.sub(r'<span data-local-svg="(\d+)"></span>', lambda m: svgs[int(m[1])], result)


def render_script(source, name, locale, messages, tokens):
    if locale == 'zh-hant':
        source = translate(source, messages, True)
    else:
        # Only translate display literals that differ in the two original scripts.
        changes = {}
        for token in tokens.get(name, []):
            replacement = '<br>'.join(translate(part, messages, False) for part in token.split('<br>'))
            if token == replacement:
                continue
            for quote in ("'", '"', chr(96)):
                literal = quote + token.replace('\\', '\\\\').replace(quote, '\\'+quote).replace('\n', '\\n') + quote
                changes[literal] = json.dumps(replacement, ensure_ascii=False)
        if changes:
            source = re.sub('|'.join(map(re.escape, sorted(changes, key=len, reverse=True))), lambda m: changes[m[0]], source)
    source = source.replace("document.documentElement.lang === 'en' ? '/en' : ''", repr('/' + locale))
    if name == 'navigation-loading.js':
        source = source.replace(r'/^\/en(?=', r'/^\/' + locale + '(?=')
    if name == 'claude-checker.js':
        source = re.sub(r"new Intl.DisplayNames\('(?:en-US|zh-CN)'", 'new Intl.DisplayNames(' + repr(LOCALES[locale]), source)
    if name == 'catalog.js' and locale != 'zh-hant':
        source = re.sub(r"status.textContent = value === 'all'.*?;", lambda _: 'status.textContent = ' +
                        json.dumps(messages['Showing all 9 product types'], ensure_ascii=False) + ".replace('9', count);", source, count=1)
    if name == 'blog.js':
        source = source.replace("document.documentElement.lang === 'en'", 'false' if locale == 'zh-hant' else 'true')
        source = source.replace("(visible === 1 ? '1 post' : visible + ' posts')",
                                "(visible === 1 ? " + json.dumps(messages['1 post'], ensure_ascii=False) +
                                " : visible + " + json.dumps(messages[' posts'], ensure_ascii=False) + ")")
    return source


def build_home_entry(root):
    # Inline only on the unprefixed homepage. Explicit locale paths never run detection.
    file = root/'dist/index.html'
    source = re.sub(r'<script data-home-language[^>]*>.*?</script>', '', file.read_text(), flags=re.S)
    code = '\n'.join((root/'locales'/name).read_text() for name in ('home-language.js', 'home-entry.js'))
    entry = '<script data-home-language="">(() => {\n' + code + 'return routeHome();\n})();</script>'
    head = re.search(r'<meta charset="utf-8">', source, re.I)
    if not head:
        raise ValueError('Missing homepage charset')
    file.write_text(source[:head.end()] + entry + source[head.end():], encoding='utf-8')


def pricing_redirects(dist):
    rules = []
    for prefix, lang in {'': 'zh-CN', 'en': 'en', **LOCALES}.items():
        base = '/' + prefix if prefix else ''
        target = base + '/products'
        rules.extend(f'{base}/pricing{suffix} {target} 301\n' for suffix in ('', '/', '.html'))
        # Sites serves static HTML on extensionless URLs. Preserve search parameters and product anchors.
        label = html.fromstring((dist / prefix / 'products.html').read_text()).xpath('//*[@id="pricing-overview-title"]')[0].text_content()
        (dist / prefix / 'pricing.html').write_text(
            f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8">'
            '<meta name="robots" content="noindex, follow">'
            f'<title>{escape(label)} | REDROCK</title>'
            f'<script>location.replace("{target}" + location.search + location.hash)</script>'
            f'<meta http-equiv="refresh" content="0;url={target}"></head>'
            f'<body><a href="{target}">{escape(label)}</a></body></html>\n'
        )
    (dist / '_redirects').write_text(''.join(rules))


def build(root):
    build_home_entry(root)
    dist = root / 'dist'
    folder = root / 'locales' / 'international'
    files = sorted(p.relative_to(dist/'en') for p in (dist/'en').rglob('*.html') if p.name != 'pricing.html')
    pages = {f.with_suffix('').as_posix() for f in files} - {'index'} | {''}
    tokens = load(folder/'script-strings.json')
    lines = load(root/'locales/ai-lines.json')
    for locale in LOCALES:
        messages = load(folder/(locale+'.json'))
        messages.update({k.replace('RED ROCK', 'REDROCK'): v.replace('RED ROCK', 'REDROCK')
                         for k, v in messages.items() if 'RED ROCK' in k and 'LIMITED' not in k})
        source = dist if locale == 'zh-hant' else dist/'en'
        out = dist / locale
        out.mkdir(exist_ok=True)
        scripts = set()
        for script in sorted((dist/'en').glob('*.js')) + [dist/'blog.js']:
            if script.name in SHARED:
                continue
            original = dist/'blog.js' if script.name == 'blog.js' else source/script.name
            code = original.read_text()
            result = render_script(code, script.name, locale, messages, tokens)
            if result != code:
                scripts.add(script.name)
                (out/script.name).write_text(result, encoding='utf-8')
        line_labels = {(key if locale == 'zh-hant' else row['en']): row[locale] for key, row in lines.items()}
        for relative in files:
            markup = (source/relative).read_text()
            labels = line_labels if 'id="ai-list"' in markup or 'id="setup-form"' in markup else None
            page = render_page(markup, relative, locale, messages, pages, scripts, labels)
            dest = out/relative
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(page, encoding='utf-8')
        expected = set(files) | {Path(s) for s in scripts}
        for f in out.rglob('*'):
            if f.suffix in ('.html', '.js') and f.relative_to(out) not in expected:
                f.unlink()
        print(f'{locale}: {len(files)} pages and {len(scripts)} localized scripts')

    pricing_redirects(dist)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
    build(parser.parse_args().root.resolve())
