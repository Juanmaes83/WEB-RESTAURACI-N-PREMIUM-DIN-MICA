/* C5 · Studio · Tarjeta de sellos (29/12/2026, dormida con SELLOS_TEST). La monta studio-customers.mjs, así que sale igual en el ordenador y en el Studio móvil.
   Arriba, leer el código del cliente: cámara, foto o lector de mostrador. El servidor decide si hay sello o premio; aquí solo se pregunta.
   Abajo, los ajustes de la tarjeta (modules.sellos), solo en el ordenador: se ven en la web al publicar. */
import {normalizeCard,GOALS,localDay} from './commerce/sellos.mjs';
export const EN={
'Tarjeta de sellos':'Stamp card','El cliente abre «Mi cuenta», pulsa «Enseñar mi código» y tú lo lees. Un sello por día.':'Customers open “My account”, tap “Show my code” and you read it. One stamp a day.',
'Leer el código del cliente':'Read the customer’s code','Cerrar la cámara':'Close the camera','Usar una foto':'Use a photo','Código o lector de mostrador':'Code or counter scanner','Comprobar':'Check',
'Pon el código del cliente dentro de la imagen.':'Hold the customer’s code inside the picture.','Leyendo…':'Reading…','Comprobando…':'Checking…',
'No hay permiso para usar la cámara. Usa una foto o el lector.':'There is no permission to use the camera. Use a photo or the scanner.','Este aparato no tiene cámara. Usa una foto o el lector.':'This device has no camera. Use a photo or the scanner.','Otra aplicación está usando la cámara. Ciérrala y prueba otra vez.':'Another app is using the camera. Close it and try again.','No se ha podido abrir el lector. Comprueba la conexión.':'The reader could not open. Check the connection.',
'En esa foto no se ve ningún código de sellos.':'No stamp code can be seen in that photo.','Ese código no es de este local.':'That code is not from this restaurant.','El código ha caducado. Pide al cliente que lo enseñe otra vez.':'The code has expired. Ask the customer to show it again.','Tu cuenta no puede poner sellos.':'Your account cannot add stamps.','Ese cliente ha borrado su cuenta.':'That customer has deleted their account.','Ese socio ha salido del club.':'That member has left the club.',
'La tarjeta no está activa en este entorno.':'The card is not active in this environment.','La tarjeta no está publicada. Rellénala, guárdala y publica la web.':'The card is not published. Fill it in, save it and publish the website.','No hay conexión: no se ha hecho nada seguro. Vuelve a comprobar el código.':'You are offline: nothing is certain. Check the code again.',
'Cliente sin nombre':'Customer with no name','{n}: {s} de {g} sellos.':'{n}: {s} of {g} stamps.','{n}: premio listo.':'{n}: reward ready.','{n}: {r} premios listos.':'{n}: {r} rewards ready.','Hoy ya tiene su sello.':'They already have today’s stamp.',
'Poner el sello de hoy':'Add today’s stamp','Entregar: {p}':'Hand over: {p}','Sí, se lo entrego ahora':'Yes, I am handing it over now','Todavía no':'Not yet','Terminar':'Done',
'Sello puesto.':'Stamp added.','No se ha puesto otro: ya tenía el de hoy.':'No new stamp: they already had today’s.','Premio entregado. Se han gastado {g} sellos.':'Reward handed over. {g} stamps used.','Con este código ya se entregó un premio. No se ha gastado nada más.':'A reward was already handed over with this code. Nothing else was used.','No tiene sellos suficientes.':'They do not have enough stamps.',
'Ajustes de la tarjeta':'Card settings','Ofrecer la tarjeta de sellos':'Offer the stamp card','Sellos para el premio':'Stamps for the reward','Premio':'Reward','Premio en inglés (opcional)':'Reward in English (optional)','Por ejemplo: un postre de la casa':'For example: a homemade dessert',
'Guardar la tarjeta':'Save the card','Escribe el premio: sin él la tarjeta no se enseña.':'Write the reward: without it the card is not shown.','Guardado. Publica la web para que se vea.':'Saved. Publish the website for it to show.',
'Los pedidos de la web cuentan desde el día en que la enciendes. Si subes el número, quien ya tiene sellos conserva el suyo hasta gastarlos. Si cambias el premio, quien ya lo ganó recibirá el nuevo. Si la apagas, los sellos no se borran, pero el cliente deja de verlos.':'Web orders count from the day you switch it on. If you raise the number, customers who already have stamps keep theirs until they use them. If you change the reward, anyone who already earned it will get the new one. If you switch it off, stamps are not deleted, but customers stop seeing them.',
'El premio y el número de sellos se cambian en el Studio del ordenador.':'The reward and the number of stamps are changed in the desktop Studio.'};
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on')||k==='value'||k==='checked')n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const CSS=`.sl{display:grid;gap:12px;border-top:1px solid #e3dccf;padding-top:14px;margin-top:4px}.sl [hidden]{display:none!important}.sl :is(h5,h6){margin:0;font-size:.92rem}.sl-r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sl :is(button,.sl-f){min-height:44px}.sl-f{display:inline-flex;align-items:center;position:relative;cursor:pointer}.sl-f input{position:absolute;opacity:0;width:1px!important;height:1px;min-height:0!important}.sl-f:focus-within{outline:2px solid #1d4f91;outline-offset:2px}
.sl-g{display:grid;gap:10px}.sl-g label{display:grid;gap:4px}.sl-g label.sl-c{display:flex;align-items:center;gap:10px;min-height:44px}.sl-c input{width:22px;height:22px;flex:none}.sl-g :is(input:not([type=checkbox]),select){font:inherit;font-size:16px;min-height:44px;padding:.5rem .6rem;border:1px solid #b9b0a0;border-radius:8px;background:#fff;color:#1d1b17;width:100%}
.sl-g select{-webkit-appearance:none;appearance:none;padding-right:2.4rem;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%231d1b17' stroke-width='2'/%3E%3C/svg%3E") no-repeat right .8rem center}
.sl-v{position:relative;overflow:hidden;border-radius:12px;background:#111;aspect-ratio:4/3;max-width:420px}.sl-v video{width:100%;height:100%;object-fit:cover;display:block}.sl-v::after{content:"";position:absolute;left:22%;right:22%;top:12%;bottom:12%;border:3px solid #fff;border-radius:16px;box-shadow:0 0 0 999px #0006;pointer-events:none}
.sl-t{border:2px solid #1d1b17;border-radius:12px;padding:14px;display:grid;gap:10px;outline-offset:2px}.sl-t strong{font-size:1.15rem;line-height:1.3}.sl-d{display:flex;flex-wrap:wrap;gap:6px}.sl-d i{width:22px;height:22px;border-radius:50%;border:2px solid #8a8172;box-sizing:border-box}.sl-d i.on{background:#1d1b17;border-color:#1d1b17}`;
const SHAPE=/^[SM][A-Z2-7]{58}$/,CAM={permiso:'No hay permiso para usar la cámara. Usa una foto o el lector.','sin-camara':'Este aparato no tiene cámara. Usa una foto o el lector.',ocupada:'Otra aplicación está usando la cámara. Ciérrala y prueba otra vez.',lector:'No se ha podido abrir el lector. Comprueba la conexión.'};
const WHY={code:'Ese código no es de este local.',expired:'El código ha caducado. Pide al cliente que lo enseñe otra vez.',role:'Tu cuenta no puede poner sellos.',session:'Tu cuenta no puede poner sellos.','no-profile':'Ese cliente ha borrado su cuenta.','no-member':'Ese socio ha salido del club.',sellos:'La tarjeta no está publicada. Rellénala, guárdala y publica la web.',unavailable:'La tarjeta no está activa en este entorno.',balance:'No tiene sellos suficientes.'};
export async function mount(box,{call,before=null,reader=()=>import('./studio-movil-lector.mjs'),now=()=>Date.now()}){
  if(box.querySelector('[data-sellos-local]'))return;await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('sl-css'))document.head.append(Object.assign(h('style',{id:'sl-css'}),{textContent:CSS}));
  const root=h('section',{class:'sl','data-sellos-local':'','aria-labelledby':'sl-t'}),cfg=()=>window.RestaurantStudioConfig,desk=()=>typeof cfg()?.patch==='function';before?box.insertBefore(root,before):box.append(root);
  let cam=null,opening=0,code='',R=null,say='',vars={},asking=false,busy=false,form=null,saved='';
  const video=h('video',{muted:true,playsinline:true}),B=(k,on,x={})=>h('button',{type:'button',class:'rs-bill__ghost',onclick:on,...x},t(k));
  const tell=(k,v={})=>{say=k;vars=v;const p=root.querySelector('[data-sl-dice]');if(p)p.textContent=k?t(k,v):''};
  const shut=()=>{opening++;cam?.stop?.();cam=null};
  async function camera(){
    if(cam){shut();tell('');return draw()}
    R=null;const mine=++opening;cam={stop(){}};tell('Pon el código del cliente dentro de la imagen.');draw();
    try{const m=await reader(),c=await m.live(video,{qr:SHAPE,onCode:x=>{shut();check(x)}});if(mine!==opening||!root.isConnected)return c.stop();cam=c;
      /* al salir de la pantalla la cámara se apaga sola */
      const gone=setInterval(()=>{if(mine!==opening)clearInterval(gone);else if(!root.isConnected||document.hidden){clearInterval(gone);shut();if(root.isConnected)draw()}},700);
    }catch(e){if(mine!==opening)return;shut();tell(CAM[e?.why]||CAM.lector);draw()}
  }
  async function photo(file){if(!file)return;shut();R=null;tell('Leyendo…');draw();let c=null;try{c=await (await reader()).codeInFile(file,{qr:SHAPE})}catch{return tell(CAM.lector)}c?check(c):tell('En esa foto no se ve ningún código de sellos.')}
  async function send(op){const r=await call({sellos:op,code}).catch(()=>null);return r&&r.status?r:null}
  async function check(x){if(busy)return;busy=true;code=String(x).toUpperCase().replace(/[^A-Z2-7]/g,'');if(code[0]==='S')root.dispatchEvent(new CustomEvent('club-codigo',{bubbles:true,detail:code}));   /* C6 (solo quien tiene cuenta): los juegos del club miran con este mismo código si hay premios */
    R=null;asking=false;tell('Comprobando…');draw();const r=await send('leer');busy=false;if(r?.ok){R=r;tell('')}else tell(r?WHY[r.reason]||CAM.lector:'No hay conexión: no se ha hecho nada seguro. Vuelve a comprobar el código.');draw();if(R)root.querySelector('.sl-t')?.focus()}
  async function act(op){
    if(busy)return;busy=true;asking=false;tell('Comprobando…');draw();const r=await send(op);busy=false;const g=R.card.goal;if(r?.card)R=r;
    if(!r)tell('No hay conexión: no se ha hecho nada seguro. Vuelve a comprobar el código.');else if(!r.ok)tell(WHY[r.reason]||CAM.lector);
    else if(op==='poner')tell(r.added?'Sello puesto.':'No se ha puesto otro: ya tenía el de hoy.');else tell(r.redeemed?'Premio entregado. Se han gastado {g} sellos.':'Con este código ya se entregó un premio. No se ha gastado nada más.',{g});
    if(op==='canjear'&&r?.ok)R={...R,done:true};draw();root.querySelector('.sl-t')?.focus();
  }
  function customer(){
    const c=R.card,n=R.name||t('Cliente sin nombre'),prize=I.lang()==='en'&&c.prizeEn||c.prize,lock={disabled:busy};
    return h('div',{class:'sl-t',tabindex:'-1','data-sl-cliente':''},h('strong',{},c.rewards>1?t('{n}: {r} premios listos.',{n,r:c.rewards}):c.rewards?t('{n}: premio listo.',{n}):t('{n}: {s} de {g} sellos.',{n,s:c.stamps,g:c.goal})),
      h('span',{class:'sl-d','aria-hidden':'true'},Array.from({length:c.goal},(_,i)=>h('i',{class:i<c.filled?'on':null}))),c.today?h('p',{},t('Hoy ya tiene su sello.')):null,
      asking?h('div',{class:'sl-r'},h('button',{type:'button',class:'rs-bill__cta','data-sl-si':'',onclick:()=>act('canjear'),...lock},t('Sí, se lo entrego ahora')),B('Todavía no',()=>{asking=false;draw();root.querySelector('[data-sl-canjear]')?.focus()},lock))
      :h('div',{class:'sl-r'},c.today?null:h('button',{type:'button',class:'rs-bill__cta','data-sl-poner':'',onclick:()=>act('poner'),...lock},t('Poner el sello de hoy')),
        c.rewards&&!R.done?h('button',{type:'button',class:c.today?'rs-bill__cta':'rs-bill__ghost','data-sl-canjear':'',onclick:()=>{asking=true;tell('');draw();root.querySelector('[data-sl-si]').focus()},...lock},t('Entregar: {p}',{p:prize})):null,
        B('Terminar',()=>{R=null;code='';tell('');draw();root.querySelector('[data-sl-camara]')?.focus()},lock)));
  }
  function settings(){
    if(!desk())return h('p',{class:'rs-bill__note'},t('El premio y el número de sellos se cambian en el Studio del ordenador.'));
    form??=normalizeCard(cfg().get('modules.sellos'));const f=form,edit=(k,v)=>{f[k]=v;saved='';const p=root.querySelector('[data-sl-guardado]');if(p)p.textContent=''},lab=(k,n)=>h('label',{},t(k),n);
    return h('form',{class:'sl-g','data-sl-ajustes':'',onsubmit:e=>{e.preventDefault();const was=normalizeCard(cfg().get('modules.sellos')),c=normalizeCard(f);
        if(c.enabled&&!c.prize){saved='Escribe el premio: sin él la tarjeta no se enseña.';draw();return root.querySelector('[data-sl-premio]').focus()}
        /* encenderla de nuevo empieza a contar desde hoy; guardar otra vez no mueve la fecha */
        if(c.enabled&&(!was.enabled||!c.since))c.since=localDay(now());cfg().set('modules.sellos',{...c});form=c;   /* una copia: seguir escribiendo no puede cambiar lo guardado */
        saved='Guardado. Publica la web para que se vea.';draw();root.querySelector('[data-sl-guardar]').focus()}},
      h('h6',{},t('Ajustes de la tarjeta')),h('label',{class:'sl-c'},h('input',{type:'checkbox',checked:f.enabled,'data-sl-on':'',onchange:e=>edit('enabled',e.target.checked)}),t('Ofrecer la tarjeta de sellos')),
      lab('Sellos para el premio',(()=>{const s=h('select',{'data-sl-meta':'',onchange:e=>edit('goal',Number(e.target.value))},GOALS.map(g=>h('option',{value:String(g)},String(g))));s.value=String(f.goal);return s})()),
      lab('Premio',h('input',{type:'text',maxlength:'60',value:f.prize,placeholder:t('Por ejemplo: un postre de la casa'),'data-sl-premio':'',oninput:e=>edit('prize',e.target.value)})),
      lab('Premio en inglés (opcional)',h('input',{type:'text',maxlength:'60',value:f.prizeEn,'data-sl-premio-en':'',oninput:e=>edit('prizeEn',e.target.value)})),
      h('p',{class:'rs-bill__note'},t('Los pedidos de la web cuentan desde el día en que la enciendes. Si subes el número, quien ya tiene sellos conserva el suyo hasta gastarlos. Si cambias el premio, quien ya lo ganó recibirá el nuevo. Si la apagas, los sellos no se borran, pero el cliente deja de verlos.')),
      h('div',{class:'sl-r'},h('button',{type:'submit',class:'rs-bill__cta','data-sl-guardar':''},t('Guardar la tarjeta')),h('span',{role:'status','data-sl-guardado':''},saved?t(saved):'')));
  }
  function draw(){
    const typed=h('input',{type:'text',autocomplete:'off',autocapitalize:'characters',spellcheck:'false','data-sl-codigo':'','aria-label':t('Código o lector de mostrador'),placeholder:t('Código o lector de mostrador')});
    root.replaceChildren(h('h5',{id:'sl-t'},t('Tarjeta de sellos')),h('p',{class:'rs-bill__lead'},t('El cliente abre «Mi cuenta», pulsa «Enseñar mi código» y tú lo lees. Un sello por día.')),
      R?customer():h('div',{class:'sl-g'},h('div',{class:'sl-r'},h('button',{type:'button',class:'rs-bill__cta','data-sl-camara':'',onclick:camera,disabled:busy},t(cam?'Cerrar la cámara':'Leer el código del cliente')),
        h('label',{class:'rs-bill__ghost sl-f'},t('Usar una foto'),h('input',{type:'file',accept:'image/*','data-sl-foto':'',onchange:e=>{const f=e.target.files[0];e.target.value='';photo(f)}}))),
        cam?h('div',{class:'sl-v'},video):null,h('form',{class:'sl-r',onsubmit:e=>{e.preventDefault();if(typed.value.trim()){shut();check(typed.value)}}},typed,h('button',{type:'submit',class:'rs-bill__ghost',disabled:busy},t('Comprobar')))),
      h('p',{role:'status','data-sl-dice':''},say?t(say,vars):''),settings());
  }
  I.onChange(()=>{if(root.isConnected)draw()});draw();return {check};
}
