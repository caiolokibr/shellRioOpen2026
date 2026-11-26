# Shell · Rio Open 2027 · apresentação web

Site estático da proposta da Hastro. A raiz do repositório é o site publicado pelo GitHub Pages.

## Estrutura
- `index.html`, `css/style.css`: estrutura, textos e visual. Editar direto.
- `js/app.js`: código da apresentação com three.js embutido. Gerado a partir de `fonte/src`.
- `js/modelo.js`: o estande exportado do Blender, comprimido. Gerado a partir de `fonte/estande.glb`.
- `img/`: renders. `fonts/`: DM Sans.
- `fonte/`: código-fonte. `src/dados.js` guarda textos das áreas, câmeras, fases e pontos de interesse.

## Gerar de novo
```
cd fonte
npm install        # uma vez
./build.sh         # ou ./build.sh novasenha
```

## Publicação
O GitHub Pages publica o branch `main` a partir da raiz. Cada envio para `main` atualiza o site em cerca de um minuto.

## Senha
A senha provisória é `jogarjunto`. A proteção é leve: o repositório e os arquivos são públicos para quem souber o caminho.

## Navegação
Setas na tela, setas do teclado, roda do mouse ou arraste no celular. No painel do 3D, a roda aproxima o modelo.

## Qualidade do 3D
O site baixa a qualidade sozinho em aparelhos lentos. Para forçar: `?q=2` (completa), `?q=1` (sem sombras) ou `?q=0` (leve).
