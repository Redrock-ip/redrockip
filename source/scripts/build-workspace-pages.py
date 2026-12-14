from pathlib import Path
from urllib.parse import urlsplit
import argparse, html, json, re
from pricing_display import ai_entry, ai_rate, coverage, starting_price
from purchase_display import build_purchase_data

parser=argparse.ArgumentParser(description='Build the shared workspace pages, including CDK management.')
parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parent.parent)
ROOT=parser.parse_args().root.resolve();DIST=ROOT/'dist'
pages={
 'ai-dedicated-line':('AI 专线代理','workspace-ai'),
 'purchase':('购买代理','workspace-purchase'),
 'recharge':('账户充值','workspace-recharge'),
 'orders':('订单记录','workspace-records'),
 'cdk':('CDK 管理','workspace-cdk'),
 'affiliate':('推广奖励','workspace-affiliate'),
 'usage':('用量统计','workspace-records')
}
service_products = {item['route']: item for item in json.loads((ROOT/'catalog-products.json').read_text())}
ai_page = json.loads((ROOT/'data/product-pages.json').read_text())['ai']
ai_plan = ai_entry(ROOT)
for route, product in service_products.items():
    pages[route] = (product['name'], 'workspace-service')
routes={
 '/dashboard/ai-dedicated-line':'/dashboard/ai-dedicated-line',
 '/dashboard/purchase':'/dashboard/purchase',
 '/dashboard/recharge':'/dashboard/recharge',
 '/dashboard/billing':'/dashboard/recharge',
 '/dashboard/orders':'/dashboard/orders',
 '/dashboard/cdk':'/dashboard/cdk',
 '/dashboard/affiliate':'/dashboard/affiliate',
 '/dashboard/usage':'/dashboard/usage'
}
routes.update({'/dashboard/'+route: '/dashboard/'+route for route in service_products})

pricing_reference = json.loads((ROOT/'data/pricing-reference.json').read_text())
price_labels = {}
price_translations = {}
for product in pricing_reference['products']:
    zh_price, en_price = starting_price(product)
    zh_region, en_region = coverage(product)
    price_labels[product['id']] = {'starting': zh_price, 'region': zh_region}
    price_translations.update({zh_price: en_price, zh_region: en_region})
price_labels['ai'] = {'starting': ai_rate(ROOT) + ' 起', 'region': '美国-AI优化线路'}
purchase_script = DIST/'workspace-purchase.js'
purchase_source = purchase_script.read_text()
purchase_source, count = re.subn(
    r'(?m)^ const productPrices = .*?;\n',
    lambda _: ' const productPrices = ' + json.dumps(price_labels, ensure_ascii=False) + ';\n',
    purchase_source,
)
assert count == 1, 'Expected one generated purchase price index'
purchase_script.write_text(purchase_source)
(ROOT/'locales/workspace-pricing.json').write_text(json.dumps(price_translations, ensure_ascii=False, indent=2)+'\n')

def localize_workspace_links(source):
    def anchor(match):
        tag=match.group();href=re.search(r'href="([^\"]*)"',tag)
        if not href:return tag
        url=href.group(1);parsed=urlsplit(url);text=re.sub('<[^>]*>','',tag)
        if parsed.netloc in ['redrock-ip.com','www.redrock-ip.com'] and parsed.path in routes:
            # Keep explicitly labelled original-site actions as external links.
            if 'workspace-original' in tag or '原站' in text:return tag
            destination=routes[parsed.path]+('?' + parsed.query if parsed.query else '')+('#'+parsed.fragment if parsed.fragment else '')
            tag=tag.replace(href.group(),'href="'+destination+'"',1)
            tag=re.sub(r' target="_blank"| rel="noopener(?: noreferrer)?"','',tag)
            if '<span>' in tag:tag=re.sub(r'<b aria-hidden="true">↗</b>','',tag)
        elif not parsed.scheme and not parsed.netloc and parsed.path:
            path=parsed.path
            if path=='dashboard.html':path='/dashboard'
            elif path=='./':path='/'
            elif not path.startswith('/'):path='/'+path
            destination=path+('?' + parsed.query if parsed.query else '')+('#'+parsed.fragment if parsed.fragment else '')
            tag=tag.replace(href.group(),'href="'+destination+'"',1)
        return tag
    return re.sub(r'<a\b[^>]*>.*?</a>',anchor,source,flags=re.S)

