import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, getBounds, textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(process.argv[2]);
// texturas em JPEG de até 640 px: o GLB exportado do Blender traz PNG grandes
await doc.transform(dedup(), weld(), prune(), textureCompress({ encoder: sharp, targetFormat: 'jpeg', quality: 80, resize: [640, 640] }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(process.argv[3], doc);
const info = {};
for (const n of doc.getRoot().listNodes()) { if (!n.getMesh()) continue; const b = getBounds(n); info[n.getName()] = { min: b.min.map(v => +v.toFixed(3)), max: b.max.map(v => +v.toFixed(3)) }; }
fs.writeFileSync(process.argv[4], JSON.stringify(info));
console.log('ok', (fs.statSync(process.argv[3]).size / 1e6).toFixed(2) + ' MB');
