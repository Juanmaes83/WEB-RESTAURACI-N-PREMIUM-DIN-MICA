/* FS17 · Formulario de contacto de la tienda. En el ensayo (?tienda=ensayo, sin carta publicada) NO ENVÍA NADA;
   en una carta publicada lo entrega al buzón del restaurante y solo dice «enviado» si el servidor lo confirma.
   Configuración: `modules.storefront.contact` = {enabled:true}. Sin ella no se monta.
   Asunto, mensaje con contador, forma de respuesta opcional y consentimiento informado.
   Errores junto a cada campo (aria-invalid + aria-describedby) y un estado accesible.
   Al «enviar» dice con claridad que es un ensayo y que no ha salido nada: nunca «Enviado».
   El texto no viaja en la URL, la telemetría ni el almacenamiento. */
import {validateContact,SUBJECTS,LIMITS} from './reputation.mjs';

const W=window,D=document;
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const get=k=>{try{return W.RestaurantStudioConfig?.get?.(k)}catch{return undefined}};
const LABEL={reserva:'Reserva',pedido:'Pedido',alergenos:'Alérgenos e ingredientes',evento:'Grupos y eventos',otro:'Otro'};

let ctl=null;
export function start(){
  if(ctl)return ctl;
  const c=get('modules.storefront.contact');const store=D.getElementById('fs-tienda');
  if(!c||c.enabled!==true||!store)return null;
  const box=el('section','fs-cform');box.id='fs-contact';box.setAttribute('aria-labelledby','fs-contact-title');
  const h=el('h3','fs-contact-title','Escríbenos');h.id='fs-contact-title';
  /* FS17: en una carta publicada (dataset.restaurantId) el mensaje llega al buzón del restaurante (POST /api/contact) */
  const rid=()=>D.documentElement.dataset.restaurantId||'';
  const demo=el('p','fs-contact-demo','Ensayo: este formulario no envía nada todavía.');
  if(rid())demo.hidden=true;
  const form=el('form','fs-contact-form');form.noValidate=true;
  const field=(id,label,input,hint)=>{const w=el('div','fs-contact-field');const l=el('label','',label);l.htmlFor=id;input.id=id;
    const err=el('p','fs-contact-err');err.id=id+'-err';err.hidden=true;
    const ids=[];if(hint){hint.id=id+'-hint';ids.push(hint.id)}ids.push(err.id);input.setAttribute('aria-describedby',ids.join(' '));
    w.append(l,input,...(hint?[hint]:[]),err);return w};
  const subject=el('select');subject.append(el('option','','Elige un asunto'));subject.firstChild.value='';
  SUBJECTS.forEach(s=>{const o=el('option','',LABEL[s]);o.value=s;subject.append(o)});
  const msg=el('textarea');msg.rows=5;msg.maxLength=LIMITS.message;
  const count=el('p','fs-contact-hint',`0 de ${LIMITS.message}`);count.setAttribute('aria-live','off');
  const name=el('input');name.autocomplete='name';name.maxLength=LIMITS.name;
  const reply=el('input');reply.autocomplete='email';reply.inputMode='email';
  const replyHint=el('p','fs-contact-hint','Opcional: un correo o teléfono para responderte.');
  const cons=el('input');cons.type='checkbox';
  const consWrap=el('div','fs-contact-consent');const consLabel=el('label','');consLabel.htmlFor='fs-contact-consent';
  consLabel.append('Acepto que el restaurante use este mensaje y mis datos de contacto solo para responderme. ');
  const info=el('span','fs-contact-info','Puedes pedir que se borren cuando quieras.');consLabel.append(info);
  cons.id='fs-contact-consent';const consErr=el('p','fs-contact-err');consErr.id='fs-contact-consent-err';consErr.hidden=true;cons.setAttribute('aria-describedby',consErr.id);
  consWrap.append(cons,consLabel,consErr);
  const send=el('button','fs-contact-send','Enviar mensaje');send.type='submit';
  /* trampa para robots: invisible y fuera del orden de tabulación */
  const trap=el('input');trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');
  const trapWrap=el('div','');trapWrap.style.cssText='position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';trapWrap.append(trap);
  const status=el('p','fs-contact-status');status.setAttribute('role','status');status.id='fs-contact-status';
  form.append(field('fs-contact-subject','Asunto',subject),field('fs-contact-msg','Mensaje',msg,count),field('fs-contact-name','Nombre (opcional)',name),
    field('fs-contact-reply','Cómo responderte',reply,replyHint),consWrap,trapWrap,send);
  box.append(h,demo,form,status);
  (D.getElementById('fs-locator')||store.querySelector('.fs-head'))?.after(box);

  const inputs={subject,message:msg,name,reply,consent:cons};
  const onInput=()=>{count.textContent=`${msg.value.length} de ${LIMITS.message}`};
  let busy=false;
  const deliver=async v=>{
    busy=true;send.disabled=true;status.dataset.state='sending';status.textContent='Enviando…';
    let d={};
    try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:rid(),action:'send',...v.value,consent:true,website:trap.value})});d={...await r.json().catch(()=>({})),status:r.status}}
    catch{d={status:0}}
    busy=false;send.disabled=false;
    if(d.ok){status.dataset.state='sent';status.textContent='Mensaje enviado al restaurante. Te responderán por la vía que has indicado.';form.reset();onInput();return}
    status.dataset.state='failed';
    status.textContent=d.status===429?'Has enviado varios mensajes seguidos. Espera unos minutos y vuelve a intentarlo.'
      :'No se ha podido enviar. Tu mensaje sigue aquí; inténtalo de nuevo en un momento.';
  };
  const onSubmit=e=>{
    e.preventDefault();
    const v=validateContact({subject:subject.value,message:msg.value,name:name.value,reply:reply.value,consent:cons.checked});
    for(const [k,n] of Object.entries(inputs)){
      const err=D.getElementById((k==='consent'?'fs-contact-consent':n.id)+'-err');const m=v.errors[k];
      if(m){n.setAttribute('aria-invalid','true');err.textContent=m;err.hidden=false}else{n.removeAttribute('aria-invalid');err.hidden=true;err.textContent=''}
    }
    if(!v.ok){status.dataset.state='invalid';status.textContent='Revisa los campos marcados.';const first=Object.keys(v.errors)[0];inputs[first]?.focus();return}
    if(rid()){if(!busy)deliver(v);return}
    status.dataset.state='demo';
    status.textContent='Ensayo: tu mensaje está bien escrito, pero no se ha enviado. Cuando el restaurante conecte un canal autorizado, llegará por ahí.';
  };
  form.addEventListener('submit',onSubmit);msg.addEventListener('input',onInput);
  ctl=Object.freeze({stop(){form.removeEventListener('submit',onSubmit);msg.removeEventListener('input',onInput);box.remove();ctl=null;delete W.RestaurantContactForm}});
  W.RestaurantContactForm=ctl;return ctl;
}
