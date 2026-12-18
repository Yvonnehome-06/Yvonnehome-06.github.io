# -*- coding: utf-8 -*-
"""清理花材 PNG 的灰色半透明残影（原图背景/阴影没抠干净的大块灰斑）。
判据：20<alpha<235 且低饱和（灰）且成片（面积>=500、bbox 最短边>=25，避免误伤细枝边缘的抗锯齿）。
命中即整块 alpha=0。幂等可重跑。"""
import numpy as np, cv2, glob, os
from PIL import Image

BASE = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'arrange')
MIN_AREA = 500
MIN_THICK = 25
CHROMA_MAX = 25

changed = 0
for fp in sorted(glob.glob(os.path.join(BASE, '*.png'))):
    name = os.path.basename(fp)
    img = np.array(Image.open(fp).convert('RGBA')).astype(np.int16)
    alpha = img[..., 3]
    semi = (alpha > 20) & (alpha < 235)
    if not semi.any():
        continue
    rgb = img[..., :3]
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    grayish = semi & (chroma < CHROMA_MAX)
    if not grayish.any():
        continue
    m = grayish.astype(np.uint8)
    n, lab, stats, cent = cv2.connectedComponentsWithStats(m, 8)
    drop = np.zeros(n, dtype=bool)
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        if area >= MIN_AREA and min(w, h) >= MIN_THICK:
            drop[i] = True
            print('%s: gray blob at (%d,%d) %dx%d area=%d' % (name, x, y, w, h, area))
    if drop.any():
        mask = np.isin(lab, np.nonzero(drop)[0])
        img[mask, 3] = 0
        Image.fromarray(img.astype(np.uint8)).save(fp, optimize=True)
        changed += 1
print('--- files changed:', changed)
