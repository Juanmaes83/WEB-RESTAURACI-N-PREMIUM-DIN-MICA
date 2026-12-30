/* Lote E · POST /api/quotes {restaurantId, action:'salaCarta'} → lo que enseña la tele del local y con lo que juegan los que esperan.
   Solo lo PUBLICADO: platos a la venta con foto, y la pizarra si es la de hoy. Ni borradores ni datos de clientes. Dormida salvo SALA_TEST. */
import {moduleOn} from './encendido.mjs';
import {createRequire} from 'node:module';
import {salaFrom,dayEnd,eventCard} from '../commerce/sala.mjs';
import {contentFrom} from '../commerce/invitacion.mjs';
import {pizarraService} from './pizarra.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js'),orderModel=require('../class32-order-model.js');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const salaEnabled=(e=process.env,id)=>moduleOn('SALA_TEST',id,e);
export async function salaCard({rpc,now=()=>Date.now(),eventos},id){
  if(!UUID.test(String(id||'')))return {status:422,ok:false,reason:'restaurant'};
  const c=await rpc('quotes_context',{p_restaurant:id,p_now:null});if(!c?.publication)return {status:404,ok:false,reason:'unpublished'};
  const s=salaFrom(projectModel.toRuntime(c.publication.snapshot).config||{},orderModel);if(!s.pantalla.enabled&&!s.juegos.enabled)return {status:404,ok:false,reason:'sala'};
  const at=now();let board=null,events=[];
  /* sin la tabla de la pizarra, o si falla, la pantalla sigue con la carta */
  if(s.pantalla.enabled)try{const b=await pizarraService({rpc,restaurantId:id,now:()=>new Date(at)}).today();if(b.ok&&b.menu)board={menu:b.menu,until:dayEnd(b.day,b.tz)}}catch{}
  /* E3 · los eventos de hoy que el dueño quiso enseñar. Con las celebraciones dormidas, o sin su tabla, no hay ninguno */
  if(s.pantalla.enabled&&(eventos??moduleOn('CELEBRACIONES_TEST',id)))try{const l=await rpc('restaurant_invitation_screen',{p_restaurant:id});events=(Array.isArray(l)?l:[]).slice(0,4).map(e=>eventCard(contentFrom(e.content),dayEnd(e.event))).filter(e=>e.title&&at<e.until)}catch{}
  return {status:200,ok:true,at,...s,board,events};
}
