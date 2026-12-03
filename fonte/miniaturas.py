"""Gera img/miniaturas.jpg: uma folha com a miniatura de cada painel, usada na prévia das bolinhas de navegação.
uso: python3 fonte/miniaturas.py <senha> [url] [índices]      (com o site servido localmente; padrão http://127.0.0.1:8791/index.html)
Rodar de novo sempre que um painel mudar. A grade tem 8 colunas, como em app.js (MC)."""
import asyncio, io, sys, os
from PIL import Image
from playwright.async_api import async_playwright
SENHA = sys.argv[1]; URL = sys.argv[2] if len(sys.argv) > 2 else 'http://127.0.0.1:8791/index.html'
COLS, CW, CH = 8, 320, 180
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=1, reduced_motion='reduce')
        await pg.goto(URL + '?q=2'); await pg.fill('#senha', SENHA); await pg.press('#senha', 'Enter'); await pg.wait_for_timeout(1500)
        await pg.add_style_tag(content='.cromo { visibility: hidden !important; }')
        tipos = await pg.evaluate("[...document.querySelectorAll('#deck > section')].map(s => s.classList.contains('vazado'))")
        n = len(tipos); so = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None      # terceiro argumento: só estes índices (base 0)
        destino = os.path.join(RAIZ, 'img', 'miniaturas.jpg')
        folha = Image.open(destino).convert('RGB') if so else Image.new('RGB', (COLS * CW, -(-n // COLS) * CH), (10, 10, 10))
        for i, tresd in enumerate(tipos):
            if so and i not in so: continue
            await pg.evaluate(f"(() => {{ const d = document.getElementById('deck'); d.style.scrollSnapType = 'none'; d.scrollLeft = {i} * d.clientWidth; d.style.scrollSnapType = ''; }})()")
            await pg.wait_for_timeout(4200 if tresd else 900)
            im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92, timeout=240000))).convert('RGB').resize((CW, CH), Image.LANCZOS)
            folha.paste(im, ((i % COLS) * CW, (i // COLS) * CH))
        folha.save(destino, quality=80, optimize=True, progressive=True)
        print(n, 'miniaturas', folha.size)
        await b.close()
asyncio.run(main())
