#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
一键覆盖现有产品图：新图铺好底色后，按 SKU 自动覆盖主图+缩略图。

核心：同名覆盖 → 不改数据、不重跑聚合、不改计数，直接生效。
自动备份原图到 tools/backup-replace/<时间戳>/，随时可恢复。

用法:
    # 方式1：按 SKU 中文名/英文名/文件名关键词定位
    python tools/replace_product_image.py 新图.jpg "仿真细丝草"
    python tools/replace_product_image.py 新图.jpg "roses-001"

    # 方式2：直接指定目标文件路径（数据里没记录也能用）
    python tools/replace_product_image.py 新图.jpg --file assets/img/flowers/roses/roses-001.jpg

    # 只覆盖主图不碰缩略图
    python tools/replace_product_image.py 新图.jpg "仿真细丝草" --no-thumb

说明:
    - 老产品：主图 1200x1200，缩略图在 thumb/ 子目录 480x480 —— 脚本自动按原尺寸生成
    - 新品(newitems)：主图=缩略图同路径 —— 只覆盖一次
    - 匹配到多个 SKU 时会列出让你确认，不会误覆盖
依赖: Pillow
"""
import sys
import os
import json
import shutil
from datetime import datetime
from PIL import Image

DATA_JS = 'assets/js/flowers-data.js'
BACKUP_ROOT = 'tools/backup-replace'


def load_products():
    s = open(DATA_JS, encoding='utf-8').read()
    return json.JSONDecoder().raw_decode(s[s.index('['):])[0]


def find_products(keyword):
    data = load_products()
    kw = keyword.lower()
    return [x for x in data if kw in (x.get('cn', '') + ' ' + x.get('name', '') + ' ' +
                                      x.get('sku', '') + ' ' + x.get('file', '') + ' ' +
                                      x.get('thumb', '')).lower()]


def save_resized(im, path, size):
    im = im.convert('RGB')
    if size and im.size != size:
        im = im.resize(size, Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, quality=92)


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    if len(args) < 2 and '--file' not in ' '.join(sys.argv):
        print(__doc__)
        sys.exit(1)

    new_img = args[0]
    if not os.path.exists(new_img):
        print('ERR: 新图不存在:', new_img)
        sys.exit(1)
    no_thumb = '--no-thumb' in sys.argv
    direct_file = None
    if '--file' in sys.argv:
        i = sys.argv.index('--file')
        if i + 1 < len(sys.argv):
            direct_file = sys.argv[i + 1]

    # 定位目标
    if direct_file:
        targets = [{'cn': '(直接指定)', 'file': direct_file, 'thumb': direct_file}]
    else:
        keyword = args[1]
        targets = find_products(keyword)
        if not targets:
            print('ERR: 没匹配到产品，关键词:', keyword)
            sys.exit(1)
        if len(targets) > 1:
            print(f'匹配到 {len(targets)} 个产品，请缩小关键词：')
            for x in targets[:20]:
                print('  ', x['cn'], '|', x.get('file', '').split('/')[-1])
            sys.exit(1)

    t = targets[0]
    main_path = t['file']
    thumb_path = t.get('thumb', main_path)
    if not os.path.exists(main_path):
        print('ERR: 目标主图不存在:', main_path)
        sys.exit(1)

    im = Image.open(new_img)
    # 读取原尺寸，保持一致
    main_size = Image.open(main_path).size
    thumb_size = Image.open(thumb_path).size if (thumb_path != main_path and os.path.exists(thumb_path)) else None

    # 备份
    stamp = datetime.now().strftime('%Y%m%d-%H%M%S')
    backup_dir = os.path.join(BACKUP_ROOT, stamp)
    os.makedirs(backup_dir, exist_ok=True)
    shutil.copy2(main_path, os.path.join(backup_dir, 'main-' + os.path.basename(main_path)))
    if thumb_path != main_path and os.path.exists(thumb_path):
        shutil.copy2(thumb_path, os.path.join(backup_dir, 'thumb-' + os.path.basename(thumb_path)))

    # 覆盖
    save_resized(im, main_path, main_size)
    if not no_thumb:
        if thumb_path == main_path:
            pass  # 同路径已覆盖
        else:
            save_resized(im, thumb_path, thumb_size)

    print(f'已覆盖: {t.get("cn", "")}')
    print(f'  主图   {main_path}  {main_size}')
    if thumb_path != main_path and not no_thumb:
        print(f'  缩略图 {thumb_path}  {thumb_size}')
    print(f'  备份   {backup_dir}')
    print('  数据/聚合/计数均未改动，刷新页面即可看到（建议加 ?v 参数清缓存）')


if __name__ == '__main__':
    main()
