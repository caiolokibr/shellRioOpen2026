# Shell · Rio Open 2027 · apresentação web

Site estático da proposta da Hastro. A raiz do repositório é o site publicado.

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
A Vercel publica o branch `main` a cada envio, em cerca de um minuto, no subdomínio da Hastro. A pasta `fonte/` e este README ficam fora da publicação (`.vercelignore`).

## Senha
A senha é definida na geração (`./build.sh novasenha`) e não fica registrada neste repositório. A proteção é leve: segura curiosos na página, sem substituir controle de acesso de verdade.

## Navegação
Setas na tela, setas do teclado, roda do mouse ou arraste no celular. No painel do 3D, a roda aproxima o modelo.

## Qualidade do 3D
O site baixa a qualidade sozinho em aparelhos lentos. Para forçar: `?q=2` (completa), `?q=1` (sem sombras) ou `?q=0` (leve).
