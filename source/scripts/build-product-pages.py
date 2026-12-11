"""Build the bilingual product landing pages and their internal links."""

import argparse
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from lxml import html

from build_seo import SiteSeo
from pricing_display import coverage, lowest_plan, rate


def load(root, name):
    return json.loads((root / name).read_text(encoding='utf-8'))


def link_products(source, products, prefix, is_catalogue=False):
    for key, product in products.items():
        href = f'{prefix}/products/{product["slug"]}'
        source = source.replace(f'href="products.html#{key}"', f'href="{href}"')
        if is_catalogue:
            heading = f'(<h2 id="product-{re.escape(key)}-title">)'
            link = r'(?:<a class="catalog-detail-link" href="[^"]+">)?'
            source = re.sub(
                heading + link + r'([^<]+)(?:</a>)?(</h2>)',
                lambda match: f'{match[1]}<a class="catalog-detail-link" href="{href}">{match[2]}</a>{match[3]}',
                source, count=1, flags=re.S,
            )
    return source


def website_logo_mark(logo):
    src = '/assets/website-logos/' + escape(logo['asset'])
    image_variables = f"--website-logo-light:url('{src}')"
    if logo.get('dark_asset'):
        dark_src = '/assets/website-logos/' + escape(logo['dark_asset'])
        image_variables += f";--website-logo-dark:url('{dark_src}')"
    return (
        f'<span class="website-logo-mark" style="{image_variables}">'
        f'<img src="{src}" alt="" width="{int(logo["width"])}" '
        f'height="{int(logo["height"])}" loading="lazy" decoding="async"></span>'
    )


def website_logo_button(logo):
    attributes = [f'aria-label="{escape(logo["name"])}"', 'aria-pressed="false"']
    if logo.get('category'):
        attributes.append(f'data-logo-category="{escape(logo["category"])}"')
    if logo.get('front_row'):
        attributes.append('data-logo-front-row')
    if logo.get('monochrome'):
        attributes.append('data-logo-monochrome')
    return f'<button type="button" class="solutions-logo" {" ".join(attributes)}>{website_logo_mark(logo)}</button>'


def add_solutions_logos(source, lang, logos):
    label = '横向浏览网站标志，点选切换颜色' if lang == 'zh' else 'Scroll through website logos. Select one to toggle its color.'
    buttons = ''.join(website_logo_button(logo) for logo in sorted(logos, key=lambda logo: not logo.get('front_row')))
    layer = (
        f'<div class="solutions-logo-layer" data-solutions-logo-layer role="group" aria-label="{label}">'
        f'<span class="solutions-logo-lane solutions-logo-access" tabindex="0">'
        f'<span class="solutions-logo-sequence">{buttons}</span></span></div>'
    )
    source = re.sub(r'<div class="solutions-logo-layer"[^>]*>.*?</div>', '', source, count=1, flags=re.S)
    source, count = re.subn(r'(<section id="solutions"[^>]*>.*?)(</section>)',
                            lambda match: match[1] + layer + match[2], source, count=1, flags=re.S)
    if not count:
        raise ValueError('Homepage work scenarios section is missing')
    source = re.sub(r'<script data-solutions-logos[^>]*></script>', '', source)
    return source.replace('</body>', '<script data-solutions-logos src="/solutions-logos.js?v=brand-mix"></script></body>', 1)


def link_home_product_cards(source):
    def link_card(match):
        key, content, url = match.groups()
        title_id = f'home-product-{key}-title'
        content = content.replace('<h3>', f'<h3 id="{title_id}">', 1)
        return (f'<a class="product" data-product-card data-product-id="{key}" href="{url}" '
                f'aria-labelledby="{title_id}" draggable="false">{content}</a>')

    source = re.sub(r'<article class="product(?: featured)?" data-product-card data-product-id="([\w-]+)">'
                    r'(.*?)<a href="([^"]+)">(?:了解产品|Explore Product) <span>↗</span></a></article>',
                    link_card, source, flags=re.S)
    source = source.replace('<p>拖动或左右滑动，浏览全部', '<p>用滚轮、拖动或左右滑动，浏览全部')
    source = source.replace('<p>Drag or swipe to explore all', '<p>Scroll, drag or swipe to explore all')
    return re.sub(r'((?:href|src)="(?:\.\./)?product-motion\.(?:js|css))(?:\?[^\"]*)?(?=")', r'\1?v=wheel-ease', source)


