# -*- coding: utf-8 -*-
"""Import 2026-11-26 ~ 11-30 new decor items into DECOR_DATA (1 product + variants).
源: 19目录的 7 个新商品图目录；目标: assets/img/decor/<cat>/ + decor-data.js。
绝不近似顶替；只使用 CSV 中状态 OK 且文件真实存在的图片。幂等：按固定 basename 覆盖写。"""
import json, re, io
from pathlib import Path
from PIL import Image

SRC = Path(r"D:\软件\workbuddy-1\2026-11-19-17-52-02")
BASE = Path(r"D:\软件\workbuddy-1\2026-11-03-19-53-06\homegoods-b2b-site")
DST = BASE / "assets/img/decor"
DATAJS = BASE / "assets/js/decor-data.js"

# 颜色中英对照（这批新品的颜色词）
COL = {
 "奶油白":"Cream White","黑色":"Black","珠光白":"Pearl White","奶黄":"Creamy Yellow",
 "果冻粉":"Jelly Pink","樱花粉":"Cherry Blossom Pink","淡雅粉":"Delicate Pink","魅力粉":"Charming Pink",
 "肉粉":"Nude Pink","车厘子":"Cherry Red","复古栗":"Vintage Chestnut","大红":"Bright Red",
 "富贵红":"Fortune Red","杏黄色":"Apricot","燕麦色":"Oatmeal","浅牛皮":"Light Kraft",
 "深牛皮":"Dark Kraft","爵士蓝":"Jazz Blue","海松绿":"Sea Pine Green","天空蓝":"Sky Blue",
 "星空紫":"Starry Purple","香芋紫":"Taro Purple","活力橙":"Vibrant Orange",
 "浅蒂芙尼蓝":"Light Tiffany Blue","蒂芙尼蓝":"Tiffany Blue","冰茶色":"Iced Tea",
 "芭比粉":"Barbie Pink","豆沙红":"Muted Red","嫩奶绿":"Tender Green","兰花紫":"Orchid Purple",
 "香槟粉":"Champagne Pink","奶油米":"Cream Beige","奶茶棕":"Milk Tea Brown","奶茶色":"Milk Tea",
 "卡其色":"Khaki","蜜瓜橙":"Melon Orange","风铃紫":"Bellflower Purple","碧水蓝":"Azure Blue",
 "青柠绿":"Lime Green","酒红":"Burgundy","白色":"White","宝蓝":"Royal Blue","红色":"Red",
 "香槟色":"Champagne","粉色":"Pink","奶白":"Ivory",
}
# 丝带款式 / 餐垫规格 / 棉麻款
WORD = {"JUST FOR YOU":"JUST FOR YOU","LOVE YOU":"LOVE YOU","星星款":"Star",
        "爱心款":"Heart","圣诞麋鹿":"Christmas Reindeer"}
MAT = {"中环绕":"Mid Ring","菱格双侧麻":"Diamond Weave","白底咖色":"White Coffee",
       "白底绿色":"White Green","白底灰色":"White Grey","白底藏蓝":"White Navy",
       "黑色宽条":"Black Stripe","咖色宽条":"Coffee Stripe","绿色宽条":"Green Stripe",
       "红色宽条":"Red Stripe","浅蓝宽条":"Light Blue Stripe","三条镂空":"Three-Line Openwork",
       "三条麻红色":"Three-Line Red","菱形编织":"Diamond Knit","大镂空":"Large Openwork",
       "米字花":"Star Flower","彩色格":"Colour Check"}

# (dir, image subdir, cat slug, basename, title EN, desc EN, label mapping, cover name)
GROUPS = [
 ("商品图_欧雅纸包装纸_616614730290", "纯色纸类", "wrapping", "ouya-gift-wrap",
  "Ouya Solid-Colour Wrapping Paper",
  "Pearlescent solid-colour gift wrapping paper for flower bouquets, hampers and gift styling. Choose the shade.",
  "color", "奶油白"),
 ("商品图_珠光雪梨纸_624114642707", "雪梨纸类", "wrapping", "pearlescent-tissue-paper",
  "Pearlescent Tissue Paper",
  "Soft crinkled pearlescent tissue paper for bouquet wrapping, gift boxes and hampers. Choose the shade.",
  "color", "珠光白"),
 ("商品图_印刷丝带_669389959734", "丝带类", "accents", "printed-ribbon",
  "Printed Satin Ribbon",
  "Printed satin ribbon for bouquet handles, gift wrapping and ceremony styling. Choose the wording.",
  "word", "JUST FOR YOU"),
 ("商品图_蕾丝餐垫_1003087971513", "按品类代表图_2张", "placemats", "lace-placemat",
  "Lace Placemat & Coaster",
  "Ivory lace placemats and coasters for wedding tables, dessert tables and event styling.",
  "spec", None),
 ("商品图_棉麻餐垫迪艾_962064279414", "餐垫类", "placemats", "cotton-linen-placemat",
  "Cotton & Linen Placemat",
  "Woven cotton and linen table placemats in stripe, openwork and check patterns for rustic and modern tables.",
  "mat", "三条镂空"),
 ("商品图_仿真手腕花_740329147289", "手腕花类", "accents", "wrist-corsage",
  "Wrist Corsage",
  "Artificial rose wrist corsage with ribbon for weddings, proms and ceremony parties. Choose the colour.",
  "color", "香槟色"),
 ("商品图_仿真胸花_753390698619", "胸花类", "accents", "boutonniere",
  "Boutonniere / Chest Flower",
  "Artificial rose boutonniere with greenery and ribbon for grooms, ushers and event styling. Choose the colour.",
  "color", "奶白"),
]

