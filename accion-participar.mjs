import {rutaFicha} from './commerce/acciones-ficha.mjs';

// Misma sesión de pestaña que Mi cuenta. Nunca montar el perfil ni llamar a customer-enter.
export const session='rs-customer-session';
export const get=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
export const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
export async function pedirAcceso(email,returnPath){
  const state=crypto.randomUUID();
  sessionStorage.setItem('accion-vuelta',returnPath+':'+state);
  const redirect=new URL(returnPath,location.origin);
  redirect.searchParams.set('volver',state);
  const config=await fetch('/api/restaurant-preview-config',{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  if(!config.ok)throw Error();
  const cfg=await config.json();
  const endpoint=new URL('/auth/v1/otp',cfg.url);
  if(endpoint.protocol!=='https:'||!cfg.key)throw Error();
  endpoint.searchParams.set('redirect_to',redirect.href);
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json',apikey:cfg.key},signal:AbortSignal.timeout(10000),
    body:JSON.stringify({email,create_user:false})});
  if(!res.ok)throw Error();
}
export function participacion(root,ref,t){
  const returnPath=ref&&rutaFicha(ref.restaurantId,ref.slug,ref.origen);
  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.has('access_token')||fragment.has('refresh_token')){
    const access=fragment.get('access_token');
    const state=new URLSearchParams(location.search).get('volver');
    history.replaceState(null,'',returnPath||location.pathname);
    if(access&&state&&returnPath&&get('accion-vuelta')===returnPath+':'+state){
      try{sessionStorage.removeItem('accion-vuelta');sessionStorage.setItem(session,access)}catch{}
    }
  }
  let who=get(session),key,answer='',accepted=false,busy=false,receipt,message,stale=false;
  function paint(version,closed,origin){
    if(who!==get(session)){
      who=get(session);key=receipt=message=null;answer='';accepted=false;
    }
    root.hidden=closed&&!receipt&&!key;
    if(root.hidden)return;
    const title=node('h2',receipt?t('Justificante de participación','Entry receipt'):t('Participa','Enter'));
    const status=node('p','');
    status.setAttribute('role','status');
    status.tabIndex=-1;
    root.replaceChildren(title,status);
    if(receipt){
      const date=new Intl.DateTimeFormat(t('es-ES','en-GB'),{dateStyle:'long',timeStyle:'short'}).format(new Date(receipt.fecha));
      status.textContent=t('Participación registrada','Entry recorded')+' · '+date+'\n'+receipt.entradaId+'\n'+t('Bases aceptadas · v','Terms accepted · v')+version;
      return;
    }
    const form=node('form','');
    root.insertBefore(form,status);
    const submit=node('button','');
    submit.type='submit';
    const note=node('small',t('Participar no te suscribe a publicidad ni te da de alta en el Club.','Entering does not sign you up for offers or Club membership.'));
    const field=node('label',who?t('Tu respuesta · máximo 500 caracteres','Your answer · up to 500 characters'):t('Correo de tu cuenta verificada','Verified account email'));
    const input=node(who?'textarea':'input','');
    input.required=true;
    if(who){input.rows=3;input.maxLength=500;input.value=answer}
    else{input.type='email';input.autocomplete='email'}
    field.append(input);
    form.append(note,field);
    const check=node('input','');
    if(who){
      const label=node('label',t('Acepto las bases de esta acción, versión ','I accept the terms for this event, version ')+version);
      label.className='accept';
      check.type='checkbox';check.required=true;check.checked=accepted;
      label.prepend(check);form.append(label);
      input.oninput=()=>{answer=input.value;key=null;message=null};
      check.onchange=()=>{accepted=check.checked};
    }
    if(stale){
      submit.type='button';submit.onclick=()=>location.reload();
      submit.textContent=t('Consultar las bases vigentes','Check current terms');
      form.replaceChildren(submit);
    }else{
      submit.textContent=busy?t('Un momento…','Please wait…'):!who?t('Recibir enlace de acceso','Get sign-in link'):
        key?t('Reintentar envío','Retry entry'):t('Enviar participación','Submit entry');
      form.append(submit);
    }
    input.disabled=check.disabled=submit.disabled=busy;
    status.textContent=message?t(...message):'';
    form.onsubmit=async event=>{
      event.preventDefault();
      if(busy||stale)return;
      const token=who,value=input.value.trim();
      if(!value){input.focus();return}
      if(token&&!check.checked)return;
      busy=true;message=null;
      submit.disabled=input.disabled=check.disabled=true;
      try{
        if(!token){
          // Solo cuentas existentes. La prueba intercepta config y OTP sin salir del navegador.
          await pedirAcceso(value,returnPath);
          message=['Abre el enlace en esta misma pestaña para continuar.','Open the link in this tab to continue.'];
        }else{
          key??=crypto.randomUUID();
          const res=await fetch('/api/orders',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
            headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),
            body:JSON.stringify({action:'acciones-participar',restaurantId:ref.restaurantId,slug:ref.slug,
              version,aceptaBases:true,respuesta:value,origen:origin,clave:key})});
          const data=await res.json();
          if(token!==get(session))return;
          if(res.ok&&data.ok&&data.entradaId&&Number.isFinite(Date.parse(data.fecha))){
            receipt=data;answer='';accepted=false;
          }else if(res.status===401||res.status===403){
            sessionStorage.removeItem(session);who=null;accepted=false;answer='';key=null;
            message=['Accede con una cuenta verificada.','Sign in with a verified account.'];
          }else if(data.reason==='duplicada'){
            message=['Ya hay una participación para esta cuenta.','This account already has an entry.'];
          }else if([404,409].includes(res.status)){
            stale=true;accepted=false;message=['La acción ha cambiado o ha terminado.','This event has changed or ended.'];
          }else if(res.status===422){
            key=null;message=['Revisa la respuesta y acepta las bases.','Check your answer and accept the terms.'];
          }else throw Error();
        }
      }catch{
        message=token?['No se pudo confirmar. Reintenta sin cambiar la respuesta.','Could not confirm. Retry without changing your answer.']:
          ['No se pudo iniciar sesión. Revisa tu cuenta y vuelve a intentarlo.','Sign-in failed. Check your account and retry.'];
      }finally{
        busy=false;paint(version,closed,origin);root.querySelector('[role=status]')?.focus();
      }
    };
  }
  return paint;
}
