// AR14 · Aceptar una invitación o crear la propia. La cuenta se comprueba en el servidor; el enlace solo lleva un código.
import {rutaFicha} from './commerce/acciones-ficha.mjs';
import {session,get,node} from './accion-participar.mjs';
import {calma} from './accion-freno.mjs';

const motivos={
  propio:['Es tu propio enlace. No puedes invitarte a ti.','This is your own link. You cannot invite yourself.'],
  reciproca:['Esa persona ya aceptó tu invitación. No podéis invitaros mutuamente.','That person already accepted your invitation. You cannot invite each other.'],
  atribuida:['Ya aceptaste la invitación de otra persona. La primera es la que cuenta.','You already accepted someone else’s invitation. The first one counts.'],
  compra_previa:['Esta cuenta ya ha comprado aquí. La invitación es para una primera compra.','This account has already bought here. The invitation is for a first purchase.'],
  codigo:['Esta invitación ya no es válida.','This invitation is no longer valid.'],
  participa:['Primero participa en el sorteo. Después podrás invitar.','Enter the giveaway first. Then you can invite.'],
  plazo:['El plazo para invitar o aceptar ha terminado.','The time to invite or accept is over.']
};
export function invitaciones(root,ref,t){
  let who=null,data=null,message=null,busy=false,ficha,cerrada;
  const boton=(texto,onclick,clase='')=>Object.assign(node('button',texto),{type:'button',onclick,disabled:busy,className:clase});
  function paint(a=ficha,closed=cerrada){
    ficha=a;cerrada=closed;
    if(who!==get(session)){who=get(session);data=message=null}
    root.hidden=closed&&!who;
    if(root.hidden)return;
    const n=a.referidos.maximo,status=node('p',message?t(...message):'');
    status.setAttribute('role','status');status.tabIndex=-1;
    root.replaceChildren(node('h2',ref.invitacion&&!data?.aceptada&&!closed?t('Te han invitado','You have been invited'):t('Invita a alguien','Invite someone')),
      node('p',t('Quien acepta la invitación gana una entrada adicional cuando se cobra su primera compra online. Quien invita gana otra por cada persona, hasta ',
        'Whoever accepts the invitation earns one extra entry when their first online purchase is paid. Whoever invites earns another for each person, up to ')+n+'.'),
      node('small',t('Abrir el enlace no suma nada. Compra con esta misma cuenta. Si se devuelve todo el importe antes de cerrar la lista, la entrada adicional se retira.',
        'Opening the link earns nothing. Buy with this same account. If the full amount is refunded before the list closes, the extra entry is withdrawn.')),
      node('small',a.juego?.modo==='ponderado'?t('En este sorteo cada entrada adicional suma una oportunidad.','In this draw each extra entry adds one chance.'):
        t('En este sorteo las entradas adicionales se anotan, pero no cambian la probabilidad.','In this draw extra entries are recorded but do not change the odds.')));
    if(!who)root.append(node('p',ref.invitacion?t('Entra con tu cuenta en «Participa» para aceptarla.','Sign in under “Enter” to accept it.'):
      t('Entra con tu cuenta en «Participa» para crear tu enlace.','Sign in under “Enter” to create your link.')));
    else{
      if(ref.invitacion&&!data?.aceptada&&!closed)root.append(boton(t('Aceptar la invitación','Accept the invitation'),()=>pedir('aceptar')));
      if(data?.aceptada)root.append(node('p',t('Has aceptado una invitación.','You have accepted an invitation.')));
      if(data?.codigo){
        const enlace=new URL(rutaFicha(ref.restaurantId,ref.slug,{source:'whatsapp',content:'invitacion'},data.codigo),location.origin).href;
        const campo=Object.assign(node('input',''),{readOnly:true,value:enlace,onfocus:()=>campo.select()}),label=node('label',t('Tu enlace de invitación','Your invitation link'));
        label.append(campo);
        root.append(label,boton(t('Copiar enlace','Copy link'),async()=>{
          try{await navigator.clipboard.writeText(enlace);message=['Enlace copiado.','Link copied.']}
          catch{message=['Selecciona el enlace y cópialo.','Select the link and copy it.']}
          paint();root.querySelector(message[0]==='Enlace copiado.'?'[role=status]':'input').focus();
        }));
      }else if(data&&data.abierta&&data.participa)root.append(boton(t('Crear mi enlace','Create my link'),()=>pedir('codigo')));
      else if(data&&data.abierta)root.append(node('p',t(...motivos.participa)));
      if(data){
        const dl=node('dl','');
        for(const [k,v] of [[t('Han aceptado tu invitación','Accepted your invitation'),data.invitadas],[t('Tus entradas adicionales','Your extra entries'),data.entradas]]){
          const fila=node('div','');fila.append(node('dt',k),node('dd',v));dl.append(fila);
        }
        root.append(dl);
      }
      root.append(boton(data?t('Actualizar','Refresh'):t('Ver mis invitaciones','See my invitations'),()=>pedir('mia'),'plain'));
    }
    root.append(status);
  }
  async function pedir(paso){
    if(busy)return;
    const token=who;
    busy=true;message=null;paint();
    try{
      const res=await fetch('/api/orders',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),
        body:JSON.stringify({action:'acciones-referido',restaurantId:ref.restaurantId,slug:ref.slug,paso,...(paso==='aceptar'?{codigo:ref.invitacion}:{})})});
      const r=await res.json();
      if(token!==get(session))return;
      if(res.status===401||res.status===403){
        sessionStorage.removeItem(session);
        busy=false;paint();
        message=['Accede con una cuenta verificada.','Sign in with a verified account.'];
      }else if(res.ok&&r.ok){data=r;if(paso==='aceptar')message=['Invitación aceptada.','Invitation accepted.']}
      else if(calma(r))message=calma(r);
      else if(motivos[r.reason])message=motivos[r.reason];
      else throw Error();
    }catch{message=['No se pudo completar. Vuelve a intentarlo.','Could not complete. Please try again.']}
    finally{
      busy=false;paint();
      (paso==='codigo'&&data?.codigo?root.querySelector('input'):root.querySelector('[role=status]'))?.focus();
    }
  }
  return paint;
}
