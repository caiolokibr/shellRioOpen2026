import asyncio, sys
from playwright.async_api import async_playwright
# uso: python3 fonte/captura.py <pasta> <seletor do painel> <nome> <senha>   (site servido em 127.0.0.1:8791)
OUT = sys.argv[1]; SEL = sys.argv[2]; NOME = sys.argv[3]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for modo, q in (("marca", "&cheio=1"), ("semmarca", "&cheio=1&semmarca=1")):
            pg = await b.new_page(viewport={"width": 1440, "height": 810}, device_scale_factor=2, reduced_motion="reduce")
            await pg.goto("http://127.0.0.1:8791/index.html?q=2" + q)
            await pg.fill("#senha", sys.argv[4]); await pg.press("#senha", "Enter"); await pg.wait_for_timeout(1300)
            i = await pg.evaluate(f"[...document.querySelectorAll('#deck > section')].findIndex(s => s.matches('{SEL}'))")
            await pg.evaluate(f"(() => {{ const d = document.getElementById('deck'); d.style.scrollSnapType = 'none'; d.scrollLeft = {i} * d.clientWidth; d.style.scrollSnapType = ''; }})()")
            await pg.wait_for_timeout(9000)
            await pg.evaluate("""(() => { const c = document.getElementById('gl'); const anc = new Set(); for (let e = c; e; e = e.parentElement) anc.add(e);
              document.querySelectorAll('body *').forEach(e => { if (!anc.has(e)) e.style.visibility = 'hidden'; }); c.style.visibility = 'visible';
              const st = document.createElement('style'); st.textContent = '*::before, *::after { display: none !important; }'; document.head.appendChild(st); })()""")
            await pg.wait_for_timeout(600)
            await pg.screenshot(path=f"{OUT}/{NOME}-{modo}.png", timeout=240000); print(modo, i)
            await pg.close()
        await b.close()
asyncio.run(main())
