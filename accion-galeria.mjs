// AR12 · Preparar la foto en el navegador, galería pública y un voto por cuenta.
import {rutaPropia} from './commerce/acciones-ficha.mjs';
import {FOTO} from './commerce/acciones-imagen.mjs';
import {session,get,node,pedirAcceso} from './accion-participar.mjs';
import {calma} from './accion-freno.mjs';

const LADO=1600;
// Redibujar aplica el giro y elimina los metadatos antes de salir del dispositivo. El servidor lo repite.
export async function convertir(file){
  const url=URL.createObjectURL(file),img=new Image();
  try{
    img.src=url;
    await img.decode();
    const {naturalWidth:w,naturalHeight:h}=img,escala=Math.min(1,LADO/Math.max(w,h));
    const canvas=Object.assign(document.createElement('canvas'),{width:Math.round(w*escala),height:Math.round(h*escala)});
    if(Math.min(canvas.width,canvas.height)<FOTO.minimo)throw Error('pequena');
    const c=canvas.getContext('2d');
    c.fillStyle='#fff';
    c.fillRect(0,0,canvas.width,canvas.height);
    c.drawImage(img,0,0,canvas.width,canvas.height);
    for(const calidad of [.86,.7,.5]){
      const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',calidad));
      if(blob&&blob.size<=FOTO.bytes)return blob;
    }
    throw Error('formato');
  }finally{URL.revokeObjectURL(url)}
}
export async function llamar(accion,ref,datos,token){
  const res=await fetch('/api/'+(token?'orders':'quotes'),{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},signal:AbortSignal.timeout(15000),
    body:JSON.stringify({action:accion,restaurantId:ref.restaurantId,slug:ref.slug,...datos})});
  return res.json();
}
export async function subirFoto(ref,version,token,blob){
  const r=await llamar('acciones-obra',ref,{paso:'preparar',version},token);
  if(!r.ok)return r;
  const envio=await fetch(r.url,{method:'PUT',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'image/jpeg'},body:blob,signal:AbortSignal.timeout(60000)});
  if(!envio.ok)throw Error();
  return {ok:true,obra:{...r.obra,derechos:true}};
}

const errores={propia:['No puedes votar tu propia foto.','You cannot vote for your own photo.'],votada:['Ya has votado otra foto. El voto no se puede cambiar.','You already voted for another photo. Votes cannot be changed.'],
  votacion:['La votación no está abierta.','Voting is not open.'],obra:['Esa foto ya no está en la galería.','That photo is no longer in the gallery.']};
