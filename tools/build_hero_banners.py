# -*- coding: utf-8 -*-
"""把竖版/方版场景实拍做成 Ling 式全宽横幅：左品牌色留白 + 右场景（羽化过渡）。零积分。
用法: python tools/build_hero_banners.py
输出: assets/img/hero/
"""
import os
from PIL import Image
import numpy as np

SRC = r'C:\Users\Administrator\Desktop\产品-独立站\园艺\案例展示'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(ROOT, 'assets', 'img', 'hero')
os.makedirs(DST, exist_ok=True)

BRAND = (247, 244, 238)          # #F7F4EE
W, H = 3072, 1280                # 2.4:1 全宽横幅
SPLIT = 0.42                     # 左侧留白占比
FEATHER = 0.12                   # 右图左缘羽化宽度（占右图宽）

# (源文件, 输出名, 水平焦点, 垂直焦点)
ITEMS = [
    ('O1CN01v1PM6aeSUKL21stE_!!2218194582909-0-cib.jpg', 'hero-dusty-rose.jpg',   0.50, 0.50),
    ('微信图片_20261123142020_655_5.jpg',                  'hero-ivory-candle.jpg', 0.50, 0.55),
    ('微信图片_20261123142033_670_5.jpg',                  'hero-garden-pastel.jpg',0.50, 0.50),
    ('微信图片_20261123142054_694_5.jpg',                  'hero-green-aisle.jpg',  0.50, 0.48),
]


def build(src_name, out_name, fx, fy):
    im = Image.open(os.path.join(SRC, src_name)).convert('RGB')
    sw, sh = im.size
    rw = int(W * (1 - SPLIT))
    scale = max(rw / sw, H / sh)
    nw, nh = int(sw * scale), int(sh * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    cx, cy = int((nw - rw) * fx), int((nh - H) * fy)
    right = im.crop((cx, cy, cx + rw, cy + H))

    # 左缘羽化：从品牌色柔和过渡到场景
    fpx = int(rw * FEATHER)
    alpha = np.full((H, rw), 255, dtype=np.uint8)
    for x in range(fpx):
        alpha[:, x] = int(255 * (x / fpx) ** 1.3)
    canvas = Image.new('RGB', (W, H), BRAND)
    canvas.paste(right, (W - rw, 0), Image.fromarray(alpha, 'L'))
    out = os.path.join(DST, out_name)
    canvas.save(out, quality=88, optimize=True)
    print(out_name, '->', os.path.getsize(out) // 1024, 'KB')


def convert_lily():
    src = os.path.join(ROOT, 'tools', 'hero-lily-brandbg.png')
    if not os.path.exists(src):
        return
    im = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)
    out = os.path.join(DST, 'hero-lily-ivory.jpg')
    im.save(out, quality=88, optimize=True)
    print('hero-lily-ivory.jpg ->', os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    for it in ITEMS:
        build(*it)
    convert_lily()
