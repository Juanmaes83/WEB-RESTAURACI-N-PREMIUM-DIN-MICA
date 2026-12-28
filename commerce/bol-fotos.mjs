/* Monta tu bol (28/12/2026) — qué foto le toca a cada ingrediente. Puro, sin DOM.
   La foto es solo la imagen: el nombre, el precio y los alérgenos salen siempre de lo que escribió el local.
   · `pic` en una opción elige la foto a mano; `pic:'no'` la quita. Sin `pic`, se busca por el nombre.
   · Si no hay una foto que sea de verdad ese ingrediente, no se pone otra parecida: sale su nombre escrito.
   tipo: base (llena el bol) · monton (cae en su sitio) · salsa (se echa) · lluvia (se espolvorea). Ver docs/MONTA-TU-BOL.md */
export const DIR='assets/biblioteca/monta-tu-bol/';
const f=(tipo,es,en,busca,no,extra)=>({tipo,es,en,busca,no,...extra});
export const FOTOS={
  'arroz-integral':f('base','Arroz integral','Brown rice',/\b(arroz integral|brown rice)\b/),
  arroz:f('base','Arroz de sushi','Sushi rice',/\b(arroz|rice)\b/,/negro|black|salvaje|wild|coliflor|cauliflower|rojo|red|frito|fried/),
  quinoa:f('base','Quinoa','Quinoa',/\b(quinoa|quinua)\b/),
  mezclum:f('base','Mezclum de hojas','Mixed leaves',/\b(mezclum|mesclun|brotes|hojas verdes|ensalada verde|mixed leaves|greens)\b/),
  salmon:f('monton','Salmón','Salmon',/\bsalmon\b/,/ahumad|smoked|piel|skin/),
  atun:f('monton','Atún','Tuna',/\b(atun|tuna)\b/,/lata|conserva|tinned|canned/),
  pollo:f('monton','Pollo a la plancha','Grilled chicken',/\b(pollo|chicken)\b/,/crujiente|crispy|rebozad|frito|fried/),
  tofu:f('monton','Tofu dorado','Golden tofu',/\btofu\b/),
  langostino:f('monton','Langostinos','Prawns',/\b(langostinos?|gambas?|prawns?|shrimps?)\b/,/tempura|rebozad/),
  aguacate:f('monton','Aguacate','Avocado',/\b(aguacate|avocado)\b/),
  edamame:f('monton','Edamame','Edamame',/\bedamames?\b/),
  pepino:f('monton','Pepino','Cucumber',/\b(pepino|cucumber)\b/),
  mango:f('monton','Mango','Mango',/\bmango\b/),
  zanahoria:f('monton','Zanahoria','Carrot',/\b(zanahoria|carrot)s?\b/),
  rabano:f('monton','Rábano','Radish',/\b(rabanos?|rabanitos?|radish|radishes)\b/,/daikon|negro|encurtid|pickled/),
  maiz:f('monton','Maíz','Sweetcorn',/\b(maiz|sweetcorn|corn)\b/,/tostado|toasted|kikos/),
  'cebolla-morada':f('monton','Cebolla morada','Red onion',/\b(cebolla (morada|roja)|red onion)\b/,/encurtid|pickled/),
  wakame:f('monton','Wakame','Wakame',/\bwakame\b/),
  tomate:f('monton','Tomate cherry','Cherry tomato',/\b(tomates? cherry|cherry tomato(es)?|tomatitos?|cherrys?)\b/),
  'cebolla-crujiente':f('lluvia','Cebolla crujiente','Crispy onion',/\b(cebolla (crujiente|frita)|crispy onions?)\b/),
  sesamo:f('lluvia','Sésamo','Sesame',/\b(sesamo|sesame)\b/),
  cebollino:f('lluvia','Cebollino','Chives',/\b(cebollino|cebolleta|chives?|spring onions?)\b/),
  nori:f('lluvia','Nori','Nori',/\bnori\b/),
  soja:f('salsa','Soja','Soy sauce',/\b(soja|soy)\b/,/mayo/,{color:[34,14,8],fina:true}),
  'mayo-picante':f('salsa','Mayonesa picante','Spicy mayo',/\b(mayo(nesa)? (picante|de sriracha|sriracha)|(spicy|sriracha) mayo)\b/,null,{color:[232,138,72]}),
  'sesamo-tostado':f('salsa','Sésamo tostado','Toasted sesame',/\b(sesamo|sesame|goma)\b/,null,{color:[196,154,98]}),
  'aguacate-lima':f('salsa','Aguacate y lima','Avocado and lime',/\b(aguacate|avocado)\b/,null,{color:[152,180,78]}),
};
const limpio=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const SALSA=/\b(salsas?|sauces?|mayo|mayonesa|vinagreta|vinaigrette|alino|dressing|crema|soja|soy|aceite|oil|teriyaki|ponzu)\b/;
/* la foto que corresponde a un nombre, o null. `paso` es el nombre del paso: en «Salsa», «Sésamo» es una salsa */
export function adivina(label,paso=''){
  /* «Tofu con soja» es tofu: cuenta lo que va delante de «con» */
  const todo=limpio(label).trim(),n=todo.split(/ (?:con|with|en|in|sobre|on) /)[0],salsa=SALSA.test(n)||/\b(salsas?|sauces?)\b/.test(limpio(paso));
  for(const [id,x] of Object.entries(FOTOS))if((x.tipo==='salsa')===salsa&&x.busca.test(n)&&!x.no?.test(todo))return id;
  return null;
}
export const fotoDe=(o,paso='')=>o?.pic==='no'?null:Object.hasOwn(FOTOS,o?.pic||'')?o.pic:adivina(o?.label,paso);
/* ¿tiene sentido montarlo con las manos? hace falta una base o al menos tres ingredientes con foto */
export function cuenta(t){const l=(t?.steps||[]).flatMap(s=>s.options.map(o=>fotoDe(o,s.label)));return {todas:l.length,con:l.filter(Boolean).length,base:l.some(x=>FOTOS[x]?.tipo==='base')}}

/* dónde cae cada montón si no se elige sitio: en centímetros desde el centro del bol, repartidos */
const SITIOS=[[-3.2,-2.4],[3.7,.9],[-3.2,2.4],[2.4,-3.2],[.8,3.7],[.1,.1]];
export const RADIO=4.6;
export function sitio(puestos=[]){
  const d=p=>Math.min(99,...puestos.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])));
  return SITIOS.find(p=>d(p)>2.1)||[...SITIOS,...SITIOS.map(([x,y])=>[-x*.8,-y*.8])].sort((a,b)=>d(b)-d(a))[0];
}
export const dentro=([x,y])=>{const r=Math.hypot(x,y);return r<=RADIO?[x,y]:[x/r*RADIO,y/r*RADIO]};
