(function(root){
 'use strict';
 const config={
  version:'commercial-2026-12-v2',currency:'COP',
  sheetWidth:21,sheetHeight:29.7,width:20,height:28.7,gap:0.2,
  ink:800,cut:500,margin:0.35,minimum:3000,round:100,
  scrapWidth:5,scrapHeight:5,maxUnits:2000,capacityScanLimit:5000,
  maxRecoveryRectangles:400,
  materials:{
   papel:{name:'Adhesivo normal · no resistente al agua',sheet:500,minimum:3000,commercialSheet:8000},
   resistente:{name:'Adhesivo resistente al agua',sheet:2000,minimum:4000,commercialSheet:12000},
   holografico:{name:'Holográfico',sheet:2000,minimum:4000,commercialSheet:12000}
  }
 };
 if(typeof module==='object'&&module.exports)module.exports=config;else root.StickerPricingConfig=config;
})(typeof globalThis!=='undefined'?globalThis:this);
