/* Español e inglés para las piezas nuevas (28/12/2026). Orden de Juan: todo módulo, en los dos idiomas de la plataforma.
   · La clave es la frase en español, como en commerce/i18n.mjs: si falta una traducción se ve el español, nunca una clave.
   · Sigue al idioma de la web (<html data-locale>, o lang). Cada pieza suma sus frases con add().
     RestaurantIdiomas.add({'Pausa':'Pause'}) · t('Hola, {n}',{n:'Ana'}) · t(frase,datos,'en') · onChange(fn) → función para dejar de escuchar */
(function(root){
  'use strict';
  if(root.RestaurantIdiomas)return;
  const html=root.document.documentElement,EN=Object.create(null),missing=new Set(),fns=new Set();
  const lang=()=>/^en/i.test(html.dataset.locale||html.lang||'')?'en':'es';
  const fill=(s,v)=>v?s.replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(v,k)?v[k]:m):s;
  function t(es,v,l=lang()){if(l==='en'&&es&&!Object.hasOwn(EN,es))missing.add(es);return fill(l==='en'&&Object.hasOwn(EN,es)?EN[es]:es,v)}
  const add=o=>{Object.assign(EN,o)};
  let last=lang();new root.MutationObserver(()=>{const l=lang();if(l===last)return;last=l;for(const f of [...fns])try{f(l)}catch(e){console.error('[idiomas]',e)}}).observe(html,{attributes:true,attributeFilter:['data-locale','lang']});
  const onChange=f=>{fns.add(f);return ()=>fns.delete(f)};
  const number=(n,d=0,l=lang())=>Number(n).toLocaleString(l==='en'?'en-GB':'es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
  /* para las páginas de ensayo, que no tienen el selector de la web */
  function picker(){
    const d=root.document,g=d.createElement('div');g.setAttribute('role','group');g.setAttribute('aria-label','Idioma / Language');g.className='idiomas';
    if(!d.getElementById('idiomas-css'))d.head.append(Object.assign(d.createElement('style'),{id:'idiomas-css',textContent:'.idiomas{display:flex;gap:6px;margin:0 0 20px}.idiomas button{font:600 14px/1 system-ui,sans-serif;min-width:44px;min-height:44px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:transparent;color:var(--studio-ink,#151512);cursor:pointer}.idiomas button[aria-pressed=true]{background:var(--studio-ink,#151512);color:#fff}.idiomas button:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}'}));
    const bs=[['es','ES','Español'],['en','EN','English']].map(([k,t,n])=>{const b=d.createElement('button');b.type='button';b.textContent=t;b.lang=k;b.title=n;b.dataset.idioma=k;b.addEventListener('click',()=>{html.lang=html.dataset.locale=k});g.append(b);return b}),on=()=>bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.idioma===lang()?'true':'false'));
    on();onChange(on);return g;
  }
  root.RestaurantIdiomas=Object.freeze({lang,t,add,onChange,number,picker,missing:()=>[...missing]});
})(window);
