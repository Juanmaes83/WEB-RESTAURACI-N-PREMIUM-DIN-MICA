/* Studio · Servicios en desarrollo (23/12/2026, orden de Juan de las 10:46–10:53). DORMIDO: solo se monta si el servidor
   responde servicios-status encendido (SERVICIOS_TEST, nunca en Producción). Ver docs/SERVICIOS-EN-DESARROLLO.md.
   Pestaña propia «Servicios» con una ficha por servicio que Food Studio quiere ofrecer y que aún no existe.
   Cada ficha: nombre, beneficio y, en pequeño, «En desarrollo · Contacta con nuestro equipo técnico».
   No activa ninguna función, no simula resultados y no promete fecha.
   Demanda: el clic en «Contacta…» se cuenta sin datos de nadie; el contacto solo se envía con sesión y consentimiento. */
import {SERVICES,STATUS,CTA,NOTE_MAX,serviceById} from './commerce/servicios-catalogo.mjs';

export const TAB='services';
const NIL='00000000-0000-4000-8000-000000000000';
const session={token:null,projectId:null};
const clicked=new Set();

/* el Studio en modo nube da la sesión (RestaurantCloudPreview.servicesSession); sin ella (Studio de demostración)
   la ficha se ve, pero el contacto pide entrar con la cuenta. connect() sirve para las pruebas. */
