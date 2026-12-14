from pathlib import Path
import posixpath
import argparse, json, re, shutil, subprocess
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description='Regenerate the English site from Chinese source pages and locale maps.')
parser.add_argument('--root', type=Path, default=HERE.parent if HERE.name == 'locales' else Path('/workspace/sites/redrock'))
ROOT = parser.parse_args().root.resolve()
DIST = ROOT / 'dist'
WORK = HERE
EN = DIST / 'en'
EN.mkdir(exist_ok=True)
account_builder = ROOT / 'scripts/build-account-pages.py'
if account_builder.exists():
    subprocess.run(['python', str(account_builder), '--root', str(ROOT)], check=True)
workspace_builder = ROOT / 'scripts/build-workspace-pages.py'
if workspace_builder.exists():
    subprocess.run(['python', str(workspace_builder), '--root', str(ROOT)], check=True)
nav_builder = ROOT / 'scripts/build-nav-menus.py'
if nav_builder.exists():
    subprocess.run(['python', str(nav_builder), '--root', str(ROOT)], check=True)

# Keep translations as tracked source data so subsequent edits can be regenerated.
locale_source = ROOT / 'locales'
locale_source.mkdir(exist_ok=True)
translations = {}
groups = ['marketing', 'company', 'account', 'account-recovery', 'tools', 'navigation']
groups += sorted(p.stem for p in WORK.glob('workspace*.json'))
groups += ['common', 'corrections']
for group in groups:
    path = WORK / (group + '.json')
    if path.exists():
        data = json.loads(path.read_text())
        assert isinstance(data, dict), path
        translations.update(data)
        target = locale_source / path.name
        if path.resolve() != target.resolve():
            shutil.copyfile(path, target)
# Head metadata is already branded when regenerating from a previous build.
translations.update({k.replace('RED ROCK', 'REDROCK'): v.replace('RED ROCK', 'REDROCK')
                     for k, v in translations.items() if 'RED ROCK' in k and 'LIMITED' not in k})
keys = sorted(translations, key=len, reverse=True)
# One pass avoids replacing a short source string inside an already translated value.
pattern = re.compile('|'.join(re.escape(k) for k in keys))
def translate(text):
    return pattern.sub(lambda m: translations[m.group()], text)

def locale_link(page, english):
    route = '' if page == 'index' else page
    target = '/' + route if english else '/en/' + route
    label, lang, aria = ('中文', 'zh-CN', 'Switch to Chinese') if english else ('EN', 'en', '切换为英文')
    return f'<a class="language-switch" data-language-switch href="{target}" hreflang="{lang}" lang="{lang}" aria-label="{aria}">{label}</a>'

def add_language(html_text, page, english):
    link = locale_link(page, english)
    # A single visible switch also works on login and dashboard pages.
    for hook in ['<div class="header-actions">', '<div class="auth-header-actions">', '<div class="workspace-header-right">']:
        if hook in html_text:
            return html_text.replace(hook, hook + link, 1)
    return re.sub(r'(</header>)', link + r'\1', html_text, count=1)

