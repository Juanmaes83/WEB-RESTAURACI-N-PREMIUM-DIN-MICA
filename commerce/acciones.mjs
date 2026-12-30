// AR02 · Fechas de la sede, con el desplazamiento escrito para distinguir horas repetidas.
import {validTimezone,localParts} from './locations.mjs';
import {validarFicha} from './acciones-ficha.mjs';
import {validarJurado} from './acciones-jurado.mjs';
import {validarFormato} from './acciones-imagen.mjs';
import {validarReferidos} from './acciones-referidos.mjs';
import {validarJuego} from './acciones-juego.mjs';
import {codeOf} from './promotions.mjs';

export const tipos=['promo','sorteo','concurso'];
const fail=reason=>({ok:false,reason});
const text=x=>typeof x==='string'?x.trim():'';
function horaLocal(value,zona){
  const m=/^(\d{4}-\d\d-\d\d)T([01]\d|2[0-3]):([0-5]\d)(?::00)?(Z|[+-]\d\d:[0-5]\d)$/.exec(value);
  if(!m||!Number.isFinite(Date.parse(value)))return false;
  const local=localParts(Date.parse(value),zona);
  return local.date===m[1]&&local.minutes===Number(m[2])*60+Number(m[3]);
}

export function estadoEfectivo(a,ahora){
  if(!['programada','activa'].includes(a.estado))return a.estado;
  return ahora>=Date.parse(a.fin)?'cerrada':ahora<Date.parse(a.inicio)?'programada':'activa';
}

export function validarAccion(datos,ahora,{activar=false,promos=[]}={}){
  if(!datos||!tipos.includes(datos.tipo))return fail('tipo');
  const {tipo,locationId,zona}=datos;
  if(!text(locationId)||!validTimezone(zona))return fail('sede');
  const a={tipo,locationId,zona};
  const juego=tipo==='sorteo'?validarJuego(datos.juego):{};
  if(!juego)return fail('juego');
  // En ruleta y rasca, el premio y las unidades salen de sus existencias.
  if(juego.unidades)datos={...datos,...juego};
  const fields={titulo:120,inicio:25,fin:25,bases:4000,reglas:2000};
  if(tipo==='promo')fields.codigo=64;
  else{
    fields.premio=240;
    if(tipo==='concurso')fields.criterios=1000;
    for(const [k,min,max] of [['unidades',1,1000],['suplentes',0,1000],['plazoHoras',1,8760]]){
      const v=datos[k];
      if(!activar&&v==null)continue;
      if(!Number.isInteger(v)||v<min||v>max)return fail('cantidades');
      a[k]=v;
    }
  }
  for(const [k,n] of Object.entries(fields)){
    if(datos[k]!=null&&typeof datos[k]!=='string')return fail(k);
    a[k]=text(datos[k]);
    if(a[k].length>n||(!a[k]&&(activar||k==='titulo')))return fail(k);
  }
  if(tipo==='concurso'){
    a.jurado=validarJurado(datos.jurado,activar);
    if(!a.jurado)return fail('jurado');
    const formato=validarFormato(datos);
    if(!formato)return fail('formato');
    Object.assign(a,formato);
    // Sin ficha pública no hay dónde subir ni aceptar los derechos.
    if(activar&&a.formato&&!datos.ficha)return fail('ficha');
  }
  if(tipo==='sorteo'){
    const referidos=validarReferidos(datos.referidos);
    if(!referidos)return fail('referidos');
    Object.assign(a,referidos);
    // La invitación vive en la página pública y la acepta una cuenta verificada.
    if(juego.juego)a.juego=juego.juego;
    const instantaneo=!!juego.unidades;
    // Sin sorteo posterior, una entrada adicional no tendría efecto.
    if(a.referidos&&instantaneo)return fail('referidos');
    if(a.juego?.modo==='ponderado'&&!a.referidos)return fail('ponderado');
    if(activar&&(a.referidos||a.juego)&&!datos.ficha)return fail('ficha');
  }
  if(datos.ficha!=null){
    if(typeof datos.ficha!=='object'||Array.isArray(datos.ficha))return fail('ficha');
    a.ficha=validarFicha({...a,ficha:datos.ficha},activar);
    if(!a.ficha)return fail('ficha');
  }
  if(a.codigo)a.codigo=codeOf(a.codigo);
  if([a.inicio,a.fin].some(v=>v&&!horaLocal(v,zona)))return fail('hora');
  const start=Date.parse(a.inicio),end=Date.parse(a.fin);
  if(start>=end||(activar&&end<=ahora))return fail('fechas');
  if(activar&&tipo==='promo'){
    const matches=promos.filter(p=>p.code===a.codigo);
    const p=matches[0];
    if(matches.length!==1||(p.locationId&&p.locationId!==locationId)||
       (p.from&&p.from>localParts(start,zona).date)||(p.until&&p.until<localParts(end-1,zona).date))return fail('cupon');
  }
  return {ok:true,datos:a};
}
