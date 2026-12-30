// AR14 · Activar invitaciones en un sorteo y leer su recuento, sin nombres.
import {MAXIMO} from './commerce/acciones-referidos.mjs';
const idiomas={
  'Invitaciones':'Invitations','Premiar invitaciones':'Reward invitations','Máximo de entradas por invitar':'Most entries for inviting',
  'Una entrada adicional para cada parte cuando se cobra la primera compra online de la persona invitada. Hace falta la página para tus clientes.':'One extra entry for each side when the invited person’s first online purchase is paid. The public page is required.',
  'Las entradas adicionales solo cambian la probabilidad en «Sorteo con entradas adicionales».':'Extra entries only change the odds in “Draw with extra entries”.',
  'Enlaces creados':'Links created','Invitaciones aceptadas':'Invitations accepted','Primeras compras cobradas':'First purchases paid','Entradas adicionales':'Extra entries',
  'Sin premio por llegar al máximo':'Not rewarded, limit reached','Retiradas por devolución':'Withdrawn after refund','Devueltas después del cierre':'Refunded after closing',
  'El cierre no se recalcula. Revisa estos casos antes de entregar.':'The closed list is not recalculated. Review these cases before handing over.'
};
export function editorReferidos({I,a,editable}){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const marca=el('input',{type:'checkbox',name:'referidos',checked:!!a.referidos,disabled:!editable});
  const maximo=el('input',{type:'number',name:'maximoReferidos',min:1,max:MAXIMO,step:1,value:a.referidos?.maximo||MAXIMO,disabled:!editable});
  const extra=el('div',{className:'ar-list'},tr('p','Una entrada adicional para cada parte cuando se cobra la primera compra online de la persona invitada. Hace falta la página para tus clientes.'),
    tr('p','Las entradas adicionales solo cambian la probabilidad en «Sorteo con entradas adicionales».'),el('label',{},tr('span','Máximo de entradas por invitar'),maximo));
  const casilla=el('label',{},marca,' ',tr('span','Premiar invitaciones'));
  casilla.style.cssText='display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer';
  marca.style.cssText='flex:0 0 24px;width:24px;min-width:24px;height:24px;min-height:24px;margin:0;accent-color:#1f6b45';
  marca.onchange=()=>{extra.hidden=!marca.checked};
  marca.onchange();
  return {main:el('fieldset',{},casilla,extra),datos:()=>marca.checked?{referidos:{maximo:maximo.valueAsNumber}}:{}};
}
// Bloque para el informe. Solo totales.
export function resumenReferidos(I,r,{apartado,cifras,tr}){
  I.add(idiomas);
  return [apartado('Invitaciones'),cifras([['Enlaces creados',r.enlaces],['Invitaciones aceptadas',r.aceptadas],['Primeras compras cobradas',r.compras],['Entradas adicionales',r.entradas],
    ...(r.topes?[['Sin premio por llegar al máximo',r.topes]]:[]),...(r.revertidas?[['Retiradas por devolución',r.revertidas]]:[]),...(r.incidencias?[['Devueltas después del cierre',r.incidencias]]:[])]),
    ...(r.incidencias?[tr('p','El cierre no se recalcula. Revisa estos casos antes de entregar.')]:[]),
    tr('p','Las entradas adicionales solo cambian la probabilidad en «Sorteo con entradas adicionales».',{className:'ar-nota'})];
}
