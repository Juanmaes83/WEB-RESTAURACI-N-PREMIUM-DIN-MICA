/* F36 · Studio · Guía de servicio para el equipo (1/1/2027, dormida con GUIA_SERVICIO_TEST). En «Tu carta» del ordenador y en «Servicio» y «Carta» del móvil.
   La mesa con todos los platos, la ficha de cada uno (cómo se sirve, qué contar, ojo con esto) y el repaso de antes del turno. Ver docs/GUIA-DE-SERVICIO.md */
import {EN} from './guia-en.mjs';
import {TOPES,CAMPOS,ficha,escrita} from './commerce/guia.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k==='value')n.value=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href,U=':is(#studio,body) .gui',SERIF='var(--serif,"Playfair Display",Georgia,serif)',TIT={sirve:'Cómo se sirve',cuenta:'Qué contar',ojo:'Ojo con esto'},PISTA={sirve:'Cubierto, temperatura, cómo se pone en la mesa.',cuenta:'De dónde viene, qué tiene de especial. Como lo dirías tú.',ojo:'Lo que suele salir mal o hay que preguntar.'};
const plano=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const CSS=`${U}{display:block;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:#1d1b17}${U} *{box-sizing:border-box;max-width:none}${U} :is(h3,h4,h5,p,ul,li,dl,dt,dd,label,label *){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:0;text-transform:none;min-width:0}${U} :is(p,li,label,span,dt,dd){font:inherit}
${U} h3{font:400 clamp(26px,6cqi,36px)/1.12 ${SERIF};text-wrap:balance}${U} h3+p{margin-top:6px;color:#565044}
${U} button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid #1d1b17;border-radius:0;background:transparent;color:#1d1b17;font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;text-align:center;box-shadow:none;cursor:pointer}${U} button.ok{background:#1d1b17;color:#fffdf8}${U} button[disabled]{opacity:.55;cursor:default}${U} :is(button,input,textarea,h4):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} h4{outline:0}
${U} .gui-b{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-top:18px}${U} .gui-b p{font-weight:600}${U} input[type=search]{width:100%;max-width:420px;min-height:48px;margin-top:14px;padding:10px 12px;border:1px solid #6f6759;border-radius:0;background:#fff;color:#1d1b17;font:inherit;text-transform:none;letter-spacing:0}
${U} .gui-m{margin-top:18px;padding:20px 14px 24px;background:#17120d url("${A('momentos-horas-grupos/mantel-noche.webp')}") center/cover;color:#fffdf8}${U} .gui-m button:focus-visible{outline-color:#fff}${U} .gui-m h5{font:400 23px/1.2 ${SERIF};padding:0 2px 12px}${U} .gui-m ul+h5{margin-top:28px}${U} .gui-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(128px,44%),1fr));gap:20px 12px}
${U} .gui-g button{display:flex;flex-direction:column;justify-content:flex-start;gap:4px;width:100%;height:100%;padding:4px 2px;border:0;color:#fffdf8;line-height:1.25}${U} .gui-g b{font-weight:600;overflow-wrap:anywhere;min-width:0;width:100%}${U} .gui-g span:not(.gui-p){font-weight:400;font-size:15px;color:#efe6d6}${U} .gui-p{position:relative;display:block;width:min(118px,100%);aspect-ratio:1;margin-bottom:6px;padding:5px;border-radius:50%;background:#f4efe6;box-shadow:0 8px 14px #000a}${U} .gui-p>*{position:absolute;inset:5px;display:grid;place-items:center;width:calc(100% - 10px);height:calc(100% - 10px);border-radius:50%;object-fit:cover;background:#ddd4c4;font:400 40px/1 ${SERIF};color:#1d1b17}${U} .gui-g .sin .gui-p>*{opacity:.5}
${U} .gui-f{display:grid;grid-template-columns:minmax(0,1fr);margin-top:16px;background:#17120d url("${A('momentos-horas-grupos/mantel-noche.webp')}") center/cover;color:#1d1b17;padding:22px 14px}${U} .gui-v{display:grid;place-items:center;padding:0 0 22px}${U} .gui-v .gui-p{width:min(270px,72cqi);padding:9px;margin:0}${U} .gui-v .gui-p>*{font-size:96px}
${U} .gui-h{align-self:center;padding:22px 18px;background:#fbf7ee url("${A('celebraciones/hoja.webp')}") center/340px;box-shadow:0 12px 22px #0009}${U} .gui-h h4{font:400 clamp(26px,7cqi,38px)/1.12 ${SERIF};overflow-wrap:anywhere}${U} .gui-h h4+p{margin-top:5px;color:#4c463c}${U} dl{display:grid;gap:14px;margin-top:18px}${U} dt{font-weight:600;color:#4c463c}${U} dd{overflow-wrap:anywhere}${U} .cuenta dd{font:400 21px/1.35 ${SERIF}}${U} .ojo{padding:12px 14px;background:#f3dfae}${U} .ojo dt{color:#1d1b17}${U} .de{padding-top:14px;border-top:1px solid #cfc6b4}${U} .de+.de{padding-top:0;border:0}
${U} .gui-h>button,${U} .gui-h .gui-b{margin-top:20px}${U} .gui-h>p.gui-n{margin-top:18px;font:400 21px/1.35 ${SERIF}}${U} .gui-e{display:grid;gap:16px;margin-top:18px}${U} .gui-e label{display:grid;gap:5px;font-weight:600}${U} .gui-e small{font-family:inherit;font-weight:400;font-size:15px;line-height:1.35;color:#4c463c}${U} .gui-e textarea{width:100%;min-height:96px;margin:0;padding:10px 12px;border:1px solid #6f6759;border-radius:0;background:#fff;color:#1d1b17;font-family:inherit;font-weight:400;font-size:17px;line-height:1.4;letter-spacing:0;text-transform:none;resize:vertical;field-sizing:content}
${U} .gui-x:not(:empty){margin-top:14px;padding:10px 12px;background:#fbeae8;color:#8c1d18;font-weight:600}${U} .gui-otra{margin-top:14px;padding:12px 14px;border:1px solid #8d8678;background:#fff}${U} .gui-pasa{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;margin-top:14px}${U} .gui-r{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#fffdf8;font-weight:600;padding-bottom:16px}${U} .gui-r button{border-color:#fffdf8;color:#fffdf8}${U} .gui-r button:focus-visible{outline-color:#fff}
@container(min-width:760px){${U} .gui-m{padding:30px 28px 34px}${U} .gui-g{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:28px 18px}${U} .gui-f{grid-template-columns:minmax(0,5fr) minmax(0,6fr);padding:34px}${U} .gui-r{grid-column:1/-1}${U} .gui-v{padding:0 26px 0 0}${U} .gui-v .gui-p{width:min(360px,100%)}${U} .gui-h{padding:32px 34px}}
@media(prefers-reduced-motion:no-preference){${U} .gui-g button .gui-p{transition:translate .2s}${U} .gui-g button:hover .gui-p{translate:0 -4px}${U} .gui-sale{animation:gui-sale .45s cubic-bezier(.2,.8,.2,1) both}@keyframes gui-sale{from{opacity:0;transform:translateY(18px)}}}
@media(forced-colors:active){${U} :is(.gui-h,.gui-p,.ojo){border:1px solid}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'guia-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

export async function mountGuia(host,{call}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('gui-css'))document.head.append(h('style',{id:'gui-css'},CSS));
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'gui','data-guia-panel':''},cuerpo,voz);host.append(box);
  let D=null,mal='',busca='',vista='mesa',id='',edita=false,manda=false,otra=false,R=null;const borrador=new Map();   /* borrador: lo escrito y aún sin guardar, por plato */
  const en=()=>I.lang()==='en',de=(p,k)=>(en()&&p.en?.[k])||p[k],di=x=>{voz.textContent='';setTimeout(()=>{voz.textContent=x},50)},el=()=>D.platos.find(p=>p.id===id),con=()=>D.platos.filter(escrita);
  const plato=p=>{const n=h('span',{class:'gui-p'});if(!p.foto)n.append(h('i',{'aria-hidden':'true'},[...de(p,'name')][0].toUpperCase()));else n.append(h('img',{src:p.foto,alt:'',loading:'lazy',onerror:e=>e.target.replaceWith(h('i',{'aria-hidden':'true'},[...de(p,'name')][0].toUpperCase()))}));return n};
  const cab=()=>[h('h3',{id:'gui-t'},t('Guía de servicio')),h('p',{},t('Cómo se sirve cada plato y qué contar en la mesa. Solo la ve tu equipo.'))];
  const foco=s=>cuerpo.querySelector(s)?.focus({preventScroll:true}),arriba=()=>{const r=box.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)box.scrollIntoView({block:'start',behavior:'instant'})};
  const ve=(v,i='')=>{vista=v;id=i;edita=false;otra=false;mal='';pinta();arriba();foco(v==='mesa'?'[data-k=busca]':'.gui-h h4')};

  function lista(){
    const k=plano(busca),L=D.platos.filter(p=>plano(p.name+' '+de(p,'name')).includes(k)),S=new Map();for(const p of L){const s=de(p,'sec')||t('Otros');(S.get(s)||S.set(s,[]).get(s)).push(p)}
    return L.length?[...S].map(([s,P])=>[S.size>1||s!==t('Otros')?h('h5',{},s):null,h('ul',{class:'gui-g'},P.map(p=>h('li',{},h('button',{type:'button',class:escrita(p)?'':'sin','data-k':'p'+p.id,onclick:()=>ve('plato',p.id)},plato(p),h('b',{},de(p,'name')),!escrita(p)?h('span',{},t('Sin escribir')):p.agotado?h('span',{},t('Agotado')):null))))]).flat(2).filter(Boolean):[h('p',{},t('Ningún plato se llama así.'))];
  }
  function mesa(){
    if(!D.platos.length)return [h('p',{class:'gui-m',style:`font:400 22px/1.3 ${SERIF}`},t('Publica tu carta y aquí saldrán tus platos.'))];
    const m=h('div',{class:'gui-m'},lista());
    return [h('div',{class:'gui-b'},con().length>0&&h('button',{type:'button',class:'ok','data-k':'repaso',onclick:()=>{R={orden:con().map(p=>p.id),n:0,ver:false};ve('repaso',R.orden[0])}},t('Repasar antes del turno')),h('p',{},t('{n} de {t} platos con guía',{n:con().length,t:D.platos.length}))),
      h('input',{type:'search','data-k':'busca',value:busca,placeholder:t('Buscar un plato'),'aria-label':t('Buscar un plato'),autocomplete:'off',oninput:e=>{busca=e.target.value;m.replaceChildren(...lista())}}),m];
  }
  const dato=(c,k,v)=>h('div',{class:c},h('dt',{},t(k)),h('dd',{},v)),carta=p=>[dato('de','Alérgenos',p.alergenos||t('No están escritos en tu carta. Pregunta en cocina antes de contestar.')),de(p,'lleva')&&dato('de','Lleva',de(p,'lleva')),de(p,'va')&&dato('de','Con qué va',de(p,'va'))];
  const datos=p=>h('dl',{class:'gui-sale'},CAMPOS.filter(k=>p[k]).map(k=>dato(k,TIT[k],p[k])),carta(p));
  const cara=p=>[h('h4',{tabindex:'-1'},de(p,'name')),[de(p,'short'),p.agotado?t('Agotado'):''].some(Boolean)&&h('p',{},[de(p,'short'),p.agotado?t('Agotado'):''].filter(Boolean).join(' · '))];
  const sucio=p=>{const b=borrador.get(p.id),f=b&&ficha(b);return !!b&&(!f||CAMPOS.some(k=>f[k]!==p[k]))};
  function forma(p){
    const b=borrador.get(p.id)||borrador.set(p.id,{sirve:p.sirve,cuenta:p.cuenta,ojo:p.ojo,version:p.version}).get(p.id),g=h('button',{type:'button',class:'ok','data-k':'guarda',disabled:manda||!sucio(p),onclick:()=>guarda(p)},t(manda?'Guardando…':'Guardar'));
    return h('div',{class:'gui-e'},CAMPOS.map(k=>{const q=h('small',{}),c=()=>{const n=TOPES[k]-[...b[k]].length;q.textContent=n<=40?t('Quedan {n}',{n}):t(PISTA[k])};c();return h('label',{},t(TIT[k]),h('textarea',{'data-k':k,maxlength:TOPES[k],value:b[k],readonly:manda,rows:k==='cuenta'?4:2,oninput:e=>{b[k]=e.target.value;c();g.disabled=!sucio(p)}}),q)}),
      h('div',{class:'gui-b',style:'margin:0'},g,h('button',{type:'button','data-k':'deja',disabled:manda,onclick:()=>{borrador.delete(p.id);edita=otra=false;mal='';pinta();foco('[data-k=edita]')}},t('Dejarlo'))));
  }
  function uno(){
    const p=el(),L=D.platos,i=L.indexOf(p),escribe=edita&&D.puede,pasa=(k,n)=>h('button',{type:'button','data-k':k,disabled:manda||!L[i+n],onclick:()=>ve('plato',L[i+n].id)},t(n<0?'Plato anterior':'Plato siguiente'));
    return [h('div',{class:'gui-b'},h('button',{type:'button','data-k':'todos',disabled:manda,onclick:()=>{const k='p'+id;ve('mesa');const b=[...cuerpo.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k);b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest'})}},'‹ '+t('Todos los platos'))),
      h('article',{class:'gui-f'},h('div',{class:'gui-v'},plato(p)),h('div',{class:'gui-h'},cara(p),h('p',{class:'gui-x',role:'alert'},mal),
        escribe?[otra&&h('div',{class:'gui-otra'},h('b',{},t('Lo que hay guardado')),h('dl',{},CAMPOS.filter(k=>p[k]).map(k=>dato('',TIT[k],p[k])))),forma(p)]
          :[!escrita(p)&&h('p',{class:'gui-n'},t('Aún no hay nada escrito de este plato.')),datos(p),D.puede&&h('button',{type:'button','data-k':'edita',class:escrita(p)?'':'ok',onclick:()=>{edita=true;mal='';pinta();foco('[data-k=sirve]')}},t(escrita(p)?'Cambiar':'Escribir la guía de este plato'))])),
      h('div',{class:'gui-pasa'},pasa('antes',-1),pasa('luego',1))];
  }
  function repaso(){
    const fin=R.n>=R.orden.length,T=R.orden.length,sale=h('button',{type:'button','data-k':'sale',onclick:()=>{R=null;ve('mesa');foco('[data-k=repaso]')}},t('Terminar'));
    if(fin)return [h('article',{class:'gui-f'},h('div',{class:'gui-v'},plato(D.platos.find(p=>p.id===R.orden[0]))),h('div',{class:'gui-h'},h('h4',{tabindex:'-1'},t('Repaso terminado')),h('p',{},T===1?t('Has repasado 1 plato.'):t('Has repasado {n} platos.',{n:T})),h('div',{class:'gui-b'},h('button',{type:'button',class:'ok','data-k':'sale',onclick:()=>{R=null;ve('mesa');foco('[data-k=repaso]')}},t('Terminar')),h('button',{type:'button','data-k':'otra',onclick:()=>{R.n=0;R.ver=false;ve('repaso',R.orden[0])}},t('Otra vez desde el principio')))))];
    const p=el();return [h('article',{class:'gui-f'},h('div',{class:'gui-r'},h('span',{},t('{n} de {t}',{n:R.n+1,t:T})),sale),h('div',{class:'gui-v'},plato(p)),h('div',{class:'gui-h'},cara(p),
      R.ver?[datos(p),h('button',{type:'button',class:'ok','data-k':'sigue',onclick:()=>{R.n++;R.ver=false;ve('repaso',R.orden[R.n]||R.orden[0])}},t('Siguiente'))]
        :[h('p',{class:'gui-n'},t('¿Cómo se sirve? ¿Qué le cuentas a la mesa?')),h('button',{type:'button',class:'ok','data-k':'ver',onclick:()=>{R.ver=true;pinta();foco('[data-k=sigue]');const q=el();di(CAMPOS.filter(k=>q[k]).map(k=>t(TIT[k])+': '+q[k]).join(' '))}},t('Ver la respuesta'))]))];
  }
  function pinta(){
    const k=box.contains(document.activeElement)?document.activeElement.dataset.k:'';
    if(!D){cuerpo.replaceChildren(...cab(),h('p',{style:'margin-top:16px;font-weight:600'},mal||t('Mirando la carta…')),...(mal?[h('button',{type:'button','data-k':'otra',style:'margin-top:12px',onclick:lee},t('Probar otra vez'))]:[]));return}
    if(vista!=='mesa'&&!el()){vista='mesa';R=null}
    cuerpo.replaceChildren(...(vista==='repaso'?[]:cab()),...[vista==='mesa'?mesa():vista==='plato'?uno():repaso()].flat().filter(Boolean));
    if(k)[...cuerpo.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k&&!x.disabled)?.focus({preventScroll:true});
  }
  const falla=r=>t(r.reason==='changed'?'Otra persona lo acaba de cambiar. Abajo está lo que ha escrito; lo tuyo sigue aquí.':r.reason==='carta'?'Ese plato ya no está en tu carta publicada.':r.reason==='role'?'Tu papel no puede cambiar esto.':r.reason==='session'?'Tu sesión ha caducado. Vuelve a entrar.':'No se ha guardado. Prueba otra vez.');
  async function guarda(p){
    if(manda)return;const b=borrador.get(p.id),f=ficha(b);if(!f)return;manda=true;mal='';otra=false;pinta();
    const r=await call({action:'guia-guarda',id:p.id,...f,version:b.version}).catch(()=>({}));manda=false;if(r.platos)D=r;
    if(r.ok){borrador.delete(p.id);edita=false;pinta();foco('.gui-h h4');di(t('Guardado.'))}else{if(r.reason==='changed'){otra=true;b.version=el()?.version??b.version}mal=falla(r);pinta();cuerpo.querySelector('.gui-x')?.scrollIntoView({block:'nearest'})}
  }
  async function lee(){mal='';if(!D)pinta();const r=await call({action:'guia'}).catch(()=>({}));if(r.ok){if(edita||manda||R)return;D=r;return pinta()}if(D)return;mal=t(r.reason==='role'?'No tienes acceso a esta parte.':r.reason==='unavailable'||r.reason==='off'?'Aún no está disponible en este entorno.':'No se ha podido leer la guía.');pinta()}
  I.onChange(()=>pinta());await lee();return {box,lee};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-guia-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'gui-t'});panel.append(sec);const m=await mountGuia(sec,{call});let visto=false;
  new IntersectionObserver(e=>{const v=e.some(x=>x.isIntersecting);if(v&&!visto&&!sec.contains(document.activeElement))m.lee();visto=v}).observe(sec);return m;
}
