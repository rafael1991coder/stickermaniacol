require('./quote-tests.cjs');
require('./message-tests.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {CATEGORIES,productCategory}=require('./categories.js');
const products=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog.json'),'utf8'));
assert(products.length>100,'Debe haber stickers individuales, no ejemplos o una imagen por pack.');
assert.equal(new Set(products.map(p=>p.id)).size,products.length);
const packs=JSON.parse(fs.readFileSync(path.join(__dirname,'pack-themes.json'),'utf8'));
assert.equal(new Set(packs.map(p=>p.packCode)).size,packs.length);
assert.deepEqual(new Set(products.map(p=>p.packCode)),new Set(packs.map(p=>p.packCode)));
for(const p of products){assert(/^\d{7}-\d{2,3}$/.test(p.id));assert(p.id.startsWith(p.packCode+'-'));assert(/^assets\/stickers\/[0-9-]+\.webp$/.test(p.image));assert(fs.existsSync(path.join(__dirname,p.image)),p.image);assert(p.sourceWidth>0&&p.sourceHeight>0);assert(Math.abs(p.aspectRatio-p.sourceWidth/p.sourceHeight)<1e-9);assert(p.previewWidth<=480&&p.previewHeight<=480);assert(CATEGORIES.some(c=>c.id===productCategory(p)));assert(!p.demo);assert(!p.composition,'Excluir composiciones no separables.');}
assert(!JSON.stringify(products).includes('B:\\'));
assert(!JSON.stringify(products).includes('.pdf'));
const files=fs.readdirSync(path.join(__dirname,'assets','stickers'));
assert.equal(files.length,products.length,'No deben quedar previews huérfanas.');
assert(files.every(f=>f.endsWith('.webp')));
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const src of [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]).filter(s=>!s.includes('://')))assert(fs.existsSync(path.join(__dirname,src.split('?')[0])),src);
console.log(`OK: ${products.length} stickers individuales, ${packs.length} packs, categorías, proporciones y archivos públicos.`);
