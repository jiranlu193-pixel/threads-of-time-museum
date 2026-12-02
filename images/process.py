#!/usr/bin/env python3
"""Crop AI watermark (bottom band), resize, and compress museum photos to web JPEGs."""
import glob, os
from PIL import Image

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SRC, "jpg")
os.makedirs(OUT, exist_ok=True)

for path in sorted(glob.glob(os.path.join(SRC, "*.png"))):
    name = os.path.splitext(os.path.basename(path))[0]
    im = Image.open(path).convert("RGB")
    w, h = im.size
    # watermark sits in bottom ~9% of the image -> crop it away
    cropped = im.crop((0, 0, w, int(h * 0.906)))
    # resize to width 880 for web
    tw = 880
    th = round(cropped.height * tw / cropped.width)
    small = cropped.resize((tw, th), Image.LANCZOS)
    small.save(os.path.join(OUT, f"{name}.jpg"), quality=86, optimize=True, progressive=True)
    print(name, im.size, "->", small.size)
