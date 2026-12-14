import json
import re
from datetime import datetime
from zoneinfo import ZoneInfo

from pricing_display import purchase_catalogue


# Use the source location before translating the label. Product IDs do not
# encode a country consistently (some start with a continent or carrier).
COUNTRY_CODES = {
    'Australia': 'AU', 'United States': 'US', 'Vietnam': 'VN', 'China': 'CN',
    'Canada': 'CA', 'Germany': 'DE', 'United Kingdom': 'GB', 'Spain': 'ES',
    'France': 'FR', 'Italy': 'IT', 'Japan': 'JP', 'Indonesia': 'ID',
    'Philippines': 'PH', 'Russia': 'RU', 'Singapore': 'SG', 'Korea': 'KR',
    'Mexico': 'MX', 'Nigeria': 'NG', 'Saudi Arabia': 'SA', 'Malaysia': 'MY',
    'Thailand': 'TH', 'Tai Wan': 'TW', 'Brazil': 'BR',
}


def plan_country(location):
    country = (location or '').partition('-')[2].partition('-')[0]
    return COUNTRY_CODES.get(country)


def compact_products(products):
    """Store repeated plan fields once per product. Only the built-in snapshot uses this format."""
    records = []
    for product in products:
        plans = product['plans']
        if plans and all(plan.keys() == plans[0].keys() for plan in plans):
            columns = {}
            for key in plans[0]:
                values = [plan[key] for plan in plans]
                # The id array also gives the row count for single-plan products.
                shared = key != 'id' and all(value == values[0] for value in values)
                columns[key] = values[0] if shared else values
            product = {**product, 'plans': columns}
        records.append(json.dumps(product, ensure_ascii=False, separators=(',', ':')))
    return '[\n  ' + ',\n  '.join(records) + '\n]'


def build_purchase_data(root, products):
    snapshot = purchase_catalogue(root)
    stamp = datetime.fromisoformat(snapshot['checked_at_utc']).astimezone(ZoneInfo('Asia/Shanghai'))
    translations = {}
    areas = {
        'America': ('美洲', 'Americas'), 'North America': ('北美洲', 'North America'),
        'South America': ('南美洲', 'South America'), 'Asia': ('亚洲', 'Asia'),
        'Europe': ('欧洲', 'Europe'), 'Australia': ('大洋洲', 'Oceania'), 'Africa': ('非洲', 'Africa')
    }

    def localized(zh, en):
        if zh != en:
            translations[zh] = en
        return zh

    def plan_view(row):
        amount, unit = row['quantity'], row['unit']
        if unit == 'GB':
            quantity = f'{amount} GB'
            denominator = '/GB'
        elif unit == 'allowance':
            quantity = localized(f'{amount} IP 额度', f'{amount} IP allowance')
            denominator = '/IP'
        elif unit == 'bandwidth':
            quantity = localized(f'{amount}M 带宽', f'{amount}M bandwidth')
            denominator = localized('/小时', '/hour') if row['hours']<24 else localized('/天', '/day')
        else:
            quantity = f'{amount} IP'
            denominator = '/IP'

        if row['hours'] and row['hours'] < 24:
            hours = row['hours']
            duration = localized(f'{hours} 小时', f'{hours} hour' + ('s' if hours != 1 else ''))
            duration_order = hours
        elif row['days'] or row['hours']:
            days = row['days'] or row['hours']//24
            duration = localized(f'{days} 天', f'{days} day' + ('s' if days != 1 else ''))
            duration_order = days * 24
        else:
            duration = localized('以实际套餐有效期为准', 'Confirm plan expiry before buying')
            duration_order = 0

        region = row['location']
        area_key = region.split('-')[0] if region else ''
        area = localized(*areas.get(area_key, ('其他地区', 'Other regions'))) if region else ''
        location = localized(row['locationZh'] or region, region) if region else ''
        if area_key:
            location = location.split('-',1)[1] if '-' in location else location
            english = region.split('-',1)[1] if '-' in region else region
            location = localized(location, english)
        return {
            'id': row['id'], 'label': location,
            **({'countryCode': code} if (code := plan_country(region)) else {}),
            'quantity': quantity, 'duration': duration,
            'areaKey': area_key, 'area': area, 'durationOrder': duration_order,
            'total': row['total'], 'unit': f'${row["unitPrice"]:.2f}'+denominator, 'soldOut': row['soldOut'],
        }

    result = [
        {'id':p['id'], 'name':p['name'], 'eyebrow':p['en'], 'description':p['desc'],
         'plans':[plan_view(row) for row in snapshot['products'][p['id']]]}
        for p in products
    ]
    controller = root/'dist/workspace-purchase.js'
    source, count = re.subn(r'(?s) const products = \[.*?\n\];',
                           lambda _: ' const products = '+compact_products(result)+';',
                           controller.read_text(), count=1)
    assert count == 1
    controller.write_text(source)
    date_label = stamp.strftime('%Y.%m.%d')
    localized('原站公开套餐 · '+date_label, 'Published plan snapshot · '+date_label)
    (root/'locales/workspace-plan-data.json').write_text(json.dumps(translations,ensure_ascii=False,indent=2)+'\n')
    return date_label
