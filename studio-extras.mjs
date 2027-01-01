/* F42 · Studio · Extras de las reservas (1/1/2027, dormido con EXTRAS_RESERVA_TEST). En «Reservas» del ordenador y en «Servicio» del móvil.
   Arriba, lo que hay que tener listo cada día, con la tarjeta de cada mesa; abajo, qué se ofrece (dueño y encargado). Ver docs/EXTRAS-ANTES-DE-VENIR.md */
import {EN} from './extras-en.mjs';
import {MAX_OFERTA,PLAZOS,porDia} from './commerce/extras.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
/* una botella de pie se ve entera; un plato llena su círculo */
const img=(u,a={})=>{const n=h('img',{src:u,alt:'',...a}),m=()=>{if(n.naturalHeight>n.naturalWidth*1.5)n.style.objectFit='contain'};n.addEventListener('load',m);m();return n},letra=x=>[...x.trim()][0]?.toUpperCase()||'';
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href,U=':is(#studio,body) .exs',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const CSS=`${U}{display:block;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:#1d1b17}${U} *{box-sizing:border-box;max-width:none}${U} :is(h3,h4,h5,p,ul,li,fieldset,legend,label,label *){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:0;text-transform:none;min-width:0}${U} :is(p,li,label,span){font:inherit}
${U} h3{font:400 clamp(26px,6cqi,36px)/1.12 ${SERIF};text-wrap:balance}${U} h3+p{margin-top:6px;color:#565044}${U} h4{font:400 24px/1.2 ${SERIF}}
${U} button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid #1d1b17;border-radius:0;background:transparent;color:#1d1b17;font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer}${U} button.ok{background:#1d1b17;color:#fffdf8}${U} button[disabled]{opacity:.55;cursor:default}${U} :is(button,input,select):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
${U} .exs-d{margin-top:22px;background:#17120d url("${A('momentos-horas-grupos/mantel-noche.webp')}") center/cover;color:#fffdf8;padding:18px 14px 20px}${U} .exs-c{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:baseline;justify-content:space-between}${U} .exs-c p{font-size:16px;color:#fffdf8;font-weight:600}
${U} i{display:grid!important;place-items:center;font:400 24px/1 ${SERIF};color:#1d1b17}${U} .exs-h{display:flex;gap:16px;overflow-x:auto;padding:14px 4px 6px!important;scrollbar-width:thin}${U} .exs-h li{flex:none;width:96px;text-align:center;font-size:15px;line-height:1.25}${U} .exs-h li b{font-weight:600}
${U} .exs-p{position:relative;display:block;flex:none;width:76px;height:76px;margin:0 auto 8px;border-radius:50%;padding:4px;background:#f4efe6;box-shadow:0 6px 10px #0009}${U} .exs-p>:is(img,i){display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#ddd4c4}${U} .exs-p b{position:absolute;right:-8px;top:-4px;min-width:32px;height:32px;padding:0 7px;border-radius:16px;display:grid;place-items:center;background:#f0b35a;color:#1d1b17;font-family:inherit;font-weight:600;font-size:17px;line-height:1;font-variant-numeric:tabular-nums}
${U} .exs-l{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:14px!important}${U} .exs-t{display:flex;flex-direction:column;gap:10px;padding:16px;background:#fbf7ee url("${A('celebraciones/hoja.webp')}") center/340px;color:#1d1b17;box-shadow:0 8px 14px #0008}${U} .exs-t.ya{opacity:.86}${U} .exs-t h5{font:400 23px/1.2 ${SERIF};overflow-wrap:anywhere}${U} .exs-t h5+p{font-size:16px;color:#4c463c}
${U} .exs-t li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px;align-items:center;padding:5px 0;font-weight:600;overflow-wrap:anywhere}${U} .exs-t li :is(img,i){width:44px;height:44px;border-radius:50%;object-fit:cover;background:#ddd4c4;display:block}${U} .exs-n{font:italic 400 20px/1.3 ${SERIF}!important;overflow-wrap:anywhere}${U} .exs-t button{margin-top:auto;align-self:flex-start}${U} .exs-t .si{font-weight:600}${U} .exs-t .si::before{content:"";display:inline-block;width:8px;height:14px;margin:0 10px 2px 3px;border:solid #2f6b43;border-width:0 3px 3px 0;rotate:42deg}
${U} .exs-v{margin-top:20px;padding:22px 18px;background:#17120d url("${A('momentos-horas-grupos/mantel-noche.webp')}") center/cover;color:#fffdf8;font:400 22px/1.3 ${SERIF}}
${U} .exs-a{margin-top:28px;padding-top:22px;border-top:1px solid #d6cfc1}${U} .exs-a h4+p{margin-top:4px;color:#565044}${U} .exs-a h5{margin:20px 0 8px;font-weight:600;font-size:17px}${U} .exs-g{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}${U} .exs-g label{display:grid;grid-template-columns:56px minmax(0,1fr) 24px;gap:0 12px;align-items:center;min-height:72px;padding:8px 12px 8px 8px;border:1px solid #a79f90;background:#fff;cursor:pointer;font-size:16px;text-align:left}${U} .exs-g label:has(:checked){border-color:#1d1b17;box-shadow:inset 0 0 0 1px #1d1b17;background:#fbf3e3}${U} .exs-g :is(img,i){width:56px;height:56px;object-fit:cover;background:#e7dfd0;display:block}${U} .exs-g b{display:block;font-weight:600;line-height:1.25;overflow-wrap:anywhere}${U} .exs-g small{font-size:15px;color:#565044}
${U} input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0;padding:0;accent-color:#1d1b17}${U} .exs-z{display:grid;gap:6px;margin-top:20px!important;font-weight:600;max-width:420px}${U} select{width:100%;min-height:48px;padding:8px 12px;border:1px solid #6f6759;border-radius:0;background:#fff;color:#1d1b17;font-family:inherit;font-weight:400;font-size:16px;line-height:1.3;text-transform:none;letter-spacing:0}${U} .exs-b{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:20px;padding:12px 0;background:#fffdf8}${U} .exs-b:has(button:not([disabled])){position:sticky;bottom:var(--pie,0px)}${U} .exs-m:not(:empty){margin-top:14px;padding:10px 12px;background:#fbeae8;color:#8c1d18;font-weight:600}
@container(min-width:520px){${U} .exs-d{padding:24px}${U} .exs-l{grid-template-columns:repeat(2,minmax(0,1fr))}${U} .exs-g{grid-template-columns:repeat(2,minmax(0,1fr))}}@container(min-width:960px){${U} .exs-l{grid-template-columns:repeat(3,minmax(0,1fr))}${U} .exs-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(forced-colors:active){${U} :is(.exs-t,.exs-p){border:1px solid}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'extras-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

export async function mountExtras(host,{call}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('exs-css'))document.head.append(h('style',{id:'exs-css'},CSS));
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'exs','data-extras-panel':''},cuerpo,voz);host.append(box);
  let D=null,sel=null,plazo=24,mal='',manda='',vio='',turno=0;   /* sel: lo que se está eligiendo ofrecer; null = sin tocar */
  const en=()=>I.lang()==='en',di=x=>{voz.textContent='';setTimeout(()=>{voz.textContent=x},50)},nom=x=>(en()&&x.en?.name)||x.name,eur=c=>new Intl.NumberFormat(en()?'en-GB':'es-ES',{style:'currency',currency:D.currency}).format(c/100);
  const dia=d=>{const f=new Intl.DateTimeFormat(en()?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));return d===D.hoy?t('Hoy, {d}',{d:f}):f[0].toUpperCase()+f.slice(1)};
  const foto=(u,n='')=>u?img(u):h('i',{'aria-hidden':'true'},letra(n)),gente=n=>n===1?t('1 persona'):t('{n} personas',{n}),horas=n=>n?t('{n} horas antes',{n}):t('Hasta la hora de la reserva');
  const falla=r=>t(r.status===403||r.reason==='role'?'Tu papel no puede cambiar esto.':r.status===401||r.reason==='session'?'Tu sesión ha caducado. Vuelve a entrar.':r.reason==='changed'||r.reason==='gone'?'El cliente lo acaba de cambiar. Mira cómo ha quedado.':r.reason==='pending'?'Confirma antes la reserva.':r.reason==='carta'?'Algo ya no está en tu carta publicada. Repásalo.':'No se ha guardado. Prueba otra vez.');
  const tocado=()=>sel&&(plazo!==D.plazo||JSON.stringify([...sel].sort())!==JSON.stringify([...D.ofrece].sort()));

  const tarjeta=r=>h('li',{class:'exs-t'+(r.listo?' ya':''),'data-id':r.id},h('div',{},h('h5',{},r.guest||t('Sin nombre')),h('p',{},[r.time,gente(r.party),r.table].filter(Boolean).join(' · '))),
    h('ul',{},r.items.map(x=>h('li',{},foto(x.foto,x.name),h('span',{},x.qty>1?`${x.qty} × ${x.name}`:x.name)))),r.note&&h('p',{class:'exs-n'},`«${r.note}»`),
    r.status==='pending'?h('p',{},t('Sin confirmar: confirma antes la reserva.')):r.listo?[h('p',{class:'si'},t('Preparado')),h('button',{type:'button','data-k':'l'+r.id,'aria-label':t('Deshacer: {g}',{g:r.guest}),disabled:!!manda,onclick:()=>listo(r,false)},t('Deshacer'))]
      :h('button',{type:'button',class:'ok','data-k':'l'+r.id,'aria-label':t('Ya está preparado: {g}',{g:r.guest}),disabled:!!manda,onclick:()=>listo(r,true)},t('Ya está preparado')));
  const cuantas=()=>sel.size?t(sel.size===1?'1 cosa elegida':'{n} cosas elegidas',{n:sel.size}):t('Nada elegido: el cliente no verá esta parte.');
  /* al marcar no se repinta nada: solo el botón, la cuenta y el tope */
  const cuenta=()=>{cuerpo.querySelector('[data-k=guarda]').disabled=!!manda||!tocado();cuerpo.querySelector('.exs-b p').textContent=cuantas();for(const x of cuerpo.querySelectorAll('.exs-g input'))x.disabled=!x.checked&&sel.size>=MAX_OFERTA};
  function ofrece(){
    sel??=new Set(D.ofrece);const S=new Map(D.secciones.map(s=>[s.id,{...s,items:[]}]));for(const i of D.carta)(S.get(i.sec)||S.set(i.sec,{id:i.sec,label:'',items:[]}).get(i.sec)).items.push(i);const lleno=sel.size>=MAX_OFERTA;
    return h('div',{class:'exs-a'},h('h4',{},t('Qué ofreces')),h('p',{},D.carta.length?t('Marca lo que puedes tener listo antes de que lleguen: una tarta, una botella, un aperitivo. Sale con la foto y el precio de tu carta.'):t('Publica tu carta con precios y aquí elegirás qué ofrecer.')),
      D.carta.length>0&&[[...S.values()].filter(s=>s.items.length).map(s=>[h('h5',{},(en()&&s.items[0].en?.sec)||s.label),h('div',{class:'exs-g'},s.items.map(i=>h('label',{},foto(i.foto,nom(i)),h('span',{},h('b',{},nom(i)),h('small',{},eur(i.priceMinor))),h('input',{type:'checkbox','data-k':'o'+i.id,checked:sel.has(i.id),disabled:lleno&&!sel.has(i.id),onchange:e=>{e.target.checked?sel.add(i.id):sel.delete(i.id);cuenta()}}))))]),
        h('label',{class:'exs-z'},t('¿Hasta cuándo pueden pedirlo o cambiarlo?'),h('select',{'data-k':'plazo',onchange:e=>{plazo=Number(e.target.value);cuenta()}},PLAZOS.map(p=>h('option',{value:p,selected:p===plazo},horas(p))))),
        h('div',{class:'exs-b'},h('button',{type:'button',class:'ok','data-k':'guarda',disabled:!!manda||!tocado(),onclick:guarda},manda==='guarda'?t('Guardando…'):t('Guardar')),h('p',{},cuantas()))]);
  }
  /* Safari no da el foco a un botón al pulsarlo con el ratón: se lo damos, o al repintar se pierde el sitio */
  cuerpo.addEventListener('click',e=>e.target.closest?.('button,input,summary')?.focus({preventScroll:true}),true);
  function pinta(){
    const act=box.contains(document.activeElement)?document.activeElement.dataset.k:'';
    const cab=[h('h3',{id:'ext-s'},t('Extras de las reservas')),h('p',{},t('Lo que han pedido tener en la mesa al llegar. Se cobra con la cuenta.'))];
    if(!D){cuerpo.replaceChildren(...cab,h('p',{style:'margin-top:16px;font-weight:600'},mal||t('Mirando las reservas…')),...(mal?[h('button',{type:'button','data-k':'otra',style:'margin-top:12px',onclick:()=>repasa()},t('Probar otra vez'))]:[]));return}
    const dias=porDia(D.reservas);
    cuerpo.replaceChildren(...cab,h('p',{class:'exs-m',role:'alert'},mal),...(dias.length?dias.map(d=>h('section',{class:'exs-d','aria-label':dia(d.day)},h('div',{class:'exs-c'},h('h4',{},dia(d.day)),h('p',{},d.hacer.length?t('Por preparar'):t(d.reservas.every(r=>r.listo)?'Todo preparado':'Nada que preparar aún'))),
      d.hacer.length>0&&h('ul',{class:'exs-h',tabindex:'0','aria-label':t('Por preparar')},d.hacer.map(x=>h('li',{},h('span',{class:'exs-p'},foto(d.reservas.flatMap(r=>r.items).find(y=>y.id===x.id)?.foto,x.name),h('b',{},String(x.qty))),x.name))),
      h('ul',{class:'exs-l'},d.reservas.map(tarjeta)))):[h('p',{class:'exs-v'},t(D.ofrece.length?'Nadie ha pedido nada todavía. Cuando lo hagan, saldrá aquí por días.':'Aún no ofreces nada.'))]),D.puede?ofrece():'');
    if(act){const q=k=>[...cuerpo.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k&&!x.disabled);(q(act)||cuerpo.querySelector('[data-k]:not([disabled])'))?.focus({preventScroll:true})}
  }
  function pon(r){const k=JSON.stringify(r);if(k===vio&&!mal)return;vio=k;const suyo=tocado();D=r;if(!suyo){sel=null;plazo=r.plazo}else{for(const id of [...sel])if(!r.carta?.some(i=>i.id===id))sel.delete(id)}pinta()}
  async function repasa(){
    if(manda)return;const n=++turno,r=await call({action:'extras'}).catch(()=>({}));if(n!==turno||manda)return;
    if(r.ok){if(!D)mal='';return pon(r)}if(D)return;mal=t(r.status===403||r.reason==='role'?'No tienes acceso a esta parte.':r.reason==='unavailable'||r.reason==='off'?'Aún no está disponible en este entorno.':'No se han podido leer las reservas.');pinta();
  }
  async function listo(r,si){if(manda)return;manda='l'+r.id;mal='';turno++;const x=await call({action:'extras-listo',id:r.id,version:r.version,listo:si}).catch(()=>({}));manda='';vio='';if(x.reservas)pon({...x,ok:true});mal=x.ok?'':falla(x);pinta();if(x.ok)di(si?t('Preparado: {g}',{g:r.guest}):t('Vuelve a estar por preparar: {g}',{g:r.guest}))}
  async function guarda(){if(manda||!tocado())return;manda='guarda';mal='';turno++;pinta();const x=await call({action:'extras-ajustes',items:[...sel],plazo}).catch(()=>({}));manda='';if(x.ok){sel=null;vio='';pon(x);di(t('Guardado.'))}else{mal=falla(x);pinta();cuerpo.querySelector('.exs-m')?.scrollIntoView({block:'nearest'})}}
  I.onChange(()=>pinta());pinta();await repasa();return {box,repasa};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-extras-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'ext-s'});panel.append(sec);const m=await mountExtras(sec,{call});let visto=false;
  new IntersectionObserver(e=>{const v=e.some(x=>x.isIntersecting);if(v&&!visto){m.repasa();const sc=document.getElementById('studio-scroll');if(sc)m.box.style.setProperty('--pie',`-${getComputedStyle(sc).paddingBottom}`)}visto=v}).observe(sec);
  const reloj=setInterval(()=>{if(!m.box.isConnected&&!document.getElementById('studio'))return clearInterval(reloj);if(visto&&!document.hidden&&m.box.isConnected)m.repasa()},30000);return m;
}
