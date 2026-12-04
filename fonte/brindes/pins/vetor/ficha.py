"""Monta a ficha dos pins para o fornecedor: HTML com os SVGs embutidos, impresso em PDF vetorial pelo Chromium.
uso: python3 ficha.py <pasta dos svg> <pasta das fontes> <saida.pdf>"""
import sys, re, pathlib
from playwright.sync_api import sync_playwright
svgs, fontes, saida = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]).resolve(), sys.argv[3]
NOMES = {'amarelo': 'Amarelo', 'vermelho': 'Vermelho', 'branco': 'Branco', 'preto': 'Preto', 'verde': 'Verde',
         'amarelo-claro': 'Amarelo claro', 'amarelo-medio': 'Amarelo médio'}
PINS = [('calcadao', 'Calçadão'), ('jogar-junto', 'Jogar junto'), ('40-iguais', '40 iguais'),
        ('raquete', 'Raquete'), ('coqueiro', 'Coqueiro'), ('supergraphic', 'Supergraphic')]

def le(chave):
    s = (svgs / f'pin-{chave}.svg').read_text()
    w, h = (float(v) for v in re.search(r'width="([\d.]+)mm" height="([\d.]+)mm"', s).groups())
    cores = re.findall(r'id="esmalte-([a-z-]+)" fill="(#[0-9A-Fa-f]{6})"', s)
    return s, w, h, cores

def no_tamanho(s, largura_mm=None):                      # sem medida fixa, o SVG ocupa a caixa; com medida, sai em tamanho real
    s = re.sub(r' id="[^"]+"', '', s)
    return re.sub(r'width="[\d.]+mm" height="[\d.]+mm"', '' if largura_mm is None else f'style="width:{largura_mm:.2f}mm;height:auto"', s, count=1)

cartoes, reais, todas = [], [], {}
for chave, nome in PINS:
    s, w, h, cores = le(chave)
    for n, hx in cores: todas[NOMES[n]] = hx.upper()
    am = ''.join(f'<li><i style="background:{hx}"></i>{NOMES[n]} <span>{hx.upper()}</span></li>' for n, hx in cores)
    cartoes.append(f'<article><div class="arte">{no_tamanho(s)}</div><h2>{nome}</h2><p class="medida">{w:.0f} × {h:.0f} mm · {len(cores)} cores de esmalte</p><ul class="cores">{am}</ul></article>')
    reais.append(f'<figure>{no_tamanho(s, w)}<figcaption>{nome}<br><span>{w:.0f} × {h:.0f} mm</span></figcaption></figure>')
tabela = ''.join(f'<li><i style="background:{hx}"></i>{n} <span>{hx}</span></li>' for n, hx in todas.items())

