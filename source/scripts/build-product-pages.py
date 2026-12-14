"""Build the bilingual product landing pages and their internal links."""

import argparse
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import quote, urljoin, urlsplit

from lxml import html

from build_seo import SiteSeo
from pricing_display import ai_rate, AI_LINE_ICON, PRODUCT_PRICE_GROUPS, coverage, lowest_plan, rate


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
    return source.replace('</body>', '<script data-solutions-logos src="/solutions-logos.js?v=usecase-center"></script></body>', 1)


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
    return re.sub(r'((?:href|src)="(?:\.\./)?product-motion\.(?:js|css))(?:\?[^\"]*)?(?=")', r'\1?v=product-strip', source)


def build_home_product_carousel(source, lang, product):
    localized = product[lang]
    title = escape(localized['title'])
    summary = escape(localized['menu'])
    tags = ('Model APIs', 'Team workflows') if lang == 'en' else ('模型 API', '团队工作流')
    target = ('/en' if lang == 'en' else '') + '/products/' + product['slug']
    icon = AI_LINE_ICON.replace('<svg ', '<svg class="product-icon" focusable="false" ', 1)
    card = (
        f'<a class="product" data-product-card data-product-id="ai" href="{target}" '
        f'aria-labelledby="home-product-ai-title" draggable="false">'
        f'<div class="product-mark"><span class="product-badge" aria-hidden="true">{icon}</span>'
        '<span class="product-number"></span></div>'
        f'<h3 id="home-product-ai-title">{title}</h3><div class="en">AI DEDICATED LINE</div>'
        f'<p>{summary}</p><div class="tags"><span>{tags[0]}</span><span>{tags[1]}</span></div></a>'
    )
    pattern = r'(<div\b[^>]*id="home-product-track"[^>]*>)(.*?)(</div>\s*(?=<div class="product-carousel-bottom"))'

    def update_track(match):
        entries = re.findall(r'<a\b[^>]*data-product-card\b[^>]*>.*?</a>', match[2], flags=re.S)
        by_product = {re.search(r'data-product-id="([^"]+)"', entry)[1]: entry for entry in entries}
        by_product['ai'] = card
        priority = ('dynamic', 'mobile', 'static', 'ai')
        cards = [by_product.pop(key) for key in priority] + list(by_product.values())
        for index, entry in enumerate(cards, 1):
            cards[index - 1] = re.sub(r'(<span class="product-number">)[^<]*(</span>)',
                                      rf'\g<1>{index:02d} / {len(cards):02d}\2', entry, count=1)
        return match[1] + ''.join(cards) + match[3]

    source, count = re.subn(pattern, update_track, source, count=1, flags=re.S)
    if count != 1:
        raise ValueError('Homepage product card track is missing')
    for previous, current in (
        ('八类产品，按需连接。', '九类产品，按需连接。'),
        ('八类代理产品，可左右滑动', '九类代理产品，可左右滑动'),
        ('Eight proxy products; swipe left or right to browse', 'Nine proxy products; swipe left or right to browse'),
        ('Eight products.', 'Nine products.'),
        ('<strong>8</strong> 类产品', '<strong>9</strong> 类产品'),
        ('<strong>8</strong> product types', '<strong>9</strong> product types'),
        ('data-carousel-count>01 — 04 / 08', 'data-carousel-count>01 — 04 / 09'),
    ):
        source = source.replace(previous, current)
    return source


