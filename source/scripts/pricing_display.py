import json


PRODUCT_PRICE_GROUPS = (
    (('动态住宅', 'Rotating Residential'), ('dynamic', 'mobile', 'unlimited')),
    (('静态住宅', 'Static Residential'), ('static', 'static-daily', 'live', 'ai')),
    (('短效住宅', 'Short-Term Residential'), ('short',)),
    (('数据中心', 'Datacenter'), ('datacenter',)),
)

AI_LINE_ICON = (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
    'stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/>'
    '<path d="M9 3v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3m-9-6 3 3-3 3-3-3z"/></svg>'
)


def money(value):
    return f'${value:,.2f}'


def lowest_plan(product):
    # Bandwidth pricing starts with the lowest payable hourly option.
    return product['lowest_unit_price_plan'] or product['entry_plan']


def coverage(product):
    if (product.get('listed_location_count') or 0) > 1:
        return '多个国家和地区', 'Multiple countries and regions'
    return '可用地区以套餐为准', 'Locations depend on the plan'


def rate(plan):
    zh, en = {
        'per GB': ('GB', 'GB'),
        'per IP for the stated duration': ('IP', 'IP'),
        'per IP allowance': ('IP', 'IP'),
        'per hour': ('小时', 'hour'),
        'per day': ('天', 'day'),
    }[plan['price_unit']]
    price = money(plan['unit_price'])
    return f'{price}/{zh}', f'{price}/{en}'


def starting_price(product):
    zh, en = rate(lowest_plan(product))
    return f'{zh} 起', f'From {en}'


def purchase_catalogue(root):
    snapshot = json.loads((root / 'data/purchase-plans.json').read_text())
    products = snapshot['products']
    # Use the same route grouping as the AI resource screen for this preview.
    location = '美洲-美国-AI优化线路'
    products['ai'] = sorted(
        (plan for plan in products['static'] if plan['locationZh'] == location),
        key=lambda plan: plan['days'],
    )
    products['static'] = [plan for plan in products['static'] if plan['locationZh'] != location]
    return snapshot


def ai_entry(root):
    plans = purchase_catalogue(root)['products']['ai']
    return min((plan for plan in plans if not plan['soldOut']), key=lambda plan: plan['unitPrice'])


def ai_rate(root):
    return money(ai_entry(root)['unitPrice']) + '/IP'