html = f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Pins esmaltados · arte em vetor para orçamento</title><style>
@font-face {{ font-family: "DM Sans"; font-weight: 100 1000; src: url("file://{fontes}/dm-sans-latin-wght-normal.woff2") format("woff2"); }}
@page {{ size: 297mm 210mm; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ font-family: "DM Sans", sans-serif; color: #0A0A0A; font-size: 9pt; line-height: 1.4; }}
section {{ width: 297mm; height: 210mm; padding: 13mm 15mm 12mm; display: flex; flex-direction: column; page-break-after: always; }}
header, footer {{ display: flex; justify-content: space-between; font-size: 8pt; }}
header {{ padding-bottom: 4mm; border-bottom: 0.25mm solid #0A0A0A; }}
header b {{ font-weight: 600; }}
footer {{ margin-top: auto; padding-top: 3mm; border-top: 0.25mm solid #E5E5E5; color: #707070; }}
.rotulo {{ margin-top: 7mm; font-size: 8.5pt; }}
h1 {{ font-size: 30pt; font-weight: 300; letter-spacing: -0.02em; line-height: 1.05; margin-top: 1mm; }}
.grade {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm 9mm; margin-top: 7mm; }}
article {{ display: grid; grid-template-columns: 38mm 1fr; column-gap: 6mm; align-content: start; border-top: 0.25mm solid #E5E5E5; padding-top: 4mm; }}
.arte {{ grid-row: span 3; height: 50mm; display: flex; align-items: center; justify-content: center; }}
.arte svg {{ max-width: 38mm; max-height: 50mm; width: auto; height: 50mm; }}
h2 {{ font-size: 13pt; font-weight: 400; }}
.medida {{ color: #707070; margin-top: 0.5mm; }}
ul {{ list-style: none; }}
.cores {{ margin-top: 3mm; }}
.cores li, .tabela li {{ display: flex; align-items: center; gap: 2mm; padding: 0.9mm 0; }}
i {{ width: 4mm; height: 4mm; border: 0.15mm solid #0A0A0A; display: inline-block; flex: none; }}
li span, figcaption span {{ color: #707070; }}
.reais {{ display: flex; align-items: flex-end; gap: 14mm; margin-top: 9mm; padding-bottom: 7mm; border-bottom: 0.25mm solid #E5E5E5; }}
figure svg {{ display: block; }}
figcaption {{ margin-top: 2.5mm; font-size: 8pt; }}
.duas {{ display: grid; grid-template-columns: 1.5fr 1fr; gap: 14mm; margin-top: 7mm; }}
h3 {{ font-size: 10.5pt; font-weight: 600; margin-bottom: 2mm; }}
.linhas li {{ display: grid; grid-template-columns: 34mm 1fr; padding: 1.7mm 0; border-top: 0.25mm solid #E5E5E5; }}
.linhas b {{ font-weight: 600; }}
.tabela {{ columns: 2; column-gap: 8mm; }}
.nota {{ color: #707070; margin-top: 3mm; font-size: 8pt; }}
</style>
<section>
  <header><b>hastro agency</b><span>Pins esmaltados · arte em vetor para orçamento</span><span>5 de dezembro de 2026 · 1 de 2</span></header>
  <p class="rotulo">Coleção de seis modelos</p>
  <h1>Pins de metal esmaltado</h1>
  <div class="grade">{''.join(cartoes)}</div>
  <footer><span>Desenhos ampliados. Na página seguinte, os seis em tamanho real.</span><span>Medidas de referência, a confirmar.</span></footer>
</section>
<section>
  <header><b>hastro agency</b><span>Pins esmaltados · arte em vetor para orçamento</span><span>5 de dezembro de 2026 · 2 de 2</span></header>
  <p class="rotulo">Impresso em 100%, cada pin aparece na medida de referência</p>
  <h1>Tamanho real</h1>
  <div class="reais">{''.join(reais)}</div>
  <div class="duas">
    <div><h3>Para o orçamento</h3><ul class="linhas">
      <li><b>Peça</b><span>Pin de metal esmaltado, com o desenho recortado no contorno.</span></li>
      <li><b>Metal</b><span>Banho dourado. No arquivo, o metal aparece em dourado: é o contorno e são as linhas entre as cores.</span></li>
      <li><b>Esmalte</b><span>Cores chapadas, sem degradê, nas áreas coloridas do desenho.</span></li>
      <li><b>Medidas</b><span>De referência, na maior dimensão de cada pin. Podem ser ajustadas.</span></li>
      <li><b>A definir</b><span>Tipo de esmalte, fecho, embalagem e quantidade por modelo.</span></li>
    </ul></div>
    <div><h3>Cores de esmalte</h3><ul class="tabela">{tabela}</ul>
      <p class="nota">Referências em hexadecimal. A correspondência em Pantone será confirmada antes da produção.</p></div>
  </div>
  <footer><span>Arquivo em vetor. Os mesmos desenhos seguem em SVG, um por pin.</span><span>Hastro Agency</span></footer>
</section></html>'''
pathlib.Path('ficha.html').write_text(html)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto('file://' + str(pathlib.Path('ficha.html').resolve())); pg.wait_for_timeout(600)
    pg.pdf(path=saida, prefer_css_page_size=True, print_background=True); b.close()
print('ok', saida)
