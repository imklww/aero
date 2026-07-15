import fs from 'node:fs';

const file = process.argv[2];
if (!file) throw new Error('Usage: node inspect-glb.mjs model.glb');

const bytes = fs.readFileSync(file);
if (bytes.toString('utf8', 0, 4) !== 'glTF') throw new Error('Not a GLB file');

let offset = 12;
let json;
let binary;
while (offset < bytes.length) {
  const length = bytes.readUInt32LE(offset);
  const type = bytes.readUInt32LE(offset + 4);
  const chunk = bytes.subarray(offset + 8, offset + 8 + length);
  if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8').trim());
  if (type === 0x004e4942) binary = chunk;
  offset += 8 + length;
}

const bufferViews = json.bufferViews || [];
const accessors = json.accessors || [];
const images = json.images || [];
const meshes = json.meshes || [];
const nodes = json.nodes || [];

function accessorCount(index) {
  return accessors[index]?.count || 0;
}

function primitiveTriangles(primitive) {
  const count = primitive.indices !== undefined
    ? accessorCount(primitive.indices)
    : accessorCount(primitive.attributes?.POSITION);
  const mode = primitive.mode ?? 4;
  if (mode === 4) return Math.floor(count / 3);
  if (mode === 5 || mode === 6) return Math.max(0, count - 2);
  return 0;
}

const meshTriangles = meshes.map((mesh) =>
  (mesh.primitives || []).reduce((sum, primitive) => sum + primitiveTriangles(primitive), 0)
);
const uniqueTriangles = meshTriangles.reduce((sum, count) => sum + count, 0);
const renderedTriangles = nodes.reduce((sum, node) =>
  sum + (node.mesh === undefined ? 0 : meshTriangles[node.mesh] || 0), 0
);

const imageRows = images.map((image, index) => {
  const view = bufferViews[image.bufferView];
  return {
    index,
    name: image.name || `image-${index}`,
    mime: image.mimeType || 'external',
    bytes: view?.byteLength || 0
  };
}).sort((a, b) => b.bytes - a.bytes);

const imageBytes = imageRows.reduce((sum, image) => sum + image.bytes, 0);
const usedImageViews = new Set(images.map((image) => image.bufferView).filter(Number.isInteger));
const nonImageBufferBytes = bufferViews.reduce((sum, view, index) =>
  sum + (usedImageViews.has(index) ? 0 : view.byteLength || 0), 0
);

const mb = (value) => `${(value / 1024 / 1024).toFixed(2)} MB`;
console.log(JSON.stringify({
  file,
  fileSize: mb(bytes.length),
  binaryChunk: mb(binary?.length || 0),
  nodes: nodes.length,
  meshes: meshes.length,
  primitives: meshes.reduce((sum, mesh) => sum + (mesh.primitives?.length || 0), 0),
  materials: json.materials?.length || 0,
  textures: json.textures?.length || 0,
  images: images.length,
  animations: json.animations?.length || 0,
  uniqueTriangles,
  renderedTriangles,
  embeddedImageBytes: mb(imageBytes),
  nonImageBufferViewBytes: mb(nonImageBufferBytes),
  extensionsUsed: json.extensionsUsed || [],
  largestImages: imageRows.slice(0, 15).map((image) => ({ ...image, size: mb(image.bytes) }))
}, null, 2));
