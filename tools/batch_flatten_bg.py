#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
一键批量铺底：把一整个文件夹的产品图统一铺成网站原底色 #F7F4EE。

支持三种输入，自动识别：
  1) 透明底图（PNG/WebP 带 alpha）—— 推荐。直接合成，底色 100% 精确 dE=0，产品一个像素不动
  2) 纯白底图 —— 自动把白色当透明，再合成
  3) 实拍/AI 生成的浅暖底图 —— 按四角采样抵消暖底（unify_product_bg.py 同款算法）

用法:
    python tools/batch_flatten_bg.py 输入文件夹 输出文件夹 [--target F7F4EE] [--size 600]
    python tools/batch_flatten_bg.py 输入文件夹 输出文件夹 --defringe 2   # 透明图边缘去白边

依赖: Pillow, numpy
"""
import sys
import os
import math
import numpy as np
from PIL import Image

DEFAULT_TARGET = (247, 244, 238)  # 网站主背景 #F7F4EE


def corner_median(arr, y0, y1, x0, x1):
    return np.median(arr[y0:y1, x0:x1].reshape(-1, arr.shape[-1]), axis=0)


def flatten_transparent(rgb, alpha, target, defringe=0):
    """透明图：直接合成。defringe>0 时先腐蚀 alpha 去半透明白边。"""
    if defringe > 0:
        from PIL import ImageFilter
        a8 = Image.fromarray((alpha * 255).astype(np.uint8))
        a8 = a8.filter(ImageFilter.MinFilter(defringe * 2 + 1))
        alpha = (np.asarray(a8).astype(np.float32) / 255.0)
    al = alpha[..., None]
    return np.clip(rgb * al + np.array(target, np.float32) * (1 - al), 0, 255).astype(np.uint8)


def flatten_white_key(rgb, target):
    """纯白底：白色像素→透明→合成。边缘按亮度软过渡。"""
    mn = rgb.min(axis=2).astype(np.float32)
    # 亮度 246 以下视为产品，252 以上视为白底，中间羽化
    k = np.clip((mn - 246.0) / 6.0, 0, 1)  # k=1 白底
    al = 1 - k
    return np.clip(rgb * al[..., None] + np.array(target, np.float32) * k[..., None], 0, 255).astype(np.uint8)


def flatten_warm_bg(rgb, target):
    """实拍/AI 暖底：四角采样 + 双线性插值 + 按背景度抵消。"""
    H, W, _ = rgb.shape
    s = max(8, min(H, W) // 40)
    tl = corner_median(rgb, 0, s, 0, s)
    tr = corner_median(rgb, 0, s, W - s, W)
    bl = corner_median(rgb, H - s, H, 0, s)
    br = corner_median(rgb, H - s, H, W - s, W)
    yy = np.linspace(0, 1, H)[:, None]
    xx = np.linspace(0, 1, W)[None, :]
    Y = ((1 - xx)[..., None] * ((1 - yy)[..., None] * tl + yy[..., None] * bl)
         + xx[..., None] * ((1 - yy)[..., None] * tr + yy[..., None] * br))
    R = rgb[:, :, 0]
    lo = float(min(tl[0], tr[0], bl[0], br[0])) - 66
    hi = float(max(tl[0], tr[0], bl[0], br[0])) - 20
    k = np.clip((R - lo) / max(hi - lo, 1), 0, 1)
    return np.clip(rgb + k[..., None] * (np.array(target, np.float32) - Y), 0, 255).astype(np.uint8)


def process(path, out_path, target, size=None, defringe=0):
    im = Image.open(path)
    mode = im.mode
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    has_alpha = ("A" in im.getbands()) or (mode == "P" and "transparency" in im.info)
    im = im.convert("RGBA" if has_alpha else "RGB")
    a = np.asarray(im).astype(np.float32)

    if has_alpha:
        rgb = a[:, :, :3]
        alpha = a[:, :, 3] / 255.0
        out = flatten_transparent(rgb, alpha, target, defringe)
        kind = "transparent"
    else:
        rgb = a
        corners = [rgb[y, x] for x, y in [
            (5, 5), (rgb.shape[1] - 6, 5), (5, rgb.shape[0] - 6), (rgb.shape[1] - 6, rgb.shape[0] - 6)]]
        if all(c.min() > 246 for c in corners):
            out = flatten_white_key(rgb, target)
            kind = "white-key"
        else:
            out = flatten_warm_bg(rgb, target)
            kind = "warm-bg"

    Image.fromarray(out).save(out_path, quality=95)

    h, w = out.shape[:2]
    s = max(5, min(h, w) // 40)
    ds = []
    for x, y in [(s, s), (w - s - 1, s), (s, h - s - 1), (w - s - 1, h - s - 1)]:
        c = out[y, x].astype(int)
        ds.append(math.sqrt(sum((int(p) - q) ** 2 for p, q in zip(c, target))))
    return kind, ds


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    target = DEFAULT_TARGET
    size = None
    defringe = 0
    for x in sys.argv[1:]:
        if x.startswith("--target="):
            h = x.split("=", 1)[1].lstrip("#")
            target = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
        elif x.startswith("--size="):
            size = int(x.split("=", 1)[1])
        elif x.startswith("--defringe="):
            defringe = int(x.split("=", 1)[1])
    if len(args) < 2:
        print(__doc__)
        sys.exit(1)

    src_dir, dst_dir = args[0], args[1]
    os.makedirs(dst_dir, exist_ok=True)
    exts = (".png", ".jpg", ".jpeg", ".webp", ".bmp")
    files = sorted(f for f in os.listdir(src_dir) if f.lower().endswith(exts))
    print(f"输入 {len(files)} 张 → 输出 {dst_dir} | 目标 #{target[0]:02X}{target[1]:02X}{target[2]:02X}")
    worst = 0
    for f in files:
        out_name = os.path.splitext(f)[0] + ".jpg"
        out_path = os.path.join(dst_dir, out_name)
        try:
            kind, ds = process(os.path.join(src_dir, f), out_path, target, size, defringe)
            worst = max(worst, max(ds))
            flag = "OK " if max(ds) < 5 else "CHECK"
            print(f"  {flag} {f:45s} [{kind:11s}] dE={[round(d, 1) for d in ds]}")
        except Exception as e:
            print(f"  ERR {f}: {e}")
    print(f"完成。最大角差 dE={worst:.1f}（<5 肉眼无差）")


if __name__ == "__main__":
    main()
