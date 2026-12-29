/* Página del QR de reseñas: opinion.html?r=<restaurante>&n=<nombre>&g=<placeId de Google>.
   Política de Google: a TODOS se les ofrece lo mismo (publicar en Google o escribir en privado); no se filtra a
   nadie por su valoración ni se ofrece nada a cambio. El mensaje privado llega al buzón «Mensajes» (FS17). */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
/* M07 · valoración rápida opcional, SOLO dentro del mensaje privado (nunca decide quién ve el botón de Google).
   Dormida: aparece solo si el servidor responde m07-status enabled (M07_TEST en una rama de ensayo, nunca en Producción). */
export const QUICK=[['comida','Comida'],['servicio','Servicio'],['espera','Espera']];
export const FACES=[['mal','Mal','😞'],['regular','Regular','😐'],['bien','Bien','🙂']];
export function quickLine(sel={}){
  const parts=QUICK.filter(([k])=>FACES.some(([v])=>v===sel[k])).map(([k,l])=>l+': '+FACES.find(([v])=>v===sel[k])[1].toLowerCase());
  return parts.length?'Valoración rápida · '+parts.join(' · '):'';
}
export async function quickEnabled({rid,fetchImpl=fetch}={}){
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({restaurantId:rid||'00000000-0000-4000-8000-000000000000',action:'m07-status'})});
    const d=await r.json().catch(()=>({}));return r.ok&&d.enabled===true}catch{return false}
}
export function reviewUrl(placeId){return /^[A-Za-z0-9_-]{10,300}$/.test(String(placeId||''))?'https://search.google.com/local/writereview?placeid='+encodeURIComponent(placeId):''}
export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch}={}){
  const q=new URLSearchParams(loc.search);
  const rid=/^[0-9a-f-]{36}$/i.test(q.get('r')||'')?q.get('r'):'';
  const name=(q.get('n')||'').slice(0,80)||'el restaurante';
  const google=reviewUrl(q.get('g'));
  const status=h('p',{class:'status',role:'status'});
  const msg=h('textarea',{rows:'4',maxlength:'1000',required:'',id:'op-msg'});
  const reply=h('input',{type:'text',maxlength:'120',id:'op-reply',autocomplete:'email',placeholder:'Opcional: correo o teléfono'});
  const consent=h('input',{type:'checkbox',id:'op-consent'});
  let quick=null;
  const picked=()=>{const s={};if(quick)for(const [k] of QUICK){const c=quick.querySelector(`input[name="op-q-${k}"]:checked`);if(c)s[k]=c.value}return s};
  const form=h('form',{hidden:''},
    h('label',{for:'op-msg'},'Cuéntanos qué tal fue'),msg,
    h('label',{for:'op-reply'},'Si quieres respuesta'),reply,
    h('div',{class:'consent'},consent,h('label',{for:'op-consent'},'Acepto que el restaurante use este mensaje y mi contacto solo para responderme.')),
    h('button',{type:'submit',class:'btn primary'},'Enviar al restaurante'));
  form.onsubmit=async e=>{
    e.preventDefault();
    const line=quickLine(picked());
    if(msg.value.trim().length<10&&!line){status.dataset.state='failed';status.textContent=quick?'Elige una carita o escribe al menos 10 caracteres.':'Escribe al menos 10 caracteres.';msg.focus();return}
    if(!consent.checked){status.dataset.state='failed';status.textContent='Marca la casilla para poder enviarlo.';consent.focus();return}
    status.dataset.state='';status.textContent='Enviando…';
    let d={};try{const r=await fetchImpl('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:rid,action:'send',subject:'otro',message:'[Opinión tras la visita] '+[line,msg.value.trim()].filter(Boolean).join('\n'),reply:reply.value.trim(),consent:true})});
      d={...await r.json().catch(()=>({})),status:r.status}}catch{d={status:0}}
    if(d.ok){status.dataset.state='sent';status.textContent='Gracias. Tu mensaje ha llegado al restaurante.';form.reset();return}
    status.dataset.state='failed';status.textContent=d.status===429?'Has enviado varios mensajes seguidos. Prueba en unos minutos.':'No se ha podido enviar. Tu texto sigue aquí; inténtalo de nuevo.';
  };
  const priv=h('button',{type:'button',class:'btn ghost'},'Escribir al restaurante en privado');
  priv.onclick=()=>{form.hidden=false;msg.focus()};
  /* sin local y sin ficha de Google no hay nada que ofrecer: se dice, en vez de dejar la página a medias */
  if(!rid&&!google){root.replaceChildren(h('h1',{},'Este enlace no es válido'),h('p',{},'Pide ayuda al personal del restaurante.'));return}
  root.replaceChildren(
    h('h1',{},'¿Qué tal en '+name+'?'),
    h('p',{},'Tu opinión nos ayuda a mejorar y ayuda a otras personas a elegir.'),
    h('div',{class:'choices'},
      google?h('a',{class:'btn primary',href:google,target:'_blank',rel:'noopener'},'Dejar una reseña en Google'):null,
      rid?priv:null),
    ...(rid?[form]:[]),status,
    h('p',{class:'note'},'Puedes hacer una cosa, la otra o ninguna. No hay premios ni descuentos por opinar.'));
  if(rid)quickEnabled({rid,fetchImpl}).then(on=>{
    if(!on||quick)return;
    quick=h('fieldset',{class:'quick','data-m07-quick':''},h('legend',{},'Si quieres, valora rápido (opcional)'),
      ...QUICK.map(([k,l])=>h('div',{class:'quick-row',role:'radiogroup','aria-label':l},h('span',{class:'quick-q'},l),
        ...FACES.map(([v,t,e])=>h('label',{class:'face'},h('input',{type:'radio',name:'op-q-'+k,value:v,'aria-label':l+': '+t}),
          h('span',{'aria-hidden':'true'},e),h('span',{class:'face-t'},t))))));
    msg.required=false;form.prepend(quick);
  });
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__noAutoStart)start();
