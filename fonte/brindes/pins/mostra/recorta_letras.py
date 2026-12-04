"""Recorta as letras bordadas de uma foto sobre lona amarela: uma peça por letra, sem a sombra da lona.
uso: python3 recorta_letras.py <foto.png> <pasta de saída> <letras, da esquerda para a direita> <branca|vermelha (cor da borda)>"""
import sys
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as ndi
foto, pasta, letras, borda = sys.argv[1:5]
im = Image.open(foto).convert('RGB'); a = np.asarray(im).astype(np.int32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
# a borda fecha o contorno da letra; preenchido o miolo, a sombra na lona fica de fora
m = (b > 105) if borda == 'branca' else ((g < 85) & (r > 140)) | (b > 150)
m = ndi.binary_closing(m, iterations=2); m = ndi.binary_fill_holes(m); m = ndi.binary_opening(m, iterations=2)
# os miolos das letras (A, B, D, O, P, Q, R) mostram a lona: saem do recorte, para a superfície nova aparecer ali
lona = (r > 170) & (g > 95) & (b < 75) & m
lona = ndi.binary_opening(lona, iterations=2); ll, ql = ndi.label(lona)
furos = np.isin(ll, [i + 1 for i, t in enumerate(ndi.sum(lona, ll, range(1, ql + 1))) if t > 300])
furos = ndi.binary_dilation(furos, iterations=2)
lab, q = ndi.label(m); tam = ndi.sum(m, lab, range(1, q + 1))
comp = sorted([(ndi.center_of_mass(lab == i + 1)[1], i + 1) for i in np.argsort(tam)[-len(letras):]])
for nome, (cx, idx) in zip(letras, comp):
    alfa = Image.fromarray((((lab == idx) & ~furos) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
    c = im.convert('RGBA'); c.putalpha(alfa); c = c.crop(alfa.getbbox()); c.save(f'{pasta}/letra_{nome}.png'); print(nome, c.size, end=' | ')
print()
