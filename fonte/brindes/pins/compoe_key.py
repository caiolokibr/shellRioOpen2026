# Key image dos pins: cola os seis pins, em tamanho real, sobre a foto da bolsa e da viseira sem pins.
# uso: python3 compoe_key.py <placa.png> <pasta com rec_XX.png> <saida.jpg>
import sys
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np

placa, pasta, saida = sys.argv[1:4]
base = Image.open(placa).convert('RGB')            # 2688 x 1520
PXCM = 25.0                                        # escala da foto na altura da bolsa (bola de tênis de 6,7 cm = 160 px)

# pin, centro (x, y) na foto, maior medida em cm, giro em graus (anti-horário)
PINS = [
    ('rec_08.png', (1706, 610), 2.8,  9),    # calçadão
    ('rec_24.png', (1822, 668), 3.0,  3),    # coqueiro
    ('rec_09.png', (1742, 762), 3.3, 11),    # Jogar junto
    ('rec_25.png', (1872, 790), 2.8,  6),    # supergraphic
    ('rec_19.png', (1232, 1090), 2.7, -9),   # 40 iguais
    ('rec_22.png', (1352, 1106), 3.2, -24),  # raquete
]

def prepara(arq, cm, giro):
    p = Image.open(f'{pasta}/{arq}').convert('RGBA')
    alvo = cm * PXCM
    f = alvo / max(p.size)
    p = p.resize((max(1, round(p.width * f)), max(1, round(p.height * f))), Image.LANCZOS)
    p = p.rotate(giro, expand=True, resample=Image.BICUBIC)
    r, g, b, a = p.split()
    cor = Image.merge('RGB', (r, g, b))
    cor = ImageEnhance.Brightness(cor).enhance(1.03)
    m = np.asarray(cor).astype(np.float32) * np.array([1.0, 0.975, 0.90])   # luz quente do fim de tarde
    cor = Image.fromarray(np.clip(m, 0, 255).astype(np.uint8))
    p = Image.merge('RGBA', (*cor.split(), a))
    return p

for arq, (cx, cy), cm, giro in PINS:
    p = prepara(arq, cm, giro)
    x, y = cx - p.width // 2, cy - p.height // 2
    a = p.split()[3]
    # sombra curta para baixo e para a direita, como a dos emblemas
    s = Image.new('L', (p.width + 24, p.height + 24), 0); s.paste(a, (12, 12))
    s = s.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: int(v * 0.5))
    base.paste(Image.new('RGB', s.size, (120, 78, 0)), (x - 12 + 3, y - 12 + 4), s)
    base.paste(p, (x, y), p)

base.save(saida.replace('.jpg', '_cheia.png'))
base.resize((1920, 1086), Image.LANCZOS).crop((0, 3, 1920, 1083)).save(saida, quality=90)
