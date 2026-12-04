# Key images da personalização: cola os pins e as letras bordadas, em tamanho real, sobre uma foto base sem eles.
# uso: python3 compoe_key.py <base> <pasta com rec_XX.png> <saida.jpg> <itens|iniciais>
import sys
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np

placa, pasta, saida, qual = sys.argv[1:5]
# escala da foto (px por cm, medida pela bola de tênis de 6,7 cm e pelo comprimento da bolsa)
# e, por pin: recorte, centro (x, y) na foto de 2688 x 1520, maior medida em cm, giro em graus (anti-horário)
ARRANJOS = {
    'itens': (25.0, [                               # bolsa e viseira
        ('rec_08.png', (1706, 610), 2.8,  9),       # calçadão
        ('rec_24.png', (1822, 668), 3.0,  3),       # coqueiro
        ('rec_09.png', (1742, 762), 3.3, 11),       # Jogar junto
        ('rec_25.png', (1872, 790), 2.8,  6),       # supergraphic
        ('rec_19.png', (1232, 1090), 2.7, -9),      # 40 iguais
        ('rec_22.png', (1352, 1106), 3.2, -24),     # raquete
    ]),
    'iniciais': (28.7, [                            # bolsa com as iniciais bordadas, de 2,4 cm de altura
        ('letra_L.png', (1749, 779), -2.4, 6),      # medida negativa: vale para a altura, e a peça não recebe o ajuste de cor dos pins
        ('letra_M.png', (1812, 772), -2.4, 6),
        ('rec_24.png', (1584, 756), 3.0,  4),       # coqueiro
        ('rec_09.png', (1762, 934), 3.3, 10),       # Jogar junto
        ('rec_19.png', (2024, 926), 2.7,  3),       # 40 iguais
        ('rec_08.png', (2204, 772), 2.8,  8),       # calçadão
    ]),
}
PXCM, PINS = ARRANJOS[qual]
base = Image.open(placa).convert('RGB')
assert base.size == (2688, 1520), base.size
k = PXCM / 25.0                                     # sombra e desfoque acompanham a escala

def prepara(arq, cm, giro):
    p = Image.open(f'{pasta}/{arq}').convert('RGBA')
    f = cm * PXCM / max(p.size) if cm > 0 else -cm * PXCM / p.height
    p = p.resize((max(1, round(p.width * f)), max(1, round(p.height * f))), Image.LANCZOS)
    p = p.rotate(giro, expand=True, resample=Image.BICUBIC)
    r, g, b, a = p.split()
    cor = ImageEnhance.Brightness(Image.merge('RGB', (r, g, b))).enhance(1.03 if cm > 0 else 1.0)
    m = np.asarray(cor).astype(np.float32) * (np.array([1.0, 0.975, 0.90]) if cm > 0 else 1.0)   # luz quente do fim de tarde; as letras já foram fotografadas nela
    cor = Image.fromarray(np.clip(m, 0, 255).astype(np.uint8))
    return Image.merge('RGBA', (*cor.split(), a))

for arq, (cx, cy), cm, giro in PINS:
    p = prepara(arq, cm, giro)
    x, y = cx - p.width // 2, cy - p.height // 2
    a = p.split()[3]
    # sombra curta para baixo e para a direita, como a dos emblemas
    s = Image.new('L', (p.width + 24, p.height + 24), 0); s.paste(a, (12, 12))
    s = s.filter(ImageFilter.GaussianBlur(2.2 * k)).point(lambda v: int(v * 0.5))
    base.paste(Image.new('RGB', s.size, (120, 78, 0)), (x - 12 + round(3 * k), y - 12 + round(4 * k)), s)
    base.paste(p, (x, y), p)

if qual == 'iniciais':                              # aproxima a bolsa e deixa o piso livre à esquerda, para a caixa de texto
    base.crop((190, 80, 2630, 1452)).resize((1920, 1080), Image.LANCZOS).save(saida, quality=90)
else:
    base.resize((1920, 1086), Image.LANCZOS).crop((0, 3, 1920, 1083)).save(saida, quality=90)
