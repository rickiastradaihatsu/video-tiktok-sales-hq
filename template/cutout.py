# Memotong presenter dari foto berlatar polos terang (dinding putih/abu) -> PNG transparan.
# Pemakaian: python3 cutout.py "<foto.jpg>" public/ref/<nama>.png
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(int)
mx, mn = a.max(2), a.min(2)
cand = nd.binary_opening((mn > 140) & ((mx - mn) < 28), iterations=2)
lab, n = nd.label(cand)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fg = nd.binary_fill_holes(nd.binary_closing(~np.isin(lab, list(border)), iterations=3))
lab2, n2 = nd.label(fg); fg = lab2 == (np.argmax(nd.sum(fg, lab2, range(1, n2 + 1))) + 1)
alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
out = im.copy(); out.putalpha(alpha)
out.crop(alpha.point(lambda v: 255 if v > 10 else 0).getbbox()).save(dst)
print("ok", dst, round(fg.mean(), 3))
