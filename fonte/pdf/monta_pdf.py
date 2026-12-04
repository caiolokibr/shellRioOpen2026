"""Monta a versão em PDF da apresentação a partir das páginas capturadas por captura_tudo.py.
uso: python3 monta_pdf.py <pasta com p_NN.jpg> <saida.pdf> [largura em px, padrão 1600] [qualidade JPEG, padrão 72]"""
import glob, io, os, sys
import img2pdf
from PIL import Image
pasta, saida = sys.argv[1], sys.argv[2]; larg = int(sys.argv[3]) if len(sys.argv) > 3 else 1600; q = int(sys.argv[4]) if len(sys.argv) > 4 else 72
dados = []
for f in sorted(glob.glob(f'{pasta}/p_*.jpg')):
    im = Image.open(f).convert('RGB').resize((larg, round(larg * 9 / 16)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True, progressive=True); dados.append(b.getvalue())
lay = img2pdf.get_layout_fun((img2pdf.mm_to_pt(338.67), img2pdf.mm_to_pt(190.5)))      # 16:9, como um slide
open(saida, 'wb').write(img2pdf.convert(dados, layout_fun=lay, title='Shell · Rio Open 2027 · Proposta Hastro', author='Hastro Agency', subject='Versão em PDF da apresentação interativa', creator='Hastro Agency'))
print(saida, len(dados), 'páginas', round(os.path.getsize(saida) / 1e6, 1), 'MB')
