/* El pasillo de los recuerdos (28/12/2026): las cuentas. Puro, sin página.
   salas(recuerdos,'casa'|'tema'|'anio') → {orden:[{item,i,sala}],salas:[{id,at,count}]}
     casa: el orden que puso el local, sin salas · tema: por el tipo de recuerdo · anio: de más antiguo a más nuevo
   El año sale de la-rueda-anos.js, que solo lo da si el local lo escribió claro. Lo demás va a la sala «sin», al final. No se quita ni se repite ninguno. */
(function(root){
  'use strict';
  const TEMAS=Object.freeze(['event','milestone','memory','press','testimonial']);
  const years=()=>root.RestaurantRuedaAnos||(typeof require==='function'?require('./la-rueda-anos.js'):null);
  function salas(items,por='casa',now){
    const list=(items||[]).map((item,i)=>({item,i}));let key;
    if(por==='tema')key=e=>{const k=TEMAS.indexOf(e.item.type);return k<0?TEMAS.indexOf('memory'):k};
    else if(por==='anio'){const Y=years();key=e=>Y?.yearOf(e.item.date,now)??Infinity}
    else return {orden:list.map(e=>({...e,sala:null})),salas:[]};
    const orden=list.map(e=>({...e,k:key(e)})).sort((a,b)=>a.k===b.k?a.i-b.i:a.k-b.k).map(({k,...e})=>({...e,sala:por==='tema'?TEMAS[k]:k===Infinity?'sin':String(k)})),out=[];
    orden.forEach((e,at)=>{const u=out.at(-1);if(u?.id===e.sala)u.count++;else out.push({id:e.sala,at,count:1})});return {orden,salas:out};
  }
  /* cuántas formas de ordenar tienen sentido con estos recuerdos: con una sola sala no se ofrece */
  const formas=(items,now)=>['casa','tema','anio'].filter(p=>p==='casa'||salas(items,p,now).salas.length>1);
  /* dónde cuelga cada uno: uno en cada pared, por turno */
  const sitio=(i,A)=>({pared:i%2?'int':'ext',modulo:i>>1,ang:(i>>1)*A+(i%2?A/2:0)});
  /* qué fotos se cargan: las que se pueden ver desde aquí, y ninguna más */
  const cerca=(at,n,antes=3,despues=8)=>{const o=[];for(let i=Math.max(0,Math.round(at)-antes);i<=Math.min(n-1,Math.round(at)+despues);i++)o.push(i);return o.sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))};
  const api=Object.freeze({salas,formas,sitio,cerca,TEMAS});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RestaurantPasilloSalas=api;
})(typeof window!=='undefined'?window:globalThis);
