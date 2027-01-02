/* F66 · Temperaturas y limpieza: las reglas (2/1/2027). Puro: sin red ni DOM. Ver docs/TEMPERATURAS-Y-LIMPIEZA.md
   · Los límites los escribe el restaurante con su técnico. Aquí no se propone ninguno: sin límite puesto, no se dice si está bien o mal.
   · Solo se apunta lo de ahora, con la hora del servidor. Un error se tacha: no se borra ni se cambia.
   · Cada apunte guarda el nombre y los límites de ese momento. Cambiar la lista no cambia lo ya apuntado. */
import {plano} from './costes.mjs';
import {lunes} from './compras.mjs';
export const CLASES=['frio','congelado','caliente'],CADA=['dia','semana','mes'],VECES=[1,2,3],ACCIONES=['movida','tirada','aviso','puerta'],MESES=13;
export const TOPE=Object.freeze({equipos:12,limpiezas:20,nombre:40,nota:120,min:-60,max:150,guardados:80});
const limpio=v=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim(),hay=(l,x)=>l.includes(x),ID=/^[a-z0-9]{6,24}$/;
const grado=v=>typeof v==='number'&&v>=TOPE.min&&v<=TOPE.max&&Math.abs(v*10-Math.round(v*10))<1e-6,largo=s=>[...s].length;
/* «3,2», «-18», «−18,5» → número con un decimal · vacío → null · otra cosa → NaN */
export const grados=v=>{const s=String(v??'').replace(/\s|°|[cC]$/g,'').replace(/[−–]/,'-').replace(',','.');if(!s)return null;const n=/^-?\d{1,3}(\.\d)?$/.test(s)?Number(s):NaN;return grado(n)?n||0:NaN};
export const fuera=(v,min,max)=>v!=null&&((min!=null&&v<min)||(max!=null&&v>max));
export const ciclo=(cada,hoy)=>cada==='dia'?hoy:cada==='semana'?lunes(hoy):hoy.slice(0,8)+'01';
export const mesDe=d=>d.slice(0,7);
export const meses=hoy=>{let [a,m]=mesDe(hoy).split('-').map(Number);return Array.from({length:MESES},()=>{const s=`${a}-${String(m).padStart(2,'0')}`;if(!--m){m=12;a--}return s}).reverse()};
export const dias=mes=>new Date(Date.UTC(+mes.slice(0,4),+mes.slice(5,7),0)).getUTCDate();
export const esMes=(m,hoy)=>typeof m==='string'&&meses(hoy).includes(m);
export const vivos=l=>(l||[]).filter(x=>!x.hasta);

