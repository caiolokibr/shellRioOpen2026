"""Monta o atlas de textura do pinball digital (2048 x 2048) a partir das quatro artes planas.
Regiões em px (origem no canto superior esquerdo), 1100 px por metro:
  lateral 1276x660 em (4,4) · mesa 682x1117 em (1300,4) · frente 748x440 em (4,680)
  lado da cabeça 286x770 em (780,680) · frente da cabeça 792x770 em (4,1140)"""
from PIL import Image, ImageDraw
A = Image.new('RGB', (2048, 2048), (8, 8, 8))
lat = Image.open('arte-lateral.jpg').convert('RGB'); mesa = Image.open('arte-mesa.jpg').convert('RGB'); fr = Image.open('arte-frente.jpg').convert('RGB'); cab = Image.open('arte-cabeca.jpg').convert('RGB')
def poe(im, x, y, w, h, borda=6):                     # cola com sangria: a arte passa um pouco da região para a costura não aparecer
    big = im.resize((w + 2 * borda, h + 2 * borda), Image.LANCZOS); A.paste(big, (x - borda, y - borda))
REG = {'lateral': (4, 4, 1276, 660), 'mesa': (1300, 4, 682, 1117), 'frente': (4, 680, 748, 440), 'cab_lado': (780, 680, 286, 770), 'cab_frente': (4, 1140, 792, 770)}
# ordem: as regiões que recebem sangria por último ficam com a borda limpa
poe(cab.crop((0, 0, 1024, 1024)), *REG['cab_frente'], borda=0)
poe(lat.crop((22, 0, 22 + 279, 752)), *REG['cab_lado'])
f = fr.crop((33, 0, 1344 - 33, 752)); poe(f, *REG['frente'])
poe(mesa.crop((0, 0, 752, 1344 - 60)), *REG['mesa'])
poe(lat, *REG['lateral'])
d = ImageDraw.Draw(A)
# moldura preta em volta da tela da cabeça
x, y, w, h = REG['cab_frente']; m = 30
quadro = Image.new('RGB', (w, h), (8, 8, 8)); quadro.paste(cab.resize((w - 2 * m, h - 2 * m), Image.LANCZOS), (m, m)); A.paste(quadro, (x, y))
# botões impressos na frente: amarelo acima e branco abaixo do botão real (que fica em x = -0,24 m, z = -0,245 m)
x, y, w, h = REG['frente']
def botao(xm, zm, cor):
    cx = x + (xm + 0.34) / 0.68 * w; cy = y + (1 - (zm + 0.525) / 0.40) * h; r = 0.021 * 1100
    d.ellipse((cx - r - 5, cy - r - 5, cx + r + 5, cy + r + 5), fill=(20, 20, 20)); d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=cor)
    d.ellipse((cx - r * 0.55, cy - r * 0.7, cx + r * 0.1, cy - r * 0.2), fill=tuple(min(255, c + 50) for c in cor))
botao(-0.24, -0.185, (255, 198, 0)); botao(-0.24, -0.305, (245, 245, 240))
print('ok')
