#!/usr/bin/env python3
"""
Cuts the transparent palm-sunset banner from assets/source/news/ into assets/site/banner/,
removing outer transparent padding and the dark 4px frame border while keeping full native resolution.
"""

import os
from PIL import Image

SRC = 'assets/source/news/Transparenter Palmen-Sonnenuntergangsbanner.png'
OUT = 'assets/site/banner/demo-banner.png'

os.makedirs(os.path.dirname(OUT), exist_ok=True)
im = Image.open(SRC).convert('RGBA')
# Strip transparent whitespace (0..322, 454..723), 4px dark border frame, and 2px bottom edge artifact
cropped = im.crop((6, 327, im.width - 6, 447))
cropped.save(OUT, optimize=True)
print(f'Saved {OUT}: {cropped.size[0]}x{cropped.size[1]}')
