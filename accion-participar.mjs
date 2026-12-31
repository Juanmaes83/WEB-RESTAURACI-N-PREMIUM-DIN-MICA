import {rutaPropia} from './commerce/acciones-ficha.mjs';
import {calma} from './accion-freno.mjs';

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
  const returnPath=ref&&rutaPropia(ref);
  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.has('access_token')||fragment.has('refresh_token')){
    const access=fragment.get('access_token');
    const state=new URLSearchParams(location.search).get('volver');
    history.replaceState(null,'',returnPath||location.pathname);
    if(access&&state&&returnPath&&get('accion-vuelta')===returnPath+':'+state){
      try{sessionStorage.removeItem('accion-vuelta');sessionStorage.setItem(session,access)}catch{}
    }
  }
  let who=get(session),key,answer='',accepted=false,busy=false,receipt,message,stale=false,foto=null,formato,juego,elegidas=[];
  const olvidar=()=>{if(foto)URL.revokeObjectURL(foto.vista);foto=null};
  function paint(version,closed,origin,tipo=formato,reto=juego){
    formato=tipo;juego=reto;
    if(who!==get(session)){
      who=get(session);key=receipt=message=null;answer='';accepted=false;elegidas=[];olvidar();
    }
    root.hidden=closed&&!receipt&&!key;
    if(root.hidden)return;
    const title=node('h2',receipt?t('Justificante de participación','Entry receipt'):t('Participa','Enter'));
    const status=node('p','');
    status.setAttribute('role','status');
    status.tabIndex=-1;
    const inmediato=['ruleta','rasca'].includes(juego?.modo),preguntas=who&&juego?.modo==='cuestionario'?juego.preguntas:null;
    root.replaceChildren(title,status);
    if(receipt){
      const date=new Intl.DateTimeFormat(t('es-ES','en-GB'),{dateStyle:'long',timeStyle:'short'}).format(new Date(receipt.fecha));
      status.textContent=t('Participación registrada','Entry recorded')+' · '+date+'\n'+receipt.entradaId+'\n'+t('Bases aceptadas · v','Terms accepted · v')+version+
        (formato==='foto'?'\n'+t('Tu foto se revisará antes de aparecer en la galería.','Your photo will be reviewed before it appears in the gallery.'):'')+
        (receipt.minimo?'\n'+t('Aciertos: ','Correct answers: ')+receipt.aciertos+' / '+juego.preguntas.length+'. '+(receipt.estado==='valida'?t('Entras en el sorteo.','You are in the draw.'):t('No llega al mínimo de ','That is below the minimum of ')+receipt.minimo+t(' para entrar en el sorteo.',' needed to enter the draw.')):inmediato?'\n'+t('Ya puedes jugar más arriba.','You can now play above.'):'');
      return;
    }
    const form=node('form','');
    root.insertBefore(form,status);
    const submit=node('button','');
    submit.type='submit';
    const note=node('small',t('Participar no te suscribe a publicidad ni te da de alta en el Club.','Entering does not sign you up for offers or Club membership.'));
    const pideFoto=who&&formato==='foto';
    const field=node('label',pideFoto?t('Título de tu foto','Photo title'):who?t('Tu respuesta · máximo 500 caracteres','Your answer · up to 500 characters'):t('Correo de tu cuenta verificada','Verified account email'));
    const input=node(who&&!pideFoto?'textarea':'input','');
    input.required=true;
    if(who){input.rows=3;input.maxLength=pideFoto?120:500;input.value=answer}
    else{input.type='email';input.autocomplete='email'}
    field.append(input);
    // Sin texto libre cuando la participación consiste en responder o jugar.
    const sinTexto=who&&(inmediato||preguntas);
    input.required=!sinTexto;
    form.append(note,...(sinTexto?[]:[field]));
    preguntas?.forEach((p,i)=>{
      // Sin <legend>: en la CI, WebKit le dejó un ancho mayor que la pantalla al estrechar la página.
      const grupo=node('div',''),titulo=node('strong',p.texto);
      titulo.id='pregunta-titulo-'+i;
      grupo.className='question';
      grupo.setAttribute('role','radiogroup');
      grupo.setAttribute('aria-labelledby',titulo.id);
      grupo.append(titulo);
      p.opciones.forEach((opcion,n)=>{
        const label=node('label',opcion),radio=Object.assign(node('input',''),{type:'radio',name:'pregunta-'+i,value:n,required:true,checked:elegidas[i]===n,disabled:busy,onchange:()=>{elegidas[i]=n;key=null}});
        label.className='accept';label.prepend(radio);grupo.append(label);
      });
      form.append(grupo);
    });
    if(pideFoto){
      const elegir=node('label',foto?t('Cambiar la foto','Change photo'):t('Elige una foto tuya','Choose a photo of yours'));
      const file=Object.assign(node('input',''),{type:'file',accept:'image/*',disabled:busy,required:!foto});
      file.onchange=async()=>{
        if(!file.files[0]||busy)return;
        busy=true;message=['Preparando la foto…','Preparing photo…'];paint(version,closed,origin);
        try{
          const {convertir}=await import('./accion-galeria.mjs');
          const blob=await convertir(file.files[0]);
          olvidar();key=null;message=null;
          foto={blob,vista:URL.createObjectURL(blob)};
        }catch(e){message=e.message==='pequena'?['La foto es muy pequeña. Necesita al menos 400 píxeles por lado.','This photo is too small. It needs at least 400 pixels per side.']:
          ['No se pudo leer esa foto. Prueba con otra.','Could not read that photo. Try another.']}
        busy=false;paint(version,closed,origin);root.querySelector('[role=status]')?.focus();
      };
      elegir.className='pick';
      elegir.append(file);
      form.append(elegir);
      if(foto)form.append(Object.assign(node('img',''),{src:foto.vista,alt:t('Vista previa de tu foto','Preview of your photo'),className:'preview'}));
      form.append(node('small',t('Quitamos la ubicación y los demás datos ocultos de la foto.','We remove the location and other hidden data from the photo.')));
    }
    const check=node('input','');
    if(who){
      const label=node('label',(pideFoto?t('La foto es mía, tengo permiso de quienes aparecen y acepto que se muestre. ','The photo is mine, I have permission from the people shown and agree to it being displayed. '):'')+
        t('Acepto las bases de esta acción, versión ','I accept the terms for this event, version ')+version);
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
      if(!value&&!sinTexto){input.focus();return}
      if(token&&!check.checked)return;
      if(token&&pideFoto&&!foto)return;
      busy=true;message=null;
      submit.disabled=input.disabled=check.disabled=true;
      try{
        if(!token){
          // Solo cuentas existentes. La prueba intercepta config y OTP sin salir del navegador.
          await pedirAcceso(value,returnPath);
          message=['Abre el enlace en esta misma pestaña para continuar.','Open the link in this tab to continue.'];
        }else{
          key??=crypto.randomUUID();
          // Un reintento conserva la foto ya subida.
          if(pideFoto&&!foto.obra){
            status.textContent=t('Subiendo la foto…','Uploading photo…');
            const {subirFoto}=await import('./accion-galeria.mjs');
            const r=await subirFoto(ref,version,token,foto.blob);
            if(token!==get(session))return;
            if(r.ok)foto.obra=r.obra;
            else if(r.reason==='duplicada')throw Error('duplicada');
            else if(r.reason==='intentos')throw Error('intentos');
            else if(calma(r))throw Object.assign(Error('freno'),{calma:calma(r)});
            else throw Error();
          }
          const res=await fetch('/api/orders',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
            headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),
            body:JSON.stringify({action:'acciones-participar',restaurantId:ref.restaurantId,slug:ref.slug,
              version,aceptaBases:true,...(preguntas?{respuestas:elegidas}:inmediato?{jugar:true}:{respuesta:value}),origen:origin,clave:key,...(pideFoto?{obra:foto.obra}:{})})});
          const data=await res.json();
          if(token!==get(session))return;
          if(res.ok&&data.ok&&data.entradaId&&Number.isFinite(Date.parse(data.fecha))){
            receipt=data;answer='';accepted=false;olvidar();
          }else if(res.status===401||res.status===403){
            sessionStorage.removeItem(session);who=null;accepted=false;answer='';key=null;
            message=['Accede con una cuenta verificada.','Sign in with a verified account.'];
          }else if(['foto','obra'].includes(data.reason)){
            olvidar();key=null;message=['No se pudo usar esa foto. Elige otra.','That photo could not be used. Choose another.'];
          }else if(data.reason==='duplicada'){
            message=['Ya hay una participación para esta cuenta.','This account already has an entry.'];
          }else if(calma(data)){
            message=calma(data);
          }else if(data.reason==='agotado'){
            message=['No quedan jugadas.','There are no plays left.'];
          }else if([404,409].includes(res.status)){
            stale=true;accepted=false;message=['La acción ha cambiado o ha terminado.','This event has changed or ended.'];
          }else if(res.status===422){
            key=null;message=['Revisa la respuesta y acepta las bases.','Check your answer and accept the terms.'];
          }else throw Error();
        }
      }catch(e){
        message=e.calma?e.calma:e.message==='duplicada'?['Ya hay una participación para esta cuenta.','This account already has an entry.']:
          e.message==='intentos'?['Has cambiado la foto demasiadas veces. Escribe al contacto de las bases.','You have changed the photo too many times. Write to the contact in the terms.']:token?['No se pudo confirmar. Reintenta sin cambiar la respuesta.','Could not confirm. Retry without changing your answer.']:
          ['No se pudo iniciar sesión. Revisa tu cuenta y vuelve a intentarlo.','Sign-in failed. Check your account and retry.'];
      }finally{
        busy=false;paint(version,closed,origin);root.querySelector('[role=status]')?.focus();
      }
    };
  }
  return paint;
}
