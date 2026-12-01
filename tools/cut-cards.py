#!/usr/bin/env python3
"""
Cuts 1254x1254 square source artwork for the Projects and Clients cards into
1254x1858 AVIF assets with a seamless mirrored, heavily blurred dark bottom
extension so overlaid card titles and CTAs stay completely clear of the artwork.
"""

import os
from PIL import Image, ImageFilter

TARGET_W = 1254
TARGET_H = 1858
EXT_H = TARGET_H - TARGET_W  # 604px bottom blurred extension

JOBS = [
    ('assets/source/projects/ai-project.png', 'assets/site/meet-the-developer/card-1.avif'),
    ('assets/source/projects/3d-web.png', 'assets/site/meet-the-developer/card-2.avif'),
    ('assets/source/projects/mobile-project.png', 'assets/site/meet-the-developer/card-3.avif'),
    ('assets/source/clients/clients.png', 'assets/site/clients/clients.avif'),
    ('assets/source/clients/reviews.png', 'assets/site/clients/testimonial.avif'),
]


def build_tall_card(src_path, out_path):
    src = Image.open(src_path).convert('RGB')
    if src.size != (TARGET_W, TARGET_W):
        src = src.resize((TARGET_W, TARGET_W), Image.Resampling.LANCZOS)

    # Create full-height blurred backdrop by mirroring bottom of square downward
    canvas = Image.new('RGB', (TARGET_W, TARGET_H))
    canvas.paste(src, (0, 0))
    flipped = src.transpose(Image.Transpose.FLIP_TOP_BOTTOM).crop((0, 0, TARGET_W, EXT_H))
    canvas.paste(flipped, (0, TARGET_W))

    # Heavily blur the extended backdrop so no sharp shapes compete with bottom text
    blurred = canvas.filter(ImageFilter.GaussianBlur(radius=48))

    # Darken the blurred bottom subtly toward deep site navy (#111222) for crisp text legibility
    dark_tint = Image.new('RGBA', (TARGET_W, TARGET_H), (17, 18, 34, 0))
    grad = Image.new('L', (1, TARGET_H), 0)
    for y in range(TARGET_H):
        if y < TARGET_W - 140:
            a = 0
        elif y < TARGET_W + 220:
            t = (y - (TARGET_W - 140)) / 360.0
            a = int(125 * (t * t * (3 - 2 * t)))
        else:
            t = (y - (TARGET_W + 220)) / max(1, TARGET_H - (TARGET_W + 220))
            a = int(125 + 60 * t)
        grad.putpixel((0, y), min(255, max(0, a)))
    dark_tint.putalpha(grad.resize((TARGET_W, TARGET_H)))

    blurred_rgba = Image.alpha_composite(blurred.convert('RGBA'), dark_tint)

    # Composite crisp square artwork on top with a soft 72px feather at its bottom edge
    sharp_mask = Image.new('L', (1, TARGET_H), 0)
    feather = 72
    for y in range(TARGET_H):
        if y < TARGET_W - feather:
            v = 255
        elif y < TARGET_W:
            t = 1.0 - (y - (TARGET_W - feather)) / float(feather)
            v = int(255 * (t * t * (3 - 2 * t)))
        else:
            v = 0
        sharp_mask.putpixel((0, y), v)

    sharp_layer = Image.new('RGBA', (TARGET_W, TARGET_H), (0, 0, 0, 0))
    sharp_layer.paste(src, (0, 0))
    sharp_layer.putalpha(sharp_mask.resize((TARGET_W, TARGET_H)))

    out = Image.alpha_composite(blurred_rgba, sharp_layer).convert('RGB')
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    out.save(out_path, format='AVIF', quality=78)
    print(f'Saved {out_path}: {out.size[0]}x{out.size[1]} ({os.path.getsize(out_path) // 1024} KB)')


for src_p, out_p in JOBS:
    build_tall_card(src_p, out_p)
