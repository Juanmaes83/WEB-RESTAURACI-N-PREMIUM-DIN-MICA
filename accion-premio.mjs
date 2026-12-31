// AR10 · Quien participó con su cuenta consulta su resultado. El código se pide aparte y caduca pronto.
import {rutaPropia} from './commerce/acciones-ficha.mjs';
import {session,get,node,pedirAcceso} from './accion-participar.mjs';
import {calma} from './accion-freno.mjs';

const textos={
  sin_entrada:['Esta cuenta no tiene ninguna participación aquí.','This account has no entry here.'],
  pendiente:['Todavía no hay resultado. Vuelve a consultarlo más adelante.','There is no result yet. Please check again later.'],
  sin_premio:['Esta vez no ha tocado. Gracias por participar.','No prize this time. Thank you for taking part.'],
  suplente:['Estás en la lista de suplentes. Si queda un premio libre, lo verás aquí.','You are on the alternate list. If a prize becomes free, you will see it here.'],
  retirado:['El premio ha pasado a otra persona. Pregunta en el local si necesitas saber el motivo.','The prize has gone to someone else. Ask the venue if you need to know why.'],
  vencido:['El plazo para reclamar tu premio ha terminado. Pregunta en el local.','The time to claim your prize is over. Please ask the venue.'],
  entregada:['Premio entregado. Que lo disfrutes.','Prize handed over. Enjoy it.']
};
export function resultadoPropio(root,ref,t){
  let who=null,data=null,message=null,busy=false,timer;
  const button=(texto,onclick)=>Object.assign(node('button',texto),{type:'button',onclick,disabled:busy});
  let ficha;
  function paint(a=ficha){
    ficha=a;clearTimeout(timer);
    if(who!==get(session)){who=get(session);data=message=null}
    root.hidden=false;
    const status=node('p',message?t(...message):'');
    status.setAttribute('role','status');status.tabIndex=-1;
    root.replaceChildren(node('h2',t('Tu resultado','Your result')));
    const fecha=v=>new Intl.DateTimeFormat(t('es-ES','en-GB'),{timeZone:ficha.zona,dateStyle:'long',timeStyle:'short'}).format(new Date(v));
    if(!who){
      const form=node('form',''),label=node('label',t('Correo con el que participaste','Email you entered with'));
      const input=Object.assign(node('input',''),{type:'email',autocomplete:'email',required:true,disabled:busy});
      label.append(input);
      form.append(node('small',t('Entra con la misma cuenta para consultar tu resultado.','Sign in with the same account to see your result.')),label,
        Object.assign(node('button',t('Recibir enlace de acceso','Get sign-in link')),{type:'submit',disabled:busy}));
      form.onsubmit=e=>{e.preventDefault();
        run(async()=>{await pedirAcceso(input.value.trim(),rutaPropia(ref));
          message=['Abre el enlace en esta misma pestaña para continuar.','Open the link in this tab to continue.']})};
      root.append(form);
    }else if(!data)root.append(button(t('Ver mi resultado','See my result'),()=>consultar()));
    else if(data.estado==='adjudicada'){
      root.append(node('p',t('Has ganado: ','You have won: ')+data.premio),
        node('p',t('Recógelo antes del ','Collect it before ')+fecha(data.limite)+' · '+ficha.sede));
      const queda=data.codigo?Date.parse(data.vence)-Date.now():0;
      if(queda>0){
        root.append(Object.assign(node('output',data.codigo),{className:'code'}),
          node('p',t('Enséñalo en el local. Caduca el ','Show it at the venue. It expires on ')+fecha(data.vence)+'.\n'+t('No lo compartas con nadie.','Do not share it with anyone.')));
        timer=setTimeout(()=>paint(),Math.min(queda+50,2147483647));
      }else root.append(button(t('Mostrar código de recogida','Show pickup code'),()=>consultar(true)),
        node('small',t('Pídelo cuando estés en el local. Dura 15 minutos.','Ask for it when you are at the venue. It lasts 15 minutes.')));
    }else{
      root.append(node('p',t(...textos[data.estado])));
      if(['pendiente','suplente'].includes(data.estado))root.append(button(t('Volver a consultar','Check again'),()=>consultar()));
    }
    if(data?.referencia)root.append(node('small',t('Tu referencia · ','Your reference · ')+data.referencia));
    root.append(status);
  }
  async function run(task){
    if(busy)return;
    busy=true;message=null;paint();
    try{await task()}
    catch{message=['No se pudo completar. Vuelve a intentarlo.','Could not complete. Please try again.']}
    busy=false;paint();
    (root.querySelector('output')||root.querySelector('[role=status]')).focus();
  }
  const consultar=(emitir=false)=>run(async()=>{
    const token=who;
    const res=await fetch('/api/orders',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),
      body:JSON.stringify({action:'acciones-premio',restaurantId:ref.restaurantId,slug:ref.slug,emitir})});
    const r=await res.json();
    if(token!==get(session))return;
    if(res.status===401||res.status===403){
      sessionStorage.removeItem(session);
      message=null;
      paint();
      message=['Accede con una cuenta verificada.','Sign in with a verified account.'];
    }else if(r.reason==='premio'){data=null;message=['Tu resultado ha cambiado. Consúltalo de nuevo.','Your result has changed. Please check it again.']}
    else if(calma(r))message=calma(r);
    else if(res.ok&&r.ok&&(r.estado==='adjudicada'||textos[r.estado]))data=r;
    else throw Error();
  });
  return paint;
}
