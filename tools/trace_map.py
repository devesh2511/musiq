"""Trace the Gujarat silhouette and pin positions from the student's map screenshot.

Usage: python tools/trace_map.py
Writes assets/map/gujarat.svg (vector silhouette, fill #D600C7) and
assets/map/gujarat-pins.json (pin tips as % of the SVG viewBox).
Requires: pillow, numpy, scikit-image (tooling only).
"""
import json
import numpy as np
from PIL import Image
from scipy import ndimage
from skimage import measure

SRC = 'Screenshots/Android Compact - 8.png'
MAGENTA = np.array([214, 0, 199])

img = np.asarray(Image.open(SRC).convert('RGB')).astype(int)
h, w, _ = img.shape
rows = np.arange(h)[:, None]

magenta = (np.abs(img - MAGENTA).sum(axis=2) < 120)
white = (img.min(axis=2) > 200)
below_title = rows > 300
# The map is magenta; pins sit on top of it, so include their white pixels to fill the holes.
shape_mask = (magenta | white) & below_title
shape_mask = ndimage.binary_closing(shape_mask, iterations=2)
shape_mask = ndimage.binary_fill_holes(shape_mask)

ys, xs = np.nonzero(shape_mask)
pad = 2
x0, y0 = xs.min() - pad, ys.min() - pad
x1, y1 = xs.max() + pad, ys.max() + pad
vw, vh = int(x1 - x0), int(y1 - y0)

padded = ndimage.gaussian_filter(np.pad(shape_mask.astype(float), 1), sigma=1.0)  # smooth pixel stair-steps
contours = measure.find_contours(padded, 0.5)
paths = []
for c in contours:
    if len(c) < 12:
        continue
    poly = measure.approximate_polygon(c, tolerance=0.6)
    pts = [(p[1] - 1 - x0, p[0] - 1 - y0) for p in poly]
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z'
    paths.append(d)

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw} {vh}" '
       f'role="img" aria-label="Map of Gujarat">'
       f'<path class="state-shape" fill="#D600C7" fill-rule="evenodd" d="{" ".join(paths)}"/></svg>\n')
open('assets/map/gujarat.svg', 'w').write(svg)

# Pins: white blobs below the title.
labels, n = ndimage.label(white & below_title)
pins = []
for i in range(1, n + 1):
    py, px = np.nonzero(labels == i)
    if len(py) < 150:  # ignore specks
        continue
    cx = (px.min() + px.max()) / 2
    tip = py.max()
    pins.append({'x': round(float((cx - x0) / vw * 100), 2), 'y': round(float((tip - y0) / vh * 100), 2),
                 'sx': int(cx), 'sy': int(tip)})
pins.sort(key=lambda p: (p['sy'], p['sx']))
# Featured pin = the one highlighted mint in "Android Compact - 10" (screenshot ≈ x100, tip y≈440).
featured = min(pins, key=lambda p: (p['sx'] - 100) ** 2 + (p['sy'] - 440) ** 2)
for p in pins:
    p['featured'] = p is featured
    del p['sx'], p['sy']
json.dump({'viewBox': [vw, vh], 'pins': pins}, open('assets/map/gujarat-pins.json', 'w'), indent=2)
print(f'{len(paths)} subpaths, viewBox {vw}x{vh}, {len(pins)} pins')
