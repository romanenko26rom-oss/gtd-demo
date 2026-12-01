#!/usr/bin/env python3
"""
Converts the 16:9 blog source PNG artwork in assets/source/blog/ into
site-ready AVIF images in assets/site/blog/ without upscaling.
"""

import os
from PIL import Image

JOBS = [
    ('assets/source/blog/Creative AI Trends for 2027.png', 'assets/site/blog/post-1.avif'),
    ('assets/source/blog/Insights, Tutorials & Ideas.png', 'assets/site/blog/post-2.avif'),
    ('assets/source/blog/AI in System Design.png', 'assets/site/blog/post-3.avif'),
]


def convert_blog_image(src_path, out_path):
    img = Image.open(src_path).convert('RGB')
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    img.save(out_path, format='AVIF', quality=80)
    print(f'Saved {out_path}: {img.size[0]}x{img.size[1]} ({os.path.getsize(out_path) // 1024} KB)')


for src_p, out_p in JOBS:
    convert_blog_image(src_p, out_p)
