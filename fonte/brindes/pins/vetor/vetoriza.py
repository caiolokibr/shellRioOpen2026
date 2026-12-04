"""Vetoriza a arte plana de um pin esmaltado: uma silhueta de metal por baixo e uma camada por cor de esmalte por cima.
uso: python3 vetoriza.py <arte plana.png> <saida.svg> <maior medida em mm> <cores de esmalte: nome=#hex,...>"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import potrace

arte, saida, mm, cores = sys.argv[1], sys.argv[2], float(sys.argv[3]), [c.split('=') for c in sys.argv[4].split(',')]
METAL_ARTE, METAL = (127, 127, 127), '#C8A951'                     # cinza na arte plana; dourado no arquivo final
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
pal = np.array([METAL_ARTE] + [hexa(h) for _, h in cores], np.float32)

im = Image.open(arte).convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
# fundo: o branco ligado às bordas da imagem
quase_branco = a.min(axis=2) > 236
lab, _ = ndi.label(quase_branco); bordas = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
fundo = np.isin(lab, bordas[bordas > 0])
corpo = ndi.binary_fill_holes(ndi.binary_opening(~fundo, iterations=2))
# cada pixel vai para a cor mais próxima; a votação numa vizinhança pequena tira o serrilhado das bordas
d = ((a[:, :, None, :] - pal[None, None, :, :]) ** 2).sum(axis=3)
cls = d.argmin(axis=2)
votos = np.stack([ndi.uniform_filter((cls == k).astype(np.float32), 7) for k in range(len(pal))], axis=2)
cls = votos.argmax(axis=2)

def caminho(mascara, turd=60):   # no potracer, o que está abaixo do nível de preto é a forma: por isso a máscara entra invertida
    bm = potrace.Bitmap(~mascara); pl = bm.trace(turdsize=turd, alphamax=1.0, opticurve=True, opttolerance=0.35)
    p = []
    for c in pl:
        s = c.start_point; p.append(f'M{s.x:.1f},{s.y:.1f}')
        for g in c.segments:
            if g.is_corner: p.append(f'L{g.c.x:.1f},{g.c.y:.1f}L{g.end_point.x:.1f},{g.end_point.y:.1f}')
            else: p.append(f'C{g.c1.x:.1f},{g.c1.y:.1f} {g.c2.x:.1f},{g.c2.y:.1f} {g.end_point.x:.1f},{g.end_point.y:.1f}')
        p.append('Z')
    return ''.join(p), len(pl)

ys, xs = np.where(corpo); x0, x1, y0, y1 = xs.min() - 6, xs.max() + 7, ys.min() - 6, ys.max() + 7
w, h = x1 - x0, y1 - y0; esc = mm / max(w, h)
partes = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w * esc:.2f}mm" height="{h * esc:.2f}mm" viewBox="{x0} {y0} {w} {h}">']
dm, n = caminho(corpo); partes.append(f'<path id="metal" fill="{METAL}" fill-rule="evenodd" d="{dm}"/>')
resumo = [f'metal {n}']
for k, (nome, hx) in enumerate(cores, start=1):
    m = (cls == k) & corpo
    m = ndi.binary_opening(m, iterations=1)
    de, n = caminho(m)
    if n: partes.append(f'<path id="esmalte-{nome}" fill="{hx.upper()}" fill-rule="evenodd" d="{de}"/>'); resumo.append(f'{nome} {n}')
partes.append('</svg>')
open(saida, 'w').write('\n'.join(partes))
print(saida, f'{w * esc:.1f} x {h * esc:.1f} mm |', ', '.join(resumo))
