"""Letreiro visto através da rede: as letras vêm de um par de renders do Blender sem a rede (com e sem marca),
entram por máscara (não por soma de luz) e a rede da própria foto volta por cima.
uso: python3 semrede.py <foto.png> <A sem rede.jpg> <B sem rede.jpg> <saida.jpg>"""
import sys
from PIL import Image, ImageFilter
import numpy as np
A = Image.open(sys.argv[2]).convert('RGB'); W, H = A.size
a = np.asarray(A).astype(np.float32); b = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(np.float32)
fo = Image.open(sys.argv[1]).convert('RGB').resize((W, H), Image.LANCZOS); r = np.asarray(fo).astype(np.float32)
d = np.abs(a - b).sum(axis=2)
alfa = Image.fromarray((np.clip((d - 22) / 40, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
al = np.asarray(alfa).astype(np.float32)[..., None] / 255
letra = np.clip(a * np.array([1.0, 0.975, 0.92]) * 1.04, 0, 255)                       # leve aquecimento para casar com a luz da foto
cinza = fo.convert('L'); c = np.asarray(cinza).astype(np.float32); viz = np.asarray(cinza.filter(ImageFilter.GaussianBlur(6))).astype(np.float32)
fio = np.clip((c - viz - 8) / 26, 0, 1)[..., None]                                    # fios da rede na foto
k = al * (1 - fio * 0.85)
halo = np.asarray(alfa.filter(ImageFilter.GaussianBlur(14))).astype(np.float32)[..., None] / 255 * np.array([34, 30, 20])
out = (r + halo) * (1 - k) + letra * k
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(sys.argv[4], quality=90, optimize=True, progressive=True); print('ok', sys.argv[4])