def update_homepage(source, lang, logos):
    if lang == 'en':
        heading = 'Global Networks<br> <span>In Your Workflow</span>'
        description = 'Rotating Residential, Static Residential, Mobile and Datacenter Proxies for your business.'
        benefits = [
            ('Eight proxy types', 'Compare networks and session options'),
            ('Plan pricing', 'Choose by traffic, IP count, or bandwidth'),
            ('One dashboard', 'Manage connections, orders, and usage'),
        ]
        intro = 'Why REDROCK'
    else:
        heading = '把全球网络<br><span>接入你的工作流</span>'
        description = '提供动态住宅、静态住宅、移动和数据中心代理，适用于数据采集、市场研究与应用测试。'
        benefits = [
            ('八类代理产品', '按网络和会话需求选择'),
            ('多种计费方式', '按流量、IP 数量或带宽选购'),
            ('统一控制台', '管理连接、订单和用量'),
        ]
        intro = '为什么选择 REDROCK'
    source = re.sub(r'<h1(?: class="hero-product-title")?>.*?</h1><p class="intro">.*?</p>',
                    f'<h1 class="hero-product-title">{heading}</h1><p class="intro">{description}</p>',
                    source, count=1, flags=re.S)
    rows = ''.join(f'<div><h3>{title}</h3><p>{detail}</p></div>' for title, detail in benefits)
    source = re.sub(r'<section class="principles"(?: aria-labelledby="why-redrock")?>.*?</section>',
                    f'<section class="principles" aria-labelledby="why-redrock"><h2 id="why-redrock">{intro}</h2>{rows}</section>',
                    source, count=1, flags=re.S)
    backdrop = re.search(r'<div class="hero-backdrop rock-backdrop" aria-hidden="true">(<svg\b.*?</svg>)</div>',
                         source, flags=re.S)
    if backdrop:
        artwork = f'<div class="home-flow" aria-hidden="true">{backdrop[1]}</div>'
        source = source[:backdrop.start()] + source[backdrop.end():]
        source = re.sub(r'<body\b([^>]*)>', lambda match: f'<body data-home-flow{match[1]}>{artwork}', source, count=1)
    source = re.sub(r'<section class="website-examples"[^>]*>.*?</section>\n?', '', source, count=1, flags=re.S)
    source = re.sub(r'(?<=href=")((?:\.\./)?style\.css)(?:\?[^\"]*)?(?=")',
                    r'\1?v=home-brand-mix', source, count=1)
    return add_solutions_logos(link_home_product_cards(source), lang, logos)


ANIMATED_SCENE_LAYERS = {
    "live-connection": '''
        <span class="studio-beam studio-beam--left"></span>
        <span class="studio-beam studio-beam--right"></span>
        <div class="studio-screen">
          <span class="studio-screen-light"></span>
          <span class="studio-live-host"></span>
        </div>''',
    "rotating-residential": '''
        <span class="neighborhood-walker">
          <span class="neighborhood-shadow"></span>
          <span class="neighborhood-walk-frames"></span>
        </span>''',
    "daily-residential": '''
        <div class="daily-window-sky">
          <span class="daily-sky-daylight"></span>
          <span class="daily-sun"></span>
          <span class="daily-moon"></span>
        </div>''',
    "short-term-residential": '''
        <div class="short-term-hourglass">
          <span class="hourglass-stream"></span>
          <span class="hourglass-upper"></span>
          <span class="hourglass-lower"></span>
        </div>''',
    "datacenter": '''
        <span class="datacenter-light"></span>
        <span class="datacenter-fan datacenter-fan--left"><span class="datacenter-rotor"></span></span>
        <span class="datacenter-fan datacenter-fan--right"><span class="datacenter-rotor"></span></span>
        <span class="datacenter-leds"><span></span><span></span><span></span><span></span><span></span></span>''',
    "mobile": '''
        <span class="mobile-waves"><span></span><span></span><span></span></span>
        <span class="mobile-packet"></span>
        <span class="mobile-nodes"><span></span><span></span><span></span><span></span><span></span><span></span></span>''',
    "bandwidth": '''
        <span class="bandwidth-display">∞</span>
        <span class="bandwidth-leds"><span></span><span></span><span></span><span></span><span></span><span></span></span>''',
    "static-residential": '''
        <span class="residential-waves residential-waves--left"><span></span><span></span><span></span></span>
        <span class="residential-waves residential-waves--right"><span></span><span></span><span></span></span>''',
}


