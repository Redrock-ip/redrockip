from pathlib import Path
import argparse, html, json, re
from pricing_display import AI_LINE_ICON, PRODUCT_PRICE_GROUPS, coverage, starting_price

parser = argparse.ArgumentParser(description='Build pricing navigation and the product catalogue price comparison.')
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
ROOT = parser.parse_args().root.resolve()
DIST = ROOT / 'dist'
products = json.loads((ROOT / 'catalog-products.json').read_text())
product_pages = json.loads((ROOT / 'data/product-pages.json').read_text())
evidence = json.loads((ROOT / 'data/pricing-reference.json').read_text())
prices = {p['id']: p for p in evidence['products']}
zh_products = {product['id']: product for product in products}
en_products = {product['id']: product for product in json.loads((ROOT / 'locales/catalog-products.en.json').read_text())}
locale_path = ROOT / 'locales/navigation.json'
translations = json.loads(locale_path.read_text()) if locale_path.exists() else {}
translations.update({'>登录<': '>Sign in<', '>注册<': '>Sign up<', '>支持<': '>Support<'})

def word(zh, en):
    translations[zh] = en
    return html.escape(zh)

# Keep product descriptions short enough to scan in the header.
copy = {
 'dynamic': ('轮换住宅出口，用于数据采集与市场观察。', 'Rotating residential exits for data collection and market research.'),
 'static': ('固定住宅出口，适合持续会话。', 'Fixed residential exits for persistent sessions.'),
 'mobile': ('移动网络连接，用于应用与页面测试。', 'Mobile network connections for app and page testing.'),
 'datacenter': ('机房网络出口，用于常规自动化任务。', 'Datacenter exits for routine automation tasks.'),
 'static-daily': ('按日安排的固定住宅 IP 套餐。', 'Fixed residential IP packages for daily tasks.'),
 'live': ('面向直播任务的地区连接配置。', 'Regional connection plans for live streaming.'),
 'unlimited': ('按带宽与时长规划代理访问。', 'Plan proxy access by bandwidth and duration.'),
 'short': ('按 IP 额度生成短效住宅代理。', 'Generate short-term residential proxies from an IP allowance.')
}
product_source = (DIST / 'products.html').read_text()
icons = {}
for product in products:
    match = re.search(r'<article[^>]*id="' + re.escape(product['id']) + r'".*?(<svg\b.*?</svg>)', product_source, re.S)
    assert match, product['id']
    icons[product['id']] = match.group(1)

def link_with_menu(path, title, dropdown, active, current):
    cls = ' is-active' if active else ''
    current = ' aria-current="page"' if current else ''
    return (f'<div class="nav-split{cls}"><a class="nav-split-link" href="{path}"{current}>{title}</a>'
            f'{dropdown}</div>')


def localized(pair, lang):
    zh, en = pair
    if lang == 'zh':
        return word(zh, en)
    return html.escape(en)


def product_path(key, lang):
    return ('/en' if lang == 'en' else '') + '/products/' + product_pages[key]['slug']


def product_copy(key, lang):
    if key == 'ai':
        ai = product_pages['ai']
        price = ai['starting_price']
        pairs = (
            (ai['zh']['title'], ai['en']['title']),
            (ai['zh']['menu'], ai['en']['menu']),
            (f'{price} 起', f'From {price}'),
            ('联系团队确认线路', 'Contact the team to confirm available routes'),
        )
    else:
        pairs = ((zh_products[key]['name'], en_products[key]['name']), copy[key],
                 starting_price(prices[key]), coverage(prices[key]))
    return tuple(localized(pair, lang) for pair in pairs)