export function galeriaPublica(root,ref,t){
  let data,mia,who=null,elegida=null,message=null,busy=false,ficha,cargando=false,confirmar=false;
  const button=(texto,onclick,className='')=>Object.assign(node('button',texto),{type:'button',onclick,className,disabled:busy});
  async function cargar(offset=0){
    if(cargando)return;
    cargando=true;
    try{
      const r=await llamar('acciones-galeria',ref,{offset});
      if(r.ok)data={...r,obras:offset?[...data.obras,...r.obras]:r.obras,siguiente:offset+r.obras.length<r.total&&r.obras.length?offset+r.obras.length:null};
      who=get(session);
      mia=null;
      if(who){
        const m=await llamar('acciones-obra',ref,{paso:'mia'},who);
        if(m.ok)mia=m;
        else if([401,403].includes(m.status))who=null;
      }
    }catch{message=['No se pudo cargar la galería.','Could not load the gallery.']}
    cargando=false;
    paint();
  }
  function paint(a=ficha){
    ficha=a;
    if(!data){root.hidden=!message;if(message)root.replaceChildren(node('p',t(...message)),button(t('Volver a intentar','Try again'),()=>{message=null;cargar()}));return}
    const vota=data.fase==='votacion',hora=v=>new Intl.DateTimeFormat(t('es-ES','en-GB'),{timeZone:ficha.zona,dateStyle:'long',timeStyle:'short'}).format(new Date(v));
    root.hidden=!data.obras.length&&!mia?.obra;
    if(root.hidden)return;
    const status=node('p',message?t(...message):'');
    status.setAttribute('role','status');status.tabIndex=-1;
    root.replaceChildren(node('h2',t('Galería','Gallery')));
    const aviso=vota?t('Un voto por cuenta hasta el ','One vote per account until ')+hora(data.hasta)+'. '+t('El voto popular no cambia el fallo del jurado.','The public vote does not change the jury decision.'):
      data.fase==='abierta'&&ficha.popular?t('La votación popular empieza cuando se cierre la lista.','Public voting starts once the list is closed.'):
      data.popular?t('Votación terminada. La favorita del público está marcada.','Voting is over. The public favourite is marked.'):
      data.fase==='terminada'&&ficha.popular?t('Votación terminada. Falta publicar el resultado.','Voting is over. The result is still to come.'):'';
    if(aviso)root.append(node('p',aviso));
    if(vota&&!who&&elegida)root.append(acceso());
    const grid=node('div','');
    grid.className='photos';
    for(const o of data.obras){
      const f=node('figure',''),img=Object.assign(node('img',''),{src:o.url||'',alt:o.titulo,width:o.ancho,height:o.alto,decoding:'async',referrerPolicy:'no-referrer'});
      // Los enlaces caducan a los cinco minutos.
      img.onerror=()=>img.replaceWith(button(t('Volver a cargar la foto','Reload photo'),()=>cargar()));
      const pie=node('figcaption',o.titulo);
      f.append(img,pie);
      if(data.popular?.obra===o.id){f.className='favourite';f.append(node('strong',t('Favorita del público','Public favourite')+' · '+data.popular.votos+' / '+data.popular.total))}
      if(mia?.voto===o.id)f.append(node('strong',t('Tu voto','Your vote')));
      else if(mia?.obra?.id===o.id)f.append(node('strong',t('Tu foto','Your photo')));
      else if(vota&&!mia?.voto){
        if(elegida===o.id&&who){
          const c=node('div','');
          c.className='confirm';
          c.append(node('p',t('Tu voto no se puede cambiar.','You cannot change your vote.')),button(t('Confirmar voto','Confirm vote'),()=>votar(o.id)),
            button(t('Volver','Go back'),()=>{elegida=null;paint()},'plain'));
          f.append(c);
        }else{
          const b=button(t('Votar esta foto','Vote for this photo'),()=>{elegida=o.id;message=null;paint();root.querySelector('.confirm button,form input')?.focus()});
          b.setAttribute('aria-label',b.textContent+': '+o.titulo);
          f.append(b);
        }
      }
      grid.append(f);
    }
    root.append(grid);
    if(data.obras.length>1){
      const b=button(t('Ver como muro','View as a wall'),()=>verMuro(b),'plain');
      root.append(b);
    }
    if(data.siguiente)root.append(button(t('Ver más fotos','More photos'),()=>cargar(data.siguiente)));
    if(mia?.obra)root.append(propia());
    root.append(status);
  }
  // El muro solo mira: se abre con enlaces recién pedidos y, al cerrarlo, todo sigue donde estaba.
  async function verMuro(b){
    if(b.disabled)return;
    b.disabled=true;
    try{
      const {abrirMuro}=await import('./accion-muro.mjs');
      await abrirMuro({obras:await todas(),organizador:ficha.organizador,titulo:ficha.titulo,restaurantId:ref.restaurantId,en:t('','en')==='en',vuelta:b});
      b.disabled=false;
    }catch{message=['No se pudo abrir el muro. Vuelve a intentarlo.','Could not open the wall. Please try again.'];paint();root.querySelector('[role=status]')?.focus()}
  }
  async function todas(){
    const obras=[];
    for(let r,offset=0;offset<120;offset+=r.obras.length){
      r=await llamar('acciones-galeria',ref,{offset});
      if(!r.ok)throw Error();
      obras.push(...r.obras);
      if(!r.obras.length||obras.length>=r.total)break;
    }
    return obras;
  }
  function acceso(){
    const form=node('form',''),label=node('label',t('Correo de tu cuenta verificada','Verified account email'));
    const input=Object.assign(node('input',''),{type:'email',autocomplete:'email',required:true,disabled:busy});
    label.append(input);
    form.append(node('small',t('Entra con tu cuenta para votar. No te suscribe a publicidad.','Sign in to vote. This does not sign you up for offers.')),label,
      Object.assign(node('button',t('Recibir enlace de acceso','Get sign-in link')),{type:'submit',disabled:busy}));
    form.onsubmit=e=>{e.preventDefault();run(async()=>{await pedirAcceso(input.value.trim(),rutaPropia(ref));
      message=['Abre el enlace en esta misma pestaña para continuar.','Open the link in this tab to continue.']})};
    return form;
  }
  function propia(){
    const o=mia.obra,box=node('div','');
    box.className='mine';
    box.append(node('p',t('Tu foto','Your photo')+' «'+o.titulo+'» · '+{revision:t('En revisión','Under review'),publicada:t('Publicada','Published'),retirada:t('Retirada','Withdrawn')}[o.estado]));
    if(o.estado==='retirada')return box;
    if(!confirmar)box.append(button(t('Retirar mi foto','Withdraw my photo'),()=>{confirmar=true;paint();root.querySelector('.mine .plain')?.focus()}));
    else box.append(node('p',t('Se borrará y dejará de concursar. No podrás enviar otra.','It will be deleted and leave the contest. You cannot send another.')),
      button(t('Sí, retirar y borrar','Yes, withdraw and delete'),()=>run(async()=>{
        const r=await llamar('acciones-obra',ref,{paso:'retirar',obra:o.id},who);
        if(!r.ok)throw Error();
        confirmar=false;await cargar();
        message=['Foto retirada.','Photo withdrawn.'];
      })),button(t('Volver','Go back'),()=>{confirmar=false;paint()},'plain'));
    return box;
  }
  const votar=id=>run(async()=>{
    const r=await llamar('acciones-obra',ref,{paso:'votar',obra:id},who);
    if(r.ok){elegida=null;await cargar();message=['Voto guardado. Gracias.','Vote saved. Thank you.']}
    else if([401,403].includes(r.status)){sessionStorage.removeItem(session);who=null;message=['Accede con una cuenta verificada.','Sign in with a verified account.']}
    else if(calma(r))message=calma(r);
    else if(errores[r.reason]){elegida=null;await cargar();message=errores[r.reason]}
    else throw Error();
  });
  async function run(task){
    if(busy)return;
    busy=true;message=null;paint();
    try{await task()}catch{message=['No se pudo completar. Vuelve a intentarlo.','Could not complete. Please try again.']}
    busy=false;paint();
    root.querySelector('[role=status]')?.focus();
  }
  return a=>{ficha=a;if(data)paint(a);else cargar()};
}
