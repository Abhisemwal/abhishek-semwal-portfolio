import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from './build.mjs';

const dist = await build();
const load = file => readFile(path.join(dist,file));
const html = (await load('index.html')).toString();
const content = JSON.parse(await readFile(new URL('../content/content.json', import.meta.url), 'utf8'));
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(ids.length,new Set(ids).size,'duplicate HTML ID');
for(const [,url] of html.matchAll(/(?:src|href|data-model|data-poster)="([^"]+)"/g)) {
  if(url.startsWith('#')) assert(ids.includes(url.slice(1)), 'Missing target ' + url);
  else if(!url.includes(':')) assert((await load(url.split('?')[0])).length > 0, 'Empty file ' + url);
}
for(const [,url] of (await load('styles.css')).toString().matchAll(/url\("([^"]+)"\)/g)) await load(url);
for(const file of ['three.module.min.js','three.core.min.js','loaders/GLTFLoader.js','utils/BufferGeometryUtils.js']) {
  await load('vendor/three/'+file);
}
assert.doesNotMatch(html.slice(html.indexOf('class="story"'),html.indexOf('class="stats"')), /<button\b/);
assert(!html.includes('undefined'));
assert((await load(content.person.resume)).toString('ascii',0,5)==='%PDF-');
const model=await load('qa.glb');
assert.equal(model.toString('ascii',0,4),'glTF');
assert.equal(model.readUInt32LE(8),model.length);
const end=20+model.readUInt32LE(12);
const doc=JSON.parse(model.subarray(20,end));
assert.equal(doc.buffers[0].byteLength,model.length-end-8);
for(const view of doc.bufferViews) {
  assert((view.byteOffset||0)+view.byteLength <= doc.buffers[0].byteLength);
}
assert.deepEqual(doc.animations.map(clip=>clip.name),content.hero.scenes.map(scene=>scene.clip));
for(const [index,clip] of doc.animations.entries()) {
  const scene=content.hero.scenes[index];
  const duration=Math.max(...clip.samplers.map(s=>doc.accessors[s.input].max[0]));
  const beats=scene.targets?.map(t=>t.beat) ?? scene.beats;
  assert(scene.pose>=0 && scene.pose<duration);
  beats.forEach((beat,i)=>assert(beat>(beats[i-1]||0) && beat<duration));
  for(const s of clip.samplers) assert.equal(doc.accessors[s.input].count,doc.accessors[s.output].count);
}
const first = content.hero.scenes[0];
for (const t of [...first.targets,...first.alternates]) assert(ids.includes(t.id) && t.prompt && t.caption);
assert(html.includes('href="tel:+91'+content.person.phone+'"'));
assert.equal(html.match(/\sdownload>/g).length, 3);
assert(html.includes('src="images/abhishek-semwal.png"'));
for (const item of content.services.items) assert(html.includes('<option>'+item.name+'</option>'));
for(const hand of ['LeftHandMiddle1','RightHandMiddle1']) assert(doc.nodes.some(n=>n.name===hand));
for(const [i,bug] of content.demo.bugs.entries()) assert(bug.fixed && html.includes(`data-item="${i}"`));
console.log('Verified local assets, links, résumé, five clips, impact cues and shop test mappings.');

