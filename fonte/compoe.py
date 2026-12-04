"""Devolve ao render as peças de marca do 3D: letras e neon por soma de luz, Pecten colado do arquivo oficial.
uso: python3 compoe.py <render.png> <captura-com-marca.png> <captura-sem-marca.png> <saida.jpg>"""
import sys
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage
PEC = Image.open('/home/claude/shellrioopen2026/img/pecten-512.png').convert('RGBA'); P = np.asarray(PEC).astype(int)
red = lambda m: (m[..., 0] - m[..., 1] > 80) & (m[..., 0] - m[..., 2] > 80) & (m[..., 0] > 140)
ys, xs = np.where(red(P) & (P[..., 3] > 200)); pr = (xs.min(), xs.max() + 1, ys.min(), ys.max() + 1)
mI = Image.open(sys.argv[2]).convert('RGB'); W, H = mI.size
m = np.asarray(mI).astype(np.float32); s = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(np.float32)
r = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32)
d = np.abs(m - s).sum(axis=2)
forte = (d > 40).astype(np.uint8) * 255
masc = np.asarray(Image.fromarray(forte).filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255
im = Image.fromarray(np.clip(r + np.clip(m - s - 6, 0, 255) * masc[..., None], 0, 255).astype(np.uint8))
rm = red(m.astype(int)) & (d > 60); lab, n = ndimage.label(ndimage.binary_dilation(rm, iterations=6))
for i in range(1, n + 1):
    ys, xs = np.where((lab == i) & rm)
    if len(xs) < 400: continue
    R = (xs.min(), xs.max() + 1, ys.min(), ys.max() + 1); sx = (R[1] - R[0]) / (pr[1] - pr[0]); sy = (R[3] - R[2]) / (pr[3] - pr[2])
    if abs(sx / sy - 1) > 0.12: continue                      # só o que tem a proporção do Pecten
    x0 = R[0] - pr[0] * sx; y0 = R[2] - pr[2] * sy; w = int(round(512 * sx)); h = int(round(512 * sy)); p = PEC.resize((w, h), Image.LANCZOS)
    hm = Image.new('L', (w + 120, h + 120), 0); hm.paste(p.split()[3], (60, 60)); hm = hm.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.7))
    halo = Image.new('RGBA', (w + 120, h + 120), (255, 246, 214, 0)); halo.putalpha(hm)
    im.paste(halo, (int(round(x0)) - 60, int(round(y0)) - 60), halo); im.paste(p, (int(round(x0)), int(round(y0))), p); print('Pecten', int(x0), int(y0), w, h)
im.resize((1920, 1080), Image.LANCZOS).save(sys.argv[4], quality=88, optimize=True, progressive=True); print('ok', sys.argv[4])
