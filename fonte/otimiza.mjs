import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, getBounds } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(process.argv[2]);
await doc.transform(dedup(), weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(process.argv[3], doc);
const info = {};
for (const n of doc.getRoot().listNodes()) { if (!n.getMesh()) continue; const b = getBounds(n); info[n.getName()] = { min: b.min.map(v => +v.toFixed(3)), max: b.max.map(v => +v.toFixed(3)) }; }
fs.writeFileSync(process.argv[4], JSON.stringify(info));
console.log('ok', (fs.statSync(process.argv[3]).size / 1e6).toFixed(2) + ' MB');
