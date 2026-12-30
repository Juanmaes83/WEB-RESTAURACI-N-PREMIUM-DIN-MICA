/* M06 · Alta al club desde el QR de la mesa (tramo 2, 26/12/2026). DORMIDA: q.html solo carga este módulo si el
   servidor lo ofrece ({club:{join:true}}, con CLUB_ALTA_QR_TEST y nunca en Producción). Apagado, el salto es el de hoy.
   · Un paso: un nombre y, si se quiere, un contacto. Sin contacto vale el código de socio, que se guarda en este navegador.
   · Casilla aparte para comunicaciones, sin marcar y desactivada sin contacto. Este tramo no envía nada.
   · Reintentos sin duplicar: el identificador de la petición se guarda en sessionStorage hasta que hay respuesta.
   · Textos legales: pendientes de M16. No se publica ninguno en borrador. */
export const memberKey=r=>`club-qr:${r}`;
export const dismissKey=r=>`club-qr-ahora-no:${r}`;
export const requestKey=r=>`club-qr-peticion:${r}`;
export const DISMISS_DAYS=30;
export const TIMEOUT=8000;
/* texto de la casilla (pendiente de Juan); su versión la fija el servidor (CLUB_CONSENT_VERSION) */
export const CONSENT_TEXT='Quiero recibir novedades y ofertas de este local en ese contacto.';

const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const safe=s=>{try{const k='__club_qr__';s.setItem(k,'1');s.removeItem(k);return s}catch{return memory()}};
const read=(s,k)=>{try{return JSON.parse(s.getItem(k)||'null')}catch{return null}};

/* se ofrece si este navegador no es ya socio del local ni dijo «ahora no» hace menos de 30 días */
export function shouldOffer({storage,r,now=Date.now()}){
  if(read(storage,memberKey(r))?.code)return false;
  const d=read(storage,dismissKey(r));
  return !(d&&Number.isFinite(d.at)&&now-d.at<DISMISS_DAYS*86400000);
}

export const formatCode=c=>String(c||'').replace(/(.{4})(?=.)/g,'$1-');

const uuid=()=>globalThis.crypto?.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));

const CSS=`.cq{max-width:26rem;margin:0 auto;text-align:left;display:grid;gap:.9rem}
.cq h1{font-size:1.35rem;line-height:1.25;margin:0}
.cq p{margin:0;color:#d9d2c5}
.cq label{display:grid;gap:.3rem;font-size:.95rem}
.cq input[type=text],.cq input[type=email],.cq input:not([type]){font:inherit;padding:.7rem .8rem;border-radius:.6rem;border:1px solid #5a554c;background:#14130f;color:#f4efe6}
.cq .cq-check{display:flex;gap:.6rem;align-items:flex-start;grid-template-columns:none}
.cq .cq-check input{margin-top:.25rem;width:1.15rem;height:1.15rem;flex:none}
.cq .cq-check[aria-disabled=true]{opacity:.55}
.cq small{color:#a9a196}
.cq .cq-m16{font-size:.85rem;border:1px dashed #8a7f6a;border-radius:.5rem;padding:.5rem .6rem;color:#c8bca6}
.cq .cq-row{display:flex;gap:.6rem;flex-wrap:wrap}
.cq button{font:inherit;font-weight:600;padding:.75rem 1.1rem;border-radius:999px;border:1px solid #f4efe6;background:#f4efe6;color:#080807;cursor:pointer;min-height:2.75rem}
.cq .cq-a{box-sizing:border-box;display:inline-flex;align-items:center;min-height:2.75rem;padding:.75rem 1.1rem;line-height:normal;border-radius:999px;border:1px solid #f4efe6;color:#f4efe6;font-weight:600;text-decoration:none}
.cq button.cq-ghost{background:transparent;color:#f4efe6}
.cq button:disabled{opacity:.6;cursor:progress}
.cq .cq-code{font:600 1.4rem/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;color:#f4efe6}
.cq [role=alert]{color:#ffb4a1}`;

