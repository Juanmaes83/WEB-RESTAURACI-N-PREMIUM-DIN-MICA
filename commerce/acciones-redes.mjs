import {localParts} from './locations.mjs';

// Solo salen los siete campos editoriales. Nada de sesiones, contactos ni notas de gestión.
export function pieza(a,finalidad,sede,en=false,enlace=''){
  const titulo=a.titulo;
  const aviso=finalidad==='aviso';
  const nombre=aviso?(en?'Reminder · ':'Recordatorio · ')+titulo:titulo;
  const dia=aviso?localParts(Date.parse(a.fin)-1,a.zona).date:a.inicio.slice(0,10);
  const partes=[nombre,sede,a.inicio+' → '+a.fin+' '+a.zona+(en?' (end exclusive)':' (fin exclusivo)')];
  let titular=nombre;
  if(a.tipo==='promo'){
    const c=a.condiciones;
    const value=c.kind==='percent'?c.percent+' %':c.valueMinor/100+' €';
    titular=value+' · '+c.code;
    partes.push(titular);
    if(c.minSubtotalMinor)partes.push((en?'Minimum purchase ':'Compra mínima ')+c.minSubtotalMinor/100+' €');
    if(c.excludeIds.length)partes.push((en?'Exclusions apply. Check terms.':'Hay exclusiones. Consulta las condiciones.'));
    if(c.maxUses)partes.push((en?'Total uses limited to ':'Usos totales limitados a ')+c.maxUses);
  }
  if(a.ficha&&enlace)partes.push(enlace);
  return {accionId:a.id,accionVersion:a.revision,finalidad,dia,nombre,titular,texto:partes.join('\n')};
}

export async function verificarPieza(request,{accionId,accionVersion,finalidad}){
  if(!['anuncio','aviso','resultado'].includes(finalidad))return null;
  const r=await request('ver',{accionId});
  if(!r.ok||r.revision!==accionVersion||r.resultado?.id!==accionId)return null;
  const a=r.resultado;
  if(a.ficha&&!r.fichaOn)return null;
  // AR09 y AR11 aportarán la resolución divulgable. Hasta entonces no hay resultados.
  if(finalidad==='resultado'||!['activa','programada'].includes(a.estado))return null;
  if(a.tipo!=='promo')return a;
  const check=await request('comprobarCupon',{accionId,revision:accionVersion});
  return check.ok&&check.revision===accionVersion?check.resultado:null;
}