export function connect({token=null,projectId=null}={}){session.token=typeof token==='function'?token:null;session.projectId=projectId||null}
function currentSession(win){
  if(session.token)return session;
  const s=win?.RestaurantCloudPreview?.servicesSession?.();
  return s&&typeof s.token==='function'?{token:s.token,projectId:s.projectId||null}:{token:null,projectId:null};
}

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const SVG_NS='http://www.w3.org/2000/svg';
const ICONS={
  calendar:'M7 3v3M17 3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM8 13h3v3H8z',
  table:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2M18 14h2v2M14 18h2v2M18 20h2',
  split:'M12 3v18M4 7h5M4 12h5M4 17h5M15 7h5M15 12h5M15 17h5',
  chat:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  play:'M4 5h16v14H4zM10 9l5 3-5 3z',
  globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z'
};
function icon(name){
  const s=document.createElementNS(SVG_NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');
  const p=document.createElementNS(SVG_NS,'path');p.setAttribute('d',ICONS[name]||ICONS.globe);s.append(p);return s;
}

export const STYLE=[
  '.fs-svc__grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))}',
  '.fs-svc{position:relative;display:flex;flex-direction:column;gap:10px;padding:18px 16px 8px;background:#fffdf8;border:1px solid var(--studio-line,#e3dccf);border-radius:16px;color:#1d1b17;transition:border-color .2s,transform .2s}',
  '.fs-svc:hover{border-color:#1d1b17}',
  '.fs-svc__icon{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#1d1b17}',
  '.fs-svc__icon svg{width:22px;height:22px;fill:none;stroke:#d8ff4f;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
  '.fs-svc h4{margin:2px 0 0;font-family:var(--serif,"Italiana",serif);font-weight:400;font-size:23px;line-height:1.08;letter-spacing:-.01em;color:#1d1b17}',
  '.fs-svc p{margin:0;font-size:13px;line-height:1.55;color:#4a463f}',
  '.fs-svc__foot{margin-top:auto;display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;padding-top:8px;border-top:1px dashed var(--studio-line,#e3dccf);font-size:11px;color:#6b655b}',
  '.fs-svc__status{font-size:9px;letter-spacing:.16em;text-transform:uppercase;padding:3px 7px;border-radius:999px;background:#f1ede4;color:#6b655b}',
  '.fs-svc .fs-svc__cta,.studio .fs-svc .fs-svc__cta{font:inherit;font-size:11.5px;font-weight:600;min-height:44px;margin:0;padding:0 2px;border:0;border-radius:0;background:none;color:#1d1b17;text-align:left;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
  '.fs-svc .fs-svc__cta:focus-visible{outline:2px solid #1d1b17;outline-offset:2px;border-radius:4px}',
  'dialog.fs-svc-dialog{width:min(28rem,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);padding:22px 20px;border:0;border-radius:18px;background:#fffdf8;color:#1d1b17;box-shadow:0 24px 60px rgba(0,0,0,.25)}',
  'dialog.fs-svc-dialog::backdrop{background:rgba(29,27,23,.55)}',
  '.fs-svc-dialog h3{margin:8px 0 6px;font-family:var(--serif,"Italiana",serif);font-weight:400;font-size:28px;line-height:1.05}',
  '.fs-svc-dialog p{margin:0 0 10px;font-size:14px;line-height:1.55;color:#4a463f}',
  '.fs-svc-dialog label{display:block;font-size:13px;line-height:1.45;margin:10px 0 4px}',
  '.fs-svc-dialog textarea{width:100%;box-sizing:border-box;min-height:88px;padding:10px;border:1px solid #d9d1c3;border-radius:10px;font:inherit;font-size:15px;background:#fff;color:#1d1b17}',
  '.fs-svc-dialog .fs-svc-consent{display:flex;gap:10px;align-items:flex-start;margin:12px 0}',
  '.fs-svc-dialog .fs-svc-consent input{width:22px;height:22px;margin:1px 0 0;flex:none;accent-color:#1d1b17}',
  '.fs-svc-dialog .fs-svc-consent span{font-size:13px;line-height:1.45;color:#4a463f}',
  '.fs-svc-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
  '.fs-svc-actions button{font:inherit;font-weight:600;min-height:46px;padding:0 18px;border-radius:12px;cursor:pointer;border:1px solid #1d1b17;background:transparent;color:#1d1b17}',
  '.fs-svc-actions button[type=submit]{background:#1d1b17;color:#fffdf8}',
  '.fs-svc-actions button[disabled]{opacity:.5;cursor:default}',
  '.fs-svc-live{min-height:1.2em;font-size:13px;margin:10px 0 0;color:#1d1b17}'
].join('');

async function post(body,headers={}){
  const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
  return {status:r.status,data:await r.json().catch(()=>({}))};
}
/* un clic por servicio y visita: sin usuario, sin local, sin huella */
function countClick(id){
  if(clicked.has(id))return;clicked.add(id);
  post({restaurantId:NIL,action:'servicio-interes',service:id,kind:'clic'}).catch(()=>{});
}

function openContact(doc,service){
  countClick(service.id);
  const session=currentSession(doc.defaultView||globalThis);
  const live=h('p',{class:'fs-svc-live',role:'status','aria-live':'polite'});
  const close=h('button',{type:'button',onclick:()=>dialog.close()},'Cerrar');
  const head=[h('span',{class:'fs-svc__status'},STATUS),h('h3',{id:'fs-svc-dialog-title'},service.name),h('p',{},service.benefit),
    h('p',{},'Todavía no está disponible y no tiene fecha. Si te interesa, el equipo técnico te escribe para entender qué necesitas.')];
  let body;
  if(!session.token){
    body=[h('p',{'data-svc-login':''},'Para que te escribamos, entra en el Studio con tu cuenta y vuelve a esta ficha.'),h('div',{class:'fs-svc-actions'},close)];
  }else{
    const note=h('textarea',{id:'fs-svc-note',name:'note',maxlength:String(NOTE_MAX),rows:'3'});
    const consent=h('input',{type:'checkbox',name:'consent'});
    const send=h('button',{type:'submit'},'Enviar');
    consent.addEventListener('change',()=>{if(consent.checked)live.textContent=''});
    const form=h('form',{'data-svc-form':service.id,novalidate:''},
      h('label',{for:'fs-svc-note'},'¿Qué te gustaría que hiciera? (opcional)'),note,
      h('label',{class:'fs-svc-consent'},consent,h('span',{},'Acepto que el equipo técnico de Food Studio guarde este mensaje y me escriba al correo de mi cuenta sobre este servicio. Se borra a los 180 días.')),
      h('div',{class:'fs-svc-actions'},send,close));
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!consent.checked){live.textContent='Marca la casilla para que podamos escribirte.';consent.focus();return}
      send.disabled=true;live.textContent='Enviando…';
      try{
        const t=await session.token();
        const {status,data}=await post({restaurantId:session.projectId||NIL,action:'servicio-interes',service:service.id,kind:'contacto',consent:true,note:note.value},{Authorization:`Bearer ${t}`});
        if(status===201&&data.ok===true){form.replaceWith(h('div',{class:'fs-svc-actions'},close));live.textContent=`Recibido. El equipo técnico te escribirá sobre «${service.name}». Aún no tiene fecha.`;close.focus();return}
        live.textContent=status===401?'Tu sesión ha caducado. Vuelve a entrar en el Studio.':'No se ha podido enviar. Vuelve a intentarlo.';
      }catch{live.textContent='No se ha podido enviar. Vuelve a intentarlo.'}
      send.disabled=false;
    });
    body=[form];
  }
  const dialog=h('dialog',{class:'fs-svc-dialog','aria-labelledby':'fs-svc-dialog-title','data-svc-dialog':service.id},...head,...body,live);
  dialog.addEventListener('close',()=>dialog.remove());
  doc.body.append(dialog);dialog.showModal();
  return dialog;
}

