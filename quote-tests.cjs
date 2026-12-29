const assert=require('node:assert/strict'),Q=require('./quote-engine.js');
const row=(quantity=1,material='papel',width=5,height=5,aspectRatio=width/height,id='test')=>({id,quantity,material,requestedWidth:width,requestedHeight:height,aspectRatio});
for(const material of Object.keys(Q.MATERIALS)){
 const minimum=material==='papel'?3000:4000;
 assert.equal(Q.quote([row(1,material)]).total,minimum);
 assert.equal(Q.quote([row(2,material,9.5,9.5)]).total,minimum*2);
 assert.equal(Q.quote([row(4,material,9.5,9.5)]).total,minimum*4);
 for(const n of [1,2,3,10])assert(Q.quote([row(n,material)]).total>=minimum*n);
 for(const [width,height,yieldCount,normal,premium] of [[20,9.3,3,3000,4000],[20,14,2,4000,6000],[20,24,1,8000,12000]]){
  assert.equal(Q.capacity(width,height),yieldCount);
  assert.equal(Q.quote([row(1,material,width,height)]).rows[0].unitPrice,material==='papel'?normal:premium);
 }
}
assert.equal(Q.capacity(9.5,9.5),4);
assert.equal(Q.capacity(11.8,8),5,'Debe combinar orientaciones en una misma A4.');
assert.equal(Q.capacity(28,4),4,'Pieza alargada que solo cabe girada.');
assert.equal(Q.decimal('5,5'),5.5);
for(const n of ['0','-2','Infinity','NaN','','2e3','1,2,3'])assert.throws(()=>Q.decimal(n));
for(const n of [0,-1,1.5,'2.5',Infinity,2001])assert.throws(()=>Q.quantity(n));
assert.deepEqual(Q.dimensions(2,5,5),{requestedWidth:5,requestedHeight:5,width:5,height:2.5});
assert.equal(Q.quote([row(1,'papel',20,28.7)]).sheets,1);
assert.equal(Q.quote([row(1,'papel',28.7,20)]).sheets,1);
assert.throws(()=>Q.quote([row(1,'papel',21,29.7)]));
assert.equal(Q.quote([row(2,'papel',20,28.7)]).sheets,2);
assert.equal(Q.quote([row(2,'papel',10,28.7)]).sheets,2,'Dos piezas de ancho 10 no caben con 2 mm de separación.');
assert.equal(Q.quote([row(2,'papel',9.9,28.7)]).sheets,1);
assert.equal(Q.quote([row(1)]).materials.papel.fullSheets,0,'Un sticker pequeño conserva sobrante aprovechable.');
const strip=Q.quote([row(2,'papel',20,14)]);
assert.equal(strip.materials.papel.fullSheets,1,'Una franja menor de 5 cm no es un sobrante aprovechable.');
assert.equal(strip.materials.papel.chargedSheets,1);
assert.equal(Q.unionArea([{x:0,y:0,w:10,h:10},{x:5,y:0,w:10,h:10}]),150,'Las áreas solapadas de sobrantes no se cuentan dos veces.');
const mixed=Q.quote([row(10,'papel'),row(3,'holografico'),row(7,'resistente')]);
assert.equal(mixed.sheets,3);
function verify(plan){
 assert.equal(plan.rows.reduce((a,r)=>a+r.subtotal,0),plan.total);
 assert.equal(Object.values(plan.materials).reduce((a,r)=>a+r.subtotal,0),plan.total);
 for(const r of plan.rows){assert(r.unitPrice>=Q.MATERIALS[r.material].minimum);assert.equal(r.unitPrice%100,0);assert.equal(r.subtotal,r.unitPrice*r.quantity);}
 for(const [id,g] of Object.entries(plan.materials)){
  assert(g.subtotal+1e-6>=g.cost/(1-Q.CONFIG.margin),'Debe cubrir el margen mínimo.');
  assert(g.subtotal+1e-6>=g.fullSheets*Q.MATERIALS[id].commercialSheet,'Debe cubrir cada hoja completa consumida.');
  assert(g.chargedSheets<=g.sheets+1e-7);assert(g.chargedSheets>=g.fullSheets);
  assert(Math.abs(g.paperCost-g.chargedSheets*Q.MATERIALS[id].sheet)<1e-6);
  assert(Math.abs(g.inkCost-g.chargedSheets*Q.CONFIG.ink)<1e-6,'No duplicar la impresión.');
  for(let i=0;i<g.placements.length;i++){const p=g.placements[i];assert(p.x>=0&&p.y>=0);assert(p.x+p.w<=20200&&p.y+p.h<=28900);for(const b of g.placements.slice(i+1))if(p.page===b.page)assert(!(p.x<b.x+b.w&&p.x+p.w>b.x&&p.y<b.y+b.h&&p.y+p.h>b.y),'Solapamiento o separación inválida');}
 }
}
verify(mixed);verify(strip);
let prior=null;
for(let n=1;n<=80;n++){const next=Q.quote([row(n,'papel',6.3,4.1),row(9,'papel',8.7,3.2,8.7/3.2,'other')],prior);verify(next);if(prior){assert(next.total>=prior.total);assert(next.sheets>=prior.sheets);for(const p of prior.materials.papel.placements)assert.deepEqual(next.materials.papel.placements.find(q=>q.token===p.token),p);}prior=next;}
verify(Q.quote([row(6,'papel',9.9,14.2,9.9/14.2,'a'),row(4,'papel',9.9,14.2,9.9/14.2,'b'),row(2,'holografico',20,14)]));
assert.equal(Q.quote([row(2000)]).total>=6000000,true);
assert.equal(Q.quote([]).total,0);
console.log('OK: mínimos por unidad, tarifas de 1/2/3/4 piezas, margen, desperdicio, sobrantes, giros, materiales y monotonicidad.');
