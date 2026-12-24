// All five Avaturn exports share one rig. Keep the mesh and textures once,
// then append each clip's keyframes, remapping its buffer/view references.
import { readFile } from 'node:fs/promises';

const clips = ['bug-found', 'facepalm', 'boxing', 'inspect', 'cheering'];
async function readClip(name) {
  const bytes = await readFile(new URL(`../public/avatars/${name}.glb`, import.meta.url));
  const end = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, end));
  if (bytes.toString('ascii', 0, 4) !== 'glTF' || doc.animations.length !== 1 ||
      bytes.toString('ascii', end + 4, end + 7) !== 'BIN') throw Error(`Invalid clip: ${name}`);
  doc.animations[0].name = name;
  return { doc, bin: bytes.subarray(end + 8) };
}

export async function avatar() {
  const [base, ...rest] = await Promise.all(clips.map(readClip));
  const { doc } = base;
  const parts = [base.bin];
  let size = base.bin.length;
  for (const { doc: source, bin } of rest) {
    if (JSON.stringify(source.nodes) !== JSON.stringify(doc.nodes)) {
      throw Error('The avatar clips must have matching skeletons');
    }
    const views = new Map();
    const accessors = new Map();
    function append(index) {
      if (accessors.has(index)) return accessors.get(index);
      const a = source.accessors[index];
      if (!views.has(a.bufferView)) {
        const v = source.bufferViews[a.bufferView];
        const start = v.byteOffset || 0;
        const pad = (4 - v.byteLength % 4) % 4;
        views.set(a.bufferView, doc.bufferViews.push({ ...v, byteOffset: size }) - 1);
        parts.push(bin.subarray(start, start + v.byteLength), Buffer.alloc(pad));
        size += v.byteLength + pad;
      }
      const id = doc.accessors.push({ ...a, bufferView: views.get(a.bufferView) }) - 1;
      accessors.set(index, id);
      return id;
    }
    const [clip] = source.animations;
    for (const sampler of clip.samplers) {
      sampler.input = append(sampler.input);
      sampler.output = append(sampler.output);
    }
    doc.animations.push(clip);
  }
  doc.buffers[0].byteLength = size;
  const json = Buffer.from(JSON.stringify(doc));
  const padding = Buffer.alloc((4 - json.length % 4) % 4, 32);
  const length = json.length + padding.length;
  const header = Buffer.alloc(20);
  header.write('glTF');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + length + size, 8);
  header.writeUInt32LE(length, 12);
  header.write('JSON', 16);
  const binary = Buffer.alloc(8);
  binary.writeUInt32LE(size);
  binary.write('BIN', 4);
  return Buffer.concat([header, json, padding, binary, ...parts]);
}
