/* F24 · Studio · Cerrar el turno (1/1/2027, dormido con CIERRE_TURNO_TEST). En «El día a día › Turnos y averías», y en el móvil del encargado.
   La casa de noche (la de «Casa abierta»): cada sala es un grupo y se apaga cuando no queda nada por decidir en él.
   Lo decidido se aplica todo junto al cerrar; antes se puede cambiar de idea. Quien manda es la base. Ver docs/CERRAR-EL-TURNO.md */
import {GRUPOS,TOPE_NOTA,opciones,falta,clave} from './commerce/cierre.mjs';
import {EN} from './cierre-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k==='value')n.value=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false)n.append(k);return n};
const NS='http://www.w3.org/2000/svg',svg=(tag,a)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const FOTO='./assets/biblioteca/casa-abierta/casa-noche-t0-h0.webp';
/* cada sala de la foto (1600×1000, recortada de 40 a 900): dónde está y dónde va su número */
const SALAS={espera:['70,302 236,84 556,104 582,182 566,268 474,500 92,468',292,300],reserva:['582,182 596,108 778,120 778,206 972,228 950,480 926,758 462,712 452,552 566,268',700,470],aviso:['972,228 1186,240 1176,580 1180,782 926,758 950,480',1062,480],pedido:['1186,240 1456,252 1500,470 1494,566 1176,580',1330,400],tarea:['1176,580 1494,566 1500,470 1582,655 1508,812 1180,782',1344,664]};
const NOMBRE={pedido:'Pedidos',reserva:'Reservas',aviso:'Mesas que llaman',espera:'Lista de espera',tarea:'Tareas de cierre'};
const U=':is(#studio,body) .cie',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const CSS=`${U}{--luz:#f0b35a;--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;--mal:#9b1c1c;--noche:#0a101b;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box}${U} :is(section,h4,h5,p,ul,li,figure,figcaption,fieldset,legend){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:normal;text-transform:none;min-width:0}
${U} .cie-t{font:400 clamp(27px,7.4cqi,38px)/1.1 ${SERIF};text-wrap:balance}${U} .cie-in{margin-top:8px;max-width:62ch;color:var(--suave);font-size:16px}${U} .cie-n{font-size:15px;color:var(--suave);max-width:62ch}
${U} button{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;color:var(--tinta);font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer}${U} button:hover{background:#efe9dc}${U} button[hidden]{display:none}
${U} :is(button,input):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
${U} .cie-casa{position:relative;margin:18px 0 0;background:var(--noche);color:#fffdf8;overflow:hidden}${U} .cie-casa svg{display:block;width:100%;height:auto}${U} .cie-casa polygon{fill:#060b14;stroke:#060b14;stroke-width:3;opacity:0}${U} .cie-casa polygon.ya{opacity:.86}${U} .cie-casa .fin{fill:#04070d;opacity:0}${U} .cie-casa.cerrada .fin{opacity:.42}
${U} .cie-casa figcaption{position:relative;padding:7cqi 16px 18px;margin-top:-13cqi;background:linear-gradient(#0a101b00,var(--noche) 12cqi);pointer-events:none}${U} .cie-lema{font:400 clamp(24px,6.6cqi,40px)/1.12 ${SERIF};text-wrap:balance;max-width:20ch;font-variant-numeric:lining-nums}${U} .cie-casa .cie-n{color:#d9d3c6;margin-top:6px}
${U} .cie-sala{position:absolute;z-index:1;translate:-50% -50%;min-width:44px;min-height:44px;padding:6px 10px;border:0;border-radius:24px;background:#fffdf8;color:#1d1b17;font-size:17px;font-variant-numeric:lining-nums tabular-nums}${U} .cie-sala:hover{background:var(--luz)}${U} .cie-sala:focus-visible{outline-color:#fff;outline-offset:3px}${U} .cie-sala b{display:none;font-weight:600}${U} .cie-sala.ya{background:#0a101bcc;color:#e9e2d3;box-shadow:inset 0 0 0 1px #e9e2d366}
${U} .cie-luego{margin-top:16px}${U} .cie-viejo{margin-top:18px;padding:14px 16px;background:#f6efdf}${U} .cie-viejo li{margin-top:8px}${U} .cie-viejo h5{font-weight:600;font-size:16px}
${U} .cie-g{margin-top:30px;scroll-margin-top:72px}${U} .cie-g header{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;min-height:44px;padding-bottom:8px;border-bottom:1px solid var(--tinta)}${U} .cie-g h5{font:400 24px/1.15 ${SERIF}}${U} .cie-g h5 span{font-weight:600;font-size:15px;line-height:1.3;font-family:"DM Sans","Instrument Sans",system-ui,sans-serif;color:var(--suave);margin-left:10px;white-space:nowrap}
${U} .cie-l>li{display:grid;gap:12px;padding:16px 0;border-bottom:1px solid var(--linea)}${U} .cie-l>li.mal{box-shadow:-3px 0 0 var(--mal);padding-left:12px}${U} .cie-q b{display:block;font-weight:600;font-size:17px;line-height:1.3;overflow-wrap:anywhere}${U} .cie-q span{display:block;font-size:15px;color:var(--suave);overflow-wrap:anywhere}${U} .cie-q .antes{color:#7a4a08}
${U} .cie-o{display:flex;flex-wrap:wrap;gap:8px;align-content:start}${U} .cie-o button[aria-pressed=true]{background:var(--tinta);color:#fffdf8}${U} .cie-o button[aria-pressed=true]::before{content:"";width:12px;height:7px;border:solid currentColor;border-width:0 0 2.5px 2.5px;rotate:-45deg;translate:0 -2px}
${U} .cie-c{display:grid;gap:5px;grid-column:1/-1;max-width:560px;width:auto;margin:0;font-weight:600;font-size:15px;line-height:1.3;color:inherit;letter-spacing:0;text-transform:none;text-align:left}${U} .cie-c input{width:100%;min-width:0;min-height:48px;margin:0;padding:9px 11px;border:1px solid #8d8678;border-radius:0;background:#fff;color:var(--tinta);font-family:inherit;font-weight:400;font-size:16px;letter-spacing:0;text-transform:none}${U} .cie-c input::placeholder{color:#6d675b;opacity:1}${U} .cie-e{grid-column:1/-1;color:var(--mal);font-weight:600;font-size:15px}
${U} .cie-b{position:sticky;bottom:var(--pie,var(--nav,0px));z-index:3;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin-top:26px;padding:12px 14px;background:var(--noche);color:#fffdf8}${U} .cie-b p{flex:1 1 110px;font-size:16px;line-height:1.3;font-weight:600}${U} .cie-b button{border-color:#fffdf8;color:#fffdf8;flex:none}${U} .cie-b button:hover{background:#ffffff26}${U} .cie-b button.ok{background:var(--luz);border-color:var(--luz);color:#1d1b17}${U} .cie-b button:focus-visible{outline-color:#fff}${U} .cie-b button[disabled]{opacity:.6;cursor:default}
@container(min-width:720px){${U} .cie-l>li{grid-template-columns:minmax(0,1fr) auto;gap:10px 28px;align-items:center}${U} .cie-o{justify-content:flex-end}${U} .cie-casa figcaption{padding:4cqi 28px 26px;margin-top:-13cqi}}
@container(min-width:860px){${U} .cie-sala b{display:inline}${U} .cie-sala{padding:8px 16px;font-size:16px;white-space:nowrap}}
@media(prefers-reduced-motion:no-preference){${U} .cie-casa polygon{transition:opacity 1s ease-out}${U} .cie-casa .fin{transition:opacity 1.6s ease-out .5s}}
@media(forced-colors:active){${U} .cie-o button[aria-pressed=true]{outline:3px solid}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'cierre-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

/* guarda: {get,set} para no perder lo decidido si el móvil recarga la página; solo identificadores y notas, en esa pestaña */
export async function mountCierre(host,{call,guarda=null,hechas=null}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('cie-css'))document.head.append(h('style',{id:'cie-css'},CSS));
  const live=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'cie','data-cierre-panel':''},cuerpo,live);host.append(box);
  let state='wait',D=null,dec=new Map(),mal=new Map(),nota='',cerrando=false,mira=false,casa=null;
  const loc=()=>I.lang()==='en'?'en-GB':'es-ES',hora=iso=>new Date(iso).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit',timeZone:D.tz}),dia=d=>new Date(d+'T12:00:00Z').toLocaleDateString(loc(),{day:'numeric',month:'long',timeZone:'UTC'}),diaDe=iso=>new Intl.DateTimeFormat('en-CA',{timeZone:D.tz}).format(new Date(new Date(iso)-216e5));
  const cuando=iso=>(diaDe(iso)===D.day?'':dia(diaDe(iso))+', ')+hora(iso),di=x=>{live.textContent='';requestAnimationFrame(()=>{live.textContent=x})};
  const de=k=>D.abierto[k],que=(k,x)=>falta(k,x,dec.get(clave(k,x.id))),quedan=k=>de(k).filter(x=>que(k,x)).length,total=()=>GRUPOS.reduce((a,k)=>a+quedan(k),0),antes=(k,x)=>D.ultimo?.carried.find(c=>c.kind===k&&c.id===x.id)?.why||'';
  /* cerrado: el último cierre es de este turno y lo que sigue abierto es justo lo que se dejó para mañana */
  const cerrado=()=>D.ultimo?.day===D.day&&GRUPOS.every(k=>de(k).every(x=>antes(k,x)));
  const pon=()=>guarda?.set(dec.size?{day:D.day,dec:[...dec.values()]}:null);

  const ESTADO={pedido:{pending:'Nuevo',accepted:'Aceptado',preparing:'En preparación',ready:'Listo',out_for_delivery:'En reparto'},reserva:{pending:'Sin confirmar',confirmed:'Confirmada',seated:'Siguen sentados'},espera:{waiting:'Esperando',offered:'Con mesa ofrecida',coming:'Viene a la mesa'}};
  const gente=n=>n===1?t('1 persona'):t('{n} personas',{n}),mesa=x=>/^\d+$/.test(x)?t('Mesa {t}',{t:x}):x;
  function dicho(k,x){
    if(k==='pedido')return [x.mesa?`${mesa(x.mesa)} · ${t('Pedido {r}',{r:x.ref})}`:t('Pedido {r}',{r:x.ref}),[cuando(x.at),x.mesa?'':t(x.mode==='delivery'?'A domicilio':'Para recoger'),t(ESTADO.pedido[x.status]||x.status)],[...x.lines.map(l=>`${l.n} × ${l.name}`),x.mas?t('y {n} más',{n:x.mas}):''].filter(Boolean).join(', ')];
    if(k==='reserva')return [`${x.guest} · ${gente(x.party)}`,[(x.day===D.day?'':dia(x.day)+', ')+x.time,x.table&&mesa(x.table),t(ESTADO.reserva[x.status])]];
    if(k==='aviso')return [x.table?mesa(x.table):t('Una mesa'),[t(x.kind==='cuenta'?'Pide la cuenta':'Llama al camarero'),cuando(x.at),x.status==='en_camino'&&t('Van de camino')]];
    if(k==='espera')return [`${x.guest} · ${gente(x.party)}`,[cuando(x.at),t(ESTADO.espera[x.status]),x.table&&mesa(x.table)]];
    return [x.label,[x.owner]];
  }
  const boton=(k,x,o)=>o==='luego'?'Para mañana':k==='pedido'?(x.mesa?'Servido':x.mode==='delivery'?'Entregado':'Recogido'):k==='reserva'?(o==='vino'?(x.status==='seated'?'Ya se fueron':'Vinieron'):x.status==='pending'?'Cancelarla':'No vinieron'):k==='aviso'?'Atendida':k==='espera'?(o==='vino'?'Se sentaron':'Se fueron'):'Hecha';

  function pintaCasa(){
    const lema=h('p',{class:'cie-lema','data-dice':''}),sub=h('p',{class:'cie-n'}),s=svg('svg',{viewBox:'0 40 1600 860','aria-hidden':'true',focusable:'false'}),im=svg('image',{href:new URL(FOTO,import.meta.url).href,x:0,y:0,width:1600,height:1000}),L={};s.append(im);
    for(const k of GRUPOS){const [p,x,y]=SALAS[k],pol=svg('polygon',{points:p}),b=h('button',{type:'button',class:'cie-sala','data-sala':k,style:`left:${x/16}%;top:${(y-40)/1600*100}cqi`,onclick:()=>{const g=cuerpo.querySelector(`[data-grupo=${k}]`);if(!g)return;const d=g.querySelector('[data-falta] .cie-o button')||g.querySelector('button')||g;ve(g);d.focus({preventScroll:true})}},h('b'),h('span'));s.append(pol);L[k]={pol,b}}
    s.append(svg('rect',{class:'fin',x:0,y:0,width:1600,height:1000}));return {el:h('figure',{class:'cie-casa'},s,...GRUPOS.map(k=>L[k].b),h('figcaption',{},lema,sub)),L,lema,sub};
  }
  /* solo cambia la luz y los números: así la sala se apaga a la vista y el foco no se mueve */
  function luz(){
    const fin=cerrado()&&!mira,n=total(),hay=GRUPOS.some(k=>de(k).length);casa.el.classList.toggle('cerrada',fin);
    for(const k of GRUPOS){const q=fin?0:quedan(k),{pol,b}=casa.L[k],g=t(NOMBRE[k]);pol.classList.toggle('ya',!q);b.classList.toggle('ya',!q);b.hidden=fin;b.querySelector('b').textContent=g;b.querySelector('span').textContent=q||'✓';b.setAttribute('aria-label',q?t('{g}: faltan {n}. Ir a verlo',{g,n:q}):t(de(k).length?'{g}: todo decidido':'{g}: nada pendiente',{g}));
      const c=cuerpo.querySelector(`[data-grupo=${k}] [data-cuenta]`);if(c)c.textContent=q?t(q===1?'Falta {n}':'Faltan {n}',{n:q}):t(de(k).length?'Todo decidido':'Nada pendiente');const a=cuerpo.querySelector(`[data-grupo=${k}] [data-todos]`);if(a)a.hidden=q<3}
    casa.lema.textContent=fin?t('Cerrado. Buenas noches.'):n===1?t('Queda 1 cosa por decidir'):n?t('Quedan {n} cosas por decidir',{n}):t(hay?'Todo decidido. Ya puedes cerrar.':'No queda nada abierto. Ya puedes cerrar.');
    casa.sub.textContent=fin?t('Cerrado a las {h}.',{h:hora(D.ultimo.at)}):t('Noche del {d}',{d:dia(D.day)});
    const b=cuerpo.querySelector('.cie-b');if(b){b.querySelector('p').textContent=cerrando?t('Cerrando…'):nota?t(nota):casa.lema.textContent;const k=b.querySelector('button');k.classList.toggle('ok',!n);k.disabled=cerrando}
  }
  const ve=e=>{const s=e.closest('#studio-scroll'),top=e.getBoundingClientRect().top,y=s?top-s.getBoundingClientRect().top-76:top-76;(s||window).scrollBy({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};

  function fila(k,x){
    const id=clave(k,x.id),li=h('li',{'data-cosa':id});
    const pinta=()=>{
      const d=dec.get(id),f=que(k,x),m=mal.has(id)?f:'',[a,b,c]=dicho(k,x),v=antes(k,x),pide=d&&(d.to==='luego'||(k==='tarea'&&x.evidence===true)),err='cie-e-'+id.replace(/\W/g,'-'),activo=document.activeElement?.closest?.('[data-k]')?.dataset.k;
      li.classList.toggle('mal',!!m);f?li.setAttribute('data-falta',f):li.removeAttribute('data-falta');
      const campo=pide&&h('label',{class:'cie-c'},t(d.to==='luego'?'Qué hay que hacer mañana':'Qué has comprobado'),h('input',{type:'text','data-k':id+':why',maxlength:TOPE_NOTA,autocomplete:'off',value:d.why||'',placeholder:d.to==='luego'?t('Por ejemplo: llamar para saber qué pasó'):null,'aria-invalid':m?'true':null,'aria-describedby':m?err:null,oninput:e=>{d.why=e.target.value;nota='';if(mal.delete(id)){li.classList.remove('mal');li.querySelector('.cie-e')?.remove();e.target.removeAttribute('aria-invalid')}if(!que(k,x))li.removeAttribute('data-falta');else li.setAttribute('data-falta','nota');pon();luz()}}));
      li.replaceChildren(h('div',{class:'cie-q',id:err+'q'},h('b',{},a),h('span',{},b.filter(Boolean).join(' · ')),c&&h('span',{},c),v&&h('span',{class:'antes'},t('Al cerrar ayer: {w}',{w:v}))),
        h('div',{class:'cie-o',role:'group','aria-labelledby':err+'q'},opciones(k,x).map(o=>h('button',{type:'button','data-k':id+':'+o,'aria-pressed':String(d?.to===o),onclick:()=>{const ya=dec.get(id);if(ya?.to===o)dec.delete(id);else dec.set(id,{kind:k,id:x.id,to:o,why:''});mal.delete(id);nota='';pon();pinta();luz();const n=quedan(k);if(!n&&!que(k,x))di(`${t('{g}: todo decidido',{g:t(NOMBRE[k])})}. ${casa.lema.textContent}`);if(ya?.to!==o&&li.querySelector('input'))li.querySelector('input').focus()}},t(boton(k,x,o))))),
        campo||'',m?h('p',{class:'cie-e',id:err},t(m==='nota'?(d.to==='luego'?'Escribe aquí qué queda pendiente.':'Escribe aquí qué has comprobado.'):'Falta decidir esto.')):'');
      if(activo)li.querySelector(`[data-k="${CSS_(activo)}"]`)?.focus();
    };
    li.pinta=pinta;pinta();return li;
  }
  const CSS_=s=>window.CSS.escape(s);
  function grupo(k){
    const l=de(k),o={pedido:'hecho',reserva:'vino',aviso:'hecho',espera:'no'}[k],todos={pedido:'Entregados todos',reserva:'Vinieron todas',aviso:'Atendidas todas',espera:'Se fueron todos'}[k];
    return h('section',{class:'cie-g','data-grupo':k,tabindex:'-1','aria-label':t(NOMBRE[k])},h('header',{},h('h5',{},t(NOMBRE[k]),h('span',{'data-cuenta':''})),todos&&l.length>2&&h('button',{type:'button','data-todos':'',onclick:()=>{for(const x of l)if(que(k,x)){dec.set(clave(k,x.id),{kind:k,id:x.id,to:o,why:''});mal.delete(clave(k,x.id))}nota='';pon();cuerpo.querySelectorAll(`[data-grupo=${k}] li`).forEach(e=>e.pinta());luz();cuerpo.querySelector(`[data-grupo=${k}]`).focus({preventScroll:true});di(casa.lema.textContent)}},t(todos))),l.length?h('ul',{class:'cie-l'},l.map(x=>fila(k,x))):'');
  }
  function pinta(){
    const top=[h('h4',{class:'cie-t',id:'cie-t'},t('Cerrar el turno'))];
    if(state!=='ok'){cuerpo.replaceChildren(...top,h('p',{class:'cie-in'},t({wait:'Leyendo lo que sigue abierto…',off:'Aún no está disponible en este entorno.',role:'Solo el dueño o el encargado pueden cerrar el turno.',error:'No se ha podido leer. Prueba otra vez.'}[state])),state==='error'?h('p',{style:'margin-top:16px'},h('button',{type:'button',onclick:()=>carga()},t('Probar otra vez'))):'');return}
    casa=pintaCasa();const fin=cerrado()&&!mira,{luego:L}=D,mas=[L.pedido&&(L.pedido===1?t('1 pedido'):t('{n} pedidos',{n:L.pedido})),L.reserva&&(L.reserva===1?t('1 reserva'):t('{n} reservas',{n:L.reserva}))].filter(Boolean);
    const queda=(c)=>{const x=(D.abierto[c.kind]||[]).find(y=>y.id===c.id);return h('li',{},h('b',{},c.kind==='tarea'?c.label||t(NOMBRE.tarea):x?dicho(c.kind,x)[0]:t(NOMBRE[c.kind])),': '+c.why)},tarde=mas.length?h('p',{class:'cie-n cie-luego'},t('Aún no toca decidirlo: {l}.',{l:new Intl.ListFormat(loc()).format(mas)})):'';
    if(fin){const c=D.ultimo.carried;cuerpo.replaceChildren(...top,casa.el,h('div',{class:'cie-viejo'},h('h5',{},t('Se queda para mañana')),c.length?h('ul',{},c.map(queda)):h('p',{},t('Nada. Todo quedó resuelto.'))),tarde,h('p',{style:'margin-top:18px'},h('button',{type:'button','data-k':'mira',onclick:()=>{mira=true;pinta();cuerpo.querySelector('.cie-sala')?.focus()}},t('Ver otra vez la lista'))));luz();return}
    /* las tareas que se dejaron ayer no vuelven a salir solas: se recuerdan aquí */
    const v=D.ultimo&&D.ultimo.day!==D.day?D.ultimo.carried.filter(c=>c.kind==='tarea'):[];
    cuerpo.replaceChildren(...top,h('p',{class:'cie-in'},t('Decide qué pasa con cada cosa. Cuando no queda nada, se apaga la luz de esa sala. No cambia nada hasta que cierres.')),casa.el,v.length?h('div',{class:'cie-viejo','data-viejo':''},h('h5',{},t('Lo que se dejó pendiente')),h('ul',{},v.map(queda))):'',
      ...GRUPOS.filter(k=>de(k).length).map(grupo),tarde,h('p',{class:'cie-n',style:'margin-top:22px'},t('No se avisa a ningún cliente ni se devuelve dinero. Para cancelar un pedido, ve a «Pedidos y cobros».')),h('div',{class:'cie-b'},h('p',{}),h('button',{type:'button','data-k':'cerrar',onclick:cierra},t('Cerrar el turno'))));luz();
  }
  function senala(l){mal=new Map(l.map(f=>[clave(f.kind,f.id),1]));cuerpo.querySelectorAll('[data-cosa]').forEach(e=>e.pinta());luz();const e=cuerpo.querySelector('.cie-l .mal');if(e){ve(e);(e.querySelector('input')||e.querySelector('button')).focus({preventScroll:true})}di(t(nota))}
  async function cierra(){
    if(cerrando)return;const sin=GRUPOS.flatMap(k=>de(k).filter(x=>que(k,x)).map(x=>({kind:k,id:x.id})));
    if(sin.length){nota='Te falta decidir esto.';return senala(sin)}
    cerrando=true;nota='';luz();const r=await call({action:'cierre-cerrar',decisions:[...dec.values()]}).catch(()=>({ok:false}));cerrando=false;
    if(r.ok){D=r;dec=new Map();mal=new Map();mira=false;pon();hechas?.(r.hechas);const el=casa;pinta();if(el){/* la casa de antes sigue a la vista y se apaga del todo */casa.el.replaceWith(el.el);casa=el;requestAnimationFrame(()=>luz())}ve(cuerpo);cuerpo.querySelector('[data-k=mira]')?.focus({preventScroll:true});di(t('Turno cerrado.')+' '+t('Cerrado a las {h}.',{h:hora(D.ultimo.at)}));return}
    if(r.reason==='open'&&r.abierto){D=r;nota='Ha entrado algo mientras cerrabas. Decídelo y cierra otra vez.';pinta();return senala(r.falta||[])}
    nota='No se ha cerrado. Lo que has decidido sigue aquí: prueba otra vez.';luz();cuerpo.querySelector('[data-k=cerrar]')?.focus();di(t(nota));
  }
  async function carga(){
    state='wait';pinta();const r=await call({action:'cierre'}).catch(()=>({ok:false}));state=r.ok?'ok':r.reason==='unavailable'||r.reason==='off'?'off':r.reason==='role'?'role':'error';
    if(r.ok){D=r;const g=guarda?.get();if(g?.day===D.day&&Array.isArray(g.dec))dec=new Map(g.dec.filter(d=>D.abierto[d.kind]?.some(x=>x.id===d.id)).map(d=>[clave(d.kind,d.id),d]));hechas?.(D.hechas)}pinta();
  }
  /* al volver a mirar: lo que otra persona ya resolvió sale, lo nuevo entra, y lo decidido aquí se queda */
  async function repasa(){if(state!=='ok'||cerrando)return;const r=await call({action:'cierre'}).catch(()=>null);if(!r?.ok||cerrando||JSON.stringify([r.abierto,r.ultimo,r.luego])===JSON.stringify([D.abierto,D.ultimo,D.luego]))return;const ya=cerrado(),a=document.activeElement?.closest?.('.cie [data-k]')?.dataset.k;D=r;for(const [k,d] of dec)if(!de(d.kind).some(x=>x.id===d.id))dec.delete(k);if(ya&&!cerrado())nota='Ha entrado algo después de cerrar.';pinta();if(a)cuerpo.querySelector(`[data-k="${CSS_(a)}"]`)?.focus({preventScroll:true})}
  I.onChange(()=>{if(box.isConnected)pinta()});await carga();
  return {box,carga,repasa};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-cierre-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json(),K='fs-cierre:'+projectId;
  const guarda={get(){try{return JSON.parse(sessionStorage.getItem(K)||'null')}catch{return null}},set(v){try{v?sessionStorage.setItem(K,JSON.stringify(v)):sessionStorage.removeItem(K)}catch{}}};
  const sec=h('section',{class:'rs-bill','aria-labelledby':'cie-t'});panel.append(sec);
  /* las tareas marcadas aquí también salen hechas en la lista de «Turnos» */
  const m=await mountCierre(sec,{call,guarda,hechas:x=>window.RestaurantOperations?.cierres?.(x)});let visto=false;
  new IntersectionObserver(e=>{const v=e.some(x=>x.isIntersecting);if(v&&!visto){m.repasa();const sc=document.getElementById('studio-scroll');if(sc)m.box.style.setProperty('--pie',`-${getComputedStyle(sc).paddingBottom}`)}visto=v}).observe(sec);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visto&&m.box.isConnected)m.repasa()});return m;
}