def update_homepage(source, lang, logos, ai_product):
    if lang == 'en':
        heading = 'Global Networks<br> <span>In Your Workflow</span>'
        description = 'Choose residential, mobile and datacenter proxies or an AI dedicated line for your business.'
    else:
        heading = '把全球网络<br><span>接入你的工作流</span>'
        description = '提供动态住宅、静态住宅、动态移动住宅、数据中心代理与 AI 专线，适用于数据采集、市场研究与应用测试。'
    source = re.sub(r'<h1(?: class="hero-product-title")?>.*?</h1><p class="intro">.*?</p>',
                    f'<h1 class="hero-product-title">{heading}</h1><p class="intro">{description}</p>',
                    source, count=1, flags=re.S)
    backdrop = re.search(r'<div class="hero-backdrop rock-backdrop" aria-hidden="true">(<svg\b.*?</svg>)</div>',
                         source, flags=re.S)
    if backdrop:
        artwork = f'<div class="home-flow" aria-hidden="true">{backdrop[1]}</div>'
        source = source[:backdrop.start()] + source[backdrop.end():]
        source = re.sub(r'<body\b([^>]*)>', lambda match: f'<body data-home-flow{match[1]}>{artwork}', source, count=1)
    source = re.sub(r'<section class="website-examples"[^>]*>.*?</section>\n?', '', source, count=1, flags=re.S)
    source = re.sub(r'(?<=href=")((?:\.\./)?style\.css)(?:\?[^\"]*)?(?=")',
                    r'\1?v=usecase-aligned', source, count=1)
    source = build_home_product_carousel(link_home_product_cards(source), lang, ai_product)
    return add_solutions_logos(source, lang, logos)


MESA_FILMS = {
    'mobile', 'bandwidth', 'short-term-residential', 'static-residential', 'datacenter',
    'daily-residential', 'live-connection',
}
ANIMATED_SCENE_LAYERS = {
    "rotating-residential": '''
        <canvas class="residential-world" width="1170" height="780" hidden></canvas>
        <script type="module" src="/residential-world.js?v=world-02"></script>''',
}
SCENE_REVISION = 'mesa6'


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
    action_href = f'{prefix}/dashboard/purchase?tab={key}&amp;demo=1'
    action_text = word('查看可选套餐', 'View available plans')
    rate_note = ' data-release-rate-note'
    rate_value = f' data-release-rate="{key}" data-release-rate-unit-only'
    terms = ''
    if product.get('consultation'):
        price = escape(product['starting_price'])
        guide = f'<a href="{prefix}/contact?product={product["slug"]}#company-contact-form">{word("咨询 AI 专线", "Discuss AI Dedicated Line")}</a>'
    else:
        price = escape(rate(lowest_plan(pricing))[int(en)])
        locations = escape(coverage(pricing)[int(en)])
        terms = f'''
      <dl class="product-detail-terms" id="plan-overview">
        <div><dt>{word('计费方式', 'Billing')}</dt><dd>{escape(catalog['billing'])}</dd></div>
        <div><dt>{word('覆盖地区', 'Locations')}</dt><dd>{locations}</dd></div></dl>
      <p class="product-detail-terms-note">{word('当前报价、可用地区与接入协议以所选套餐为准。', 'Check the selected plan for the current quote, available locations, and supported protocols.')}</p>'''
    slug = product['slug']
    if slug == 'ai-dedicated-line':
        hero_class = 'product-detail-hero product-detail-hero--ai'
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
    else:
        hero_class = 'product-detail-hero product-detail-hero--animated'
        if slug in MESA_FILMS:
            hero_class += ' product-detail-hero--film'
            revision = SCENE_REVISION
            layers = f'''
        <canvas data-film="{slug}" width="900" height="600" hidden></canvas>
        <script type="module" src="/mesa-scenes.js?v={revision}"></script>'''
            width, height = 900, 600
        else:
            revision = 'world-02'
            layers = ANIMATED_SCENE_LAYERS[slug]
            width, height = 1536, 1024
        backdrop = f'''<div class="product-scene product-scene--{slug}">
        <img src="/assets/product-scenes/{slug}.webp?v={revision}" alt="" width="{width}" height="{height}"
             decoding="async" fetchpriority="high">{layers}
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


def build_catalogue(source, products, lang, prefix):
    product = products['ai']
    en = lang == 'en'
    word = lambda zh, english: english if en else zh
    item = product[lang]
    title = word('AI 专线代理', item['title'])
    path = f'{prefix}/products/{product["slug"]}'
    icon = AI_LINE_ICON.replace('<svg ', '<svg class="product-icon" focusable="false" ', 1)
    uses = word('模型 API 联调、AI 应用与团队工作流', 'Model API integration, AI applications and team workflows')
    billing = word(f'{product["starting_price"]} 起', f'From {product["starting_price"]}')
    checks = ''.join(f'<li>{escape(check)}</li>' for check in item['checks'])
    subject = quote(word('产品咨询：', 'Product inquiry: ') + title)
    ai_card = f'''<article class="catalog-solution panel" id="ai" data-product-family="static" aria-labelledby="product-ai-title">
