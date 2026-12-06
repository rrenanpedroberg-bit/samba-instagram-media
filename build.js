const fs = require('fs');
let w = fs.readFileSync('src/worker.js', 'utf8');
const p = fs.readFileSync('src/page.html', 'utf8'), c = fs.readFileSync('src/compras.html', 'utf8');
const cat = fs.readFileSync('src/compras.js', 'utf8').replace('export const CATALOGO', 'const CATALOGO');
w = w.replace("import PAGE from './page.html';", () => 'const PAGE = ' + JSON.stringify(p) + ';')
     .replace("import COMPRAS from './compras.html';", () => 'const COMPRAS = ' + JSON.stringify(c) + ';')
     .replace("import { CATALOGO } from './compras.js';", () => cat);
if (/^import /m.test(w)) throw new Error('import sobrando');
fs.writeFileSync('dist/single.js', w); fs.writeFileSync('/tmp/single.mjs', w); console.log(w.length);