overview=DIST/'dashboard.html';source=localize_workspace_links(overview.read_text())
source=source.replace('原站操作 ↗','更多操作 ↗')
overview.write_text(source)
aside=re.search(r'<aside\b.*?</aside>',source,re.S).group()
header=re.search(r'<header\b.*?</header>',source,re.S).group()
footer=re.search(r'<footer\b.*?</footer>',source,re.S).group()
motion=re.search(r'<button class="motion-control".*?</button>',source,re.S).group()
widget=(ROOT/'contact-widget-template.html').read_text()
widget=widget.replace('src="contact-widget.js', 'src="/contact-widget.js').replace('src="assets/','src="/assets/').replace('href="assets/','href="/assets/')
aside=aside.replace('src="assets/','src="/assets/')

# Use the navigation order, labels and SVGs directly so tabs cannot drift from the sidebar.
purchase_routes = {**service_products, ai_page['slug']: {
    'id': 'ai', 'en': 'AI DEDICATED LINE', 'desc': ai_page['zh']['menu'],
}}
purchase_products, purchase_tabs = [], []
for route, icon, name in re.findall(
    r'<a [^>]*href="/dashboard/([a-z-]+)"[^>]*>(<svg\b.*?</svg>)<span>([^<]+)</span></a>', aside, re.S
):
    if route not in purchase_routes:
        continue
    item = purchase_routes[route]
    key = item['id']
    selected = not purchase_tabs
    purchase_products.append({**item, 'name': name})
    icon = icon.replace('class="workspace-feature-icon"', 'class="product-icon"')
    purchase_tabs.append(
        f'<button class="ws-purchase-tab" id="purchase-tab-{key}" type="button" role="tab" '
        f'data-purchase-tab="{key}" aria-controls="purchase-product-panel" '
        f'aria-selected="{str(selected).lower()}" tabindex="{0 if selected else -1}">'
        f'<span aria-hidden="true">{icon}</span><span>{html.escape(name)}</span></button>'
    )
if len(purchase_tabs) != len(purchase_routes) or {p['id'] for p in purchase_products} != set(price_labels):
    raise ValueError('Purchase products, sidebar and price index must match')
purchase_date = build_purchase_data(ROOT, purchase_products)

# These services share the IP table, with the term and price of their own plan.
line_pages = {
    'ai-dedicated-line': ('ai', 'AI DEDICATED LINE', '管理您的 AI 专线代理'),
    'static-proxies': ('static', 'STATIC RESIDENTIAL', '管理您的静态住宅代理'),
    'static-daily-proxies': ('static-daily', 'DAILY RESIDENTIAL', '管理您的日租静态住宅代理'),
    'datacenter-proxies': ('datacenter', 'DATACENTER PROXIES', '管理您的数据中心代理'),
    'live-proxies': ('live', 'LIVE CONNECTION', '管理您的直播专线代理'),
}
setup_pages = {'short-dynamic-proxies', 'unlimited-proxies'}
templates = ROOT/'workspace-templates'
plans = {item['id']: item['entry_plan'] for item in pricing_reference['products']}

def render_lines(key, label, content):
    code, heading, subtitle = line_pages[key]
    plan = plans[code] if code != 'ai' else {'unit_price': ai_plan['unitPrice'], 'duration': {'days': ai_plan['days']}}
    price = round(plan['unit_price'] * 100)
    days = plan['duration']['days']
    variant = 'datacenter' if code == 'datacenter' else 'standard'
    sections = {variant}
    if variant == 'standard':
        sections.add('daily' if code == 'static-daily' else 'chooser')
    content = re.sub(r'<!-- (standard|datacenter|daily|chooser) -->(.*?)<!-- end -->',
                     lambda m: m[2] if m[1] in sections else '', content, flags=re.S)
    if variant == 'datacenter':
        catalog = json.loads((ROOT/'data/purchase-plans.json').read_text())['products'][code]
        rates = {row['days']: round(row['unitPrice'] * 100) for row in catalog
                 if not row['soldOut'] and row['days'] in (30, 90)}
        content = content.replace('[[DC_PLANS]]', ''.join(
            f'<label class="ai-plan"><input type="radio" name="plan" value="{n}" data-cents="{rates[n]}"'
            f'{" checked" if n == days else ""}><span>{n} 天</span><strong>${rates[n]/100:.2f}</strong></label>'
            for n in sorted(rates)))
    return (content.replace('[[HEADING]]', heading).replace('[[TITLE]]', label)
            .replace('[[SUBTITLE]]', subtitle).replace('[[DAYS]]', str(days))
            .replace('[[PRICE]]', f'${price/100:.2f}').replace('[[CENTS]]',str(price))
            .replace('[[RENEWED]]', '已模拟续费 1 天。' if days == 1 else '已模拟续费 30 天。'))