def pricing_menu(lang, active, current):
    note = localized(('参考起价，具体报价与可用地区以所选套餐为准。',
                      'Starting prices are estimates. Check the plan for current rates and locations.'), lang)
    groups = []
    for index, (labels, keys) in enumerate(PRODUCT_PRICE_GROUPS):
        category = localized(labels, lang)
        group_id = f'nav-price-group-{index + 1}'
        cards = []
        for key in keys:
            title, description, rate, _ = product_copy(key, lang)
            icon = AI_LINE_ICON if key == 'ai' else icons[key]
            cards.append(
                f'<a class="mega-product" href="{product_path(key, lang)}" data-mega-product="{key}">'
                f'<span class="mega-icon" aria-hidden="true">{icon}</span><span class="mega-product-copy">'
                f'<span class="mega-product-name">{title}</span><span class="mega-description">{description}</span></span>'
                f'<span class="mega-price"><strong>{rate}</strong></span>'
                '<span class="mega-product-arrow" aria-hidden="true">↗</span></a>'
            )
        groups.append(
            f'<section class="mega-price-group" id="{group_id}" aria-labelledby="{group_id}-heading">'
            f'<h3 id="{group_id}-heading">{category}</h3>{"".join(cards)}</section>'
        )
    label = localized(('展开价格菜单', 'Open pricing menu'), lang)
    dropdown = (
        f'<details class="nav-dropdown pricing-mega"><summary id="nav-pricing-label" '
        f'aria-controls="nav-pricing-panel" aria-label="{label}"></summary>'
        '<div class="mega-panel pricing-mega-panel" id="nav-pricing-panel">'
        f'<div class="mega-pricing-groups">{"".join(groups)}</div><div class="mega-footer"><p>{note}</p></div></div></details>'
    )
    prefix = '/en' if lang == 'en' else ''
    return link_with_menu(prefix + '/products', localized(('价格', 'Pricing'), lang), dropdown, active, current)


# Keep the tools dropdown and the footer on the same internal routes.
TOOLS = (
    ('proxy-checker', ('代理检测', 'Proxy Checker'),
     ('核对地址、端口、协议与认证格式。', 'Check proxy addresses, ports and authentication syntax.'),
     '<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>'),
    ('proxy-shuffler', ('打乱代理顺序', 'Proxy Shuffler'),
     ('按行随机重排，保留重复项和原始格式。', 'Randomize lines while keeping duplicates and formatting.'),
     '<path d="M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c1.5 0 2.6-1 4-3M14 9c1.4-2 2.5-3 4-3h3m-3-3 3 3-3 3"/>'),
    ('device-checker', ('设备检测', 'Device Checker'),
     ('检查静态代理的设备查询配置。', 'Validate the settings for a connected-device query.'),
     '<rect x="2" y="3" width="15" height="12" rx="2"/><path d="M9 15v5M5 20h7"/><rect x="15" y="9" width="7" height="12" rx="1.5"/><path d="M18 18h1"/>'),
    ('environment-checker', ('电脑环境检测', 'System Check'),
     ('查看浏览器、系统、时区和屏幕信息。', 'View browser, system, time zone and display details.'),
     '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8M5 10h3l2-4 4 8 2-4h3"/>'),
    ('claude-checker', ('Claude 环境检测', 'Claude Environment Check'),
     ('扫描 11 项浏览器信号，查看地区设置匹配度。', 'Scan 11 browser signals and review your regional settings.'),
     '<path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M2 12h20"/><path d="M7 9h10M7 15h10"/>'),
)


def tools_menu(page, lang, prefix):
    cards = []
    active = page in {tool[0] for tool in TOOLS}
    css = ' is-active' if active else ''
    for slug, label, description, path in TOOLS:
        current = ' aria-current="page"' if slug == page else ''
        cards.append(
            f'<a class="mega-tool" href="{prefix}{slug}.html"{current}>'
            '<span class="mega-tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{path}</svg></span>'
            f'<strong>{localized(label, lang)} <span aria-hidden="true">↗</span></strong>'
            f'<p>{localized(description, lang)}</p></a>'
        )
    title = localized(('检测工具','Tools'), lang)
    faq = localized(('接入常见问题','Setup FAQ'), lang)
    note = localized(('在本机运行，结果仅供参考。', 'Local checks for reference only.'), lang)
    return (
        f'<!-- REDROCK-TOOLS-MENU:START --><details class="nav-dropdown tools-mega{css}">'
        f'<summary id="nav-tools-label" aria-controls="nav-tools-panel">{title}</summary>'
        '<div class="mega-panel tools-mega-panel" id="nav-tools-panel">'
        f'<div class="mega-tools-grid">{"".join(cards)}</div>'
        f'<div class="mega-footer"><p>{note}</p>'
        f'<a href="{prefix}faq.html">{faq} <span aria-hidden="true">↗</span></a>'
        '</div></div></details><!-- REDROCK-TOOLS-MENU:END -->'
    )


