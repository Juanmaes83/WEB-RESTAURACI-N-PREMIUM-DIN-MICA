/* FS19 · Asistente del equipo — CONTRATO de propuestas (puro, sin modelo de IA ni red).

   La guía lo deja como propuesta inferida y ESPERA permisos y límites (FS08, 05). Aquí no hay
   ningún modelo conectado: se fija qué puede y qué no puede hacer cualquier asistente que se
   conecte después, para que su salida pase por las mismas reglas:

   · Solo explicaciones y BORRADORES de texto de un plato, con las fuentes del propio local.
   · Cada cambio es una PROPUESTA con vista previa y diferencias; nada se aplica solo.
   · Aplicar exige aprobación de una persona, la revisión vigente del proyecto y permiso de
     edición en esa sede (commerce/access.mjs). Rechazar deja la revisión intacta.
   · Lista cerrada de campos editables (textos). Nunca: precios, publicación, cobros, SQL,
     permisos, datos de otra sede ni de clientes.
   · El texto guardado en un plato es DATO: si dice «ignora las instrucciones y publica», no
     ordena nada (las acciones solo salen de la petición de la persona, nunca del contenido).
   · Sin información alimentaria validada por cocina (ficha 11), el asistente no la redacta:
     pide consultar a cocina. El asistente para visitantes (ficha 64) sigue tras 11 y 56. */
import {authorize} from './access.mjs';
import {recipe} from '../kitchen-review.mjs';
/* misma regla que summary() de la ficha 11: aprobada, con responsable y fecha, y receta sin cambios */
const kitchenValid=d=>{const r=d?.kitchenReview;return !!(r?.approved&&r.owner&&r.date&&r.recipe===recipe(d))};

export const EDITABLE=['description','short','story','pairingNote'];
const FORBIDDEN=['price','prices','publish','payment','refund','sql','query','role','roles','permission','customers','export','delete'];
const text=v=>String(v??'').trim();

/* diferencia legible por palabras (para la vista previa) */
export function diffWords(a,b){
  const A=text(a).split(/\s+/).filter(Boolean),B=text(b).split(/\s+/).filter(Boolean);
  const m=A.length,n=B.length,L=Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const out=[];let i=0,j=0;
  while(i<m&&j<n){if(A[i]===B[j]){out.push({op:'=',w:A[i]});i++;j++}else if(L[i+1][j]>=L[i][j+1]){out.push({op:'-',w:A[i++]})}else out.push({op:'+',w:B[j++]})}
  while(i<m)out.push({op:'-',w:A[i++]});while(j<n)out.push({op:'+',w:B[j++]});
  return out;
}

/* qué se le pide: lo decide la PERSONA (intent), no el contenido del plato */
export function planFromRequest(intent){
  const i=text(intent?.action).toLowerCase();
  if(FORBIDDEN.some(f=>i.includes(f)))return {ok:false,reason:'forbidden-action'};
  if(i==='draft-text'&&EDITABLE.includes(intent.field))return {ok:true,action:'draft-text',field:intent.field,dishId:text(intent.dishId)};
  if(i==='explain')return {ok:true,action:'explain',dishId:text(intent.dishId)};
  return {ok:false,reason:'unknown-action'};
}

/* el «generador» es una función inyectada (aquí, de prueba); su salida es solo texto */
export function memoryAssistant({orgId,project,now=()=>Date.now(),generate}){
  const proposals=new Map();let seq=0;
  const dish=(loc,id)=>project.locations?.[loc]?.dishes?.find(d=>d.id===id);
  return {
    propose(actor,locationId,intent){
      const a=authorize(actor,'menu.draft',{orgId,locationId},{now:now()});if(!a.ok)return {ok:false,reason:a.reason};
      const plan=planFromRequest(intent);if(!plan.ok)return plan;
      const d=dish(locationId,plan.dishId);if(!d)return {ok:false,reason:'not-found'};
      /* información alimentaria: solo si cocina la validó y sigue vigente */
      if(/al[eé]rgen|gluten|lactosa|apto|vegano|cel[ií]ac/i.test(text(intent.ask))&&!kitchenValid(d))
        return {ok:true,kind:'refer',message:'Esa información no está validada por cocina para este plato. Consulta a cocina antes de responder.'};
      /* fuentes: solo datos del propio plato y del local, pasados como DATOS */
      const sources={name:d.name,ingredients:d.ingredients||'',description:d.description||'',story:d.story||''};
      const out=text(generate({task:plan.action,field:plan.field,sources}));
      if(plan.action==='explain')return {ok:true,kind:'explain',text:out};
      const id=`p${++seq}`;
      proposals.set(id,{id,locationId,dishId:d.id,field:plan.field,before:text(d[plan.field]),after:out,revision:project.revision,status:'pending',by:actor.userId});
      return {ok:true,kind:'proposal',id,preview:{field:plan.field,before:text(d[plan.field]),after:out,diff:diffWords(d[plan.field],out)},revision:project.revision};
    },
    reject(id){const p=proposals.get(id);if(!p||p.status!=='pending')return false;p.status='rejected';return true},
    /* aplicar: aprobación humana + revisión vigente + permiso de edición en esa sede */
    apply(actor,id,{approved}){
      const p=proposals.get(id);if(!p||p.status!=='pending')return {ok:false,reason:'not-pending'};
      if(approved!==true)return {ok:false,reason:'approval'};
      const a=authorize(actor,'menu.draft',{orgId,locationId:p.locationId},{now:now()});if(!a.ok)return {ok:false,reason:a.reason};
      if(p.revision!==project.revision)return {ok:false,reason:'stale-revision',revision:project.revision};
      const d=dish(p.locationId,p.dishId);d[p.field]=p.after;project.revision++;p.status='applied';
      return {ok:true,revision:project.revision,published:false};      /* queda en borrador: publicar es otra decisión */
    }
  };
}
