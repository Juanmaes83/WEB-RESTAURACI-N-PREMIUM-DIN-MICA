/* Cupones (C25, 30/12/2026) · la pantalla que faltaba: el dueño crea un código de descuento y el servidor lo aplica.
   · No calcula nada: las reglas son las de siempre, commerce/promotions.mjs. Aquí solo se escriben, en `modules.storefront.checkout.promos`,
     que es de donde ya las leen la bolsa y server/quotes.mjs. Cuentan cuando se publica la web.
   · No deja crear un cupón que ponga el pedido a cero: no habría nada que cobrar y el pago se quedaría a medias.
   · Lo que no enseña (local, acumulable) se conserva tal cual.
   DORMIDO: lo carga class4-runtime-guard.js con cupones-status encendido (CUPONES_TEST). Ver docs/CUPONES.md */
import {codeOf,normalizePromo} from './commerce/promotions.mjs';

export const RUTA='modules.storefront.checkout.promos',MAX_PORCENTAJE=70,MARGEN=100;   /* céntimos que quedan siempre por pagar */
const DIA=/^\d{4}-\d{2}-\d{2}$/,lista=v=>Array.isArray(v)?v:[];
/* «5», «5,50», «5.50 €» → céntimos; vacío → 0; lo que no se entiende → NaN */
export function centimos(v){const s=String(v??'').replace(/[€\s]/g,'').replace(',','.');if(!s)return 0;return /^\d{1,6}(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):NaN}
export const estado=(p,hoy)=>p.until&&hoy>p.until?'caducado':p.from&&hoy<p.from?'pronto':'activo';

/* lo escrito en el formulario → el cupón que se guarda, o la casilla que hay que mirar y por qué */
export function revisa(f,{promos=[],antes=null,hoy=''}={}){
  const mal=(campo,texto,datos)=>({ok:false,campo,texto,datos}),code=codeOf(f.code),viejo=codeOf(antes?.code);
  if(!/^[A-Z0-9-]{3,24}$/.test(code))return mal('code','El código lleva de 3 a 24 letras o números, sin eñes ni acentos.');
  if(lista(promos).some(p=>codeOf(p?.code)===code&&code!==viejo))return mal('code','Ya tienes un cupón con ese código.');
  const kind=f.kind==='fixed'?'fixed':'percent',minSubtotalMinor=centimos(f.min);let valueMinor=0,percent=0;
  if(kind==='percent'){
    percent=Number(String(f.valor??'').replace(/[%\s]/g,'').replace(',','.'));
    if(!(percent>=1&&percent<=MAX_PORCENTAJE))return mal('valor','Pon un número del 1 al {n}.',{n:MAX_PORCENTAJE});
  }else{valueMinor=centimos(f.valor);if(!(valueMinor>0))return mal('valor','Pon cuántos euros descuenta. Por ejemplo, 5.')}
  if(!(minSubtotalMinor>=0))return mal('min','Pon solo el importe. Por ejemplo, 20.');
  if(kind==='fixed'&&minSubtotalMinor<valueMinor+MARGEN)return mal('min','Pon un pedido mínimo de {n} o más: así siempre queda algo por pagar.',{n:valueMinor+MARGEN});
  const from=DIA.test(f.from||'')?f.from:'',until=DIA.test(f.until||'')?f.until:'';
  if(until&&hoy&&until<hoy&&until!==antes?.until)return mal('until','Ese día ya ha pasado.');
  if(from&&until&&until<from)return mal('until','El último día va después del primero.');
  const usos=String(f.usos??'').trim();if(usos&&!/^[1-9]\d{0,5}$/.test(usos))return mal('usos','Pon cuántas veces se puede usar, o déjalo vacío.');
  const cupon={...(antes||{}),code,kind,valueMinor,percent,from,until,minSubtotalMinor,maxUses:usos?Number(usos):0,excludeIds:[...new Set(lista(f.fuera))]};
  return normalizePromo(cupon)?{ok:true,cupon}:mal('valor','Revisa cuánto descuenta.');
}

