/* Juegos con tu carta (EX01–EX12, 30/12/2026): qué juegos puede ofrecer un local con SU carta, y con qué datos. Puro: sin red ni DOM.
   Lo usan el servidor (carta publicada) y el Studio (borrador), para que digan lo mismo. Los juegos son de Codex y viven en labs/.
   Nunca sale un plato agotado, sin nombre o repetido. Los alérgenos son el texto de la ficha; si no hay texto, «pregunta al equipo»: nunca «ninguno».
   Guarda en `modules.experiencias`: {on:[ids], etiquetas:{plato:[...]}, prediccion:plato, caso:{caso,dishId,confirmado}, grupos:[4 categorías]}. Ver docs/JUEGOS-CON-TU-CARTA.md */
import {revisarCarta} from '../labs/comun/conexion.mjs';

/* id · código de Codex · nombre · frase · mínimo de platos · tope por partida · cuántos grupos pide */
export const JUEGOS=Object.freeze([
  ['chef','EX01','El chef te lee la mente','Piensa en un plato. El chef lo adivina.',8,21,0],
  ['oraculo','EX02','El oráculo','Elige una carta y te toca un plato de la casa.',4,12,0],
  ['numero','EX03','El número imposible','Piensa tres cifras. El chef ya sabía el resultado.',1,Infinity,0],
  ['cuadrado','EX04','El cuadrado mágico','Di un año o tu mesa y todas las filas suman eso.',0,Infinity,0],
  ['ideal','EX05','Tu plato ideal','Tres preguntas y tres platos para ti.',6,Infinity,0],
  ['detective','EX07','El ingrediente secreto','Tres pistas para descubrir qué lleva un plato.',1,Infinity,0],
  ['menu-oraculo','EX02','Tu menú sorpresa','Tres montones, tres cartas y sale tu menú.',3,Infinity,3],
  ['menu-numero','EX03','Tu número es tu menú','Tres cifras cualesquiera deciden qué comes.',3,Infinity,3],
  ['menu-cuadrado','EX04','Diez menús en un cuadrado','Dieciséis platos. Cada línea es un menú.',16,Infinity,4],
  /* no usa la carta: usa la marca. Sin el nombre del local no hay portada, y nunca se inventa */
  ['portada','EX13','La portada de tu noche','Pon una foto de tu mesa y llévate vuestra portada.',0,Infinity,0]
].map(([id,ex,nombre,frase,min,tope,grupos])=>Object.freeze({id,ex,nombre,frase,min,tope,grupos})));
export const PARES=Object.freeze([['salty','sweet'],['hot','cold'],['light','rich']].map(Object.freeze));
export const CASOS=Object.freeze([['ajo','Ajo'],['limon','Limón'],['azafran','Azafrán'],['tomate','Tomate'],['aceite','Aceite de oliva'],['chocolate','Chocolate']].map(Object.freeze));
const IDS=new Set(JUEGOS.map(j=>j.id)),TAGS=new Set(PARES.flat()),txt=(v,n=160)=>typeof v==='string'?v.trim().slice(0,n):'',obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};

/* lo guardado, saneado: lo desconocido se ignora */
export function ajustes(raw){
  const s=obj(raw),c=obj(s.caso);
  return {on:[...new Set((Array.isArray(s.on)?s.on:[]).filter(k=>IDS.has(k)))],
    etiquetas:Object.fromEntries(Object.entries(obj(s.etiquetas)).map(([k,v])=>[k,PARES.map(p=>p.find(x=>Array.isArray(v)&&v.includes(x))).filter(Boolean)]).filter(([,v])=>v.length)),
    prediccion:txt(s.prediccion),caso:{caso:CASOS.some(([k])=>k===c.caso)?c.caso:'',dishId:txt(c.dishId),confirmado:c.confirmado===true},
    grupos:[0,1,2,3].map(i=>txt((Array.isArray(s.grupos)?s.grupos:[])[i],80))};
}
export const nombreLocal=config=>txt(config?.brand?.name||config?.brand?.logoText,60);
/* las categorías de la carta, en su orden */
export const categorias=config=>[...new Set((config?.dishes||[]).filter(d=>d?.id&&d.enabled!==false).map(d=>txt(d.category,80)).filter(Boolean))];

