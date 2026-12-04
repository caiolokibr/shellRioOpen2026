"""Recorta as folhas de sprites (fundo transparente) em peças e monta o atlas do jogo com o mapa de quadros.
Cada peça recebe um ponto de apoio (ax, ay): pés no caso do tenista, centro nos itens."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi
def pecas(arq, junta):
    im = Image.open(arq).convert('RGBA'); a = np.asarray(im)[..., 3]
    m = a > 40; lab, n = ndi.label(ndi.binary_dilation(m, iterations=junta))
    out = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        sub = (lab[sl] == i + 1) & m[sl]
        if sub.sum() < 400: continue
        ys, xs = np.where(sub); y0, x0 = sl[0].start + ys.min(), sl[1].start + xs.min(); y1, x1 = sl[0].start + ys.max() + 1, sl[1].start + xs.max() + 1
        c = im.crop((x0, y0, x1, y1)); ca = np.asarray(c).copy(); ca[..., 3] = np.where(lab[y0:y1, x0:x1] == i + 1, ca[..., 3], 0); ca[..., 3][ca[..., 3] < 24] = 0
        out.append({'box': (x0, y0, x1, y1), 'im': Image.fromarray(ca)})
    linhas = sorted(out, key=lambda p: (p['box'][1] + p['box'][3]) / 2)
    return im.size, linhas
def por_linhas(ps, cortes):                      # separa em linhas pelos cortes de y e ordena cada linha por x
    L = [[] for _ in range(len(cortes) + 1)]
    for p in ps:
        cy = (p['box'][1] + p['box'][3]) / 2; L[sum(cy > c for c in cortes)].append(p)
    return [sorted(l, key=lambda p: p['box'][0]) for l in L]
quadros = {}; fila = []
# --- tenista: 2 linhas de 4
_, ps = pecas('tenista.png', 6); l1, l2 = por_linhas(ps, [376]); assert len(l1) == 4 and len(l2) == 4, (len(l1), len(l2))
for nome, p in zip(['corre0', 'corre1', 'corre2', 'corre3', 'sobe', 'cai', 'arma', 'bate'], l1 + l2):
    a = np.asarray(p['im'])[..., 3] > 60; h, w = a.shape
    faixa = a[int(h * .30):int(h * .62)] if nome not in ('sobe', 'cai') else a[int(h * .35):int(h * .70)]
    xs = np.where(faixa)[1]; ax = float(np.median(xs))
    fila.append((nome, p['im'], ax, h))
# --- itens: 3 linhas
_, ps = pecas('itens.png', 14); a1, a2, a3 = por_linhas(ps, [330, 540]); assert (len(a1), len(a2), len(a3)) == (4, 4, 2), (len(a1), len(a2), len(a3))
for nome, p in zip(['alvo_poste', 'alvo_balao_v', 'alvo_balao_d', 'impacto', 'bola_ouro', 'trofeu', 'bola', 'brilho', 'toldo_v', 'toldo_a'], a1 + a2 + a3):
    w, h = p['im'].size; ax, ay = w / 2, h / 2
    if nome == 'alvo_poste': ay = w / 2                       # apoio no centro do alvo, que é onde a bola acerta
    if nome.startswith('alvo_balao'): ay = h - w / 2
    if nome.startswith('toldo'): ax, ay = 0, 8                # apoio no canto do tampo, onde o tenista pisa
    fila.append((nome, p['im'], ax, ay))
# --- placar: algarismos e rótulos na tipografia da marca, como imagem
B = sys.argv[1].rstrip('/') + '/'      # pasta com ShellHeavy.otf e ShellMedium.otf (fontes licenciadas, fora do repositório)
def texto(t, fonte, tam, cor, sombra=3):
    f = ImageFont.truetype(B + fonte, tam); x0, y0, x1, y1 = f.getbbox(t); asc, desc = f.getmetrics()
    w = int(f.getlength(t)) + 2 * sombra + 4; h = asc + desc + 2 * sombra
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((sombra + 2, sombra + sombra), t, font=f, fill=(0, 0, 0, 150)); im = im.filter(ImageFilter.GaussianBlur(1.2)); d = ImageDraw.Draw(im)
    d.text((sombra + 2, sombra), t, font=f, fill=cor); return im
for cor, suf in (((255, 255, 255, 255), 'b'), ((255, 198, 0, 255), 'a')):
    for ch in '0123456789.:+':
        im = texto(ch, 'ShellHeavy.otf', 54, cor); fila.append((f'n{suf}_{ch}', im, 0, 0))
for nome, t, tam in (('r_pontos', 'Pontos', 26), ('r_tempo', 'Tempo', 26), ('r_fase', 'Copacabana', 32)):
    fila.append((nome, texto(t, 'ShellMedium.otf', tam, (255, 255, 255, 255), 2), 0, 0))
# --- empacota em prateleiras
W = 2048; x = y = alt = 0; pos = {}
for nome, im, ax, ay in sorted(fila, key=lambda q: -q[1].size[1]):
    w, h = im.size
    if x + w + 4 > W: x = 0; y += alt + 4; alt = 0
    pos[nome] = (x, y); alt = max(alt, h); x += w + 4
H = y + alt
atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for nome, im, ax, ay in fila:
    px, py = pos[nome]; atlas.paste(im, (px, py)); quadros[nome] = [px, py, im.size[0], im.size[1], round(ax, 1), round(ay, 1)]
atlas.save('atlas.png', optimize=True); atlas.save('atlas.webp', lossless=True, quality=100, method=6); json.dump(quadros, open('atlas.json', 'w'), separators=(',', ':'))
bg = Image.new('RGB', atlas.size, (60, 60, 90)); bg.paste(atlas, (0, 0), atlas); d = ImageDraw.Draw(bg)
for n, (px, py, w, h, ax, ay) in quadros.items():
    if not n.startswith('n'): d.rectangle((px, py, px + w - 1, py + h - 1), outline=(0, 255, 255)); d.line((px + ax - 6, py + ay, px + ax + 6, py + ay), fill=(255, 0, 255), width=2); d.line((px + ax, py + ay - 6, px + ax, py + ay + 6), fill=(255, 0, 255), width=2)
bg.save('atlas_v.jpg', quality=85); print(atlas.size, len(quadros))
