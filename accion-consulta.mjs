// AR19 · Preguntar por una acción. Llega al buzón del restaurante como cualquier mensaje del formulario de contacto.
import {node} from './accion-participar.mjs';
const textos={
  bien:['Mensaje recibido. El restaurante te contestará por el correo o teléfono que has dejado.','Message received. The restaurant will reply to the email or phone number you left.'],
  429:['Has escrito varias veces seguidas. Espera unos minutos.','You have written several times in a row. Wait a few minutes.'],
  422:['Revisa los campos: el mensaje necesita al menos 10 caracteres y el correo o teléfono debe ser válido.','Check the fields: the message needs at least 10 characters and the email or phone number must be valid.'],
  fallo:['No sabemos si el mensaje ha llegado. Espera un momento antes de repetirlo.','We do not know if the message arrived. Wait a moment before sending it again.']
};
export function consulta(root,ref,t){
  let aviso=null,busy=false,enviado=false;
  const v={message:'',name:'',reply:'',consent:false};
  function paint(){
    root.hidden=false;
    const status=node('p',aviso?t(...aviso):'');
    status.setAttribute('role','status');status.tabIndex=-1;
    const f=node('form','');f.noValidate=true;
    const campo=(k,texto,tag,extra)=>{const l=node('label',texto),i=Object.assign(node(tag,''),{name:k,value:v[k],oninput:()=>{v[k]=i.value},...extra});l.append(i);return l};
    const si=Object.assign(node('input',''),{type:'checkbox',name:'consent',checked:v.consent,onchange:()=>{v.consent=si.checked}}),acepta=node('label','');
    acepta.className='accept';acepta.append(si,node('span',t('Acepto que el restaurante use estos datos para contestarme.','I agree to the restaurant using these details to reply to me.')));
    f.append(campo('message',t('Tu pregunta','Your question'),'textarea',{rows:3,maxLength:1000}),campo('name',t('Nombre (opcional)','Name (optional)'),'input',{maxLength:80,autocomplete:'name'}),
      campo('reply',t('Correo o teléfono para contestarte','Email or phone number to reply to you'),'input',{maxLength:120,autocomplete:'email'}),acepta,
      Object.assign(node('button',busy?t('Enviando…','Sending…'):t('Enviar pregunta','Send question')),{type:'submit',disabled:busy}));
    f.onsubmit=enviar;
    root.replaceChildren(node('h2',t('¿Tienes una duda?','Any questions?')),node('p',t('Escribir aquí no te inscribe ni te apunta a promociones.','Writing here does not enter you or sign you up for promotions.')),...(enviado?[]:[f]),status);
  }
  async function enviar(e){
    e.preventDefault();
    if(busy)return;
    if(!v.consent||!v.reply.trim()||v.message.trim().length<10){aviso=v.consent?textos[422]:['Marca la casilla para que podamos contestarte.','Tick the box so we can reply to you.'];paint();return root.querySelector('[role=status]').focus()}
    busy=true;aviso=null;paint();
    try{
      const r=await fetch('/api/contact',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(10000),
        body:JSON.stringify({restaurantId:ref.restaurantId,action:'send',subject:'otro',accion:ref.slug,...v})});
      enviado=r.ok&&(await r.json()).ok===true;
      aviso=enviado?textos.bien:textos[r.status]||textos.fallo;
    }catch{aviso=textos.fallo}
    busy=false;paint();root.querySelector('[role=status]').focus();
  }
  return paint;
}