<div class="catalog-product-top"><span class="catalog-symbol" aria-hidden="true">{icon}</span><h2 id="product-ai-title"><a class="catalog-detail-link" href="{path}">{title}</a></h2></div>
<div class="catalog-product-copy"><p>{escape(item["menu"])}</p><div class="catalog-card-tags"><span class="chip">{word('模型 API', 'Model APIs')}</span><span class="chip">{word('专线配置', 'Dedicated Line Setup')}</span></div></div>
<div class="catalog-product-specs"><div class="catalog-usecase"><h3>{word('使用方向', 'Typical uses')}</h3><p>{uses}</p></div><div class="catalog-billing"><h3>{word('计费与配置', 'Billing &amp; Configuration')}</h3><p>{billing}</p></div></div>
<details class="catalog-config"><summary>{word('配置前需要确认', 'Before You Configure')} <span aria-hidden="true">+</span></summary><ul>{checks}</ul></details>
<div class="catalog-product-actions"><a class="text-link" href="mailto:support@redrock-ip.com?subject={subject}" data-open-contact data-contact-product="{title}" aria-haspopup="dialog" aria-controls="contact-dialog">{word('咨询此产品', 'Ask About This Product')} ↗</a></div>
</article>'''
    groups = [(keys[0], labels[int(en)], keys) for labels, keys in PRODUCT_PRICE_GROUPS]
    order = [key for _, _, keys in groups for key in keys]
    filters = [('all', word('全部产品', 'All Products'), order), *groups]
    buttons = ''.join(
        f'<button type="button" data-product-filter="{key}" aria-pressed="{str(key == "all").lower()}">{label} · {len(keys):02}</button>'
        for key, label, keys in filters
    )
    source = re.sub(r'(<div class="catalog-filters"[^>]*>).*?(</div>)',
                    lambda match: match[1] + buttons + match[2], source, count=1, flags=re.S)
    source = re.sub(r'(<p class="catalog-filter-status"[^>]*>).*?(</p>)',
                    lambda match: match[1] + word(f'显示全部 {len(order)} 类产品', f'Showing all {len(order)} product types') + match[2],
                    source, count=1, flags=re.S)

    def render_cards(match):
        markup = re.findall(r'(<article\b[^>]*\bid="([^"]+)"[^>]*>.*?</article>)', match[2], re.S)
        cards = {key: card for card, key in markup}
        cards['ai'] = ai_card
        # All nine cards have identical destinations and action order.
        for key, card in cards.items():
            detail = f'{prefix}/products/{products[key]["slug"]}'
            contact = re.search(r'<a [^>]*data-open-contact[^>]*>.*?</a>', card, re.S)[0]
            actions = (
                f'<div class="catalog-product-actions">'
                f'<a class="text-link" href="{detail}">{word("了解计费方式", "Review Billing")} ↗</a>'
                f'{contact}<a class="button catalog-purchase-action" '
                f'href="{prefix}/dashboard/purchase?tab={key}&amp;demo=1">{word("选购套餐", "Choose a plan")} ↗</a></div>'
            )
            cards[key] = re.sub(r'<div class="catalog-product-actions">.*?</div>', lambda _: actions, card, count=1, flags=re.S)
        ordered = [
            re.sub(r'data-product-family="[^"]+"', f'data-product-family="{family}"', cards[key], count=1)
            for family, _, keys in groups for key in keys
        ]
        return match[1] + '\n'.join(ordered) + match[3]

    source = re.sub(r'(<div class="catalog-solutions">\s*)((?:<article\b.*?</article>\s*)+)(</div>)',
                    render_cards, source, count=1, flags=re.S)
    source = re.sub(r'<section\b[^>]*\bid="ai-line-product"[^>]*>.*?</section>\n?', '', source, flags=re.S)

    def render_comparison(match):
        rows = {
            re.search(r'href="#([^"]+)"', row)[1]: row
            for row in re.findall(r'<tr\b.*?</tr>', match[2], re.S)
        }
        first_check = escape(item['checks'][0])
        rows['ai'] = f'<tr><th scope="row"><a href="#ai">{title}</a></th><td>{uses}</td><td>{billing}</td><td>{first_check}</td></tr>'
        return match[1] + ''.join(rows[key] for key in order) + match[3]

    source = re.sub(r'(<div class="table-wrap catalog-comparison"[^>]*>.*?<tbody>)(.*?)(</tbody>)',
                    render_comparison, source, count=1, flags=re.S)
    labels = {
        '探索八类产品': '探索全部产品',
        'Explore Eight Products': 'Explore All Products',
        '八类代理套餐': '九类代理产品',
        'Eight Proxy Plans': 'Nine Proxy Products',
        '八类产品对比表，可横向滚动': '九类产品对比表，可横向滚动',
        'Comparison of eight products; scroll horizontally': 'Comparison of nine products; scroll horizontally',
        '八类产品的使用方向与计费配置': '九类产品的使用方向与计费配置',
        'Uses and billing configurations for eight product types': 'Uses and billing configurations for nine product types',
    }
    for old, new in labels.items():
        source = source.replace(old, new)
    return source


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
    for section in document.xpath('//*[@id="nav-pricing-label"]/../..'):
        section.set('class', 'nav-split is-active')
    for node in document.xpath('//a[@data-language-switch]'):
        node.set('href', ('' if prefix else '/en') + '/products/' + slug)
    target = base / 'products' / (slug + '.html')
    head = document.find('head')
    if slug == 'ai-dedicated-line':
        base_revision = day_revision = 'departure'
        scene_revision = None
    elif slug in MESA_FILMS:
        base_revision = scene_revision = day_revision = SCENE_REVISION
    else:
        base_revision = 'animated-scenes'
        scene_revision = day_revision = 'world-02'
    for suffix, revision in [('',base_revision),('-scenes',scene_revision),('-day',day_revision)]:
        if revision is None:
            continue
        url = f'/product-detail{suffix}.css?v={revision}'
        head.append(html.Element('link', rel='stylesheet', href=url))
    seo.update_head(head, target.relative_to(dist), production=False)
    rendered = html.tostring(document, encoding='unicode', doctype='<!doctype html>')
    rendered = re.sub(r'<span data-product-svg="(\d+)"></span>', lambda m: icons[int(m[1])], rendered)
    target.parent.mkdir(exist_ok=True)
    target.write_text(rendered + '\n', encoding='utf-8')


def build(root):
    dist = root / 'dist'
    seo = SiteSeo(root)
    products = load(root, 'data/product-pages.json')
    products['ai']['starting_price'] = ai_rate(root)
    prices = {item['id']: item for item in load(root, 'data/pricing-reference.json')['products']}
    logos = load(root, 'data/home-website-logos.json')
    catalogues = {'zh': load(root, 'catalog-products.json'), 'en': load(root, 'locales/catalog-products.en.json')}
    for lang, catalogue in catalogues.items():
        prefix = '/en' if lang == 'en' else ''
        base = dist / 'en' if prefix else dist
        for name in ('index', 'products'):
            path = base / (name + '.html')
            source = link_products(path.read_text(encoding='utf-8'), products, prefix, name == 'products')
            if name == 'products':
                source = build_catalogue(source, products, lang, prefix)
            else:
                source = update_homepage(source, lang, logos, products['ai'])
            path.write_text(source, encoding='utf-8')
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
