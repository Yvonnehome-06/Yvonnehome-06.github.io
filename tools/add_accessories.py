# -*- coding: utf-8 -*-
"""把桌面『胸花+腕花』『手捧花』新图接入独立站产品库。
   独立产出 accessories-data.js + 图片，不改动 flowers-data.js / products-aggregated.js
   （重跑 build_aggregated.py 不影响本脚本产物）。幂等可重跑。
   用法：python tools/add_accessories.py
"""
import json
import re
from pathlib import Path
from PIL import Image

BASE = Path(r"D:\软件\workbuddy-1\2026-11-03-19-53-06\homegoods-b2b-site")
SRC_ROOT = Path(r"C:\Users\Administrator\Desktop\产品-独立站\园艺\仿真花\商品图")
SRC_B = SRC_ROOT / "胸花+腕花"
SRC_O = SRC_ROOT / "手捧花"
OUT = BASE / "assets/js/accessories-data.js"
IMG = BASE / "assets/img/flowers"

CAT_B = "boutonnieres"
CAT_O = "bouquets"

# ---------- 中文 -> 英文贪心词典（长词优先） ----------
TERMS = [
    ("大地色玫瑰", "Earth Tone Rose"), ("大地色", "Earth Tone"), ("陶土色", "Terracotta"),
    ("橘色+大地色", "Orange & Earth Tone"), ("橘色", "Orange"), ("深粉", "Deep Pink"),
    ("白绿色", "White & Green"), ("白粉色", "White & Pink"), ("粉紫色", "Pink & Purple"),
    ("香槟百合", "Champagne Lily"), ("香槟蝴蝶兰", "Champagne Phalaenopsis"),
    ("白蝴蝶兰", "White Phalaenopsis"), ("粉蝴蝶兰", "Pink Phalaenopsis"),
    ("紫蝴蝶兰", "Purple Phalaenopsis"), ("蓝蝴蝶兰", "Blue Phalaenopsis"),
    ("粉掌紫色蝴蝶兰", "Pink Anthurium & Purple Phalaenopsis"),
    ("白蝴蝶兰粉掌", "White Phalaenopsis & Pink Anthurium"),
    ("粉郁金香", "Pink Tulip"), ("白郁金香", "White Tulip"), ("紫郁金香", "Purple Tulip"),
    ("黄郁金香", "Yellow Tulip"), ("蓝郁金香", "Blue Tulip"), ("郁金香", "Tulip"),
    ("粉玫瑰", "Pink Rose"), ("紫玫瑰", "Purple Rose"), ("红玫瑰", "Red Rose"),
    ("蕾丝白玫瑰", "Lace White Rose"), ("玫瑰", "Rose"),
    ("紫绣球", "Purple Hydrangea"), ("蓝绣球", "Blue Hydrangea"),
    ("红绣球", "Red Hydrangea"), ("白绣球", "White Hydrangea"), ("绣球", "Hydrangea"),
    ("马蹄莲", "Calla Lily"), ("蝴蝶兰", "Phalaenopsis"), ("百合", "Lily"),
    ("铃兰", "Lily of the Valley"), ("松果", "Pinecone"), ("洋兰", "Orchid"),
    ("小菊", "Chrysanthemum"), ("蓝星花", "Blue Star Flower"), ("风铃", "Campanula"),
    ("粉掌", "Pink Anthurium"), ("白掌", "White Anthurium"),
    ("多彩花束", "Mixed Colour"), ("彩色小花", "Colourful Accent Flowers"),
    ("瀑布", "Cascade"), ("蕾丝", "Lace"), ("组合", "Combination"),
    ("深分红", "Deep Pink-Red"), ("深红", "Deep Red"), ("酒红", "Burgundy"),
    ("银色", "Silver"), ("橙", "Orange"),
    ("香槟", "Champagne"), ("紫色", "Purple"), ("粉色", "Pink"), ("蓝色", "Blue"),
    ("黄色", "Yellow"), ("红色", "Red"), ("白", "White"), ("粉", "Pink"),
    ("紫", "Purple"), ("蓝", "Blue"), ("黄", "Yellow"), ("红", "Red"), ("绿", "Green"),
    ("手捧花", ""), ("手捧", ""), ("和", "&"),
]
TERMS.sort(key=lambda x: -len(x[0]))
UNK = set()


def to_en(cn):
    out, i = [], 0
    while i < len(cn):
        hit = False
        for zh, en in TERMS:
            if cn.startswith(zh, i):
                out.append(en)
                i += len(zh)
                hit = True
                break
        if not hit:
            UNK.add(cn[i])
            i += 1
    return " ".join(x for x in out if x)


# ---------- 色系文件夹 -> 颜色词（colour-map.js 可识别的 token） ----------
FAM_COLOR = {
    "白色系": "白", "粉色系": "粉", "紫色系": "紫", "红色系": "酒红",
    "蓝色系": "蓝", "黄色系": "黄", "撞色系": "混色",
    "大地色": "咖色", "蓝色": "蓝", "黄色": "黄",
    "粉紫色系": "粉", "红橙色系": "红",
}
# 文件名里出现这些词时覆盖文件夹色（防止蓝绣球被归粉紫）
OVERRIDE = [
    ("蓝", "蓝"), ("紫", "紫"), ("粉", "粉"), ("红", "酒红"),
    ("橘", "桔色"), ("橙", "橙"), ("黄", "黄"), ("白", "白"),
    ("深粉", "粉"), ("陶土", "咖色"), ("大地", "咖色"),
]


def color_of(folder, name):
    if folder in ("粉紫色系", "红橙色系", "大地色"):
        for tok, col in OVERRIDE:
            if tok in name:
                return col
    return FAM_COLOR.get(folder, "混色")