export function card(doc,service){
  const cta=h('button',{type:'button',class:'fs-svc__cta','data-svc-cta':service.id,'aria-label':`${CTA}: ${service.name}`},CTA);
  cta.addEventListener('click',()=>openContact(doc,service));
  return h('article',{class:'fs-svc','data-service':service.id,'aria-labelledby':`fs-svc-${service.id}`},
    h('span',{class:'fs-svc__icon'},icon(service.icon)),
    h('h4',{id:`fs-svc-${service.id}`},service.name),
    h('p',{},service.benefit),
    h('div',{class:'fs-svc__foot'},h('span',{class:'fs-svc__status'},STATUS),cta));
}

export function panel(doc=document){
  return h('section',{class:'studio-panel fs-svc-panel','data-panel':TAB,hidden:''},
    h('div',{class:'panel-intro'},h('p',{class:'eyebrow'},'Food Studio'),h('h3',{},'Servicios'),
      h('p',{},'Lo que estamos preparando para tu restaurante. Ninguno está activo todavía: si alguno te interesa, cuéntanoslo.')),
    h('div',{class:'fs-svc__grid'},...SERVICES.map(s=>card(doc,s))));
}

/* pestaña propia al estilo de «Herramientas comerciales»: botón en la barra + panel en #studio-scroll.
   Fuera del Studio (o si aún no existe), el panel va al contenedor recibido y se ve. */
export function mount({doc=document,into=null}={}){
  if(doc.querySelector(`[data-panel="${TAB}"].fs-svc-panel`))return doc.querySelector(`[data-panel="${TAB}"].fs-svc-panel`);
  if(!doc.getElementById('fs-svc-css'))doc.head.append(h('style',{id:'fs-svc-css'},STYLE));
  const section=panel(doc);
  const nav=doc.querySelector('#studio .studio-nav'),scroll=doc.getElementById('studio-scroll');
  if(!nav||!scroll){section.hidden=false;(into||doc.body).append(section);return section}
  scroll.append(section);
  const button=h('button',{type:'button','data-panel':TAB},'Servicios');
  nav.insertBefore(button,nav.querySelector('[data-panel="project"]'));
  button.addEventListener('click',()=>{
    nav.querySelectorAll('button[data-panel]').forEach(b=>b.classList.toggle('active',b===button));
    doc.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==section);
    const s=doc.getElementById('studio-scroll');if(s)s.scrollTop=0;
  });
  return section;
}

export {serviceById};
