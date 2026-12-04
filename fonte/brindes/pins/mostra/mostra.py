"""Imagens de página inteira dos pins e das letras: cola as peças sobre a foto de uma superfície vazia, vista de cima.
A escala segue a bola de tênis da própria foto (6,7 cm), e cada peça recebe a luz e as sombras de palmeira do ponto onde cai.
uso: python3 mostra.py <pins|letras> <base.jpg> <pasta dos recortes> <saida.jpg>"""
import sys, random, string
from PIL import Image, ImageFilter
import numpy as np

qual, base_arq, pasta, saida = sys.argv[1:5]
base = Image.open(base_arq).convert('RGB'); assert base.size == (2688, 1520)
random.seed(7)
if qual == 'pins':
    PXCM = 108.0                                     # bola com 726 px de diâmetro
    AREA = (1020, 195, 2510, 1338)                   # feltro, por dentro do pesponto
    nomes = [('rec_08.png', 2.8), ('rec_09.png', 3.3), ('rec_19.png', 2.7), ('rec_22.png', 3.2), ('rec_24.png', 3.0), ('rec_25.png', 2.8)]
    COLS, QUENTE, SOMBRA, DESLOC = 3, np.array([1.0, 0.975, 0.90]), (96, 78, 52), (9, 12)
    pecas = [(n, cm, 'maior', random.uniform(-5, 5)) for n, cm in nomes]
else:
    PXCM = 50.0                                      # bola com 336 px de diâmetro
    AREA = (1021, 201, 2527, 1322)                   # lona, por dentro do viés
    COLS, QUENTE, SOMBRA, DESLOC = 7, np.array([1.0, 1.0, 1.0]), (150, 92, 0), (5, 6)
    pecas = [(f'letra_{l}.png', 2.5, 'altura', random.uniform(-3, 3)) for l in string.ascii_uppercase]

x0, y0, x1, y1 = AREA
linhas = [pecas[i:i + COLS] for i in range(0, len(pecas), COLS)]
passo_x, passo_y = (x1 - x0) / COLS, (y1 - y0) / len(linhas)
# luz local: a luminância da superfície, suavizada, em relação ao trecho mais claro
lum = np.asarray(base.convert('L').filter(ImageFilter.GaussianBlur(10))).astype(np.float32)
claro = np.percentile(lum[y0:y1, x0:x1], 92)
luz = np.clip(lum / claro, 0.55, 1.04)

for j, linha in enumerate(linhas):
    folga = (COLS - len(linha)) * passo_x / 2          # a última linha, mais curta, fica centralizada
    for i, (arq, cm, medida, giro) in enumerate(linha):
        p = Image.open(f'{pasta}/{arq}').convert('RGBA')
        f = cm * PXCM / (max(p.size) if medida == 'maior' else p.height)
        p = p.resize((max(1, round(p.width * f)), max(1, round(p.height * f))), Image.LANCZOS).rotate(giro, expand=True, resample=Image.BICUBIC)
        cx = round(x0 + folga + (i + 0.5) * passo_x + random.uniform(-6, 6)); cy = round(y0 + (j + 0.5) * passo_y + random.uniform(-6, 6))
        x, y = cx - p.width // 2, cy - p.height // 2
        a = p.split()[3]
        cor = np.asarray(p.convert('RGB')).astype(np.float32) * QUENTE * luz[y:y + p.height, x:x + p.width, None]
        p = Image.merge('RGBA', (*Image.fromarray(np.clip(cor, 0, 255).astype(np.uint8)).split(), a))
        for (dx, dy), desf, op in ((DESLOC, 9, 0.38), ((DESLOC[0] // 3, DESLOC[1] // 3), 2.5, 0.5)):   # sombra projetada e sombra de contato
            s = Image.new('L', (p.width + 80, p.height + 80), 0); s.paste(a, (40, 40))
            s = s.filter(ImageFilter.GaussianBlur(desf)).point(lambda v: int(v * op))
            base.paste(Image.new('RGB', s.size, SOMBRA), (x - 40 + dx, y - 40 + dy), s)
        base.paste(p, (x, y), p)
base.resize((1920, 1086), Image.LANCZOS).crop((0, 3, 1920, 1083)).save(saida, quality=90)
print('ok', saida)
