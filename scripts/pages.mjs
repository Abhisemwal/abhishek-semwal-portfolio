import './check.mjs';
import { cp, writeFile } from 'node:fs/promises';
const docs = new URL('../docs/', import.meta.url);
await cp(new URL('../dist/', import.meta.url), docs, {recursive:true});
await writeFile(new URL('.nojekyll', docs), '');
await writeFile(new URL('CNAME', docs), 'abhisheksemwal.me\n');
