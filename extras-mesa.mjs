/* F42 · lo que ve el cliente debajo de su reserva (1/1/2027, dormido con EXTRAS_RESERVA_TEST): su mesa desde arriba y lo que pide, servido encima.
   Los colores son los de la página (marca-local.mjs). No cobra: se paga en el restaurante. Ver docs/EXTRAS-ANTES-DE-VENIR.md */
import {EN} from './extras-en.mjs';
import {MAX_COSAS,MAX_CADA,MAX_NOTA,total} from './commerce/extras.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
/* una botella de pie se ve entera; un plato llena su círculo */
const img=(u,a={})=>{const n=h('img',{src:u,alt:'',...a}),m=()=>{if(n.naturalHeight>n.naturalWidth*1.5)n.style.objectFit='contain'};n.addEventListener('load',m);m();return n},letra=x=>[...x.trim()][0]?.toUpperCase()||'';
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href,M='momentos-horas-grupos/',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const CSS=`.ext{container-type:inline-size;margin:28px 0;min-width:0;text-align:left;color:var(--fg);font-size:16px;line-height:1.45}.ext *{box-sizing:border-box}.ext[hidden]{display:none}.ext :is(ul,li,p,h2,h3){margin:0;padding:0;list-style:none;min-width:0}
.ext h2{font:400 clamp(26px,8cqi,36px)/1.12 ${SERIF};text-wrap:balance;color:var(--fg)}.ext p{color:var(--mute)}.ext h2+p{margin-top:8px}
.ext-m{position:relative;overflow:hidden;aspect-ratio:1/1;margin:18px 0 0;background:#241c15 url("${A(M+'mantel-noche.webp')}") center/cover}
.ext-m img{display:block}.ext-s{position:absolute;width:27%;translate:-50% 0;filter:drop-shadow(0 5px 6px #0007)}.ext-s.a{top:3%;rotate:180deg}.ext-s.b{bottom:3%}
.ext-v{position:absolute;width:11%;top:50%;translate:-50% -50%;filter:drop-shadow(0 0 26px #ffb45ab8) drop-shadow(0 4px 4px #0008)}
.ext-f{position:absolute;inset:31% 3% 31%;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;align-items:center;gap:2%}
.ext-p{position:relative;flex:none;width:var(--w);aspect-ratio:1;border-radius:50%;padding:calc(var(--w)*.045);background:#f4efe6;box-shadow:inset 0 0 0 1px #cfc6b6,inset 0 2px 7px #0003,0 7px 12px #0008}.ext-p>:is(img,span){width:100%;height:100%;border-radius:50%;object-fit:cover;box-shadow:0 0 0 1px #0002}.ext-p>span{display:grid;place-items:center;background:#fffdf8;color:#1d1b17;font:400 15px/1.1 ${SERIF};text-align:center;padding:10%;overflow:hidden;overflow-wrap:anywhere}
.ext-p b{position:absolute;right:-2%;top:-2%;min-width:30px;height:30px;padding:0 6px;border-radius:15px;display:grid;place-items:center;background:#1d1b17;color:#fffdf8;font:600 15px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}
.ext-t{position:absolute;left:50%;top:50%;translate:-50% -50%;max-width:76%;padding:14px 20px;background:#fbf7ee url("${A('celebraciones/hoja.webp')}") center/300px;color:#1d1b17;text-align:center;box-shadow:0 8px 16px #0009;rotate:-1.5deg}.ext-t p{color:#1d1b17;font:400 clamp(19px,6cqi,26px)/1.15 ${SERIF};overflow-wrap:anywhere}.ext-t small{display:block;margin-top:4px;font:400 15px/1.3 system-ui,sans-serif;color:#4c463c}
.ext .ext-pie{margin-top:10px;font-size:15px}
.ext-l{margin-top:20px!important;border-top:1px solid var(--line)}.ext-l li{display:grid;grid-template-columns:72px minmax(0,1fr);gap:4px 14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}.ext-l li>:is(img,.sin){width:72px;height:72px;border-radius:50%;object-fit:cover;grid-row:1/3;align-self:start;border:3px solid #f4efe6;background:#f4efe6}
.ext-l .sin{display:grid;place-items:center;font:400 32px/1 ${SERIF};color:#1d1b17}.ext-l h3{font-family:inherit;font-weight:600;font-size:17px;line-height:1.3;color:var(--fg);overflow-wrap:anywhere}.ext-l h3+p{font-size:15px}.ext-q{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ext-q>b{font-weight:600;font-variant-numeric:tabular-nums}.ext-n{display:flex;align-items:center}.ext-n output{min-width:40px;text-align:center;font-weight:600;font-size:18px;font-variant-numeric:tabular-nums}
.ext button{min-height:44px;padding:9px 16px;border:1px solid var(--fg);border-radius:999px;background:transparent;color:var(--fg);font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;cursor:pointer}.ext-n button{width:44px;padding:0;font-size:21px}.ext button[disabled]{opacity:.45;cursor:default}.ext button.ok{width:100%;min-height:54px;margin-top:16px;background:var(--mk-btn,var(--fg));color:var(--mk-on,var(--bg));border-color:var(--mk-btn-edge,var(--fg));font-size:17px}.ext :is(button,input):focus-visible{outline:3px solid var(--mk-focus,var(--ok));outline-offset:2px}
.ext label{display:grid;gap:6px;margin-top:18px;font-weight:600;font-size:16px}.ext input{width:100%;min-height:48px;padding:10px 12px;border:1px solid var(--mk-edge,var(--mute));border-radius:10px;background:var(--mk-field,#14130f);color:var(--fg);font-family:inherit;font-weight:400;font-size:16px;line-height:1.4}.ext label small{font-weight:400;font-size:15px;color:var(--mute)}
.ext .ext-r{min-height:1.5em;margin-top:12px;color:var(--fg);font-weight:600}.ext .ext-r.mal{color:var(--bad)}.ext-o{display:flex;justify-content:space-between;gap:14px;padding:12px 0;border-bottom:1px solid var(--line)}.ext-o span{overflow-wrap:anywhere}.ext-o b{font-weight:600;white-space:nowrap}
@container(min-width:460px){.ext-m{aspect-ratio:3/2}.ext-s{width:20%}.ext-v{width:8%}}
@media(prefers-reduced-motion:no-preference){.ext-p.nuevo{animation:ext-sirve .45s cubic-bezier(.2,.9,.3,1.15)}@keyframes ext-sirve{from{opacity:0;scale:1.35;translate:0 -18px}}}
@media(forced-colors:active){.ext-p,.ext-t{border:1px solid}}`;