def tools_footer(lang, prefix):
    links = ''.join(f'<a href="{prefix}{slug}.html">{localized(label, lang)}</a>'
                    for slug, label, _, _ in TOOLS)
    title = localized(('检测工具', 'Tools'), lang)
    return f'<div class="footer-group"><span>{title}</span>{links}</div>'

def menu_link(href, title, description, icon=''):
    brand_icon = f'<span class="mega-icon" aria-hidden="true">{icon}</span>' if icon else ''
    return (f'<a class="mega-link" href="{href}">{brand_icon}<span class="mega-link-copy">'
            f'<strong>{title}</strong><small>{description}</small></span><span class="mega-link-arrow" aria-hidden="true">↗</span></a>')


def support_menu(page):
    links = (
        ('faq',word('常见问题','FAQ'),word('查看账户、计费和代理接入相关解答。','Answers about accounts, billing and proxy setup.')),
        ('contact',word('联系咨询','Contact'),word('联系团队咨询产品或获取技术支持。','Contact the team for product advice or technical help.')),
    )
    cls = ' is-active' if page in ('faq','contact') else ''
    items = ''.join(menu_link(route+'.html',title,desc) for route,title,desc in links)
    items = items.replace(f'href="{page}.html"',f'href="{page}.html" aria-current="page"')
    return (f'<details class="nav-dropdown support-mega{cls}"><summary id="nav-support-label" aria-controls="nav-support-panel">{"支持"}</summary>'
            f'<div class="mega-panel support-mega-panel" id="nav-support-panel">{items}</div></details>')


def account_links():
    return ('<a class="nav-account-login" href="login.html">登录</a>'
            '<a class="button small nav-account-register" href="register.html">注册</a>')


price_entries = re.compile(
    r'<div class="nav-split(?: is-active)?">\s*<a\b[^>]*class="nav-split-link"[^>]*>.*?</a>\s*'
    r'<details class="nav-dropdown (?:product|pricing)-mega"[^>]*>.*?</details>\s*</div>',
    re.S,
)
nav_stylesheet = re.compile(r'(href="(?:/|(?:\.\./)*)nav-menus\.css)(?:\?[^"]*)?"')
nav_script = re.compile(r'(src="[^"]*?nav-menus\.js)(?:\?[^"]*)?"')

for page in sorted(DIST.rglob('*.html')):
    if page.relative_to(DIST).parts[0] in {'ja', 'ko', 'zh-hant', 'fr', 'de'}:
        continue
    source = page.read_text(encoding='utf-8')
    route = page.relative_to(DIST)
    lang = 'en' if route.parts[0] == 'en' else 'zh'
    if lang == 'en':
        route = Path(*route.parts[1:])
    if '<nav id="nav"' not in source:
        continue
    nav_start = source.index('<nav id="nav"')
    nav_end = source.index('</nav>', nav_start)
    nav = source[nav_start:nav_end]
    entries = list(price_entries.finditer(nav))
    current = route.as_posix() == 'products.html'
    active = current or route.parts[0] == 'products'
    rendered = pricing_menu(lang, active, current)
    if entries:
        first, *obsolete = entries
        for entry in reversed(obsolete):
            nav = nav[:entry.start()] + nav[entry.end():]
        nav = nav[:first.start()] + rendered + nav[first.end():]
        source = source[:nav_start] + nav + source[nav_end:]
    elif lang == 'zh' and page.parent == DIST:
        start = source.index('<header')
        end = source.index('</header>',start)+len('</header>')
        header = source[start:end].replace('class="site-header"','class="site-header site-header--capsule"',1)
        cls = ' aria-current="page"' if page.stem=='about' else ''
        items = (pricing_menu(lang, active, current) + tools_menu(page.stem, lang, '')
                 + f'<a href="about.html"{cls}>关于我们</a>'
                 + f'<a href="/blog">{word("博客","Blog")}</a>' + support_menu(page.stem)
                 + f'<div class="nav-mobile-actions">{account_links()}</div>')
        nav = f'<nav id="nav" aria-label="{word("主导航","Main navigation")}">{items}</nav>'
        header,n = re.subn(r'<nav id="nav"[^>]*>.*?</nav>',lambda _:nav,header,count=1,flags=re.S)
        assert n==1,page
        actions = ('<div class="header-actions">'+account_links()
                   +'<button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="展开导航">'
                   +'<span aria-hidden="true"></span><span aria-hidden="true"></span></button></div>')
        header,n = re.subn(r'<div class="header-actions">.*?</div>',lambda _:actions,header,count=1,flags=re.S)
        assert n==1,page
        source=source[:start]+header+source[end:]
    else:
        raise ValueError(f'Pricing navigation entry not found in {page}')
    prefix = '' if len(route.parts) == 1 else ('/en/' if lang == 'en' else '/')
    source, count = re.subn(r'<!-- REDROCK-TOOLS-MENU:START -->.*?<!-- REDROCK-TOOLS-MENU:END -->',
                            lambda _: tools_menu(page.stem, lang, prefix), source, flags=re.S)
    assert count == 1, page
    source = re.sub(r'<div class="footer-group"><span>(?:检测工具|Tools)</span><a href="[^"]*proxy-checker.html".*?</div>',
                    lambda _: tools_footer(lang, prefix), source, count=1, flags=re.S)
    source, count = nav_stylesheet.subn(r'\1?v=claude-check"', source, count=1)
    if not count:
        source = source.replace('</head>', '<link rel="stylesheet" href="/nav-menus.css?v=claude-check"></head>')
    source, count = nav_script.subn(r'\1?v=pricing-overview"', source, count=1)
    if not count:
        source = source.replace('</body>', '<script src="/nav-menus.js?v=pricing-overview"></script></body>')
    page.write_text(source, encoding='utf-8')


