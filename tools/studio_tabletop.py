#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 AI 抠图 / 白底图 / 棋盘格截图，统一做成「放在桌面上拍摄」的棚拍商品图。

核心思路：AI 只负责把产品单独抠出来，桌面、光线、接触阴影全部由脚本画，
所以不管每张生图质量怎么变，最终场景 100% 一致（底色 dE=0）。

支持输入：
  1) 透明 PNG / WebP（带 alpha）—— 最佳
  2) 纯白底图 —— 自动去白
  3) 棋盘格截图（豆包 / 设计软件导出的透明占位图）—— 自动去棋盘格
  4) 带「豆包AI生成」灰色水印的截图 —— 水印是低饱和灰，自动去掉

用法：
    # 单张预览
    python tools/studio_tabletop.py 抠图.png tools/studio-preview.jpg

    # 整批生成（输出文件夹）
    python tools/studio_tabletop.py 抠图文件夹 输出文件夹 --size 1200

    # 截图里还带别的界面元素时，先裁掉：--crop 左,上,右,下
    python tools/studio_tabletop.py 豆包截图.png out.jpg --crop 23,17,343,304

    # 调试：不画阴影 / 不要桌面倒影 / 换底色
    python tools/studio_tabletop.py 抠图.png out.jpg --no-shadow --no-reflection --bg F7F4EE

