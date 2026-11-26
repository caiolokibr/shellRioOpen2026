#!/bin/bash
# Gera ../js/app.js e ../js/modelo.js a partir desta pasta.
# uso: npm install (uma vez) e depois ./build.sh SENHA
set -e
cd "$(dirname "$0")"
SENHA="${1:?informe a senha: ./build.sh SENHA}"
HASH=$(node -e "console.log(require('crypto').createHash('sha256').update(process.argv[1].trim().toLowerCase()).digest('hex'))" "$SENHA")
npx esbuild src/app.js --bundle --minify --format=iife --target=es2019 --define:__HASH__="\"$HASH\"" --outfile=../js/app.js --log-level=warning
node -e "const fs=require('fs');fs.writeFileSync('../js/modelo.js','window.__ESTANDE_GLB=\"'+fs.readFileSync('estande.glb').toString('base64')+'\";')"
node -e "const fs=require('fs');fs.writeFileSync('../js/modelo-ig.js','window.__IG_GLB=\"'+fs.readFileSync('instagramavel.glb').toString('base64')+'\";')"
echo "ok"
