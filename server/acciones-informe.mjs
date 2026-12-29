// AR13 · Resultados por origen y ventas del cupón. Solo con hechos registrados.
const suma=(filas,k)=>filas.reduce((n,f)=>n+f[k],0);
// Un decimal. Sin visitas, o con más inscripciones que visitas, no hay proporción fiable.
export const porCien=(validas,visitas)=>visitas?Math.round(validas*1000/visitas)/10:null;

function fila({medio,origen,visitas,...n}){
  const incompleta=medio==='enlace'&&n.recibidas>(visitas??0);
  return {medio,origen,visitas:medio==='enlace'?visitas:null,...n,incompleta,
    porCien:medio==='enlace'&&!incompleta?porCien(n.validas,visitas):null};
}
export async function informe({rpc,who,sites,accionId}){
  const r=await rpc('acciones_informe',{...who,p_sites:sites,p_accion:accionId});
  if(!r.ok)return r;
  const filas=r.origenes.map(fila),enlaces=filas.filter(f=>f.medio==='enlace');
  const cifras=Object.fromEntries(['recibidas','validas','entregadas'].map(k=>[k,suma(enlaces,k)]));
  // Falta la medición de un origen: el total de visitas tampoco se puede dar.
  const incompleta=enlaces.some(f=>f.incompleta),visitas=!r.conFicha||enlaces.some(f=>f.visitas===null)?null:suma(enlaces,'visitas');
  return {status:200,ok:true,tipo:r.tipo,conFicha:r.conFicha,origenes:filas,motivos:r.motivos,ventas:r.ventas,referidos:r.referidos,juego:r.juego,
    total:{visitas,...cifras,incompleta,porCien:incompleta?null:porCien(cifras.validas,visitas)}};
}
