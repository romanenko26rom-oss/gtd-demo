#!/usr/bin/env python3
"""
Cuts the developer monogram menu logo from assets/source/menu/menu-logo.png
into assets/site/menu/menu-logo.png, trimming outer transparent margin while
preserving full native resolution and crisp alpha edges.
"""

import os
from PIL import Image

SRC = 'assets/source/menu/menu-logo.png'
OUT = 'assets/site/menu/menu-logo.png'

os.makedirs(os.path.dirname(OUT), exist_ok=True)
im = Image.open(SRC).convert('RGBA')
alpha = im.getchannel('A')
# Trim near-zero alpha noise (<16) so the logo bounding box matches the visible artwork cleanly
mask = alpha.point(lambda a: 255 if a >= 16 else 0)
bbox = mask.getbbox()
if bbox is None:
    raise RuntimeError('Menu logo image is completely transparent')

cropped = im.crop(bbox)
cropped.save(OUT, optimize=True)
print(f'Saved {OUT}: {cropped.size[0]}x{cropped.size[1]} (bbox={bbox})')