def build_pricing_overview(lang):
    labels = (
        ('产品', 'Products'), ('参考起价', 'Starting price'),
        ('产品介绍', 'Description'), ('地区覆盖', 'Coverage'),
    )
    columns = ''.join(f'<th scope="col">{localized(pair, lang)}</th>' for pair in labels)
    groups = []
    for group_labels, keys in PRODUCT_PRICE_GROUPS:
        rows = [f'<tr class="pricing-reference-group"><th scope="rowgroup" colspan="4">{localized(group_labels, lang)}</th></tr>']
        for key in keys:
            title, description, rate, locations = product_copy(key, lang)
            rows.append(
                f'<tr id="price-{key}"><th scope="row"><a href="{product_path(key, lang)}">{title} '
                f'<span aria-hidden="true">↗</span></a></th><td class="reference-price">{rate}</td>'
                f'<td>{description}</td><td>{locations}</td></tr>'
            )
        groups.append(f'<tbody>{"".join(rows)}</tbody>')
    heading = localized(('代理产品与价格', 'Proxy products and pricing'), lang)
    notice = localized(('价格会随地区、数量和使用期限变化，实际报价以所选套餐为准。',
                        'Prices vary by location, quantity and duration. Check the selected plan for its current price.'), lang)
    return (
        '<!-- REDROCK-PRICE-OVERVIEW:START --><section class="page-shell content-section pricing-reference-section" '
        f'id="all-product-pricing" aria-labelledby="pricing-overview-title"><div class="section-heading"><div>'
        f'<h2 id="pricing-overview-title">{heading}</h2></div></div>'
        '<div class="table-wrap"><table class="data-table pricing-reference-table">'
        f'<thead><tr>{columns}</tr></thead>{"".join(groups)}</table></div>'
        f'<p class="pricing-reference-note">{notice}</p></section><!-- REDROCK-PRICE-OVERVIEW:END -->'
    )


for lang, directory in (('zh', DIST), ('en', DIST / 'en')):
    page = directory / 'products.html'
    source = page.read_text(encoding='utf-8')
    overview = build_pricing_overview(lang)
    pattern = r'<!-- REDROCK-PRICE-OVERVIEW:START -->.*?<!-- REDROCK-PRICE-OVERVIEW:END -->'
    source, count = re.subn(pattern, lambda _: overview, source, count=1, flags=re.S)
    if not count:
        comparison = source.index('id="comparison"')
        position = source.index('</section>', comparison) + len('</section>')
        source = source[:position] + overview + source[position:]
    page.write_text(source, encoding='utf-8')

locale_path.write_text(json.dumps(translations, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Built the grouped pricing menu and overview for both languages.')
