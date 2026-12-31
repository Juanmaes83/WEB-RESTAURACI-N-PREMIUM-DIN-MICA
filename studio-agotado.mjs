/* C46 · «¿Se ha acabado algo?»: el equipo agota un plato y la web lo sabe al momento, sin publicar.
   Vive en la bandeja de pedidos (ordenador, tableta y móvil) y en «Hoy» del móvil. Dormido salvo AGOTADO_YA_TEST. Ver docs/AGOTAR-AL-MOMENTO.md */
const h=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const llano=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const CSS=`.ag.ag{margin:1rem 0;color:#17140f;font:16px/1.4 system-ui}.ag.ag *{letter-spacing:0;text-transform:none;box-sizing:border-box}.ag.ag summary{display:flex;align-items:center;flex-wrap:wrap;gap:4px 12px;min-height:56px;padding:10px 16px;border:1px solid #17140f;background:#fff;font:600 17px/1.25 system-ui;cursor:pointer}
.ag.ag summary::after{content:"";width:9px;height:9px;margin-left:auto;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px)}.ag.ag[open] summary::after{transform:rotate(225deg)}.ag.ag summary b{font:600 15px/1.2 system-ui;color:#8c1d18}
.ag.ag .ag-c{padding:16px;border:1px solid #17140f;border-top:0;background:#fff}.ag.ag.ag-f .ag-c{border:0;padding:0;background:none}.ag.ag p{margin:0 0 12px;font:16px/1.4 system-ui;color:#4c463b}.ag.ag .ag-v:not(:empty){padding:10px 12px;background:#e9f3ec;color:#14472b;font-weight:600}.ag.ag .ag-v[data-mal]:not(:empty){background:#fbeae8;color:#8c1d18}
.ag.ag .ag-d{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px;margin:0 0 12px;padding:0;border:0}.ag.ag .ag-d legend{padding:0;margin:0 0 6px;font:600 16px/1.3 system-ui}.ag.ag .ag-d label{display:flex;flex-direction:row;justify-content:flex-start;text-align:left;align-items:center;gap:10px;min-height:48px;margin:0;padding:8px 12px;border:1px solid #a79f90;font:16px/1.3 system-ui;color:#17140f;cursor:pointer}.ag.ag .ag-d label:has(:checked){border-color:#17140f;box-shadow:inset 0 0 0 1px #17140f}.ag.ag .ag-d input{flex:none;width:20px;height:20px;min-height:0;margin:0;accent-color:#17140f}
.ag.ag .ag-q{width:100%;min-height:48px;margin:0 0 4px;padding:10px 12px;border:1px solid #17140f;background:#fff;color:#17140f;font:16px/1.3 system-ui}.ag.ag ul{list-style:none;margin:0;padding:0}.ag.ag li{border-bottom:1px solid #ddd6c9}.ag.ag li label{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;min-height:60px;margin:0;padding:8px 0;font:16px/1.3 system-ui;color:#17140f;cursor:pointer;text-align:left}
.ag.ag li b{display:block;font:600 17px/1.25 system-ui;overflow-wrap:anywhere}.ag.ag li small{display:block;font:15px/1.35 system-ui;color:#5a5448}.ag.ag li[data-e=ya] small{color:#8c1d18;font-weight:600}.ag.ag li input{appearance:none;-webkit-appearance:none;position:relative;width:58px;height:34px;min-height:0;margin:0;border:2px solid #6f6759;border-radius:17px;background:#fff;cursor:pointer}
.ag.ag li input::before{content:"";position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;background:#6f6759;transition:transform .15s}.ag.ag li input:checked{background:#8c1d18;border-color:#8c1d18}.ag.ag li input:checked::before{background:#fff;transform:translateX(24px)}.ag.ag li input:disabled{opacity:.55;cursor:default}.ag.ag :focus-visible{outline:3px solid #1d4f91;outline-offset:2px}@media(prefers-reduced-motion:reduce){.ag.ag li input::before{transition:none}}`;
const hora=u=>{const d=new Date(u),hoy=d.toDateString()===new Date().toDateString();return `${hoy?'hoy':'mañana'} a las ${d.toLocaleTimeString('es-ES',{hour:'numeric',minute:'2-digit'})}`};
const frase=p=>p.estado==='carta'?'Agotado en la carta publicada. Se cambia en Mi carta':p.estado==='hay'?p.category||'Disponible':p.until?`Agotado. Vuelve ${hora(p.until)}`:'Agotado hasta que lo devuelvas';