/* la carta del local → la forma que piden los juegos */
export function platos(config,{fotos={},base,modelo=globalThis.RestaurantOrderModel}={}){   /* modelo: class32-order-model.js, el de los precios y agotados del Pedido */
  const cfg=modelo.normalize(config?.modules?.order),fuera=new Set(cfg.unavailable),en=config?.i18n?.en?.dishes||{},a=ajustes(config?.modules?.experiencias),
    lista=(config?.dishes||[]).filter(d=>d?.id&&d.enabled!==false),cat=modelo.catalog(lista,cfg,[]),euro=v=>v.toFixed(2).replace('.',',').replace(',00','')+' €';
  const menu=lista.map(d=>{
    const c=cat.get(d.id),es=txt(d.name),al=txt(d.allergens,400),cg=txt(d.category,80),ver=(c?.variants||[]).map(v=>v.price).filter(Number.isFinite),image=(d.cloudPath?fotos[d.cloudPath]:'')||(typeof d.image==='string'?d.image:d.image?.src||d.depthCarousel?.asset||'');
    /* con tamaños, del más barato al más caro: un solo precio sería engañar */
    const lo=ver.length?Math.min(...ver):c?.price,hi=ver.length?Math.max(...ver):lo;
    return {id:d.id,es,en:txt(en[d.id]?.name)||es,image:image||null,price:Number.isFinite(lo)?(hi>lo?euro(lo).slice(0,-2)+' – ':'')+euro(hi):null,
      allergens:al?[{es:al,en:txt(en[d.id]?.allergens,400)||al}]:null,available:!fuera.has(d.id),tags:a.etiquetas[d.id]||[],categoria:cg,categoriaEn:txt(en[d.id]?.category,80)||cg};
  });
  /* una foto que no vale no deja al plato sin jugar: sale sin foto */
  const malas=new Set(revisarCarta(menu,{base}).apartados.filter(x=>x.motivo==='foto no válida').map(x=>x.index));
  const r=revisarCarta(menu.map((d,i)=>malas.has(i)?{...d,image:null}:d),{base});
  return {menu:r.platos,apartados:r.apartados.map(x=>({id:x.id,motivo:x.motivo}))};
}

/* qué falta para cada juego: '' si está listo */
export function revisa(config,opts){
  const a=ajustes(config?.modules?.experiencias),{menu,apartados}=platos(config,opts),por=new Map(menu.map(d=>[d.id,d])),de=g=>menu.filter(d=>g&&d.categoria===g),etiquetados=menu.filter(d=>d.tags.length===3).length;
  const falta=j=>{
    if(menu.length<j.min)return 'platos';
    if(j.id==='portada')return nombreLocal(config)?'':'nombre';
    if(j.id==='numero'&&!por.has(a.prediccion))return 'plato';
    if(j.id==='ideal'&&etiquetados<6)return 'etiquetas';
    if(j.id==='detective')return !a.caso.caso||!por.has(a.caso.dishId)?'caso':a.caso.confirmado?'':'confirmar';
    if(j.grupos){const g=a.grupos.slice(0,j.grupos);if(g.some(x=>!x)||new Set(g).size!==g.length)return 'grupos';if(g.some(x=>de(x).length<(j.id==='menu-cuadrado'?4:1)))return 'grupos'}
    return '';
  };
  return {ajustes:a,menu,apartados,etiquetados,juegos:JUEGOS.map(j=>({id:j.id,on:a.on.includes(j.id),falta:falta(j)}))};
}

/* solo lo que necesita ESE juego; al azar entre toda la carta cuando no cabe entera, para que no salgan siempre los mismos */
export function opciones(id,r,{lang='es',brand='',azar=Math.random}={}){
  const j=JUEGOS.find(x=>x.id===id);if(!j)return null;if(id==='portada')return {lang,brand,marca:r.marca||null};
  const mezcla=l=>{const m=[...l];for(let i=m.length-1;i>0;i--){const k=Math.floor(azar()*(i+1));[m[i],m[k]]=[m[k],m[i]]}return m},o={lang,brand,menu:r.menu};
  if(Number.isFinite(j.tope)&&o.menu.length>j.tope)o.menu=mezcla(o.menu).slice(0,j.tope);
  if(id==='numero')o.prediccion=r.ajustes.prediccion;
  if(id==='detective')o.puzzle={...r.ajustes.caso,title:{es:'El caso de la casa',en:'House mystery'}};
  if(j.grupos){o.modo='menu';o.grupos=r.ajustes.grupos.slice(0,j.grupos).map(g=>({es:g,en:r.menu.find(d=>d.categoria===g)?.categoriaEn||g,items:mezcla(r.menu.filter(d=>d.categoria===g)).slice(0,j.id==='menu-cuadrado'?4:10).map(d=>d.id)}))}
  return o;
}
