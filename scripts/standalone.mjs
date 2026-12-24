// Optional double-clickable local preview. The hosted build stays in dist/.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { build } from './build.mjs';

const dist = await build();
const read = file => readFileSync(path.join(dist, file));
const source = file => read(file).toString('utf8');
const mime = {
  '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp',
  '.png': 'image/png', '.woff2': 'font/woff2', '.pdf': 'application/pdf'
};
const uri = file => `data:${mime[path.extname(file)]};base64,${read(file).toString('base64')}`;
const moduleUrl = text => 'data:text/javascript;base64,' + Buffer.from(text).toString('base64');
const three = file => source('vendor/three/' + file);
const imports = {
  'qa-punches': moduleUrl(source('punches.js')),
  three: moduleUrl(three('three.module.min.js').replaceAll('./three.core.min.js', 'three-core')),
  'three-core': moduleUrl(three('three.core.min.js')),
  'qa-loader': moduleUrl(three('loaders/GLTFLoader.js').replace('../utils/BufferGeometryUtils.js', 'three-utils')),
  'three-utils': moduleUrl(three('utils/BufferGeometryUtils.js'))
};

const css = source('styles.css').replace(/url\("([^"]+)"\)/g, (_, file) => `url("${uri(file)}")`);
const stage = source('stage.js').replace('./vendor/three/loaders/GLTFLoader.js', 'qa-loader')
  .replace(/\.\/punches\.js\?v=\w+/, 'qa-punches');
const credits = ['vendor/three/LICENSE','fonts/OFL.txt','fonts/marker/LICENSE'].map(source).join('\n');
const html = source('index.html')
  .replace(/<meta property="og:image[^>]+>\n/g, '')
  .replace(/<link rel="preload"[^>]+>\n/g, '')
  .replace(/(href|src|data-poster|data-model)="([^"?]+\.(?:webp|png|svg|pdf|glb))(?:\?[^"]+)?"/g,
    (_, attr, file) => `${attr}="${uri(file)}"`)
  .replace(/ download>/g, ' download="Abhishek_Semwal_Resume.pdf">')
  .replace(/<script type="importmap">.*?<\/script>/, () => `<script type="importmap">${JSON.stringify({imports})}</script>`)
  .replace(/<link rel="stylesheet"[^>]+>/, () => `<style>${css}</style>`)
  .replace(/<script type="module" src="stage.js[^"]*"><\/script>/, () => `<script type="module">${stage}</script>`)
  .replace(/<script type="module" src="main.js[^"]*"><\/script>/, () => `<script type="module">${source('main.js')}</script>`)
  .replace('</html>', () => `<!--\n${credits.replaceAll('--','–')}\n-->\n</html>`);
const output = path.resolve(dist, '..', 'Abhishek-Portfolio.html');
writeFileSync(output, html);
console.log('Saved', output);