export function monta(root=window){
  const doc=root.document,I=root.RestaurantIdiomas,C=()=>root.RestaurantStudioConfig;if(root.RestaurantCuponesStudio||!I)return;
  const t=I.t,el=(k,c,x)=>{const n=doc.createElement(k);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  I.add({'Cupones':'Coupons','Un código que tu cliente escribe al pedir y le baja el precio.':'A code your customer types when ordering to pay less.',
    'Nuevo cupón':'New coupon','Cambiar el cupón':'Change the coupon','Código':'Code','Corto y fácil de decir en voz alta.':'Short and easy to say out loud.','Cuánto descuenta':'How much it takes off','En':'In','Porcentaje (%)':'Percentage (%)','Euros (€)':'Euros (€)',
    'Más opciones':'More options','Pedido mínimo, en euros':'Minimum order, in euros','Desde el día':'From','Hasta el día, incluido':'Until, included','Cuántas veces se puede usar en total':'How many times it can be used in all','Vacío: sin límite.':'Empty: no limit.','Platos que no entran':'Dishes left out',
    'Crear el cupón':'Create the coupon','Guardar':'Save','Dejarlo como estaba':'Leave it as it was','Tus cupones':'Your coupons','Todavía no tienes ninguno.':'You do not have any yet.',
    'Activo':'Active','Caducado':'Expired','Empieza el {x}':'Starts on {x}','{x} de descuento':'{x} off','Pedido mínimo {x}':'Minimum order {x}','Del {a} al {b}':'From {a} to {b}','Desde el {a}':'From {a}','Hasta el {b}':'Until {b}','{n} usos en total':'{n} uses in all','1 uso en total':'1 use in all','{n} platos no entran':'{n} dishes left out','1 plato no entra':'1 dish left out',
    'Cambiar':'Change','Quitar':'Remove','Copiar para tus clientes':'Copy for your customers','Con el código {c} tienes {x} de descuento en tu pedido.':'Use the code {c} to get {x} off your order.','Copiado. Pégalo donde quieras.':'Copied. Paste it wherever you like.','No se ha podido copiar en este navegador.':'It could not be copied in this browser.',
    'Cupón {c} creado. Contará cuando publiques tu web.':'Coupon {c} created. It will count once you publish your website.','Cupón {c} guardado. El cambio contará cuando publiques tu web.':'Coupon {c} saved. The change will count once you publish your website.','Cupón {c} quitado. Dejará de valer cuando publiques tu web.':'Coupon {c} removed. It will stop working once you publish your website.','Recuperarlo':'Bring it back','Cupón {c} recuperado.':'Coupon {c} is back.',
    'Se usan en tu tienda, al pedir. Quien los crea o los quita eres tú; cuentan cuando publicas tu web.':'They are used in your shop, when ordering. You create and remove them; they count once you publish your website.','No es un secreto: quien sepa buscar puede encontrar el código en tu web. Para algo valioso, pon un límite de usos y un último día.':'It is not a secret: someone who knows where to look can find the code on your website. For anything valuable, set a limit of uses and a last day.',
    'El código lleva de 3 a 24 letras o números, sin eñes ni acentos.':'The code has 3 to 24 letters or numbers, with no accents.','Ya tienes un cupón con ese código.':'You already have a coupon with that code.','Pon un número del 1 al {n}.':'Enter a number from 1 to {n}.','Pon cuántos euros descuenta. Por ejemplo, 5.':'Enter how many euros it takes off. For example, 5.','Pon solo el importe. Por ejemplo, 20.':'Enter just the amount. For example, 20.','Pon un pedido mínimo de {n} o más: así siempre queda algo por pagar.':'Set a minimum order of {n} or more, so there is always something left to pay.','Ese día ya ha pasado.':'That day has already passed.','El último día va después del primero.':'The last day comes after the first.','Pon cuántas veces se puede usar, o déjalo vacío.':'Enter how many times it can be used, or leave it empty.','Revisa cuánto descuenta.':'Check how much it takes off.'});
  const Q='#studio .cup';
  doc.head.append(Object.assign(el('style'),{textContent:`${Q}{font:16px/1.45 system-ui;color:#17140f;padding-bottom:40px;max-width:760px}${Q} *{box-sizing:border-box}
  ${Q} h4{font:600 20px/1.25 system-ui;letter-spacing:0;text-transform:none;margin:26px 0 10px;color:inherit}${Q} h4:focus{outline:none}${Q} p{margin:0 0 10px;font:16px/1.45 system-ui;color:inherit;max-width:62ch}${Q} small{font:15px/1.4 system-ui;color:#4c463b;font-weight:400}
  ${Q} button{width:auto;min-height:44px;margin:0;padding:8px 14px;border:1px solid #17140f;border-radius:0;background:#fffdf8;color:#17140f;font:600 15px/1.25 system-ui;letter-spacing:0;text-transform:none;cursor:pointer}${Q} .cup-si{background:#17140f;color:#fff;min-height:52px;font-size:17px}
  ${Q} :is(button,input,select,summary):focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
  ${Q} .cup-fila{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;margin:0 0 12px}${Q} label{display:flex;flex-direction:column;gap:5px;flex:1 1 190px;min-width:0;margin:0;font:600 15px/1.35 system-ui;letter-spacing:0;text-transform:none;color:inherit}
  ${Q} :is(input:not([type=checkbox]),select[data-cup]){-webkit-appearance:none;appearance:none;width:100%;min-width:0;min-height:48px;margin:0;padding:10px;border:1px solid #17140f;border-radius:0;background:#fff;color:#17140f;font:16px/1.4 system-ui}${Q} [data-cup=code]{text-transform:uppercase}${Q} ::placeholder{color:#6b6457;text-transform:none}
  ${Q} select[data-cup]{padding-right:34px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%2317140f' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E") no-repeat right 12px center}
  ${Q} [aria-invalid=true]{border:2px solid #8f2a18!important}${Q} .cup-mal{display:block;color:#8f2a18;font:600 15px/1.4 system-ui;margin:0 0 12px}${Q} .cup-mal:empty{display:none}
  ${Q} details{margin:0 0 14px;border-top:1px solid #d6cfc1;border-bottom:1px solid #d6cfc1}${Q} summary{min-height:48px;display:flex;align-items:center;gap:8px;cursor:pointer;font:600 16px/1.3 system-ui;list-style:none;letter-spacing:0;text-transform:none;color:inherit}${Q} summary::-webkit-details-marker{display:none}${Q} summary::before{content:'+';font-size:20px;width:16px}${Q} details[open]>summary::before{content:'–'}
  ${Q} fieldset{border:0;margin:6px 0 14px;padding:0;min-width:0}${Q} legend{font:600 15px/1.35 system-ui;padding:0;margin:0 0 4px;letter-spacing:0;text-transform:none;color:inherit}${Q} .cup-platos{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:0 14px;max-height:260px;overflow:auto}${Q} .cup-platos label{flex-direction:row;align-items:center;gap:10px;min-height:44px;font-weight:400;overflow-wrap:anywhere}${Q} .cup-platos input{width:22px;height:22px;margin:0 0 0 4px;flex:none}
  ${Q} ul{list-style:none;margin:0;padding:0}${Q} li{padding:16px 0;border-top:1px solid #d6cfc1}${Q} li .cup-fila{margin:10px 0 0;gap:8px}${Q} .cup-cod{display:inline-block;padding:5px 12px;border:2px dashed #17140f;background:#fff;font:700 18px/1.3 system-ui;letter-spacing:.04em;overflow-wrap:anywhere;margin:0 10px 6px 0}${Q} .cup-est{font:600 15px/1.4 system-ui;color:#1f5c35}${Q} .cup-est[data-e=caducado]{color:#8f2a18}${Q} .cup-est[data-e=pronto]{color:#4c463b}${Q} li p{margin:4px 0 0}
  ${Q} .cup-di{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:14px 0 0;padding:10px 12px;border-left:3px solid #17140f;background:#fff}${Q} .cup-di:not(:has(button,span:not(:empty))){display:none}`}));

  const hoy=()=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:C()?.get('modules.storefront.timezone')||'Europe/Madrid'}).format(new Date())}catch{return new Date().toISOString().slice(0,10)}};
  const leng=()=>I.lang()==='en'?'en-GB':'es-ES',euros=m=>new Intl.NumberFormat(leng(),{style:'currency',currency:'EUR',minimumFractionDigits:m%100?2:0}).format(m/100);
  const dia=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12).toLocaleDateString(leng(),{day:'numeric',month:'long',year:'numeric'})};
  const todos=()=>lista(C()?.get(RUTA)),rebaja=p=>p.kind==='fixed'?euros(p.valueMinor):I.number(p.percent,p.percent%1?1:0)+' %';
  const guarda=L=>C().set(RUTA,L),aCaja=m=>m?String(m/100).replace('.',I.lang()==='en'?'.':','):'';
  let host=null,antes=null,quitado=null,mas=false,F=null,firma='';
  const vacio=()=>({code:'',kind:'percent',valor:'',min:'',from:'',until:'',usos:'',fuera:[]});
  const deCupon=p=>({code:p.code,kind:p.kind,valor:p.kind==='fixed'?aCaja(p.valueMinor):aCaja(p.percent*100),min:aCaja(p.minSubtotalMinor),from:p.from,until:p.until,usos:p.maxUses?String(p.maxUses):'',fuera:[...p.excludeIds]});
  const boton=(x,k,f,di)=>{const b=el('button','',x);b.type='button';b.dataset.cup=k;if(di)b.setAttribute('aria-label',di);b.addEventListener('click',f);return b};
  const pon=(...n)=>{const f=el('div','cup-fila');f.append(...n.filter(Boolean));return f};
  const busca=k=>host.querySelector(`[data-cup="${k}"]`);
  function dice(x,extra){const d=host.querySelector('.cup-di');d.querySelector('button')?.remove();d.firstChild.textContent='';root.setTimeout(()=>{d.firstChild.textContent=x},30);if(extra)d.append(extra)}

  function casilla(k,nombre,o={}){
    const l=el('label','',t(nombre)),i=el('input');i.dataset.cup=k;i.type=o.type||'text';i.value=F[k];i.autocomplete='off';if(o.mode)i.inputMode=o.mode;if(o.ph)i.placeholder=o.ph;if(o.max)i.maxLength=o.max;
    i.setAttribute('aria-describedby','cup-mal'+(o.nota?' cup-n-'+k:''));i.addEventListener('input',()=>{F[k]=i.value;if(i.hasAttribute('aria-invalid')){i.removeAttribute('aria-invalid');host.querySelector('.cup-mal').textContent=''}});l.append(i);
    if(o.nota){const s=el('small','',t(o.nota));s.id='cup-n-'+k;l.append(s)}return l;
  }
  function formulario(){
    F??=vacio();const f=el('form'),h=el('h4','',t(antes?'Cambiar el cupón':'Nuevo cupón'));f.noValidate=true;h.id='cup-t';h.tabIndex=-1;f.setAttribute('aria-labelledby','cup-t');
    const kl=el('label','',t('En')),ks=el('select');ks.dataset.cup='kind';for(const [v,x] of [['percent','Porcentaje (%)'],['fixed','Euros (€)']]){const o=el('option','',t(x));o.value=v;ks.append(o)}ks.value=F.kind;kl.append(ks);
    const min=casilla('min','Pedido mínimo, en euros',{mode:'decimal',max:9,ph:'20'}),valor=casilla('valor','Cuánto descuenta',{mode:'decimal',max:7,ph:'10'}),arriba=pon(valor,kl),d=el('details'),s=el('summary','',t('Más opciones')),juntos=el('div','cup-fila');
    /* en euros, el pedido mínimo hace falta: sale a la vista y no dentro de «Más opciones» */
    const sitio=()=>{(F.kind==='fixed'?arriba:juntos).append(min)};ks.addEventListener('change',()=>{F.kind=ks.value;sitio()});
    d.open=mas;d.addEventListener('toggle',()=>{mas=d.open});juntos.append(casilla('from','Desde el día',{type:'date'}),casilla('until','Hasta el día, incluido',{type:'date'}),casilla('usos','Cuántas veces se puede usar en total',{mode:'numeric',max:6,nota:'Vacío: sin límite.'}));sitio();
    d.append(s,juntos);
    const platos=lista(C()?.get('dishes')).filter(x=>x?.id&&x.name);
    if(platos.length){const fs=el('fieldset'),r=el('div','cup-platos');fs.append(el('legend','',t('Platos que no entran')));for(const p of platos){const l=el('label'),i=el('input');i.type='checkbox';i.dataset.fuera=p.id;i.checked=F.fuera.includes(p.id);i.addEventListener('change',()=>{F.fuera=i.checked?[...F.fuera,p.id]:F.fuera.filter(x=>x!==p.id)});l.append(i,el('span','',p.name));r.append(l)}fs.append(r);d.append(fs)}
    const mal=el('p','cup-mal');mal.id='cup-mal';mal.setAttribute('role','alert');
    const si=el('button','cup-si',t(antes?'Guardar':'Crear el cupón'));si.type='submit';si.dataset.cup='crear';
    f.append(h,pon(casilla('code','Código',{max:24,ph:'HOLA10',nota:'Corto y fácil de decir en voz alta.'})),arriba,d,mal,pon(si,antes&&boton(t('Dejarlo como estaba'),'dejar',()=>{const c=antes.code;cierra();pinta();host.querySelector(`[data-cambia="${c}"]`)?.focus()})));
    f.addEventListener('submit',e=>{e.preventDefault();const L=todos(),r=revisa(F,{promos:L,antes,hoy:hoy()});f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));mal.textContent='';
      if(!r.ok){dice('');if(['from','until','usos'].includes(r.campo)||(r.campo==='min'&&F.kind==='percent'))d.open=true;mal.textContent=t(r.texto,r.campo==='min'&&r.datos?{n:euros(r.datos.n)}:r.datos);const i=busca(r.campo);i.setAttribute('aria-invalid','true');i.focus();return}
      const era=antes,c=codeOf(era?.code);cierra();quitado=null;guarda(era?L.map(p=>codeOf(p?.code)===c?r.cupon:p):[...L,r.cupon]);pinta();
      dice(t(era?'Cupón {c} guardado. El cambio contará cuando publiques tu web.':'Cupón {c} creado. Contará cuando publiques tu web.',{c:r.cupon.code}));host.querySelector(`[data-cambia="${r.cupon.code}"]`)?.focus({preventScroll:true});host.querySelector('.cup-di').scrollIntoView({block:'nearest'})});
    return f;
  }
  const cierra=()=>{antes=null;F=vacio();mas=false};
  function ficha(crudo){
    const p=normalizePromo(crudo);if(!p)return null;const li=el('li'),e=estado(p,hoy()),cab=el('div'),st=el('span','cup-est',e==='pronto'?t('Empieza el {x}',{x:dia(p.from)}):t(e==='activo'?'Activo':'Caducado'));st.dataset.e=e;li.dataset.cupon=p.code;cab.append(el('b','cup-cod',p.code),st);
    const n=p.excludeIds.length,x=[t('{x} de descuento',{x:rebaja(p)}),p.minSubtotalMinor&&t('Pedido mínimo {x}',{x:euros(p.minSubtotalMinor)}),p.from&&p.until?t('Del {a} al {b}',{a:dia(p.from),b:dia(p.until)}):p.from?t('Desde el {a}',{a:dia(p.from)}):p.until&&t('Hasta el {b}',{b:dia(p.until)}),p.maxUses&&(p.maxUses===1?t('1 uso en total'):t('{n} usos en total',{n:p.maxUses})),n&&(n===1?t('1 plato no entra'):t('{n} platos no entran',{n}))].filter(Boolean);
    const cambia=boton(t('Cambiar'),'cambiar',()=>{antes=crudo;F=deCupon(p);mas=!!(p.from||p.until||p.maxUses||n||(p.kind==='percent'&&p.minSubtotalMinor));pinta();const h=host.querySelector('#cup-t');h.scrollIntoView({block:'start'});h.focus({preventScroll:true})},t('Cambiar')+' '+p.code);cambia.dataset.cambia=p.code;
    const copia=e!=='caducado'&&boton(t('Copiar para tus clientes'),'copiar',async()=>{const s=[t('Con el código {c} tienes {x} de descuento en tu pedido.',{c:p.code,x:rebaja(p)}),...x.slice(1).filter(q=>!/usos? en total|uses? in all/.test(q)).map(q=>q+'.')].join(' ');try{await root.navigator.clipboard.writeText(s);dice(t('Copiado. Pégalo donde quieras.'))}catch{dice(t('No se ha podido copiar en este navegador.'))}},t('Copiar para tus clientes')+' '+p.code);
    const quita=boton(t('Quitar'),'quitar',()=>{const L=todos(),i=L.findIndex(q=>codeOf(q?.code)===p.code);if(i<0)return;const q={i,cupon:L[i]};quitado=q;if(codeOf(antes?.code)===p.code)cierra();guarda(L.filter((_,j)=>j!==i));pinta();
      const b=boton(t('Recuperarlo'),'recuperar',()=>{const M=[...todos()];if(!M.some(z=>codeOf(z?.code)===p.code))M.splice(q.i,0,q.cupon);quitado=null;guarda(M);pinta();dice(t('Cupón {c} recuperado.',{c:p.code}));host.querySelector(`[data-cambia="${p.code}"]`)?.focus()});
      dice(t('Cupón {c} quitado. Dejará de valer cuando publiques tu web.',{c:p.code}),b);b.focus()},t('Quitar')+' '+p.code);
    li.append(cab,el('p','',x.join(' · ')),pon(copia,cambia,quita));return li;
  }
  function pintaLista(){
    const L=todos().map(ficha).filter(Boolean),z=host.querySelector('.cup-lista'),h=el('h4','',t('Tus cupones'));firma=JSON.stringify(todos());
    if(L.length){const u=el('ul');u.append(...L);z.replaceChildren(h,u)}else z.replaceChildren(h,el('p','',t('Todavía no tienes ninguno.')));
  }
  function pinta(){
    if(!host)return;const di=el('div','cup-di'),z=el('div','cup-lista'),s=el('span');s.setAttribute('role','status');di.append(s);
    host.replaceChildren(formulario(),di,z,el('p','',t('Se usan en tu tienda, al pedir. Quien los crea o los quita eres tú; cuentan cuando publicas tu web.')),el('p','',t('No es un secreto: quien sepa buscar puede encontrar el código en tu web. Para algo valioso, pon un límite de usos y un último día.')));pintaLista();
  }
  /* deshacer, importar o cambiar de proyecto: la lista se pone al día sin borrar lo que se está escribiendo */
  doc.addEventListener('restaurant:config-applied',()=>{if(host&&JSON.stringify(todos())!==firma)pintaLista()});

  let btn=null,panel=null;
  function show(){doc.querySelectorAll('#studio .studio-nav button').forEach(b=>b.classList.toggle('active',b===btn));doc.querySelectorAll('#studio .studio-panel').forEach(x=>{x.hidden=x!==panel});if(!host){host=panel.querySelector('.cup');pinta()}const sc=doc.querySelector('#studio-scroll');if(sc)sc.scrollTop=0}
  function install(){
    const nav=doc.querySelector('#studio .studio-nav'),scroll=doc.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;
    panel=el('section','studio-panel');panel.dataset.panel='cupones';panel.hidden=true;const intro=el('div','panel-intro'),h=el('h3'),p=el('p');intro.append(h,p);btn=el('button');btn.type='button';btn.dataset.panel='cupones';
    const di=()=>{h.textContent=btn.textContent=t('Cupones');p.textContent=t('Un código que tu cliente escribe al pedir y le baja el precio.')};di();I.onChange(()=>{di();pinta()});
    panel.append(intro,el('div','cup'));scroll.append(panel);nav.append(btn);btn.addEventListener('click',show);doc.documentElement.dataset.cupones='listo';return true;
  }
  if(!install()){const mo=new root.MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(doc.documentElement,{childList:true,subtree:true})}
  root.RestaurantCuponesStudio=Object.freeze({show});
}
if(typeof window!=='undefined')monta();