/* call(body) → respuesta de /api/kitchen. fijo: abierto y sin plegar (el «Hoy» del móvil) */
export function agotado({call,fijo=false}){
  if(!document.getElementById('ag-css')){const s=h('style');s.id='ag-css';s.textContent=CSS;document.head.append(s)}
  const box=h(fijo?'div':'details','ag'+(fijo?' ag-f':'')),cab=h('summary','','¿Se ha acabado algo?'),n=h('b'),c=h('div','ag-c'),voz=h('p','ag-v'),q=h('input','ag-q'),ul=h('ul'),dur=h('fieldset','ag-d'),nota=h('p');
  voz.setAttribute('role','status');q.type='search';q.placeholder='Buscar un plato';q.setAttribute('aria-label','Buscar un plato');
  dur.append(h('legend','','Cuando agotes un plato'));
  for(const [v,t] of [['1','Vuelve solo mañana'],['0','Hasta que yo lo devuelva']]){const l=h('label'),i=h('input');i.type='radio';i.name='ag-dura'+(fijo?'-hoy':'');i.value=v;i.checked=v==='1';l.append(i,h('span','',t));dur.append(l)}
  let platos=[],cargado=false,yendo=false;
  const dice=(t,mal)=>{voz.toggleAttribute('data-mal',!!mal);voz.textContent=t};
  const aplica=(d,suyo)=>{platos=d.platos;nota.textContent='Deja de venderse ya en tu web, en los códigos QR y en las mesas. No hace falta publicar.'+(d.locales>1?' Se agota en todos tus locales.':'');pinta(suyo)};
  const falla=d=>d.status===403?'Tu papel no puede agotar platos.':d.status===401?'Tu sesión ha caducado. Vuelve a entrar.':d.status===404?'Publica tu web primero.':'No se ha podido guardar. Mira la conexión y prueba otra vez.';
  /* suyo: el que se acaba de pulsar. Safari en Mac no da el foco a un interruptor al pulsarlo con el ratón */
  function pinta(suyo){
    const k=llano(q.value.trim()),fuera=platos.filter(p=>p.estado==='ya').length;n.textContent=fuera?`${fuera} ${fuera===1?'agotado':'agotados'} ahora`:'';
    const ve=k?platos.filter(p=>llano(p.name).includes(k)):[...platos].sort((a,b)=>(b.estado==='ya')-(a.estado==='ya')),act=document.activeElement,foco=act?.dataset?.plato||(!act||act===document.body?suyo:'');
    ul.replaceChildren(...(ve.length?ve.slice(0,k?60:fuera+8).map(p=>{const li=h('li'),l=h('label'),t=h('span'),i=h('input');li.dataset.e=p.estado;i.type='checkbox';i.setAttribute('role','switch');i.checked=p.estado!=='hay';i.disabled=p.estado==='carta';i.dataset.plato=p.id;i.setAttribute('aria-label',`${p.name}: agotado`);
      i.onchange=()=>cambia(p,i.checked,i);t.append(h('b','',p.name),h('small','',frase(p)));l.append(t,i);li.append(l);return li}):[h('li','','Ningún plato se llama así.')]));
    if(foco)[...ul.querySelectorAll('input')].find(i=>i.dataset.plato===foco)?.focus({preventScroll:true});
  }
  async function cambia(p,out,i){
    if(yendo){i.checked=!out;return}yendo=true;dice('');
    const manana=dur.querySelector('input:checked')?.value!=='0',d=await call({action:'agotar',dishId:p.id,out,manana}).catch(()=>({}));yendo=false;
    if(!d.ok){i.checked=!out;return dice(falla(d),true)}
    aplica(d,p.id);dice(out?`${p.name}: agotado. ${manana?'Vuelve solo mañana.':'Seguirá así hasta que lo devuelvas.'}`:`${p.name}: vuelve a estar a la venta.`);
  }
  async function carga(){const d=await call({action:'agotados'}).catch(()=>({}));if(d.ok){cargado=true;aplica(d)}else if(!cargado){nota.textContent=d.status===404?'Publica tu web primero.':'No se ha podido cargar la carta. Prueba otra vez en un momento.';ul.replaceChildren()}}
  q.oninput=()=>pinta();c.append(nota,voz,dur,q,ul);
  if(!fijo){cab.append(n);box.append(cab);box.ontoggle=()=>{if(box.open)carga()}}
  box.append(c);carga();return box;
}