/* pinta la oferta y resuelve con 'joined' | 'exists' | 'skip' cuando el cliente elige seguir */
export function offerClub({doc=document,root,r,code,fetchImpl=fetch,session,local,now=()=>Date.now(),timeout=TIMEOUT}){
  return new Promise(done=>{
    if(!doc.getElementById('cq-style')){const st=doc.createElement('style');st.id='cq-style';st.textContent=CSS;doc.head.append(st)}
    const el=(tag,props={},kids=[])=>{const n=doc.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='text')n.textContent=v;else if(k in n&&!k.startsWith('aria')&&k!=='for')n[k]=v;else n.setAttribute(k,v)}n.append(...kids);return n};
    const form=el('form',{className:'cq',noValidate:true,'aria-labelledby':'cq-t'});
    const name=el('input',{id:'cq-name',name:'name',autocomplete:'given-name',maxLength:40,required:true});
    const contact=el('input',{id:'cq-contact',name:'contact',autocomplete:'email',inputMode:'email',maxLength:120});
    const consent=el('input',{type:'checkbox',id:'cq-consent',name:'consent',disabled:true});
    consent.checked=false;   /* nunca marcada por defecto */
    const consentRow=el('label',{className:'cq-check','aria-disabled':'true'},[consent,el('span',{text:CONSENT_TEXT})]);
    const err=el('p',{role:'alert'});
    const join=el('button',{type:'submit',text:'Unirme'}),skip=el('button',{type:'button',className:'cq-ghost',text:'Ahora no'});
    form.append(
      el('h1',{id:'cq-t',text:'Únete al club del local'}),
      el('p',{text:'Solo te pedimos un nombre. Tu código de socio queda guardado en este móvil.'}),
      el('label',{},[el('span',{text:'Nombre o apodo'}),name]),
      el('label',{},[el('span',{text:'Correo o teléfono (opcional)'}),contact,el('small',{text:'Sirve para no perder el club si cambias de móvil.'})]),
      consentRow,
      /* hueco señalado: aquí irá la información de privacidad cuando M16 la cierre; no se publica texto legal en borrador */
      el('p',{className:'cq-m16','data-pendiente':'M16',text:'Información de privacidad: pendiente de M16.'}),
      err,
      el('div',{className:'cq-row'},[join,skip]));
    root.replaceChildren(form);
    name.focus();
    const sync=()=>{const has=contact.value.trim()!=='';consent.disabled=!has;consentRow.setAttribute('aria-disabled',String(!has));if(!has)consent.checked=false};
    contact.addEventListener('input',sync);
    const finish=(how,msg,memberCode,shown='')=>{
      const kids=[el('h1',{id:'cq-t',text:msg})];
      if(memberCode)kids.push(el('p',{text:'Tu código de socio:'}),el('p',{className:'cq-code',text:formatCode(memberCode)}),el('p',{text:'Queda guardado en este navegador.'}));
      const go=el('button',{type:'button',text:'Seguir'}),row=el('div',{className:'cq-row'},[go]);go.addEventListener('click',()=>done(how));
      const box=el('div',{className:'cq',role:'status'},[...kids,row]);
      root.replaceChildren(box);go.focus();
      /* C38 · su tarjeta de sellos, si el local la ofrece también a los socios. «Seguir» no espera por ella */
      if(memberCode)fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'sellos-status'})}).then(x=>x.json()).then(j=>{if(j?.ready===true&&j.socios===true&&box.isConnected)row.append(el('a',{className:'cq-ghost cq-a',href:'./cuenta.html?r='+encodeURIComponent(r),text:'Ver mi tarjeta de sellos'}))}).catch(()=>{});
      /* F2 · el carné con su código, si está despierto (CARNE_TEST). «Seguir» no espera por él y, si falla, queda el código escrito */
      if(memberCode)import('./carne.mjs').then(async m=>{const brand=await m.ask(r,fetchImpl);if(!brand)return;const I=await m.idiomas();if(!box.isConnected)return;const spot=el('div');box.querySelector('.cq-code').after(spot);const card=m.mount(spot,{brand,name:shown,code:formatCode(memberCode),I});go.addEventListener('click',()=>card.destroy())}).catch(()=>{});
    };
    skip.addEventListener('click',()=>{try{local.setItem(dismissKey(r),JSON.stringify({at:now()}))}catch{}done('skip')});
    let busy=false;
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(busy)return;
      err.textContent='';
      if(!name.value.trim()){err.textContent='Escribe un nombre o un apodo.';name.focus();return}
      busy=true;join.disabled=true;skip.disabled=true;join.textContent='Un momento…';
      /* el mismo identificador para todos los reintentos de esta alta: el servidor no crea dos */
      let requestId=read(session,requestKey(r));
      if(typeof requestId!=='string'){requestId=uuid();try{session.setItem(requestKey(r),JSON.stringify(requestId))}catch{}}
      const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout);
      let res,d={};
      try{
        res=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,
          body:JSON.stringify({restaurantId:r,action:'club-join',code,requestId,name:name.value.trim(),contact:contact.value.trim(),consent:consent.checked===true})});
        d=await res.json().catch(()=>({}));
      }catch{res=null}
      finally{clearTimeout(timer)}
      busy=false;join.disabled=false;skip.disabled=false;join.textContent='Unirme';
      if(res&&res.ok&&d.ok&&d.joined&&/^[0-9A-F]{12}$/.test(String(d.code||''))){
        try{local.setItem(memberKey(r),JSON.stringify({code:d.code,at:now()}))}catch{}
        try{session.removeItem(requestKey(r))}catch{}
        return finish('joined',`Listo, ${d.name||name.value.trim()}: ya eres del club.`,d.code,d.name||name.value.trim());
      }
      if(res&&res.ok&&d.ok&&d.joined===false){
        try{session.removeItem(requestKey(r))}catch{}
        return finish('exists','Ese contacto ya está en el club.',null);
      }
      /* datos que corregir: nueva petición al reenviar; fallo de red o del servidor: se reintenta con la misma */
      if(res&&res.status===422){
        try{session.removeItem(requestKey(r))}catch{}
        err.textContent=d.reason==='name'?'Escribe un nombre o un apodo (hasta 40 letras).'
          :d.reason==='contact'?'Revisa el correo o el teléfono, o déjalo en blanco.'
          :d.reason==='consent-contact'?'Para recibir novedades hace falta un correo o un teléfono.'
          :'Revisa los datos.';
        return;
      }
      err.textContent='No se ha podido ahora. Vuelve a intentarlo o sigue sin unirte.';
    });
  });
}

/* punto de entrada desde qr-landing.mjs: si procede, ofrece el alta y espera a que el cliente siga */
export async function maybeOffer({r,code,msg,doc=document,fetchImpl=fetch,local,session}={}){
  const get=k=>{try{return globalThis[k]}catch{return null}};   /* el navegador puede negar el almacenamiento */
  local=safe(local||get('localStorage'));session=safe(session||get('sessionStorage'));
  if(!shouldOffer({storage:local,r}))return 'member';
  const root=msg?.closest?.('main')||doc.body;
  return offerClub({doc,root,r,code,fetchImpl,local,session});
}