generated = {'en', 'ja', 'ko', 'zh-hant', 'fr', 'de'}
source_pages = sorted(p for p in DIST.rglob('*.html') if p.relative_to(DIST).parts[0] not in generated)
loading_css = '<link data-navigation-loading rel="stylesheet" href="/loading-spinner.css">'
loading_script = '<script data-navigation-loading src="/navigation-loading.js"></script>'
loading_excluded = {'dashboard/purchase', 'payment-preview', 'payment-options', 'loading-options'}
shared_scripts = {'language-switch.js', 'residential-world.js', 'mesa-scenes.js', 'mesa-cast.js', 'workspace-ai.js', 'workspace-setup.js', 'workspace-select.js', 'qrcode-generator.js', 'export-sheet.js', 'clash-profile.js', 'js-yaml.js'}
for page in source_pages:
    relative = page.relative_to(DIST)
    route = '' if relative.as_posix() == 'index.html' else relative.with_suffix('').as_posix()
    if route in {'pricing', 'blog', 'blog-design', 'payment-options'} or route.startswith(('blog/', 'products/')):
        continue
    english_path = EN / relative
    english_path.parent.mkdir(parents=True, exist_ok=True)
    source = page.read_text()
    # Strip only our own injected locale shell to allow repeatable regeneration.
    source = re.sub(r'<a class="language-switch".*?</a>', '', source)
    source = re.sub(r'<link[^>]+data-locale-alternate[^>]*>', '', source)
    # SEO attaches theme query parameters after translation. Remove those versions too.
    source = re.sub(r'<link rel="stylesheet" href="(?:\.?\.?/)*locale\.css(?:\?[^"]*)?">', '', source)
    source = re.sub(r'<link data-navigation-loading rel="stylesheet" href="/loading-spinner\.css(?:\?[^"]*)?">', '', source)
    source = re.sub(r'<script src="(?:\.?\.?/)*language-switch.js"></script>', '', source)
    source = source.replace('<script src="/language-switch.js"></script>', '')
    source = source.replace(loading_script, '')
    if route not in loading_excluded:
        source = source.replace('</head>', loading_css + '</head>')
        source = source.replace('</body>', loading_script + '</body>')
    alternates = f'<link data-locale-alternate rel="alternate" hreflang="zh-CN" href="/{route}"><link data-locale-alternate rel="alternate" hreflang="en" href="/en/{route}">'
    asset_prefix = '' if page.parent == DIST else '/'
    source = source.replace('</head>', alternates + f'<link rel="stylesheet" href="{asset_prefix}locale.css"></head>')
    source = source.replace('</body>', f'<script src="{asset_prefix}language-switch.js"></script></body>')
    page.write_text(add_language(source, route or 'index', False))

    localizable = re.sub(r'<script data-home-language[^>]*>.*?</script>', '', source, flags=re.S)
    if 'id="ai-list"' in source or 'id="setup-form"' in source:
        # Page-specific labels must not replace short words across the site.
        lines = json.loads((WORK / 'ai-lines.json').read_text())
        labels = re.compile(r'(?<=>)[^<>]+(?=<)|(?<==")[^"]+(?=")')
        def line_label(m):
            text = m.group()
            key = text.strip()
            return text.replace(key, lines[key]['en']) if key in lines else text
        before, content = localizable.split('<main ', 1)
        content, after = content.split('</main>', 1)
        localizable = before + '<main ' + labels.sub(line_label, content) + '</main>' + after
    english = translate(localizable).replace('lang="zh-CN"', 'lang="en"', 1)
    # Resolve assets from the source page, including nested dashboard routes.
    # Page links retain the same tree under /en/; CSS and images are shared.
    def localize_tag(match):
        tag = match.group()
        tag_name = re.match(r'<([\w:-]+)', tag).group(1).lower()
        if 'data-locale-alternate' in tag:return tag
        def localize_url(url_match):
            attr, url = url_match.group(1), url_match.group(2)
            parsed = urlsplit(url)
            if parsed.scheme or parsed.netloc or not parsed.path:return url_match.group()
            if tag_name == 'a' and parsed.path.startswith('/products/'):
                return attr + '="/en' + url + '"'
            target = (DIST / parsed.path.lstrip('/')) if parsed.path.startswith('/') else (page.parent / parsed.path)
            target = target.resolve()
            if not target.is_relative_to(DIST):return url_match.group()
            if target.is_dir():
                target = (target / 'index.html') if (target / 'index.html').exists() else target.with_suffix('.html')
            elif not target.exists() and not target.suffix:target = target.with_suffix('.html')
            suffix = ('?' + parsed.query if parsed.query else '') + ('#' + parsed.fragment if parsed.fragment else '')
            if tag_name == 'a' and target.suffix == '.html' and target.exists():
                value = '/en' + url if parsed.path.startswith('/') else url
                return attr + '="' + value + '"'
            if not target.exists():return url_match.group()
            asset_relative = target.relative_to(DIST).as_posix()
            if target.suffix == '.js' and target.name not in shared_scripts:
                asset = '/en/' + asset_relative
            elif target.suffix != '.html':
                asset = '/' + asset_relative
            else:return url_match.group()
            if parsed.path.startswith('/'):
                value = asset + suffix
            else:
                english_directory = '/' + english_path.parent.relative_to(DIST).as_posix()
                value = posixpath.relpath(asset, english_directory) + suffix
            return attr + '="' + value + '"'
        return re.sub(r'\b(href|src)="([^\"]+)"', localize_url, tag)
    english = re.sub(r'<(?:a|link|img|script|source|iframe|use)\b[^>]*>', localize_tag, english)
    english = add_language(english, route or 'index', True)
    english_path.write_text(english)

for script in sorted(p for p in DIST.rglob('*.js') if p.relative_to(DIST).parts[0] not in generated):
    if script.name in shared_scripts or script.name in {'blog.js', 'solutions-logos.js', 'site-theme.js'}:
        continue
    english = translate(script.read_text()).replace("'zh-CN'", "'en-US'").replace('"zh-CN"', '"en-US"')
    output = EN / script.relative_to(DIST)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(english)
data = ROOT / 'catalog-products.json'
if data.exists():
    (locale_source / 'catalog-products.en.json').write_text(translate(data.read_text()))
if Path(__file__).resolve() != (locale_source / 'build-english.py').resolve():
    shutil.copyfile(__file__, locale_source / 'build-english.py')
blog_builder = ROOT / 'scripts/build-blog.py'
if blog_builder.exists():
    subprocess.run(['python', str(blog_builder), '--root', str(ROOT)], check=True)
product_builder = ROOT / 'scripts/build-product-pages.py'
if product_builder.exists():
    subprocess.run(['python', str(product_builder), '--root', str(ROOT)], check=True)
seo_builder = ROOT / 'scripts/build_seo.py'
if seo_builder.exists():
    subprocess.run(['python', str(seo_builder), '--root', str(ROOT)], check=True)
locale_builder = ROOT / 'scripts/build-locales.py'
if locale_builder.exists():
    subprocess.run(['python', str(locale_builder), '--root', str(ROOT)], check=True)
print(f'Generated {len(list(EN.rglob("*.html")))} English pages and {len(list(EN.rglob("*.js")))} localized scripts from {len(translations)} translations.')
