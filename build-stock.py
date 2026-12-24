#!/usr/bin/env python3
"""يبني stock.json من CSV شيت Stock (عمودين: code, qty) + stock-map.json."""
import csv, json, sys, datetime

def main(csv_path, out_path):
    try:
        with open(csv_path, newline='', encoding='utf-8-sig') as f:
            rows = list(csv.reader(f))
    except Exception as e:
        print('CSV read failed:', e); return 1
    items = {}
    for r in rows[1:]:
        if len(r) < 2: continue
        code = (r[0] or '').strip()
        q = (r[1] or '').strip()
        if not code or code.startswith('#'): continue
        try: qty = int(float(q))
        except Exception: continue
        items[code] = qty
    mp = {}
    try:
        mp = json.load(open('stock-map.json', encoding='utf-8'))
    except Exception as e:
        print('map read failed:', e)
    mapped = {c: items[c] for c in mp if c in items}
    old = {}
    try: old = json.load(open(out_path, encoding='utf-8'))
    except Exception: pass
    out = {
        'enabled': bool(old.get('enabled', False)),
        'updated': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'note': old.get('note', ''),
        'items': mapped,
        'map': mp,
    }
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print('codes in csv:', len(items), '| mapped:', len(mapped), '| enabled:', out['enabled'])
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1], sys.argv[2]))
