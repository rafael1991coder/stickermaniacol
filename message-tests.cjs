const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const fields={
 '#customer-name':{value:'Cliente de prueba'},'#customer-contact':{value:'0000000000'},
 '#customer-city':{value:'Ciudad de prueba'},'#customer-department':{value:'Departamento de prueba'},
 '#customer-carrier':{value:'Envía'},'#order-notes':{value:'Nota privada de prueba'}
};
const stored=[];
const context=vm.createContext({StickerQuote:require('./quote-engine.js'),Intl,console,setTimeout,clearTimeout,document:{querySelector:s=>fields[s]},localStorage:{setItem:(key,value)=>stored.push([key,value])}});
const source=fs.readFileSync(path.join(__dirname,'app.js'),'utf8').replace(/^init\(\);\s*$/m,'');
vm.runInContext(source,context);
const message=vm.runInContext(`products=[{id:'0001000-01',name:'Diseño de prueba',aspectRatio:1}];cart=[{id:'0001000-01',material:'papel',aspectRatio:1,requestedWidth:9.5,requestedHeight:9.5,quantity:2}];currentQuote=StickerQuote.quote(cart);checkoutMessage();`,context);
for(const text of ['Cliente de prueba','0001000-01','9,5 × 9,5 cm','2 unidades','Precio unitario:','Subtotal estimado:','TOTAL ESTIMADO DE STICKERS:','Ciudad de prueba','Envía','transferencia','Nota privada de prueba','Las dimensiones y el precio son aproximados'])assert(message.includes(text),text);
assert(/3\.000/.test(message));assert(/6\.000/.test(message));
assert(!/35%|margen|costoPapel|coste interno|hojas|A4/i.test(message));
vm.runInContext('saveCart()',context);
assert.equal(stored.length,1);
for(const value of Object.values(fields).map(f=>f.value))assert(!stored[0][1].includes(value),'No persistir información personal o notas.');
console.log('OK: resumen completo por WhatsApp y carrito sin datos personales.');
