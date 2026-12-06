"""Make 3dicons webp files transparent (they ship on a white background).

White connected to the image border becomes transparent; a soft 'colour-to-alpha'
band along the edge removes the white fringe. Interior whites (highlights) are kept.
Usage: python tools/cutout_icons.py   (rewrites assets/icons/*.webp in place)
"""
import glob
import numpy as np
from PIL import Image
from scipy import ndimage

for path in sorted(glob.glob('assets/icons/*.webp')):
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(float)
    near_white = rgb.min(axis=2) > 232
    labels, _ = ndimage.label(near_white)
    border = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
    bg = np.isin(labels, list(border))
    band = ndimage.binary_dilation(bg, iterations=3) & ~bg

    alpha = np.ones(rgb.shape[:2])
    alpha[bg] = 0
    # colour-to-alpha against white inside the edge band
    a_band = ((255 - rgb[band]).max(axis=1) / 255).clip(0.0, 1.0)
    alpha[band] = a_band
    out = rgb.copy()
    safe = np.maximum(alpha, 1e-3)[..., None]
    out[band] = ((rgb[band] - 255 * (1 - a_band[:, None])) / safe[band]).clip(0, 255)

    rgba = np.dstack([out, alpha * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(path, 'WEBP', quality=92, method=6)
    print('cut out', path)