export async function extras({api,key}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('ext-css'))document.head.append(h('style',{id:'ext-css'},CSS));
  /* la página entera es una región viva: aquí se habla solo por .ext-r */
  const box=h('section',{class:'ext','data-extras':'','aria-labelledby':'ext-t','aria-live':'off',hidden:true}),voz=h('p',{class:'ext-r',role:'status','aria-live':'polite'});
  let D=null,sel=new Map(),nota='',manda=false,nuevo='',turno=0;
  const en=()=>I.lang()==='en',nom=x=>(en()&&x.en?.name)||x.name,corto=x=>(en()&&x.en?.short)||x.short,eur=c=>new Intl.NumberFormat(en()?'en-GB':'es-ES',{style:'currency',currency:D.currency}).format(c/100);
  const di=(x,mal)=>{voz.textContent=x;voz.classList.toggle('mal',!!mal)},lista=()=>[...sel].map(([id,qty])=>({id,qty})),suma=()=>total(lista(),D.oferta);
  const cambiado=()=>JSON.stringify(lista().sort((a,b)=>a.id<b.id?-1:1))!==JSON.stringify(D.pedido.map(({id,qty})=>({id,qty})).sort((a,b)=>a.id<b.id?-1:1))||(sel.size>0&&nota.trim()!==D.nota);
  const cuando=iso=>{const d=new Date(iso);return new Intl.DateTimeFormat(en()?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Madrid'}).format(d)};
  /* lo pedido, con su foto de ahora; si ya no se ofrece, no se puede mantener al cambiar */
  const toma=()=>{sel=new Map(D.pedido.filter(x=>D.oferta.some(o=>o.id===x.id)).map(x=>[x.id,x.qty]));nota=D.nota};

  function mesa(cosas){
    const n=Math.min(6,Math.max(1,D.reserva.party)),arriba=Math.floor(n/2),abajo=n-arriba,fila=(k,c)=>Array.from({length:k},(_,i)=>h('img',{class:'ext-s '+c,src:A(M+'cenital-servicio.webp'),alt:'',style:`left:${100*(i+1)/(k+1)}%`}));
    const w=cosas.length>4?'20cqi':cosas.length===4?'21cqi':cosas.length===3?'25cqi':'29cqi';
    const m=h('div',{class:'ext-m',role:'img','aria-label':cosas.length?t('Tu mesa, con {l}',{l:cosas.map(x=>`${x.qty} × ${nom(x)}`).join(', ')}):t('Tu mesa, puesta para {n}',{n:D.reserva.party})},fila(arriba,'a'),fila(abajo,'b'),
      !cosas.length&&[h('img',{class:'ext-v',src:A(M+'cenital-vela-encendida.webp'),alt:'',style:'left:8%'}),h('img',{class:'ext-v',src:A(M+'cenital-vela-encendida.webp'),alt:'',style:'left:92%'})],
      cosas.length?h('div',{class:'ext-f',style:cosas.length>4&&'left:14%;right:14%'},cosas.map(x=>h('span',{class:'ext-p'+(nuevo===x.id?' nuevo':''),style:`--w:${w}`},x.foto?img(x.foto):h('span',{},nom(x)),x.qty>1&&h('b',{},String(x.qty)))))
        :h('div',{class:'ext-t'},h('p',{},D.reserva.guest),h('small',{},D.reserva.time)));
    nuevo='';return m;
  }
  /* Safari no da el foco a un botón al pulsarlo con el ratón: se lo damos, o al repintar se pierde el sitio */
  box.addEventListener('click',e=>e.target.closest?.('button,input,summary')?.focus({preventScroll:true}),true);
  function pinta(){
    const act=box.contains(document.activeElement)?document.activeElement.dataset.k:'';
    const visible=D&&['pending','confirmed'].includes(D.reserva.status)&&(D.pedido.length||(D.abierto&&D.oferta.length));box.hidden=!visible;if(!visible){box.replaceChildren();return}
    const cab=(a,b)=>[h('h2',{id:'ext-t'},a),h('p',{},b)];
    if(!D.abierto||!D.oferta.length){
      box.replaceChildren(...cab(t('Lo que te espera en la mesa'),D.listo?t('El restaurante ya lo tiene preparado.'):t('Ya no se puede cambiar aquí. Si hace falta, llama al restaurante.')),mesa(D.pedido),
        h('ul',{class:'ext-l'},D.pedido.map(x=>h('li',{class:'ext-o',style:'display:flex'},h('span',{},x.qty>1?`${x.qty} × ${nom(x)}`:nom(x)),h('b',{},eur(x.qty*x.priceMinor))))),D.nota?h('p',{class:'ext-pie'},`«${D.nota}»`):'',h('p',{class:'ext-pie'},t('Se paga en el restaurante, con la cuenta.')),voz);return;
    }
    const puestas=D.oferta.filter(o=>sel.has(o.id)).map(o=>({...o,qty:sel.get(o.id)})),lleno=sel.size>=MAX_COSAS;
    const pon=(o,d)=>{const q=(sel.get(o.id)||0)+d;if(q>0)sel.set(o.id,q);else sel.delete(o.id);if(d>0&&q===1)nuevo=o.id;di('');pinta();voz.textContent=`${nom(o)}: ${Math.max(0,q)}`};
    const fila=o=>{const q=sel.get(o.id)||0,b=(k,s,d,off,txt)=>h('button',{type:'button','data-k':k+o.id,'aria-label':t(txt,{x:nom(o)}),disabled:off||manda,onclick:()=>pon(o,d)},s);
      return h('li',{},o.foto?img(o.foto):h('span',{class:'sin','aria-hidden':'true'},letra(nom(o))),h('div',{},h('h3',{},nom(o)),corto(o)&&h('p',{},corto(o))),
        h('div',{class:'ext-q'},h('b',{},eur(o.priceMinor)),h('div',{class:'ext-n'},b('-','−',-1,!q,'Quitar {x}'),h('output',{'aria-label':t('{x}: cantidad',{x:nom(o)})},String(q)),b('+','+',1,q>=MAX_CADA||(!q&&lleno),'Añadir {x}'))))};
    const campo=h('input',{type:'text',maxlength:MAX_NOTA,'data-k':'nota',value:nota,autocomplete:'off',placeholder:t('Feliz cumpleaños, Ana'),oninput:e=>{nota=e.target.value;ok.disabled=manda||!cambiado()}});
    const ya=D.pedido.length>0,ok=h('button',{type:'button',class:'ok','data-k':'ok',disabled:manda||!cambiado(),onclick:guarda},manda?t('Guardando…'):!sel.size&&ya?t('Quitar los extras'):ya&&!cambiado()?t('Está pedido · {p}',{p:eur(suma())}):sel.size?t(ya?'Guardar el cambio · {p}':'Pedir que lo preparen · {p}',{p:eur(suma())}):t('Elige algo de la lista'));
    box.replaceChildren(...cab(t('Que te espere en la mesa'),t('Elige algo para que esté listo cuando llegues. Se paga en el restaurante, con la cuenta.')),mesa(puestas),
      h('p',{class:'ext-pie'},[t('Puedes cambiarlo hasta el {d}.',{d:cuando(D.hasta)}),D.reserva.status==='pending'&&t('El restaurante lo prepara cuando confirme tu reserva.')].filter(Boolean).join(' ')),
      h('ul',{class:'ext-l'},D.oferta.map(fila)),lleno?h('p',{class:'ext-pie'},t('Hasta {n} cosas distintas. Para más, llama al restaurante.',{n:MAX_COSAS})):'',
      sel.size>0?h('label',{},t('¿Quieres que ponga algo?'),h('small',{},t('Un nombre o una felicitación. Para alergias, llama al restaurante.')),campo):'',ok,voz);
    if(act){const q=k=>box.querySelector(`[data-k="${CSS_(k)}"]:not([disabled])`);(q(act)||q((act[0]==='+'?'-':'+')+act.slice(1))||q('ok'))?.focus({preventScroll:true})}
  }
  const CSS_=s=>s.replace(/["\\]/g,'\\$&');
  async function guarda(){
    if(manda||!cambiado())return;manda=true;turno++;di(t('Guardando…'));pinta();
    const r=await api({action:'extras-guarda',key,items:lista(),nota:sel.size?nota.trim():'',version:D.version,total:suma()}).catch(()=>({}));manda=false;
    if(r.ok){D=r;toma();pinta();di(D.pedido.length?t('Apuntado. Te estará esperando.'):t('Extras quitados. Tu reserva sigue igual.'));return}
    if(r.reserva){D=r;if(r.reason==='closed'||r.version!==undefined&&r.reason!=='changed')toma();else for(const id of [...sel.keys()])if(!D.oferta.some(o=>o.id===id))sel.delete(id);pinta();
      di(t(r.reason==='closed'?'Ya no se puede cambiar aquí. Si hace falta, llama al restaurante.':'La carta o tu pedido han cambiado. Míralo y vuelve a guardarlo.'),true);return}
    pinta();di(t('No se ha guardado. Prueba otra vez.'),true);
  }
  async function lee(){
    const n=++turno,r=await api({action:'extras',key}).catch(()=>({}));if(n!==turno||manda)return;
    if(!r.ok){if(!D)box.hidden=true;return}   /* sin respuesta, la reserva se ve igual y sin esto */
    const suyo=D&&D.abierto&&r.abierto&&D.version===r.version&&cambiado();D=r;if(!suyo)toma();else for(const id of [...sel.keys()])if(!D.oferta.some(o=>o.id===id))sel.delete(id);pinta();
  }
  I.onChange(()=>{if(D){di('');pinta()}});await lee();return {box,lee};
}
