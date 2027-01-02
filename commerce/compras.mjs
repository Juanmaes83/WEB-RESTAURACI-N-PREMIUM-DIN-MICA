/* F57 · Compras y mermas: las cuentas (2/1/2027). Puro: sin red ni DOM. Ver docs/COMPRAS-Y-MERMAS.md
   · Dinero en céntimos enteros y sin IVA, como los costes de F58.
   · Lo que se tira vale lo que costó: la última compra con precio de ese día o de antes; si no hay, el precio de la despensa o el coste del plato.
   · Si no se sabe el precio, no se sabe lo que vale. Se cuenta aparte y se dice. Nunca se estima. */
import {plano} from './costes.mjs';
export const TIPOS=['in','out'],UNIDADES=['kg','l','ud'],MOTIVOS=['caducado','cocina','vuelto','sobra','roto'],SEMANAS=8;
export const TOPE=Object.freeze({nombre:60,proveedor:60,cantidad:99999,pagado:1e7,atras:6});
const limpio=v=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim(),hay=(l,x)=>typeof x==='string'&&l.includes(x);
export const clave=(nombre,unidad)=>plano(nombre)+'|'+unidad;
/* «2,5», «0.125» → número con tres decimales · vacío → null · otra cosa → NaN */
export const cuanto=v=>{const s=String(v??'').replace(/\s/g,'').replace(',','.');return !s?null:/^\d{1,5}(\.\d{1,3})?$/.test(s)?Number(s):NaN};

/* un apunte que llega: entero y limpio, o null si algo no cuadra. Nada se arregla en silencio */
export function apunte(b){
  const o=b&&typeof b==='object'?b:{},n=limpio(o.nombre),p=limpio(o.proveedor);
  if(!hay(TIPOS,o.tipo)||typeof o.nombre!=='string'||!n||[...n].length>TOPE.nombre||!plano(n)||!hay(UNIDADES,o.unidad))return null;
  if(typeof o.cantidad!=='number'||!(o.cantidad>0&&o.cantidad<=TOPE.cantidad)||Math.abs(o.cantidad*1000-Math.round(o.cantidad*1000))>1e-6)return null;
  if(!Number.isInteger(o.atras)||o.atras<0||o.atras>TOPE.atras)return null;
  const r={tipo:o.tipo,nombre:n,unidad:o.unidad,cantidad:Math.round(o.cantidad*1000)/1000,atras:o.atras,pagado:null,proveedor:'',motivo:''};
  if(o.tipo==='out')return hay(MOTIVOS,o.motivo)?{...r,motivo:o.motivo}:null;
  if(o.pagado!=null&&!(Number.isInteger(o.pagado)&&o.pagado>=0&&o.pagado<=TOPE.pagado))return null;
  if((o.proveedor!=null&&typeof o.proveedor!=='string')||[...p].length>TOPE.proveedor)return null;
  return {...r,pagado:o.pagado??null,proveedor:p};
}

const dia=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
export const resta=(d,n)=>dia(d,-n);
export const lunes=d=>dia(d,-((new Date(d+'T00:00:00Z').getUTCDay()+6)%7));
/* las últimas semanas, de la más vieja a esta; cada una por su lunes */
export const semanas=hoy=>Array.from({length:SEMANAS},(_,i)=>dia(lunes(hoy),-7*(SEMANAS-1-i)));

/* precio de una unidad cuando no hay compra: la despensa manda sobre el plato que se llame igual */
export function base({ingredientes=[],platos=[],costes={}}={}){
  const m=new Map();for(const p of platos)if(Number.isInteger(costes[p.id]))m.set(clave(p.name,'ud'),costes[p.id]);
  for(const i of ingredientes)if(i.precio!==null)m.set(clave(i.nombre,i.unidad),i.precio);return m;
}
const despues=(a,b)=>a.dia!==b.dia?a.dia>b.dia:String(a.at)>=String(b.at);
/* la última compra con precio de cada cosa, hasta ese día */
export function ultima(filas,k,hasta='9999'){let u=null;for(const f of filas)if(f.tipo==='in'&&f.pagado!==null&&f.dia<=hasta&&clave(f.nombre,f.unidad)===k&&(!u||despues(f,u)))u=f;return u}
/* lo que vale un apunte, en céntimos; null si no se sabe */
export function vale(f,filas,b){
  if(f.tipo==='in')return f.pagado;
  const k=clave(f.nombre,f.unidad),u=ultima(filas,k,f.dia);if(u)return Math.round(f.cantidad*u.pagado/u.cantidad);
  return b.has(k)?Math.round(f.cantidad*b.get(k)):null;
}
/* ingredientes de la despensa cuyo precio ya no es el de la última compra */
export function cambios(filas,ingredientes){
  const L=[];for(const i of ingredientes){const u=ultima(filas,clave(i.nombre,i.unidad));if(!u)continue;const ahora=Math.round(u.pagado/u.cantidad);if(ahora!==i.precio)L.push({id:i.id,nombre:i.nombre,unidad:i.unidad,antes:i.precio,ahora,dia:u.dia})}
  return L;
}
/* los nombres que se proponen al escribir, con su unidad: la despensa, lo ya apuntado y los platos */
export function nombres({ingredientes=[],platos=[]},filas){
  const m=new Map(),pon=(n,u)=>{const k=plano(n);if(k&&!m.has(k))m.set(k,{nombre:n,unidad:u})};
  for(const i of ingredientes)pon(i.nombre,i.unidad);for(const f of filas)pon(f.nombre,f.unidad);for(const p of platos)pon(p.name,'ud');return [...m.values()].slice(0,900);
}
/* lo que recibe la pantalla. Sin «euros» no sale ni un precio: solo si está apuntado o falta */
export function hoja({filas,libro={},hoy,euros=false,quita=()=>false}){
  const b=base(libro),L=filas.map(({pagado,quien,...f})=>{const o={...f,precio:f.tipo==='in'&&pagado!==null,quita:quita({quien})};return euros?{...o,vale:vale({...f,pagado},filas,b)}:o});
  return {status:200,ok:true,hoy,euros,filas:L,nombres:nombres(libro,filas),...(euros?{cambios:cambios(filas,libro.ingredientes||[])}:{})};
}
/* la suma de una semana: lo que entra, lo que se tira, por qué y de qué. «falta»: apuntes sin precio, que no están en la suma */
export function suma(filas,desde){
  const hasta=dia(desde,6),S={entra:0,tira:0,faltaEntra:0,faltaTira:0,porque:[],que:[]},P=new Map(),Q=new Map();
  for(const f of filas){if(f.dia<desde||f.dia>hasta)continue;const e=f.tipo==='in';if(f.vale==null){S[e?'faltaEntra':'faltaTira']++;continue}
    S[e?'entra':'tira']+=f.vale;if(!e){P.set(f.motivo,(P.get(f.motivo)||0)+f.vale);const k=clave(f.nombre,f.unidad),q=Q.get(k)||{nombre:f.nombre,unidad:f.unidad,cantidad:0,vale:0};q.cantidad=Math.round((q.cantidad+f.cantidad)*1000)/1000;q.vale+=f.vale;Q.set(k,q)}}
  S.porque=[...P].map(([motivo,v])=>({motivo,vale:v})).sort((a,b)=>b.vale-a.vale);S.que=[...Q.values()].sort((a,b)=>b.vale-a.vale);return S;
}
