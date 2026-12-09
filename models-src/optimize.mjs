import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, textureCompress, meshopt, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
// the bundled clips play back broken in three.js; poses are driven procedurally instead
for (const a of root.listAnimations()) {
  for (const smp of a.listSamplers()) { smp.getInput()?.dispose(); smp.getOutput()?.dispose(); }
  a.dispose();
}
// toon shading only needs colour (+ emissive for the eyes)
for (const m of root.listMaterials()) {
  m.setNormalTexture(null); m.setMetallicRoughnessTexture(null); m.setOcclusionTexture(null);
}
// only the first UV set is used; tangents only matter for normal maps
for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) {
  for (const sem of ['TEXCOORD_1', 'TEXCOORD_2', 'TEXCOORD_3', 'TANGENT']) {
    const a = prim.getAttribute(sem);
    if (a) prim.setAttribute(sem, null);
  }
}
for (const t of root.listTextures()) console.log('tex', t.getName(), t.getMimeType(), t.getSize());
for (const m of root.listMaterials()) console.log('mat', m.getName(), 'base', !!m.getBaseColorTexture(), 'emis', !!m.getEmissiveTexture(), 'normal', !!m.getNormalTexture(), 'mr', !!m.getMetallicRoughnessTexture(), 'occ', !!m.getOcclusionTexture());
await doc.transform(
  prune(),
  dedup(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }),
  quantize(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
await io.write(process.argv[3], doc);
for (const t of root.listTextures()) console.log('out tex', t.getMimeType(), t.getSize(), t.getImage().byteLength);
console.log('skins', root.listSkins().length, root.listSkins().map((s) => s.listJoints().length));
console.log('nodes', root.listNodes().map((n) => n.getName().replace(/[^ -~]/g, '') + (n.getMesh() ? '[M]' : '') + (n.getSkin() ? '[S]' : '')).join(' | '));
