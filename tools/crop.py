"""Crop demo images out of the Figma screenshots.

Usage: python tools/crop.py            -> writes assets/img/*.webp + manifest.json
       python tools/crop.py --sheet    -> also writes .superpowers/crops-sheet.png for visual review
Boxes are (left, top, right, bottom) in screenshot pixels. Never upscales.
"""
import json, os, sys
from PIL import Image

SRC = 'Screenshots'
OUT = 'assets/img'

def row_thumb(src, x0, x1, y):
    s = x1 - x0
    # inset 1px so row backgrounds/borders never bleed into the thumbnail
    return (src, (x0 + 1, y + 1, x1 - 1, y + s - 1))

CROPS = {
    'cover-woh':          ('Android Compact - 1.png', (13, 163, 398, 548)),
    'cover-neelay':       ('Artist discovery-4.png', (54, 119, 356, 420)),
    'artist-dizlaw':      ('Artist discovery-5.png', (80, 55, 331, 305)),
    'artist-bhandrankar': ('Android Compact - 9.png', (89, 276, 324, 511)),
    'banner-guitar':      ('Homapage.png', (20, 218, 398, 345)),
    'thumb-maushi':       row_thumb('Homapage.png', 9, 64, 459),
    'thumb-vaastara':     row_thumb('Homapage.png', 9, 64, 531),
    'thumb-shor':         row_thumb('Homapage.png', 9, 64, 603),
    'thumb-kaala-teeka':  row_thumb('Homapage.png', 9, 64, 675),
    'thumb-8peti':        row_thumb('Homapage.png', 9, 64, 747),
    'thumb-rukawat':      row_thumb('Search-3.png', 10, 63, 543),
    'thumb-ishq':         row_thumb('Search-3.png', 10, 63, 615),
    'thumb-dilbar':       row_thumb('Artist discovery-5.png', 12, 64, 480),
    'thumb-jahapana':     row_thumb('Artist discovery-5.png', 12, 64, 624),
    'pl-aarya':           ('Search-4.png', (22, 122, 246, 346)),
    'pl-bizzare':         ('Search-4.png', (19, 462, 248, 691)),
    'pl-beach':           ('Search-4.png', (264, 462, 412, 610)),
    'pl-underground-1':   ('Search-4.png', (19, 809, 245, 917)),
    'pl-underground-2':   ('Search-4.png', (263, 809, 412, 917)),
    'avatar-soham':       row_thumb('Artist discovery-1.png', 25, 77, 393),
    'avatar-alia':        row_thumb('Artist discovery-1.png', 25, 77, 471),
    'avatar-rohan':       row_thumb('Artist discovery-1.png', 25, 77, 549),
    'avatar-dhawal':      row_thumb('Artist discovery-1.png', 25, 77, 627),
    'avatar-sanjana':     row_thumb('Artist discovery-1.png', 25, 77, 705),
    'design-noor':        row_thumb('Search-6.png', 14, 69, 615),
    'design-rehan':       row_thumb('Search-6.png', 14, 69, 693),
}

def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    crops = []
    for name, (src, box) in CROPS.items():
        im = Image.open(os.path.join(SRC, src)).convert('RGB').crop(box)
        fname = f'{name}.webp'
        im.save(os.path.join(OUT, fname), 'WEBP', quality=90, method=6)
        manifest[fname] = list(im.size)
        crops.append((name, im))
    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(manifest, f, indent=2, sort_keys=True)
    if '--sheet' in sys.argv:
        pad, cols = 12, 6
        cell = 240
        rows = (len(crops) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (cell + pad), rows * (cell + pad)), (40, 40, 40))
        for i, (name, im) in enumerate(crops):
            t = im.copy()
            t.thumbnail((cell, cell))
            sheet.paste(t, ((i % cols) * (cell + pad), (i // cols) * (cell + pad)))
        os.makedirs('.superpowers', exist_ok=True)
        sheet.save('.superpowers/crops-sheet.png')
    print(f'{len(manifest)} crops written')

if __name__ == '__main__':
    main()
