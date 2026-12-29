'use strict';
const CATEGORIES = [
 ['anime','Anime y manga','✦'], ['futbol','Fútbol','⚽'],
 ['lectura','Libros y escritores','▤'], ['fitness','Gym y fitness','↗'],
 ['ciencia','Ciencia y espacio','⚛'], ['cine','Cine','▶'],
 ['animales','Animales y naturaleza','❀'], ['motores','Motos y carros','⚙'],
 ['gaming','Videojuegos','✚'], ['musica','Música','♫'],
 ['vida','Gustos y estilo de vida','♡'], ['profesiones','Profesiones y estudio','✎'],
 ['creativos','Diseños creativos','✳']
].map(([id,name,icon])=>({id,name,icon}));
function categoryForPack(value) {
 const code=Number(value);
 if(!Number.isInteger(code)||code<1000||code>1099)return 'creativos';
 if(code===1006)return 'gaming';
 if(code<=1009)return 'anime';
 if(code<=1019 || code===1067 || (code>=1070&&code<=1079))return 'futbol';
 if(code<=1024 || (code>=1040&&code<=1049))return 'lectura';
 if(code<=1029)return 'fitness';
 if(code<=1039 || code===1089)return 'ciencia';
 if(code<=1059)return 'cine';
 if([1061,1062,1080,1081].includes(code))return 'animales';
 if([1060,1082,1083].includes(code))return 'motores';
 if(code===1063)return 'gaming';
 if([1064,1068].includes(code))return 'musica';
 if(code===1069 || code===1087 || code>=1090)return 'profesiones';
 return 'vida';
}
function productCategory(product) {
 if(CATEGORIES.some(c=>c.id===product.category))return product.category;
 const pack=String(product.packCode||product.id||'').match(/^([0-9]{7})(?:-|$)/);
 return pack?categoryForPack(pack[1]):'creativos';
}
if(typeof module!=='undefined')module.exports={CATEGORIES,categoryForPack,productCategory};
