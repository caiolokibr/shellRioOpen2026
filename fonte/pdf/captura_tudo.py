"""Captura todas as páginas da apresentação para a versão em PDF.
uso: python3 captura_tudo.py <pasta de saída> <senha> <primeira> <última>   (site servido em 127.0.0.1:8791; índices a partir de 0)"""
import asyncio, sys
from playwright.async_api import async_playwright
OUT, SENHA, A, B = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1440, "height": 810}, device_scale_factor=4 / 3, reduced_motion="reduce")      # 1920 x 1080
        erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        await pg.goto("http://127.0.0.1:8791/index.html?q=2")
        await pg.fill("#senha", SENHA); await pg.press("#senha", "Enter"); await pg.wait_for_timeout(2500)
        n = await pg.evaluate("document.querySelectorAll('#deck > section').length"); print("páginas:", n)
        for i in range(A, min(B, n - 1) + 1):
            if i > 0:
                await pg.evaluate(f"(() => {{ const d = document.getElementById('deck'); d.style.scrollSnapType = 'none'; d.scrollLeft = {i} * d.clientWidth; d.style.scrollSnapType = ''; }})()")
            await pg.wait_for_timeout(3600)
            await pg.evaluate("Promise.all([...document.images].filter(im => { const r = im.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; }).map(im => im.complete ? 0 : new Promise(ok => { im.onload = im.onerror = ok; })))")
            await pg.wait_for_timeout(400)
            await pg.screenshot(path=f"{OUT}/p_{i + 1:02d}.jpg", quality=84, type="jpeg", timeout=180000)
        print("erros:", erros[:3] or "nenhum")
        await b.close()
asyncio.run(main())