def en_suffix(base, cat, stem=""):
    if cat == CAT_O:
        return " Bouquet"
    raw = stem or base
    b, c = ("胸花" in raw), ("腕花" in raw)
    if b and c:
        return " Corsage & Boutonniere" if raw.find("腕花") < raw.find("胸花") else " Boutonniere & Corsage"
    if b:
        return " Boutonniere"
    if c:
        return " Corsage"
    return " Boutonniere & Corsage"


def base_name(stem, cat):
    s = stem.strip()
    if re.fullmatch(r"微信图片_\d+_\d+_\d+", s):
        return "酒红玫瑰"  # 红色系那张实拍为深酒红玫瑰手捧
    s = s.replace(" (2)", "").replace("（2）", "")
    s = re.sub(r"[、,，]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    for suf in ("胸花、腕花", "胸花腕花", "腕花、胸花", "腕花胸花", "胸花", "腕花"):
        s = s.replace(suf, " ")
    s = re.sub(r"\s+", " ", s).strip()
    return s or "Wedding Accent"


def fit_copy(src, dst, max_side):
    with Image.open(src) as im:
        im = im.convert("RGB")
        im.thumbnail((max_side, max_side), Image.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, "JPEG", quality=84, optimize=True)


def build_category(src_dir, cat, cat_cn, cat_en):
    products, idx = [], 0
    # 顶层散图：每张即一款
    loose = sorted([p for p in src_dir.glob("*/*") if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png")])
    top_files = [p for p in loose if p.parent == src_dir or True]
    # 精确：顶层 jpg（在色系文件夹下）
    top_files = [p for p in src_dir.glob("*/*") if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png")]
    # 子文件夹（款式多图）
    subdirs = [p for p in src_dir.glob("*/*") if p.is_dir()]

    def add(folder, stem, pics):
        nonlocal idx
        idx += 1
        slug = "%s-%03d" % (cat, idx)
        cn = base_name(stem, cat)
        en = (to_en(cn) or "Wedding Accent").strip() + en_suffix(cn, cat, stem)
        en = re.sub(r"\s+", " ", en).strip()
        # 同名款（如 紫郁金香白蝴蝶兰.jpg 与 (2) 版）加 II / III 区分
        dup = sum(1 for x in products if x["name"] == en)
        if dup:
            en += " " + ["II", "III", "IV"][min(dup - 1, 2)]
        col = color_of(folder.name, stem)
        variants = []
        for j, pic in enumerate(pics):
            fn = "%s-%03d-%02d.jpg" % (cat, idx, j + 1)
            fit_copy(pic, IMG / cat / fn, 1400)
            fit_copy(pic, IMG / cat / "thumb" / fn, 480)
            vcn = cn + (("·%d" % (j + 1)) if len(pics) > 1 else "")
            variants.append({
                "name": en + ((" - Style %d" % (j + 1)) if len(pics) > 1 else ""),
                "cn": vcn, "sku": cn + (("-" + str(j + 1)) if len(pics) > 1 else ""),
                "color": col,
                "thumb": "assets/img/flowers/%s/thumb/%s" % (cat, fn),
                "file": "assets/img/flowers/%s/%s" % (cat, fn),
            })
        v0 = variants[0]
        products.append({
            "id": slug, "cat": cat, "catCn": cat_cn, "catEn": cat_en,
            "base": cn, "name": en,
            "thumb": v0["thumb"], "file": v0["file"],
            "count": len(variants), "variants": variants,
        })

    # 同名「顶层 jpg + 多图文件夹」= 同一款，合并为一个商品的多个变体
    folder_map = {}  # stem -> (色系文件夹, [图])
    for sd in subdirs:
        pics = sorted([q for q in sd.iterdir() if q.is_file() and q.suffix.lower() in (".jpg", ".jpeg", ".png")])
        if pics:
            folder_map[sd.name] = (sd.parent, pics)
    consumed = set()
    for p in top_files:
        if p.stem in folder_map:
            folder, extra = folder_map[p.stem]
            pics = [p] + extra
            consumed.add(p.stem)
        else:
            folder, pics = p.parent, [p]
        add(folder, p.stem, pics)
    for stem, (folder, pics) in folder_map.items():
        if stem not in consumed:
            add(folder, stem, pics)
    return products


def main():
    b = build_category(SRC_B, CAT_B, "胸花腕花类", "Boutonnières & Corsages")
    o = build_category(SRC_O, CAT_O, "手捧花类", "Bridal Bouquets")
    cats = [
        {"slug": CAT_B, "en": "Boutonnières & Corsages", "cn": "胸花腕花类", "count": len(b)},
        {"slug": CAT_O, "en": "Bridal Bouquets", "cn": "手捧花类", "count": len(o)},
    ]
    body = (
        "// AUTO-GENERATED by tools/add_accessories.py — do not edit by hand.\n"
        "window.ACCESSORY_CATS = " + json.dumps(cats, ensure_ascii=False) + ";\n"
        "window.ACCESSORY_AGG = " + json.dumps(b + o, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    OUT.write_text(body, encoding="utf-8")
    print("boutonnieres:", len(b), "styles /", sum(x["count"] for x in b), "images")
    print("bouquets    :", len(o), "styles /", sum(x["count"] for x in o), "images")
    print("TOTAL       :", len(b) + len(o), "styles /", sum(x["count"] for x in b + o), "images")
    print("unknown chars:", "".join(sorted(UNK)) or "(none)")
    print("sample:", [x["name"] for x in (b + o)[:4]])


if __name__ == "__main__":
    main()