def detail_markup(key, product, catalog, all_products, pricing, lang, prefix):
    en = lang == 'en'
    word = lambda zh, english: english if en else zh
    item = product[lang]
    title = escape(item['title'])
    uses = ''.join(f'<li>{escape(entry)}</li>' for entry in item['use'])
    checks = item['checks'] if product.get('consultation') else catalog['checks']
    prerequisites = ''.join(f'<li>{escape(entry)}</li>' for entry in checks)
    faqs = ''.join(f'<section><h3>{escape(question)}</h3><p>{escape(answer)}</p></section>'
                   for question, answer in item['faq'])
    related = ''.join(
        f'<a href="{prefix}/products/{all_products[related_id]["slug"]}">'
        f'<strong>{escape(all_products[related_id][lang]["title"])}</strong>'
        f'<span>{escape(all_products[related_id][lang]["summary"])}</span></a>'
        for related_id in product['related']
    )
    guide = ''
    if product.get('guide'):
        guide = f'<a href="{prefix}/blog/{product["guide"]}">{word("阅读住宅代理指南", "Read the residential proxy guide")}</a>'
    rate_note = ''
    rate_value = ''
    terms = ''
    if product.get('consultation'):
        action_href = f'{prefix}/contact?product={product["slug"]}#company-contact-form'
        action_text = word('咨询 AI 专线', 'Discuss AI Dedicated Line')
        price = escape(product['starting_price'])
    else:
        action_href = f'{prefix}/dashboard/purchase?tab={key}'
        action_text = word('查看可选套餐', 'View available plans')
        price = escape(rate(lowest_plan(pricing))[int(en)])
        rate_note = ' data-release-rate-note'
        rate_value = f' data-release-rate="{key}" data-release-rate-unit-only'
        locations = escape(coverage(pricing)[int(en)])
        terms = f'''
      <dl class="product-detail-terms" id="plan-overview">
        <div><dt>{word('计费方式', 'Billing')}</dt><dd>{escape(catalog['billing'])}</dd></div>
        <div><dt>{word('覆盖地区', 'Locations')}</dt><dd>{locations}</dd></div></dl>
      <p class="product-detail-terms-note">{word('当前报价、可用地区与接入协议以所选套餐为准。', 'Check the selected plan for the current quote, available locations, and supported protocols.')}</p>'''
    slug = product['slug']
    hero_class = 'product-detail-hero'
    backdrop = f'''<img src="/assets/product-scenes/{slug}.webp" alt="" width="1536" height="1024"
           decoding="async" fetchpriority="high">'''
    if key == 'ai':
        hero_class += ' product-detail-hero--ai'
        backdrop = '''<div class="ai-scene">
        <img src="/assets/product-scenes/ai-dedicated-line.webp?v=departure" alt="" width="1536" height="1024"
             decoding="async" fetchpriority="high">
        <div class="ai-scene-screen">
          <code class="ai-scene-code"><span><b>let</b> job = plan();</span><span><b>await</b> job.run();</span><span>save(result);</span><span>// auto running</span></code>
        </div>
        <div class="ai-scene-traveller">
          <span class="ai-scene-shadow"></span>
          <div class="ai-scene-character">
            <span class="ai-scene-foot ai-scene-foot--far"></span>
            <span class="ai-scene-foot ai-scene-foot--near"></span>
            <div class="ai-scene-posture">
              <img class="ai-scene-mascot" src="/assets/product-scenes/ai-dedicated-line-mascot.webp?v=departure"
                   alt="" width="320" height="320" decoding="async">
            </div>
          </div>
        </div>
      </div>'''
    elif slug in ANIMATED_SCENE_LAYERS:
        hero_class += ' product-detail-hero--animated'
        revision = {
            'rotating-residential': 'neighborhood',
            'daily-residential': 'day-night',
            'short-term-residential': 'hourglass',
        }.get(slug, 'animated-scenes')
        backdrop = f'''<div class="product-scene product-scene--{slug}">
        <img src="/assets/product-scenes/{slug}.webp?v={revision}" alt="" width="1536" height="1024"
             decoding="async" fetchpriority="high">{ANIMATED_SCENE_LAYERS[slug]}
      </div>'''
    return f'''<main class="page-shell product-detail" id="main">
  <nav class="product-detail-crumbs" aria-label="{word('面包屑导航', 'Breadcrumb')}"><ol>
    <li><a href="{prefix}/">{word('首页', 'Home')}</a></li><li><a href="{prefix}/products">{word('产品', 'Products')}</a></li><li aria-current="page">{title}</li>
  </ol></nav>
  <section class="{hero_class}" aria-labelledby="product-detail-title">
    <div class="product-detail-intro">
      <h1 id="product-detail-title">{title}</h1>
      <p>{escape(item['summary'])}</p>
      <p class="product-detail-starting-rate"><span{rate_note}>{word('参考起价', 'Starting at')}</span> <strong{rate_value}>{price}</strong></p>
      <div class="inline-actions"><a class="button" href="{action_href}">{action_text}</a>
        <a class="text-link" href="{prefix}/products#comparison">{word('比较代理产品', 'Compare proxy products')}</a></div>
    </div>
    <div class="product-detail-backdrop" aria-hidden="true">
      {backdrop}
    </div>
  </section>
  <div class="product-detail-grid">
    <section class="panel"><h2>{word('适合哪些任务', 'When to use this proxy')}</h2><ul>{uses}</ul></section>
    <section class="panel"><h2>{word('配置与接入', 'Setup and configuration')}</h2><ol>{prerequisites}</ol>{terms}
      <div class="product-detail-resources"><a href="{prefix}/proxy-checker">{word('打开代理检测工具', 'Open the proxy checker')}</a>{guide}</div>
    </section>
  </div>
  <section class="product-detail-faq"><h2>{word('常见问题', 'Frequently asked questions')}</h2><div class="product-detail-grid">{faqs}</div></section>
  <section class="product-detail-related"><h2>{word('比较其他产品', 'Compare other products')}</h2><div class="product-detail-grid">{related}</div></section>
</main>'''