/* la lista que llega: entera y limpia, o null. Nada se arregla en silencio */
export function lista(b){
  if(!b||!Array.isArray(b.equipos)||!Array.isArray(b.limpiezas)||b.equipos.length>TOPE.equipos||b.limpiezas.length>TOPE.limpiezas)return null;
  const ids=new Set(),uno=(x,f)=>{const n=limpio(x?.nombre);if(!x||typeof x!=='object'||typeof x.id!=='string'||!ID.test(x.id)||ids.has(x.id)||typeof x.nombre!=='string'||!/[\p{L}\p{N}]/u.test(n)||largo(n)>TOPE.nombre)return null;ids.add(x.id);return f(x,n)};
  const e=b.equipos.map(x=>uno(x,(o,nombre)=>{const min=o.min??null,max=o.max??null;return hay(CLASES,o.clase)&&hay(VECES,o.veces)&&(min===null||grado(min))&&(max===null||grado(max))&&!(min!==null&&max!==null&&min>max)?{id:o.id,nombre,clase:o.clase,min,max,veces:o.veces}:null}));
  const l=b.limpiezas.map(x=>uno(x,(o,nombre)=>hay(CADA,o.cada)?{id:o.id,nombre,cada:o.cada}:null));
  const iguales=L=>new Set(L.map(x=>x&&plano(x.nombre))).size<L.length;
  return [...e,...l].includes(null)||iguales(e)||iguales(l)?null:{equipos:e,limpiezas:l};
}
/* lo nuevo lleva el día en que empieza. Lo que se quita no desaparece: deja de pedirse, y la hoja de sus meses lo sigue enseñando */
export function junta(viejo,nueva,hoy){
  const une=k=>{const V=new Map((viejo?.[k]||[]).map(x=>[x.id,x])),N=nueva[k].map(x=>({...x,desde:V.get(x.id)&&!V.get(x.id).hasta?V.get(x.id).desde:hoy})),en=new Set(N.map(x=>x.id));return [...N,...[...V.values()].filter(x=>!en.has(x.id)).map(x=>({...x,hasta:x.hasta||hoy})).slice(-TOPE.guardados)]};
  return {equipos:une('equipos'),limpiezas:une('limpiezas')};
}
/* un apunte que llega. Fuera de su límite hay que decir qué se ha hecho */
export function apunte(b,plan){
  const o=b&&typeof b==='object'?b:{},nota=limpio(o.nota);
  if(o.tipo==='limpia'){const x=vivos(plan?.limpiezas).find(q=>q.id===o.punto);return x?{tipo:'limpia',punto:x.id,nombre:x.nombre,min:null,max:null,valor:null,accion:'',nota:''}:{error:'gone'}}
  if(o.tipo!=='temp'||!grado(o.valor)||(o.nota!=null&&typeof o.nota!=='string')||largo(nota)>TOPE.nota)return {error:'input'};
  const x=vivos(plan?.equipos).find(q=>q.id===o.punto);if(!x)return {error:'gone'};
  const mal=fuera(o.valor,x.min,x.max);if(mal&&!hay(ACCIONES,o.accion))return {error:'action'};
  return {tipo:'temp',punto:x.id,nombre:x.nombre,min:x.min,max:x.max,valor:Math.round(o.valor*10)/10||0,accion:mal?o.accion:'',nota:mal?nota:''};
}
const sirve=f=>!f.tachado;
/* cómo va hoy: qué falta por medir, qué falta por limpiar y qué sigue fuera de su límite */
export function hoyVa({plan,hoyFilas=[],ultimas={},hoy}){
  const E=vivos(plan.equipos).map(x=>{const L=hoyFilas.filter(f=>f.tipo==='temp'&&f.punto===x.id&&sirve(f)).sort((a,b)=>a.at<b.at?-1:1),u=L.at(-1)||null;return {...x,hechas:L.length,ultima:u,faltan:Math.max(0,x.veces-L.length),mal:!!u&&fuera(u.valor,u.min,u.max)}});
  const C=vivos(plan.limpiezas).map(x=>{const u=ultimas[x.id]||null;return {...x,ultima:u,hecha:!!u&&u.dia>=ciclo(x.cada,hoy)}});
  return {equipos:E,limpiezas:C,medir:E.reduce((n,x)=>n+x.faltan,0),limpiar:C.filter(x=>!x.hecha).length,mal:E.filter(x=>x.mal).length};
}
/* un día del mes: lo que se apuntó y lo que faltó de lo que tocaba cada día */
export function dia(d,filas,plan){
  const L=filas.filter(f=>f.dia===d&&sirve(f)),T=L.filter(f=>f.tipo==='temp'),toca=x=>x.desde<=d&&(!x.hasta||x.hasta>d),cuenta=x=>L.filter(f=>f.punto===x.id).length;
  const faltan=plan.equipos.filter(toca).reduce((n,x)=>n+Math.max(0,x.veces-cuenta(x)),0)+plan.limpiezas.filter(x=>x.cada==='dia'&&toca(x)).filter(x=>!cuenta(x)).length;
  return {temps:T.length,limpias:L.length-T.length,fuera:T.filter(f=>fuera(f.valor,f.min,f.max)).length,faltan};
}
/* lo que recibe la pantalla. De quien apunta sale su papel, nunca su cuenta */
export function salida({leido,hoy,mes,tz,local='',editar=false,tacha=()=>false}){
  const f=({quien,...x})=>({...x,...(x.tachado?{}:{tacha:tacha({quien})})});
  return {status:200,ok:true,hoy,mes,tz,local,editar,revision:leido.revision,plan:leido.plan,filas:leido.filas.map(f),hoyFilas:leido.hoy.map(f),ultimas:leido.ultimas};
}
