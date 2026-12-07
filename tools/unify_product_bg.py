#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 AI 生成的产品图（例如豆包出的米黄底图）统一铺成网站原底色 #F7F4EE。

原理：不重新生成、不抠图，而是按「背景度」把原图的暖底色按比例抵消成目标色。
      产品主体（深色产品 + 浅色纯背景 场景）颜色不受影响，一个像素不重画。

用法:
    python tools/unify_product_bg.py <输入图片> [输出图片] [--target F7F4EE]

适用: 深色/彩色产品 + 浅色纯色背景（AI 生图底色偏黄、四角不一致的场景）
不适用: 产品本身与背景明度接近（如白产品白底）—— 会误伤产品，需人工确认。
依赖: Pillow, numpy
"""
import sys
import numpy as np
from PIL import Image

DEFAULT_TARGET = (247, 244, 238)  # 网站主背景 #F7F4EE


def corner_median(arr, y0, y1, x0, x1):
    """从角落小块取中位数，避免单个噪点/细丝干扰。"""
    block = arr[y0:y1, x0:x1].reshape(-1, 3)
    return np.median(block, axis=0).astype(np.float32)


def unify(src_path, dst_path, target=DEFAULT_TARGET):
    im = Image.open(src_path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    H, W, _ = a.shape
    s = max(8, min(H, W) // 40)  # 采样块边长

    # 四角原背景色（自动采样）
    tl = corner_median(a, 0, s, 0, s)
    tr = corner_median(a, 0, s, W - s, W)
    bl = corner_median(a, H - s, H, 0, s)
    br = corner_median(a, H - s, H, W - s, W)

    # 双线性插值出整张图的原底色 Y(x,y)（原图四角不一致时的关键）
    yy = np.linspace(0, 1, H)[:, None]
    xx = np.linspace(0, 1, W)[None, :]
    Y = ((1 - xx)[..., None] * ((1 - yy)[..., None] * tl + yy[..., None] * bl)
         + xx[..., None] * ((1 - yy)[..., None] * tr + yy[..., None] * br))

    # 背景度 k：R 通道越高越像浅色暖背景；深色产品 R 低 → k≈0 保持原色
    R = a[:, :, 0]
    lo = float(min(tl[0], tr[0], bl[0], br[0])) - 66
    hi = float(max(tl[0], tr[0], bl[0], br[0])) - 20
    k = np.clip((R - lo) / max(hi - lo, 1), 0, 1)

    bg = np.array(target, dtype=np.float32)
    out = np.clip(a + k[..., None] * (bg - Y), 0, 255).astype(np.uint8)
    Image.fromarray(out).save(dst_path, quality=95)

    # 验收：四角色差
    import math
    ds = []
    for x, y in [(s, s), (W - s - 1, s), (s, H - s - 1), (W - s - 1, H - s - 1)]:
        c = tuple(int(v) for v in out[y, x])
        ds.append(math.sqrt(sum((p - q) ** 2 for p, q in zip(c, target))))
    print(f"saved: {dst_path}")
    print(f"original corners: TL={tuple(int(v) for v in tl)} TR={tuple(int(v) for v in tr)} "
          f"BL={tuple(int(v) for v in bl)} BR={tuple(int(v) for v in br)}")
    print(f"target: #{target[0]:02X}{target[1]:02X}{target[2]:02X} | "
          f"output corner dE: {[round(d, 1) for d in ds]}  (dE<5 即肉眼无差)")
    return out


if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    target = DEFAULT_TARGET
    for x in sys.argv[1:]:
        if x.startswith("--target") and "=" in x:
            h = x.split("=", 1)[1].lstrip("#")
            target = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    if not args:
        print(__doc__)
        sys.exit(1)
    src = args[0]
    dst = args[1] if len(args) > 1 else src.rsplit(".", 1)[0] + "-bg.jpg"
    unify(src, dst, target)