def crop_bottom_caption(im):
    g = im.convert('L'); w,h = g.size; px = g.load()
    step = max(1, w//300); xs = range(0,w,step)
    last = h
    for y in range(h-1, int(h*0.55)-1, -1):
        ratio = sum(1 for x in xs if px[x,y] <= 245)/len(xs)
        if ratio > 0.12: break
        if ratio > 0.004: last = y
    if last < h-2:
        return im.crop((0,0,w,max(int(h*0.5), last-2)))
    return im

def save_pair(im, cat, name):
    out = DST/cat; th = out/'thumb'
    out.mkdir(parents=True, exist_ok=True); th.mkdir(parents=True, exist_ok=True)
    big = im.copy(); big.thumbnail((1200,1200), Image.LANCZOS)
    big.convert('RGB').save(out/f'{name}.jpg', quality=88, optimize=True)
    t = im.copy(); t.thumbnail((480,480), Image.LANCZOS)
    t.convert('RGB').save(th/f'{name}.jpg', quality=85, optimize=True)

def label(stem, mode):
    if mode == 'word': return WORD.get(stem, stem)
    if mode == 'mat':  return MAT.get(stem, stem)
    return stem

# read current decor-data.js
s = io.open(DATAJS, encoding='utf-8').read()
i = s.index('[', s.index('DECOR_DATA'))
data, end = json.JSONDecoder().raw_decode(s[i:])
tail = s[i+end:]
existing_titles = {x['title'] for x in data}
new_items = []

for d, sub, cat, base, title, desc, mode, cover in GROUPS:
    folder = SRC/d/sub
    fs = sorted(folder.glob('*.jpg'))
    assert fs, 'no imgs: '+str(folder)
    variants = []
    cover_img = None
    for f in fs:
        lab = label(f.stem, mode)
        imgname = f'{base}-{len(variants)+1:02d}'
        im = Image.open(f)
        if im.mode in ('RGBA','LA','P'):
            b = Image.new('RGB', im.size, (255,255,255)); im = im.convert('RGBA'); b.paste(im, mask=im.split()[-1]); im = b
        else:
            im = im.convert('RGB')
        im = crop_bottom_caption(im)
        save_pair(im, cat, imgname)
        rel = f'assets/img/decor/{cat}/{imgname}.jpg'
        v = {'img': rel,
             'title': title + ' - ' + lab,
             'desc': (('Shade: ' + COL.get(lab, lab)) if mode=='color'
                      else ('Design: ' + lab) if mode in ('word','spec','mat') else lab)}
        variants.append(v)
        if cover and lab == cover: cover_img = v
    if cover_img is None: cover_img = variants[0]
    # 封面移到 variants 第一位，封面大图用同一张
    rest = [v for v in variants if v is not cover_img]
    item = {'img': cover_img['img'], 'cat': cat, 'title': title, 'desc': desc,
            'variants': [{'img':cover_img['img'],'title':cover_img['title'],'desc':cover_img['desc']}] + rest}
    if title in existing_titles:
        print('SKIP existing:', title)
        continue
    new_items.append(item)
    print(f'{cat:10s} {base:26s} variants={len(variants):2d} cover={cover_img["title"]}')

# new cats wrapping / placemats
if 'wrapping:' not in tail:
    # insert before closing ]; of DECOR_CATS
    close = tail.rindex(']')
    add = '  { slug: "wrapping", en: "Gift Wrapping & Tissue", cn: "包装纸 / 雪梨纸" },\n  { slug: "placemats", en: "Placemats & Coasters", cn: "餐垫 / 杯垫" },\n'
    tail = tail[:close] + add + tail[close:]

out_data = data + new_items
body = json.dumps(out_data, ensure_ascii=False, indent=2)
io.open(DATAJS,'w',encoding='utf-8').write(s[:i] + body + tail)
print(f'DECOR_DATA {len(data)} -> {len(out_data)} (+{len(new_items)})')
