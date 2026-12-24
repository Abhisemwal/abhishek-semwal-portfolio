// Turns content/content.json and src/ into a plain static site in dist/.
// No dependencies: Node 18 or newer is all it needs.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { page } from '../src/page.mjs';
import { avatar } from './avatar.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const read = (file) => readFile(path.join(root, file), 'utf8');
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

export async function build(render = page) {
  const [json, css, js, stage, model, punches] = await Promise.all([
    read('content/content.json'),
    read('src/styles.css'),
    read('src/main.js'),
    read('src/stage.js'),
    avatar(),
    read('src/punches.js'),
  ]);
  const content = JSON.parse(json);
  // The hash makes browsers fetch a file again only when it has changed.
  const files = {
    css: `styles.css?v=${hash(css)}`, js: `main.js?v=${hash(js)}`,
    stage: `stage.js?v=${hash(stage + punches)}`, model: `qa.glb?v=${hash(model)}`,
  };

  await mkdir(dist, { recursive: true });
  await cp(path.join(root, 'public'), dist, {
    recursive: true,
    filter: (file) => !['.DS_Store', 'avatars','portrait-640.webp','portrait-1254.webp','share.png'].includes(path.basename(file)),
  });
  await Promise.all([
    writeFile(path.join(dist, 'index.html'), render(content, files)),
    writeFile(path.join(dist, 'styles.css'), css),
    writeFile(path.join(dist, 'main.js'), js),
    writeFile(path.join(dist, 'stage.js'), stage.replace('./punches.js', `./punches.js?v=${hash(punches)}`)),
    writeFile(path.join(dist, 'punches.js'), punches),
    writeFile(path.join(dist, 'qa.glb'), model),
  ]);
  return dist;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await build();
  console.log('Built the site into dist/');
}
