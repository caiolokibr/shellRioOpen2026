import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, getBounds } from '@gltf-transform/functions';
import sharp from 'sharp';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(process.argv[2]);
// peças que saíram do projeto não entram no modelo da apresentação, mesmo que venham no GLB exportado
const FORA = /^V2_Air_hockey/;
for (const n of doc.getRoot().listNodes()) if (FORA.test(n.getName())) n.dispose();
// texturas em JPEG de até 640 px: o GLB exportado do Blender traz imagens grandes. O atlas do pinball fica maior, porque a câmera chega perto dele
const ATLAS = /pinball_arte/i;
for (const t of doc.getRoot().listTextures()) {
  const lado = ATLAS.test(t.getName()) ? 1280 : 640;
  const buf = await sharp(Buffer.from(t.getImage())).resize(lado, lado, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: ATLAS.test(t.getName()) ? 84 : 80 }).toBuffer();
  t.setImage(new Uint8Array(buf)).setMimeType('image/jpeg');
}
await doc.transform(dedup(), weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(process.argv[3], doc);
const info = {};
for (const n of doc.getRoot().listNodes()) { if (!n.getMesh()) continue; const b = getBounds(n); info[n.getName()] = { min: b.min.map(v => +v.toFixed(3)), max: b.max.map(v => +v.toFixed(3)) }; }
fs.writeFileSync(process.argv[4], JSON.stringify(info));
console.log('ok', (fs.statSync(process.argv[3]).size / 1e6).toFixed(2) + ' MB');