def render_setup(product, content):
    short = product['id'] == 'short'
    fields = (templates / ('short-fields.html' if short else 'unlimited-fields.html')).read_text()
    details = (templates/'traffic-unlimited.html').read_text() if not short else ''
    inventory = (templates / ('short-ips.html' if short else 'unlimited-keys.html')).read_text()
    content = (content.replace('[[FIELDS]]', fields).replace('[[INVENTORY]]', inventory)
               .replace('[[CDK]]', (templates/'short-cdk.html').read_text() if short else '')
               .replace('[[TRAFFIC_DETAILS]]', details)
               .replace('[[TITLE]]', product['name']).replace('[[HEADING]]', product['en'])
               .replace('[[SUBTITLE]]', '生成和管理短效住宅代理' if short else '管理 Unlimited KEY 和代理配置')
               .replace('[[BUY]]', '购买短效' if short else '购买不限量')
               .replace('[[LIST]]', '我的短效住宅 IP' if short else '已购买列表')
               .replace('[[PRODUCT]]', product['id']))
    content = re.sub(r'<!-- unlimited -->(.*?)<!-- end -->',
                     lambda m: '' if short else m[1], content, flags=re.S)
    return re.sub(r'(?m)^[ \t]+$', '', content)

for key,(label,style) in pages.items():
    product = service_products.get(key)
    if key in line_pages:
        fragment, style = templates/'ai-dedicated-line.html', 'workspace-ai'
    elif key in setup_pages:
        fragment = templates/'proxy-setup.html'
    else:
        fragment = templates/('service.html' if product else key+'.html')
    assert fragment.exists(),fragment
    page_aside=re.sub(r' aria-current="page"','',aside)
    def active(match):
        tag=match.group();href=re.search(r'href="([^\"]*)"',tag)
        if href and urlsplit(href.group(1)).path=='/dashboard/'+key:tag=tag.replace('<a ','<a aria-current="page" ',1)
        return tag
    page_aside=re.sub(r'<a\b[^>]*>',active,page_aside)
    page_header=header.replace('<strong>概览</strong>','<strong>'+label+'</strong>')
    if key != 'ai-dedicated-line':
        page_header=page_header.replace('href="https://redrock-ip.com/dashboard"','href="https://redrock-ip.com/dashboard/'+key+('?'+'tab=dynamic'if key=='purchase'else'')+'"')
    # The localization shell is injected once by build-english.py.
    page_header=re.sub(r'<a class="language-switch".*?</a>','',page_header)
    document='''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#050505"><meta name="robots" content="noindex"><title>LABEL · RED ROCK</title><meta name="description" content="RED ROCK LABEL设计预览。"><link rel="icon" href="/assets/logo.jpg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/dashboard.css?v=black-background"><link rel="stylesheet" href="/workspace-pages.css?v=black-background"><link rel="stylesheet" href="/STYLE.css"><link rel="stylesheet" href="/contact-widget.css?v=contact-fade"></head><body class="workspace-page workspace-extension"><a class="skip-link" href="#main">跳转到控制台内容</a>ASIDE<button class="workspace-overlay" id="workspace-overlay" type="button" aria-label="关闭导航" tabindex="-1" hidden></button><div class="workspace-shell" id="workspace-shell">HEADER<main class="workspace-main" id="main" data-workspace-page="KEY">FRAGMENT</main>FOOTER</div>MOTION<script src="/workspace-shell.js"></script><script src="/workspace-KEY.js"></script>WIDGET</body></html>'''
    content = fragment.read_text()
    if key == 'purchase':
        content = content.replace('[[PURCHASE_DATE]]', purchase_date).replace('[[PURCHASE_TABS]]', '\n'.join(purchase_tabs))
        document = document.replace('</head>', '<link rel="stylesheet" href="/payment-preview.css"></head>')
    if key in line_pages:
        content = render_lines(key, label, content)
        revision = 'qr-popovers'
        document = document.replace('/STYLE.css"', f'/STYLE.css?v={revision}"')
        document = document.replace('src="/workspace-KEY.js"', f'src="/workspace-ai.js?v={revision}"')
        document = document.replace('data-workspace-page="KEY"', f'data-workspace-page="{key}" data-service-mode="resources" data-service-product="{line_pages[key][0]}"')
    elif key in setup_pages:
        content = render_setup(product, content)
        mode = 'batch' if product['id'] == 'short' else 'bandwidth'
        document = document.replace('</head>', '<link rel="stylesheet" href="/workspace-setup.css"></head>')
        usage = '<script src="/workspace-usage.js"></script>' if mode == 'bandwidth' else ''
        document = document.replace('<script src="/workspace-KEY.js"></script>', usage +
            '<script src="/workspace-setup.js"></script><script src="/workspace-traffic.js?v=setup"></script>')
        document = document.replace('data-workspace-page="KEY"', f'data-workspace-page="service" data-service-mode="{mode}" data-service-product="{product["id"]}"')
    elif product:
        mode = 'generate' if product['id'] in ('dynamic', 'mobile') else 'resources'
        is_resource = mode == 'resources'
        purchase_action = (
            f'\n  <a class="button" href="/dashboard/purchase?tab={product["id"]}&amp;demo=1">'
            '选购套餐 <span aria-hidden="true">↗</span></a>'
        )
        content = content.replace('[[SERVICE_PURCHASE_ACTION]]', purchase_action)
        placeholders = {
            'SERVICE_EYEBROW': product['en'],
            'SERVICE_NAME': product['name'], 'SERVICE_DESCRIPTION': product['desc'],
            'SERVICE_ACTION_TITLE': '选择示例资源' if is_resource else '设置示例配置',
            'SERVICE_ACTION': '查看示例资源' if is_resource else '生成示例配置',
            'SERVICE_RESULT_TITLE': '资源预览' if is_resource else '配置预览',
        }
        for placeholder, value in placeholders.items():
            content = content.replace('[['+placeholder+']]',html.escape(value))
        content = re.sub(r' data-service-fields="([^\"]+)"',
                         lambda match: match.group() if mode in match[1].split() else ' hidden'+match.group(), content)
        heading, separator, configuration = content.partition('<!-- SERVICE_CONFIGURATION -->\n')
        assert separator, 'Missing service configuration marker'
        if mode == 'generate':
            view = (templates/'traffic.html').read_text()
            details = (templates/'traffic-analytics.html').read_text() + '<div id="traffic-daily-fallback" hidden>' + (templates/'traffic-daily.html').read_text() + '</div>'
            configuration = configuration.replace(
                'href="/dashboard/usage?demo=1">查看演示用量', 'href="#traffic-usage">查看流量明细')
            content = (heading + view.replace('[[SERVICE_CONFIGURATION]]',configuration)
                .replace('[[TRAFFIC_DETAILS]]',details)
                .replace('[[UNLIMITED_KEYS_TAB]]','')
                .replace('[[UNLIMITED_KEYS_PANEL]]',''))
            document = document.replace('<script src="/workspace-KEY.js"></script>',
                '<script src="/workspace-traffic-details.js"></script><script src="/workspace-KEY.js"></script><script src="/workspace-usage.js"></script><script src="/workspace-traffic.js"></script>')
        else:
            content = heading + configuration
        document = document.replace('data-workspace-page="KEY"', f'data-workspace-page="service" data-service-mode="{mode}" data-service-product="{product["id"]}"')
    for token,value in [('LABEL',label),('STYLE',style),('KEY','service' if product else key),('ASIDE',page_aside),('HEADER',page_header),('FRAGMENT',content),('FOOTER',footer),('MOTION',motion),('WIDGET',widget)]:document=document.replace(token,value)
    if key in {'purchase', 'recharge', 'orders', 'usage'}:
        document = document.replace('</head>', '<link rel="stylesheet" href="/workspace-demo.css"></head>')
        script = f'<script src="/workspace-{key}.js"></script>'
        document = document.replace(script, '<script src="/workspace-demo.js"></script>' + script)
    if key == 'purchase':
        for extension in ['css', 'js']:
            asset = 'workspace-purchase.' + extension
            document = document.replace(asset + '"', asset + '?v=ai-terms"')
    (DIST/'dashboard').mkdir(exist_ok=True)
    (DIST/'dashboard'/(key+'.html')).write_text(document)
print(f"Built {len(pages)} workspace pages with shared navigation.")