def add_ai_catalogue_link(source, product, lang, prefix):
    item = product[lang]
    title = escape(item['title'])
    label = '查看 AI 专线' if lang == 'zh' else 'Explore AI Dedicated Line'
    card = f'''<section class="page-shell content-section" id="ai-line-product" aria-labelledby="ai-line-title">
  <div class="panel catalog-ai-line">
    <div><h2 id="ai-line-title">{title}</h2><p>{escape(item["menu"])}</p></div>
    <a class="button" href="{prefix}/products/{product['slug']}">{label}</a>
  </div>
</section>
'''
    source = re.sub(r'<section\b[^>]*\bid="ai-line-product"[^>]*>.*?</section>\n?', '', source, flags=re.S)
    position = source.index('<section class="page-shell content-section" id="comparison"')
    return source[:position] + card + source[position:]


def write_detail(dist, base, prefix, slug, main, seo):
    source = (base / 'faq.html').read_text(encoding='utf-8')
    # Keep SVG attributes case-sensitive while updating the shared shell.
    icons = []

    def hold_svg(match):
        icons.append(match.group())
        return f'<span data-product-svg="{len(icons) - 1}"></span>'

    document = html.document_fromstring(re.sub(r'<svg\b.*?</svg>', hold_svg, source, flags=re.S))
    document.find('body').set('class', 'product-detail-page')
    old = document.xpath('//main')[0]
    old.getparent().replace(old, html.fragment_fromstring(main))
    for node in document.xpath('//link[@href] | //script[@src] | //a[@href] | //img[@src]'):
        attr = 'href' if 'href' in node.attrib else 'src'
        value = node.get(attr)
        parsed = urlsplit(value)
        if parsed.path.rsplit('/', 1)[-1] in {'company-pages.css', 'company-pages.js'}:
            node.getparent().remove(node)
        elif not (parsed.scheme or parsed.netloc or value.startswith(('/', '#'))):
            node.set(attr, urljoin(prefix + '/faq.html', value))
    for node in document.xpath('//nav[@id="nav"]//*[@aria-current]'):
        node.attrib.pop('aria-current', None)
    for node in document.xpath('//nav[@id="nav"]//details[contains(@class," is-active")]'):
        node.set('class', node.get('class').replace(' is-active', ''))
    for node in document.xpath('//nav[@id="nav"]//a[@href=$url]', url=prefix + '/products/' + slug):
        node.set('aria-current', 'page')
    for node in document.xpath('//a[@data-language-switch]'):
        node.set('href', ('' if prefix else '/en') + '/products/' + slug)
    target = base / 'products' / (slug + '.html')
    head = document.find('head')
    stylesheet = '/product-detail.css'
    if slug in ANIMATED_SCENE_LAYERS:
        stylesheet += '?v=animated-scenes'
    elif slug == 'ai-dedicated-line':
        stylesheet += '?v=auto-coding'
    head.append(html.Element('link', rel='stylesheet', href=stylesheet))
    if slug in ANIMATED_SCENE_LAYERS:
        scene_stylesheet = '/product-detail-scenes.css'
        if slug == 'live-connection':
            scene_stylesheet += '?v=live-host'
        elif slug == 'rotating-residential':
            scene_stylesheet += '?v=pixel-mascot'
        elif slug == 'daily-residential':
            scene_stylesheet += '?v=vertical-day-night'
        elif slug == 'short-term-residential':
            scene_stylesheet += '?v=hourglass'
        elif slug in {'bandwidth', 'static-residential'}:
            scene_stylesheet += '?v=router-and-console'
        head.append(html.Element('link', rel='stylesheet', href=scene_stylesheet))
    head.append(html.Element('link', rel='stylesheet', href='/product-detail-day.css?v=2'))
    seo.update_head(head, target.relative_to(dist), production=False)
    rendered = html.tostring(document, encoding='unicode', doctype='<!doctype html>')
    rendered = re.sub(r'<span data-product-svg="(\d+)"></span>', lambda m: icons[int(m[1])], rendered)
    target.parent.mkdir(exist_ok=True)
    target.write_text(rendered + '\n', encoding='utf-8')


