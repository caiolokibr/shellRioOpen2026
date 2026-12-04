"""Troca só o pinball num render já aprovado: cola de volta o recorte editado, limitado ao que mudou dentro de um retângulo.
uso: python3 cola.py <render.jpg> <recorte editado.png> <saida.jpg> x0,y0,x1,y1 (recorte no render) rx0,ry0,rx1,ry1 (retângulo do pinball, no render)"""
import sys
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
im = Image.open(sys.argv[1]).convert('RGB'); box = tuple(int(v) for v in sys.argv[4].split(',')); ret = tuple(int(v) for v in sys.argv[5].split(','))
w, h = box[2] - box[0], box[3] - box[1]
orig = im.crop(box); novo = Image.open(sys.argv[2]).convert('RGB').resize((w, h), Image.LANCZOS)
d = np.abs(np.asarray(novo.filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) - np.asarray(orig.filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)).sum(axis=2)
m = Image.fromarray(((d > 34) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(7))
r = Image.new('L', (w, h), 0); ImageDraw.Draw(r).rectangle((ret[0] - box[0], ret[1] - box[1], ret[2] - box[0], ret[3] - box[1]), fill=255)
m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(r))).filter(ImageFilter.GaussianBlur(3))
orig.paste(novo, (0, 0), m); im.paste(orig, box[:2])
im.save(sys.argv[3], quality=90, optimize=True, progressive=True)
m.save(sys.argv[3].replace('.jpg', '_m.png')); print('ok', sys.argv[3], 'área trocada: %.1f%% do recorte' % (np.asarray(m).mean() / 2.55))
