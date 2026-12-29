/* Todo conectado (29/12/2026) · en la web del local: una lista con lo que el cliente puede hacer de verdad, delante de «Visita», y «Reservar» que lleva a la reserva de verdad.
   Solo salen los servicios encendidos Y preparados (accesos-status). Se guarda en `modules.accesos`: {enabled, off:[ids], titulo, tituloEn}.
   Lo descarga class4-runtime-guard.js solo si la web publicada dice que está encendido. DORMIDO. Ver docs/TODO-CONECTADO.md */
(function(root){
  'use strict';
  const D=root.RestaurantAccesos,I=root.RestaurantIdiomas;if(!D||!I||root.RestaurantAccesosWeb)return;
  const doc=root.document,html=doc.documentElement,cfg=k=>root.RestaurantStudioConfig?.get?.(k),t=I.t,el=(q,c,x)=>{const n=doc.createElement(q);if(c)n.className=c;if(x!=null)n.textContent=x;return n};I.add(D.EN);
  const css=`#accesos{background:var(--paper,#f1ecdf);color:var(--ink,#11110e);padding:clamp(72px,11vw,150px) clamp(20px,5vw,90px)}#accesos h2{font:400 clamp(38px,6.4vw,92px)/.98 var(--display,Georgia,"Times New Roman",serif);letter-spacing:-.02em;margin:0 0 clamp(28px,4vw,56px);max-width:14ch;text-wrap:balance}
  #accesos ul{list-style:none;margin:0;padding:0;border-bottom:1px solid color-mix(in srgb,currentColor 26%,transparent)}#accesos a{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:6px 28px;align-items:baseline;min-height:64px;padding:20px 0;border-top:1px solid color-mix(in srgb,currentColor 26%,transparent);color:inherit;text-decoration:none}
  #accesos b{font:400 clamp(23px,2.6vw,36px)/1.12 var(--display,Georgia,"Times New Roman",serif)}#accesos span{font:400 16px/1.45 system-ui,sans-serif;opacity:.78}#accesos i{font:400 22px/1 system-ui,sans-serif;font-style:normal;transition:transform .25s cubic-bezier(.16,1,.3,1)}#accesos a:hover i,#accesos a:focus-visible i{transform:translateX(8px)}#accesos a:focus-visible{outline:3px solid currentColor;outline-offset:4px}
  @media(max-width:700px){#accesos a{grid-template-columns:minmax(0,1fr) auto}#accesos span{grid-row:2;grid-column:1}#accesos i{grid-row:1;grid-column:2}}@media(prefers-reduced-motion:reduce){#accesos i{transition:none}#accesos a:hover i,#accesos a:focus-visible i{transform:none}}`;
  let S=null,sec=null,link=null,firma='';
  const id=()=>html.dataset.restaurantId||'',nombre=()=>String(cfg('brand.name')||'').trim().slice(0,80);
  const abiertos=()=>{const a=D.ajustes(cfg('modules.accesos'));return !S||!a.enabled?[]:D.SERVICES.filter(s=>S.has(s.id)&&!a.off.includes(s.id))};
  function pinta(){
    const L=abiertos(),a=D.ajustes(cfg('modules.accesos')),sello=JSON.stringify([L.map(s=>s.id),a.titulo,a.tituloEn,I.lang(),nombre()]);if(sello===firma&&sec?.isConnected)return;firma=sello;
    const sitio=doc.getElementById('visit');if(!L.length||!sitio){sec?.remove();link?.remove();sec=link=null;html.dataset.accesosWeb='empty';return}
    if(!doc.getElementById('accesos-css'))doc.head.append(Object.assign(el('style'),{id:'accesos-css',textContent:css}));
    if(!sec){sec=el('section');sec.id='accesos';sec.setAttribute('aria-labelledby','accesos-t');sitio.before(sec)}
    const h=el('h2','',(I.lang()==='en'?a.tituloEn||'':a.titulo)||t('Qué quieres hacer')),u=el('ul');h.id='accesos-t';
    for(const s of L){const l=el('li'),e=el('a'),f=el('i','','→');f.setAttribute('aria-hidden','true');e.href=D.url(s,id(),nombre());e.dataset.acceso=s.id;e.append(el('b','',t(s.name)),el('span','',t(s.text)),f);l.append(e);u.append(l)}
    sec.replaceChildren(h,u);const nav=doc.querySelector('.topbar .desktop-nav');if(nav&&!link){link=el('a');link.href='#accesos';link.dataset.accesosLink='';nav.append(link)}if(link)link.textContent=t('Servicios');
    html.dataset.accesosWeb='awake';root.ScrollTrigger?.refresh?.();
  }
  /* «Reservar» abre hoy una demostración si el local no ha puesto otra cosa. Con la reserva de verdad abierta, va a ella. Una dirección propia o un proveedor de verdad mandan siempre. */
  const deMuestra=()=>{const u=cfg('visit.bookingUrl'),R=cfg('modules.reservations');return !(u&&u!=='#')&&!(R?.enabled===true&&R.provider?.type&&R.provider.type!=='demo')};
  root.addEventListener('click',e=>{const b=e.target.closest?.('.reserve-open');if(!b||!deMuestra())return;const s=abiertos().find(x=>x.id==='reservar');if(!s)return;e.preventDefault();e.stopImmediatePropagation();root.location.assign(D.url(s,id(),nombre()))},true);
  async function pide(){
    const r=await root.fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:id(),action:'accesos-status'})}),d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true&&Array.isArray(d.services))){html.dataset.accesosWeb='asleep';return}
    S=new Set(d.services.filter(x=>x?.ready===true).map(x=>x.id));pinta();doc.addEventListener('restaurant:config-applied',pinta);I.onChange(pinta);
  }
  root.RestaurantAccesosWeb=Object.freeze({state:()=>({services:abiertos().map(s=>s.id),mounted:!!sec?.isConnected})});
  pide().catch(()=>{html.dataset.accesosWeb='error'});
})(window);
