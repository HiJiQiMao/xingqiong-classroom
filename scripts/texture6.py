"""Regenerate the offline textures from original, unmodified JPG files with Pillow."""
from pathlib import Path
from PIL import Image

public = Path(__file__).resolve().parents[1] / 'public'
out = public / 'textures6'
out.mkdir(exist_ok=True)
for src in (public / 'assets').glob('*.jpg'):
    with Image.open(src) as im:
        im.convert('RGB').save(out / (src.stem + '.webp'), quality=88, method=5)