依赖: Pillow, numpy
"""
import sys
import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DEFAULT_BG = (247, 244, 238)   # #F7F4EE 网站主色
DEFAULT_SIZE = 1200


# ---------- 1. 抠出产品 alpha ----------
def extract_alpha(im, lo=30.0, hi=60.0):
    """返回 (RGB 产品, alpha 0~1, 类型)"""
    has_alpha = ("A" in im.getbands()) or (im.mode == "P" and "transparency" in im.info)
    if has_alpha:
        rgba = im.convert("RGBA")
        a = np.asarray(rgba).astype(np.float32)
        alpha = a[:, :, 3] / 255.0
        # 半透明边缘太薄的直接丢掉，避免白边
        alpha = np.clip((alpha - 0.02) / 0.96, 0, 1)
        return a[:, :, :3], alpha, "alpha"

    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    mx, mn = rgb.max(axis=2), rgb.min(axis=2)
    sat = mx - mn
    lum = rgb.mean(axis=2)

    # 统一判据：低饱和 = 背景（白底/棋盘格/灰桌面/暖灰阴影/水印/黑字），
    # 高饱和 = 产品（仿真花/绿植/丝草都是黄绿橙红等高饱和色）。
    # 默认 30 以下全透明、60 以上全保留；可用 --lo/--hi 调。
    alpha = np.clip((sat - lo) / max(hi - lo, 1), 0, 1)
    return rgb, alpha, "keyed"


def trim_to_alpha(rgb, alpha, pad=2):
    ys, xs = np.where(alpha > 0.06)
    if not len(xs):
        return rgb, alpha
    y0, y1 = max(0, ys.min() - pad), min(alpha.shape[0], ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(alpha.shape[1], xs.max() + pad + 1)
    return rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]


# ---------- 2. 画棚拍背景 ----------
def make_backdrop(size, bg, contact_y, reflection=False, product_rgba=None):
    """无缝浅象牙背景：上亮下暗 + 轻微四角压暗 + 桌面接触线"""
    yy = np.linspace(-1, 1, size)[:, None]
    xx = np.linspace(-1, 1, size)[None, :]
    # 竖直渐变：顶部 +3，底部 -5
    grad = (-2.0 - 3.0 * yy).astype(np.float32)
    # 角落压暗最多 3
    vig = -3.0 * np.clip((xx * xx + yy * yy) - 0.6, 0, 2)
    tone = grad + vig
    arr = np.clip(np.array(bg, np.float32)[None, None, :] + tone[..., None], 0, 255)

    img = Image.fromarray(arr.astype(np.uint8), "RGB")

    # 桌面与背景交界：一条极柔的横向带，暗示「放在桌上」而不是悬空
    band = Image.new("L", (size, 1), 0)
    for i in range(size):
        d = abs(i - contact_y) / (size * 0.012)
        band.putpixel((i, 0), int(24 * math.exp(-d * d)))
    band = band.resize((size, size))
    band = band.filter(ImageFilter.GaussianBlur(size * 0.012))
    dark = Image.new("RGB", (size, size), tuple(max(0, c - 9) for c in bg))
    img = Image.composite(dark, img, band)

    # 桌面倒影：很淡、很糊，只给「放在桌上」的质感
    if reflection and product_rgba is not None:
        pr, pa = product_rgba
        flip = pr.transpose(Image.FLIP_TOP_BOTTOM)
        fa = pa.transpose(Image.FLIP_TOP_BOTTOM)
        fa = fa.filter(ImageFilter.GaussianBlur(size * 0.018))
        fa = fa.point(lambda v: int(v * 0.075))
        layer = Image.new("RGB", (size, size), tuple(max(0, c - 22) for c in bg))
        full_mask = Image.new("L", (size, size), 0)
        # 倒影起点 = 产品底边镜像
        pos = (0, 2 * contact_y - pr.height)
        full_mask.paste(fa, pos)
        layer.paste(flip, pos, fa)
        img = Image.composite(layer, img, full_mask)
    return img


def make_shadow(size, contact_y, product_w, alpha_img, pos, strength=1.0, style="soft"):
    """接触阴影：椭圆软阴影 + 产品轮廓投影（必须与产品同位置）
    soft     = 顶光棚拍，柔和短阴影（默认，适配编辑式纸感）
    natural  = 左上自然光，阴影更长更深偏右下（豆包那种桌拍感，但仍保持品牌底色）
    """
    layer = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(layer)
    if style == "natural":
        rx, ry = product_w * 0.58, size * 0.030
        cy = contact_y + size * 0.012
        fill, blur = 105, size * 0.018
        off_scale, dx, dy, off_blur = 0.22, 0.022, 0.030, size * 0.018
    else:
        rx, ry = product_w * 0.46, size * 0.022
        cy = contact_y
        fill, blur = 90, size * 0.020
        off_scale, dx, dy, off_blur = 0.13, 0.005, 0.008, size * 0.012
    d.ellipse((size / 2 - rx, cy - ry, size / 2 + rx, cy + ry), fill=int(fill * strength))
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    off = alpha_img.filter(ImageFilter.GaussianBlur(off_blur))
    off = off.point(lambda v: int(v * off_scale * strength))
    shifted = Image.new("L", (size, size), 0)
    shifted.paste(off, (pos[0] + int(size * dx), pos[1] + int(size * dy)))
    layer = Image.fromarray(np.maximum(np.asarray(layer), np.asarray(shifted)).astype(np.uint8))
    return Image.new("RGB", (size, size), (58, 56, 50)), layer


# ---------- 3. 主流程 ----------
def build(src, dst, size=DEFAULT_SIZE, bg=DEFAULT_BG, shadow=True, reflection=True, crop=None, lo=30.0, hi=60.0, style="soft"):
    im = Image.open(src)
    if crop:
        im = im.crop(crop)
    rgb, alpha, kind = extract_alpha(im, lo, hi)
    rgb, alpha = trim_to_alpha(rgb, alpha)

    h, w = alpha.shape
    max_w, max_h = int(size * 0.70), int(size * 0.66)
    scale = min(max_w / w, max_h / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    rgb_img = Image.fromarray(rgb.astype(np.uint8), "RGB").resize((nw, nh), Image.LANCZOS)
    a_img = Image.fromarray((alpha * 255).astype(np.uint8), "L").resize((nw, nh), Image.LANCZOS)

    # 产品底边落在画面 78% 处 = 桌面接触点
    contact_y = int(size * 0.78)
    x = (size - nw) // 2
    y = contact_y - nh

    out = make_backdrop(size, bg, contact_y, reflection, (rgb_img, a_img))
    if shadow:
        sh_color, sh_mask = make_shadow(size, contact_y, nw, a_img, (x, y), style=style)
        out = Image.composite(sh_color, out, sh_mask)
    out.paste(rgb_img, (x, y), a_img)
    out.save(dst, quality=95, subsampling=0)
    return kind, (nw, nh), (x, y)


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    size = DEFAULT_SIZE
    bg = DEFAULT_BG
    shadow = "--no-shadow" not in sys.argv
    reflection = "--no-reflection" not in sys.argv
    argv = sys.argv[1:]
    crop = None
    lo, hi = 30.0, 60.0
    style = "soft"
    for i, x in enumerate(argv):
        if x.startswith("--size="):
            size = int(x.split("=", 1)[1])
        elif x == "--size" and i + 1 < len(argv):
            size = int(argv[i + 1])
        elif x.startswith("--crop="):
            crop = tuple(int(v) for v in x.split("=", 1)[1].split(","))
        elif x == "--crop" and i + 1 < len(argv):
            crop = tuple(int(v) for v in argv[i + 1].split(","))
        elif x.startswith("--lo="):
            lo = float(x.split("=", 1)[1])
        elif x.startswith("--hi="):
            hi = float(x.split("=", 1)[1])
        elif x.startswith("--style="):
            style = x.split("=", 1)[1]
        elif x.startswith("--bg="):
            h = x.split("=", 1)[1].lstrip("#")
            bg = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
        elif x == "--bg" and i + 1 < len(argv):
            h = argv[i + 1].lstrip("#")
            bg = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    if len(args) < 2:
        print(__doc__)
        sys.exit(1)

    src, dst = args[0], args[1]
    if os.path.isdir(src):
        os.makedirs(dst, exist_ok=True)
        files = [os.path.join(src, f) for f in sorted(os.listdir(src))
                 if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".bmp"))]
        out_is_dir = True
    else:
        files = [src]
        out_is_dir = dst.lower().endswith(("/", "\\")) or os.path.isdir(dst)
        if out_is_dir:
            os.makedirs(dst, exist_ok=True)
        else:
            os.makedirs(os.path.dirname(os.path.abspath(dst)), exist_ok=True)
    print(f"输入 {len(files)} 张 → 棚拍图 {size}x{size} | 底色 #{bg[0]:02X}{bg[1]:02X}{bg[2]:02X}")
    for f in files:
        target = (os.path.join(dst, os.path.splitext(os.path.basename(f))[0] + ".jpg")
                  if out_is_dir else dst)
        try:
            kind, sz, pos = build(f, target, size, bg, shadow, reflection, crop, lo, hi, style)
            print(f"  OK  {os.path.basename(f):38s} [{kind:5s}] 产品 {sz[0]}x{sz[1]} @({pos[0]},{pos[1]}) → {target}")
        except Exception as e:
            print(f"  ERR {os.path.basename(f)}: {e}")


if __name__ == "__main__":
    main()
