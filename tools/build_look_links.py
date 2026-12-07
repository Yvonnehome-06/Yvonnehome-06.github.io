#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成 assets/js/look-links.js —— 案例材料 key → 可点击的商品/装饰目录深链。

用途：套餐页 look.html 的每个材料卡都要能点进目录看实物。
- 仿真花/绿植 → products.html?q=<中文品名>（catalog.js 深链会高亮该色）
- 装饰类（麻丝/桌布/桌旗/罗马柱/烛台等）→ decor.html#<品类>（decor.js 支持 hash 定位）
- 对不上目录的 → 空字符串，页面不渲染成链接（不硬凑，避免点进去是空结果）

用法:
    python tools/build_look_links.py
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOOK_PRODUCTS = os.path.join(ROOT, 'assets/js/onsite-products.js')
AGG = os.path.join(ROOT, 'assets/js/products-aggregated.js')
DECOR = os.path.join(ROOT, 'assets/js/decor-data.js')
OUT = os.path.join(ROOT, 'assets/js/look-links.js')


def read_json_after(src, marker):
    s = open(src, encoding='utf-8').read()
    i = s.index(marker) + len(marker)
    return json.JSONDecoder().raw_decode(s[i:].lstrip())[0]


def norm(s):
    return re.sub(r'[^a-z0-9]+', ' ', (s or '').lower()).strip()


def token_subset(a, b):
    """a 的词是否都被 b 包含（用于 'Soft-Gel Baby's Breath - White' vs
    "Baby's Breath - White (Soft-Gel)" 这类同物异名）"""
    ta = [t for t in norm(a).split() if t not in ('set', 'piece', 'pc')]
    tb = set(norm(b).split())
    if not ta:
        return False
    return all(t in tb for t in ta)


def main():
    look = read_json_after(LOOK_PRODUCTS, 'window.LOOK_PRODUCTS =')
    agg = read_json_after(AGG, 'window.PRODUCT_AGG =')
    decor = read_json_after(DECOR, 'window.DECOR_DATA =')

    # 装饰品类 slug
    decor_titles = {}   # 变体标题(小写) -> cat slug
    decor_cats = set()
    for d in decor:
        decor_cats.add(d.get('cat'))
        for v in d.get('variants', []) or []:
            t = (v.get('title') or '').strip().lower()
            if t:
                decor_titles.setdefault(t, d.get('cat'))
        t = (d.get('title') or '').strip().lower()
        if t:
            decor_titles.setdefault(t, d.get('cat'))

    links = {}
    stats = {'products': 0, 'decor': 0, 'none': 0}
    for k, p in look.items():
        n = (p.get('n') or '').strip()
        cn = (p.get('cn') or '').strip()
        link = ''

        # 1) 仿真花/绿植：变体英文名完全一致 / 变体中文名一致 / 词集包含
        for prod in agg:
            hit = None
            for v in prod.get('variants', []) or []:
                vn = (v.get('name') or '').strip()
                vcn = (v.get('cn') or '').strip()
                if n and vn.lower() == n.lower():
                    hit = vcn or vn
                    break
                if cn and vcn == cn:
                    hit = vcn
                    break
                if n and token_subset(n, vn):
                    hit = vcn or vn
                    break
            if hit:
                link = 'products.html?q=' + hit
                break
            # 2) 同系列其它颜色（例：白包芯玫瑰目录里只有粉/紫/红）→ 链到该系列
            if n and any(token_subset(n, (v.get('name') or '')) for v in prod.get('variants', []) or []):
                link = 'products.html?q=' + prod['base']
                break
            # 2b) 同系列不同色名（去掉颜色后系列名一致）→ 链到该系列
            if n and ' - ' in n:
                fam = n.rsplit(' - ', 1)[0].strip().lower()
                if fam and any((v.get('name') or '').strip().lower().startswith(fam)
                               for v in prod.get('variants', []) or []):
                    link = 'products.html?q=' + prod['base']
                    break
            # 3) 中文名以「基名-颜色」形式存在，但具体颜色未收录 -> 链到该基名
            if cn and (prod.get('base') or '').strip() == cn:
                link = 'products.html?q=' + cn
                break
            if cn and cn.split('-')[0].strip() == (prod.get('base') or '').strip():
                link = 'products.html?q=' + prod['base']
                break
            if n and (prod.get('name') or '').strip().lower() == n.lower():
                link = 'products.html?q=' + (prod.get('base') or prod.get('name'))
                break
        # 3) 装饰类：变体标题完全一致 / 词集包含 / 前缀包含 -> 链到该品类
        if not link:
            cat = decor_titles.get(n.lower()) or decor_titles.get(cn.lower())
            if not cat:
                for t, c in decor_titles.items():
                    if n and (t.startswith(n.lower()) or n.lower().startswith(t)) and min(len(t), len(n)) > 8:
                        cat = c
                        break
                    if n and token_subset(n, t):
                        cat = c
                        break
            # 4) 同系列不同规格（例：'Cupid Candelabra 3-Piece Set - Black'
            #    对应装饰品类 'Cupid Candelabra - Black'）→ 用前两词定位品类
            if not cat and n:
                head = ' '.join(norm(n).split()[:2])
                for t, c in decor_titles.items():
                    if head and norm(t).startswith(head):
                        cat = c
                        break
            if cat:
                link = 'decor.html#' + cat
        if link:
            stats['products' if link.startswith('products') else 'decor'] += 1
        else:
            stats['none'] += 1
            print('  未匹配:', k, '|', cn, '|', n)
        links[k] = link

    body = ('// AUTO-GENERATED by tools/build_look_links.py — material key -> catalog deep link.\n'
            '// 空字符串表示该材料暂未在目录中收录，页面不渲染为链接。\n'
            'window.LOOK_LINKS = ' + json.dumps(links, ensure_ascii=False, indent=2) + ';\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(body)
    print(f"写入 {OUT}（{len(links)} 条）  products={stats['products']} decor={stats['decor']} 未匹配={stats['none']}")


if __name__ == '__main__':
    main()
