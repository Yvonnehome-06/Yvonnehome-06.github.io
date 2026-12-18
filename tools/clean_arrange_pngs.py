# -*- coding: utf-8 -*-
"""清理 arrange 花材 PNG：
1) 删除 <60px 的抠图噪点（全库）+ f010 三块确认残渣（波比截图 2026-12-18）
2) 裁剪到实际 alpha 内容边界（留 4px 余量），让画布上选框贴合花朵
只动 alpha 通道与画布尺寸，不改 RGB 内容。原文件以 git 历史为备份。
"""
import numpy as np, cv2, glob, os, sys
from PIL import Image

BASE = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'arrange')
# f010（5头牡丹-紫）确认残渣：米色碎片与紫花束颜色不符（截图确凿）
FORCE_DROP = {'f010.png': [(15, 0, 29, 23), (0, 64, 60, 135), (9, 210, 35, 39)]}
NOISE_MAX = 60      # <60px 视为噪点
MARGIN = 4

def comp_key(x, y, w, h):
    return (int(x), int(y), int(w), int(h))

changed = []
for fp in sorted(glob.glob(os.path.join(BASE, '*.png'))):
    name = os.path.basename(fp)
    img = np.array(Image.open(fp).convert('RGBA'))
    alpha = img[..., 3]
    m = (alpha > 10).astype(np.uint8)
    n, lab, stats, cent = cv2.connectedComponentsWithStats(m, 8)
    if n <= 1:
        continue
    main = max(range(1, n), key=lambda i: stats[i, 4])
    drop = np.zeros(n, dtype=bool)
    forced = FORCE_DROP.get(name, [])
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        if i == main:
            continue
        if area < NOISE_MAX:
            drop[i] = True
        elif comp_key(x, y, w, h) in forced:
            drop[i] = True
    if drop.any():
        mask = np.isin(lab, np.nonzero(drop)[0])
        img[mask, 3] = 0
        alpha = img[..., 3]

    # 裁剪到内容边界
    ys, xs = np.nonzero(alpha > 10)
    if not len(xs):
        continue
    x0, x1 = max(0, xs.min() - MARGIN), min(img.shape[1], xs.max() + 1 + MARGIN)
    y0, y1 = max(0, ys.min() - MARGIN), min(img.shape[0], ys.max() + 1 + MARGIN)
    cropped = img[y0:y1, x0:x1]

    orig = Image.open(fp).convert('RGBA')
    if drop.any() or cropped.shape[:2] != orig.size[::-1]:
        Image.fromarray(cropped).save(fp, optimize=True)
        changed.append((name, orig.size, (x1 - x0, y1 - y0), int(drop.sum())))

for c in changed:
    print('%s  %s -> %s  dropped_px=%d' % c)
print('--- changed:', len(changed))
