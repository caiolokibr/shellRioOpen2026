"""Pin do supergraphic da Shell em três camadas de esmalte.
As três silhuetas vêm do arquivo oficial 3D_Pecten_Ripple.svg (camadas.png, rasterizadas sem alteração de forma).
O script preenche cada camada com um tom de amarelo e simula o objeto: filetes de metal, brilho do esmalte, espessura e sombra."""
from PIL import Image, ImageFilter, ImageChops
import numpy as np
bg = Image.open('fundo_vazio.png').convert('RGB'); W, H = bg.size
cam = Image.open('camadas.png').convert('RGB')
L = 690; esc = L / 1930; tam = (round(cam.width * esc), round(cam.height * esc)); cam = cam.resize(tam, Image.LANCZOS)
ox, oy = (W - tam[0]) // 2, (H - tam[1]) // 2 - 4
def masc(canal):
    m = Image.new('L', (W, H), 0); m.paste(cam.getchannel(canal).point(lambda v: 255 if v > 128 else 0), (ox, oy)); return m.filter(ImageFilter.GaussianBlur(0.7))
M1, M2, M3 = masc('R'), masc('G'), masc('B')                     # externa, do meio, interna
dil = lambda m, r: m.filter(ImageFilter.MaxFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(0.8))
ero = lambda m, r: m.filter(ImageFilter.MinFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(0.8))
A = lambda m: np.asarray(m).astype(np.float32) / 255
corpo = dil(M1, 9)                                               # peça inteira, com o filete externo
metal = np.clip(A(corpo) - A(ero(M1, 2)) + (A(dil(M2, 4)) - A(ero(M2, 4))) + (A(dil(M3, 4)) - A(ero(M3, 4))), 0, 1)
out = np.asarray(bg).astype(np.float32)
def aplica(cor, m, op=1.0):
    global out
    m = (m if isinstance(m, np.ndarray) else A(m))[..., None] * op; out = out * (1 - m) + np.array(cor, np.float32) * m
# sombra no papel e espessura da peça
aplica((66, 54, 44), ImageChops.offset(corpo, 16, 20).filter(ImageFilter.GaussianBlur(15)), 0.45)
aplica((66, 54, 44), ImageChops.offset(corpo, 5, 7).filter(ImageFilter.GaussianBlur(4)), 0.5)
aplica((126, 86, 26), ImageChops.offset(corpo, 3, 5))
# três camadas de esmalte, do tom mais claro (fora) ao amarelo Shell (centro)
TONS = [(255, 236, 160), (255, 216, 84), (255, 198, 0)]
r1, r2, r3 = np.clip(A(M1) - A(M2), 0, 1), np.clip(A(M2) - A(M3), 0, 1), A(M3)
aplica(TONS[0], A(M1)); aplica(TONS[1], A(M2)); aplica(TONS[2], A(M3))
# brilho do esmalte: cada camada é levemente abaulada e reflete a luz que vem de cima, à esquerda
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
for reg in (r1, r2, r3):
    h = np.asarray(Image.fromarray((reg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32) / 255
    gy, gx = np.gradient(h); luz = np.clip((-gx - gy) * 14, -1, 1) * reg
    out += np.where(luz[..., None] > 0, (255 - out) * luz[..., None] * 0.55, out * luz[..., None] * 0.16)
faixa = np.exp(-(((xx - (ox + L * .30)) / (L * .26)) ** 2 + ((yy - (oy + L * .17)) / (L * .07)) ** 2))       # reflexo largo e suave
out += (255 - out) * (faixa * 0.30 * A(M1))[..., None]
# filetes dourados, com chanfro
h = np.asarray(Image.fromarray((metal * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32) / 255
gy, gx = np.gradient(h); luz = np.clip((-gx - gy) * 10, -1, 1)[..., None]
ouro = np.array([216, 166, 62], np.float32) + np.where(luz > 0, luz * np.array([39, 72, 110]), luz * np.array([84, 72, 36]))
m = metal[..., None]; out = out * (1 - m) + np.clip(ouro, 0, 255) * m
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save('pin_25.png'); print('ok')
