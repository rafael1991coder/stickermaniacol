(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./pricing-config.js'));else root.StickerQuote=factory(root.StickerPricingConfig);})(typeof globalThis!=='undefined'?globalThis:this,function(config){
 'use strict';
 const CONFIG=config;
 if(!CONFIG||!(CONFIG.margin>=0&&CONFIG.margin<1)||CONFIG.round<=0)throw Error('Revisa la configuración de precios.');
 const MATERIALS=CONFIG.materials;
 const U=1000, EPS=1e-7;
 function decimal(value){
  const s=String(value??'').trim();
  if(!/^\d+(?:[.,]\d+)?$/.test(s))throw Error('Escribe una medida positiva en centímetros, por ejemplo 5 o 5,5.');
  const n=Number(s.replace(',','.'));if(!Number.isFinite(n)||n<=0)throw Error('Las medidas deben ser mayores que cero.');return n;
 }
 function quantity(value){const s=String(value??'').trim();if(!/^\d+$/.test(s))throw Error('La cantidad debe ser un número entero positivo.');const n=Number(s);if(!Number.isSafeInteger(n)||n<1||n>CONFIG.maxUnits)throw Error(`Elige entre 1 y ${CONFIG.maxUnits} unidades por cotización.`);return n;}
 function dimensions(ratio,width,height){
  const w=decimal(width),h=decimal(height),r=Number(ratio);
  if(!Number.isFinite(r)||r<=0)throw Error('Este diseño todavía no tiene medidas verificadas.');
  const actualWidth=Math.min(w,h*r),actualHeight=actualWidth/r;
  if(!((actualWidth<=CONFIG.width+EPS&&actualHeight<=CONFIG.height+EPS)||(actualHeight<=CONFIG.width+EPS&&actualWidth<=CONFIG.height+EPS)))throw Error('El diseño a esa medida supera el área imprimible A4 de 20 × 28,7 cm, incluso girándolo. Reduce el ancho o el alto.');
  return {requestedWidth:w,requestedHeight:h,width:actualWidth,height:actualHeight};
 }
 function normalize(row){
  if(!row||typeof row.id!=='string'||!row.id||!MATERIALS[row.material])throw Error('Selecciona un sticker y un material válido.');
  return {...dimensions(row.aspectRatio,row.requestedWidth,row.requestedHeight),id:row.id,material:row.material,quantity:quantity(row.quantity),aspectRatio:Number(row.aspectRatio)};
 }
 const key=r=>JSON.stringify([r.id,r.material,r.requestedWidth,r.requestedHeight,r.aspectRatio]);
 function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
 function split(free,used){
  let next=[];
  for(const f of free){if(!intersects(f,used)){next.push(f);continue;}
   if(used.x>f.x)next.push({x:f.x,y:f.y,w:used.x-f.x,h:f.h});
   if(used.x+used.w<f.x+f.w)next.push({x:used.x+used.w,y:f.y,w:f.x+f.w-used.x-used.w,h:f.h});
   if(used.y>f.y)next.push({x:f.x,y:f.y,w:f.w,h:used.y-f.y});
   if(used.y+used.h<f.y+f.h)next.push({x:f.x,y:used.y+used.h,w:f.w,h:f.y+f.h-used.y-used.h});
  }
  return next.filter((a,i)=>a.w>0&&a.h>0&&!next.some((b,j)=>i!==j&&b.x<=a.x&&b.y<=a.y&&b.x+b.w>=a.x+a.w&&b.y+b.h>=a.y+a.h&&(b.w*b.h>a.w*a.h||j<i)));
 }
 function layout(rows,material,previous){
  const gap=Math.round(CONFIG.gap*U),W=Math.round(CONFIG.width*U)+gap,H=Math.round(CONFIG.height*U)+gap;
  const group=rows.filter(r=>r.material===material), units=[];
  for(const r of group)for(let n=0;n<r.quantity;n++)units.push({token:key(r)+'#'+n,lineKey:key(r),w:Math.ceil(r.width*U-EPS)+gap,h:Math.ceil(r.height*U-EPS)+gap});
  if(!units.length)return {sheets:0,placements:[]};
  const expected=new Map(units.map(u=>[u.token,u]));
  const old=previous?.materials?.[material]?.placements;
  let pages=[],placements=[];
  // Las unidades ya ubicadas permanecen en su sitio al añadir otras.
  if(Array.isArray(old)&&old.length<=units.length&&old.every(p=>expected.has(p.token))){
   let valid=true;
   for(const p of old){const u=expected.get(p.token);if(!Number.isInteger(p.page)||p.page<0||p.page>=old.length||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||!((p.w===u.w&&p.h===u.h)||(p.w===u.h&&p.h===u.w))||p.x+p.w>W||p.y+p.h>H||placements.some(a=>a.token===p.token||(a.page===p.page&&intersects(a,p)))){valid=false;break;}
    while(pages.length<=p.page)pages.push([{x:0,y:0,w:W,h:H}]);pages[p.page]=split(pages[p.page],p);placements.push({...p});
   }
   if(!valid){pages=[];placements=[];}
  }
  const used=new Set(placements.map(p=>p.token));
  const pending=units.filter(u=>!used.has(u.token)).sort((a,b)=>Math.max(b.w,b.h)-Math.max(a.w,a.h)||b.w*b.h-a.w*a.h||a.token.localeCompare(b.token));
  for(const u of pending){let best=null;
   for(let page=0;page<pages.length;page++)for(const f of pages[page])for(const [w,h] of [[u.w,u.h],[u.h,u.w]]){
    if(w<=f.w&&h<=f.h){const score=[Math.min(f.w-w,f.h-h),Math.max(f.w-w,f.h-h),page,f.y,f.x];if(!best||score.some((v,i)=>v!==best.score[i]&&score.slice(0,i).every((x,j)=>x===best.score[j])&&v<best.score[i]))best={page,x:f.x,y:f.y,w,h,score};}
   }
   if(!best){const [w,h]=u.w<=W&&u.h<=H?[u.w,u.h]:[u.h,u.w];if(w>W||h>H)throw Error('El diseño no cabe en A4.');best={page:pages.length,x:0,y:0,w,h};pages.push([{x:0,y:0,w:W,h:H}]);}
   const p={token:u.token,lineKey:u.lineKey,page:best.page,x:best.x,y:best.y,w:best.w,h:best.h};pages[p.page]=split(pages[p.page],p);placements.push(p);
  }
  return {sheets:pages.length,placements,free:pages,reused:!!old&&old.length>0&&old.every(p=>placements.some(q=>q.token===p.token&&q.page===p.page&&q.x===p.x&&q.y===p.y))};
 }

 const capacityCache=new Map();
 const roundUp=n=>Math.ceil((n-EPS)/CONFIG.round)*CONFIG.round;
 function bestPlacement(pages,w,h,mode=0){let best=null;
  for(let page=0;page<pages.length;page++)for(const f of pages[page])for(const [pw,ph] of [[w,h],[h,w]]){
   if(pw>f.w||ph>f.h)continue;
   const score=mode===0?[Math.min(f.w-pw,f.h-ph),Math.max(f.w-pw,f.h-ph),f.y,f.x]:mode===1?[f.y+ph,f.x,Math.min(f.w-pw,f.h-ph),0]:[f.w*f.h-pw*ph,Math.min(f.w-pw,f.h-ph),f.y,f.x];
   if(!best||score.some((v,i)=>v!==best.score[i]&&score.slice(0,i).every((x,j)=>x===best.score[j])&&v<best.score[i]))best={page,x:f.x,y:f.y,w:pw,h:ph,score};
  }return best;
 }
 function capacity(width,height){
  const gap=Math.round(CONFIG.gap*U),W=Math.round(CONFIG.width*U)+gap,H=Math.round(CONFIG.height*U)+gap,w=Math.ceil(width*U-EPS)+gap,h=Math.ceil(height*U-EPS)+gap;
  const cacheKey=[w,h].sort((a,b)=>a-b).join(':');if(capacityCache.has(cacheKey))return capacityCache.get(cacheKey);
  let best=0;
  for(let mode=0;mode<3;mode++){let free=[{x:0,y:0,w:W,h:H}],count=0;
   while(count<CONFIG.capacityScanLimit){const p=bestPlacement([free],w,h,mode);if(!p)break;free=split(free,p);count++;}best=Math.max(best,count);
  }
  if(!best)throw Error('El diseño no cabe en A4.');capacityCache.set(cacheKey,best);return best;
 }
 function unionArea(rectangles){
  const xs=[...new Set(rectangles.flatMap(r=>[r.x,r.x+r.w]))].sort((a,b)=>a-b);let area=0;
  for(let i=1;i<xs.length;i++){const left=xs[i-1],right=xs[i],ys=rectangles.filter(r=>r.x<right&&r.x+r.w>left).map(r=>[r.y,r.y+r.h]).sort((a,b)=>a[0]-b[0]);let length=0,start=0,end=0;
   for(const [a,b] of ys){if(a>end){length+=end-start;start=a;end=b;}else end=Math.max(end,b);}length+=end-start;area+=(right-left)*length;
  }return area;
 }
 function sheetUsage(free){
  const gap=Math.round(CONFIG.gap*U),W=Math.round(CONFIG.width*U),H=Math.round(CONFIG.height*U),sw=Math.round(CONFIG.scrapWidth*U),sh=Math.round(CONFIG.scrapHeight*U);
  if(free.length>CONFIG.maxRecoveryRectangles)return {fraction:1,full:true,conservative:true,recoverableArea:0};
  const usable=free.filter(f=>(f.w>=sw+gap&&f.h>=sh+gap)||(f.w>=sh+gap&&f.h>=sw+gap)).map(f=>({x:f.x,y:f.y,w:Math.max(0,Math.min(W,f.x+f.w-gap)-f.x),h:Math.max(0,Math.min(H,f.y+f.h-gap)-f.y)})).filter(r=>r.w>=Math.min(sw,sh)&&r.h>=Math.min(sw,sh));
  const recovered=unionArea(usable),fraction=Math.max(0,Math.min(1,1-recovered/(W*H)));
  return {fraction,full:!usable.length,conservative:false,recoverableArea:recovered/(U*U)};
 }
 function quote(input,previous=null){
  if(!Array.isArray(input))throw Error('La bolsa debe ser una lista.');
  let rows=input.map(normalize);const merged=new Map();for(const r of rows){const k=key(r);if(merged.has(k))merged.get(k).quantity+=r.quantity;else merged.set(k,{...r,key:k});}rows=[...merged.values()];
  const units=rows.reduce((a,r)=>a+r.quantity,0);if(units>CONFIG.maxUnits)throw Error('La cotización admite hasta '+CONFIG.maxUnits+' unidades. Solicita cantidades mayores por WhatsApp.');
  for(const r of rows){const m=MATERIALS[r.material];r.yield=capacity(r.width,r.height);r.commercialUnit=roundUp(Math.max(m.minimum??CONFIG.minimum,m.commercialSheet/r.yield));r.marginUnit=((m.sheet+CONFIG.ink)/r.yield+CONFIG.cut)/(1-CONFIG.margin);r.baseUnitPrice=roundUp(Math.max(m.minimum??CONFIG.minimum,r.commercialUnit,r.marginUnit));}
  const materials={};let cost=0;
  for(const [id,m] of Object.entries(MATERIALS)){
   const plan=layout(rows,id,previous),group=rows.filter(r=>r.material===id),count=group.reduce((a,r)=>a+r.quantity,0),usage=(plan.free||[]).map(sheetUsage);
   const chargedSheets=usage.reduce((a,p)=>a+p.fraction,0),paperCost=chargedSheets*m.sheet,inkCost=chargedSheets*CONFIG.ink,cutCost=count*CONFIG.cut,imputedCost=paperCost+inkCost+cutCost;
   const baseTotal=group.reduce((a,r)=>a+r.baseUnitPrice*r.quantity,0),commercialFloor=chargedSheets*m.commercialSheet;
   let required=roundUp(Math.max(baseTotal,count*(m.minimum??CONFIG.minimum),commercialFloor,imputedCost/(1-CONFIG.margin)));
   if(plan.reused&&previous?.pricingVersion===CONFIG.version){const oldTotal=previous.materials?.[id]?.subtotal;if(Number.isSafeInteger(oldTotal)&&oldTotal>=0)required=Math.max(required,oldTotal);}
   const multiplier=baseTotal?required/baseTotal:1;
   for(const r of group){r.unitPrice=roundUp(Math.max(r.baseUnitPrice,r.baseUnitPrice*multiplier));r.subtotal=r.unitPrice*r.quantity;r.materialAdjustment=(r.unitPrice-r.baseUnitPrice)*r.quantity;}
   const subtotal=group.reduce((a,r)=>a+r.subtotal,0);
   materials[id]={...plan,quantity:count,usage,chargedSheets,fullSheets:usage.filter(p=>p.full).length,partialSheets:usage.filter(p=>!p.full).length,paperCost,inkCost,cutCost,cost:imputedCost,commercialFloor,baseTotal,subtotal,materialAdjustment:subtotal-baseTotal};cost+=imputedCost;
  }
  const total=rows.reduce((a,r)=>a+r.subtotal,0);
  return {pricingVersion:CONFIG.version,rows,materials,units,cost,total,sheets:Object.values(materials).reduce((a,g)=>a+g.sheets,0),method:'Estimación geométrica con giro de 90° y separación de '+CONFIG.gap+' cm; no garantiza el acomodo óptimo.'};
 }

 return {CONFIG,MATERIALS,decimal,quantity,dimensions,normalize,key,quote,capacity,sheetUsage,unionArea};
});
