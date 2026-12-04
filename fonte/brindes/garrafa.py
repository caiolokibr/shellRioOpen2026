"""Garrafa nova do brinde: aplica o Pecten do arquivo oficial sobre a foto gerada sem marca.
uso: python3 garrafa.py <base.png|jpg> <pecten-512.png> <saida.jpg>"""
import sys
from PIL import Image, ImageFilter
import numpy as np
base = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(base).astype(np.float32)
Y, LARG = 548, 112                                   # altura do centro do Pecten e largura, na foto de 2688 x 1520
garrafa = (a[..., 2] < 70) & (a[..., 0] > 200) & (np.arange(a.shape[1])[None, :] > 1700)   # amarelo da garrafa, à direita do quadro
xs = np.where(garrafa[Y])[0]; cx = int((xs.min() + xs.max()) / 2); print('garrafa em y =', Y, ':', xs.min(), xs.max(), 'centro', cx)
p = Image.open(sys.argv[2]).convert('RGBA'); p = p.resize((LARG, round(LARG * p.height / p.width)), Image.LANCZOS)
x, y = cx - p.width // 2, Y - p.height // 2
# luz local: o Pecten acompanha o sombreado da garrafa naquele ponto
lum = np.asarray(base.convert('L').filter(ImageFilter.GaussianBlur(14))).astype(np.float32)[y:y + p.height, x:x + p.width]
luz = np.clip(lum / lum.max(), 0.86, 1.0)[..., None]
cor = np.asarray(p.convert('RGB')).astype(np.float32) * luz * np.array([1.0, 0.975, 0.93])
p2 = Image.merge('RGBA', (*Image.fromarray(np.clip(cor, 0, 255).astype(np.uint8)).split(), p.split()[3]))
base.paste(p2, (x, y), p2)
base.resize((1344, 760), Image.LANCZOS).crop((0, 4, 1344, 756)).save(sys.argv[3], quality=92)
print('ok', sys.argv[3])