def build(root):
    dist = root / 'dist'
    seo = SiteSeo(root)
    products = load(root, 'data/product-pages.json')
    prices = {item['id']: item for item in load(root, 'data/pricing-reference.json')['products']}
    logos = load(root, 'data/home-website-logos.json')
    catalogues = {'zh': load(root, 'catalog-products.json'), 'en': load(root, 'locales/catalog-products.en.json')}
    for lang, catalogue in catalogues.items():
        prefix = '/en' if lang == 'en' else ''
        base = dist / 'en' if prefix else dist
        for name in ('index', 'products', 'pricing'):
            path = base / (name + '.html')
            source = link_products(path.read_text(encoding='utf-8'), products, prefix, name == 'products')
            if name == 'products':
                source = add_ai_catalogue_link(source, products['ai'], lang, prefix)
            path.write_text(update_homepage(source, lang, logos) if name == 'index' else source, encoding='utf-8')
        entries = {entry['id']: entry for entry in catalogue}
        for key, product in products.items():
            consultation = product.get('consultation')
            entry = None if consultation else entries[key]
            price = None if consultation else prices[key]
            main = detail_markup(key, product, entry, products, price, lang, prefix)
            write_detail(dist, base, prefix, product['slug'], main, seo)
    print(f'Built {len(products)} product detail pages in each language.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
    build(parser.parse_args().root.resolve())
