/* C43 · Lo que ve el cliente al escanear el QR de un plato. Los datos los da el servidor en cada visita (acción «plato»): el precio es el de hoy.
   Si está dormida, el local no ha publicado o no hay red, va a la carta. Si el plato ya no está, lo dice y ofrece la carta. */
import {normalize,palette,font,face} from './marca-datos.mjs';
import {recorte} from './qr-plato-carteles.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const cartaUrl=(r,p)=>`/?restaurantSite=${encodeURIComponent(r)}&carta=lectura${p?`&plato=${encodeURIComponent(p)}`:''}`;
const EN={'Agotado hoy':'Sold out today','Qué lleva':'What’s in it','Alérgenos':'Allergens','Pregunta en sala antes de pedir. La cocina aún no ha confirmado los de este plato.':'Please ask the staff before ordering. The kitchen has not confirmed the allergens for this dish yet.','Contiene':'Contains','Puede tener trazas de':'May contain traces of','La cocina no ha señalado ninguno. Si tienes alergia, dilo en sala antes de pedir.':'The kitchen has not listed any. If you have an allergy, tell the staff before ordering.','Si tienes alergia, dilo en sala antes de pedir.':'If you have an allergy, tell the staff before ordering.',
  'Ver toda la carta':'See the whole menu','También te puede gustar':'You might also like','Este plato ya no está en la carta':'This dish is no longer on the menu','Seguro que hay otro para ti.':'There is sure to be another one for you.','Este código no es válido. Pide la carta en sala.':'This code is not valid. Please ask the staff for the menu.','{plato}, en {local}':'{plato}, at {local}'};
const ALE={gluten:'gluten',crustáceos:'crustaceans',huevos:'eggs',pescado:'fish',cacahuetes:'peanuts',soja:'soya',leche:'milk','frutos de cáscara':'nuts',apio:'celery',mostaza:'mustard',sésamo:'sesame',sulfitos:'sulphites',altramuces:'lupin',moluscos:'molluscs'};
export async function start({root=document.getElementById('app'),loc=location,datos,ir=u=>loc.replace(u)}={}){
  const D=document,H=D.documentElement,I=window.RestaurantIdiomas,t=I.t,q=new URLSearchParams(loc.search),r=q.get('r')||'',p=q.get('p')||'';I.add(EN);
  if(!q.has('l')&&/^en\b/i.test(navigator.language)||q.get('l')==='en')H.lang=H.dataset.locale='en';
  const h=(k,o={},...n)=>{const e=D.createElement(k);for(const [a,v] of Object.entries(o))if(v!=null&&v!==false)e.setAttribute(a,v===true?'':v);e.append(...n.flat().filter(x=>x!=null&&x!==false));return e};
  const mal=()=>{root.replaceChildren(h('p',{class:'pl-espera'},t('Este código no es válido. Pide la carta en sala.')));H.dataset.plato='mal'};
  datos??=async()=>{const c=new AbortController(),x=setTimeout(()=>c.abort(),6000);try{const z=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'plato',plato:p}),signal:c.signal});return await z.json()}finally{clearTimeout(x)}};
  if(!UUID.test(r)||!p||p.length>200){mal();I.onChange(mal);return}
  let d;try{d=await datos({r,p})}catch{return ir(cartaUrl(r,p))}
  if(!d?.ok&&d?.reason!=='plato')return ir(cartaUrl(r,p));
  const m=normalize(d.marca),g=palette(m,'claro'),f=font(m.font);
  D.head.append(h('style',{},`${face(f)}:root{--bg:${g.bg};--fg:${g.fg};--mute:${g.mute};--line:${g.line};--edge:${g.edge};--field:${g.field};--marca:${g.brand};--marca-b:${g.brandEdge};--on:${g.onBrand};--foco:${g.focus};--serif:${f.stack};--w:${f.weight}}`),h('meta',{name:'theme-color',content:g.bg}));
  const en=()=>I.lang()==='en',de=(x,k)=>en()&&x.en?.[k]||x[k],lista=v=>v.map(x=>en()?ALE[x.toLowerCase()]||x:x.toLowerCase()).join(', ');
  const cab=()=>h('header',{class:'pl-cab'},h('p',{},m.name),I.picker()),cta=()=>h('a',{class:'pl-a',href:d.demo?'#':cartaUrl(r)},t('Ver toda la carta'));
  let imagen=null;
  if(d.ok&&d.plato.foto){const i=h('img',{alt:'',decoding:'async'});i.src=d.plato.foto;try{await Promise.race([i.decode(),new Promise((_,n)=>setTimeout(n,5000))]);imagen={i,modo:await recorte(d.plato.foto)?'plato':'foto'}}catch{}}
  const ale=x=>{if(!x)return [t('Pregunta en sala antes de pedir. La cocina aún no ha confirmado los de este plato.')];const L=[];if(x.contains?.length)L.push(`${t('Contiene')}: ${lista(x.contains)}.`);if(x.traces?.length)L.push(`${t('Puede tener trazas de')}: ${lista(x.traces)}.`);return L.length?[...L,t('Si tienes alergia, dilo en sala antes de pedir.')]:[t('La cocina no ha señalado ninguno. Si tienes alergia, dilo en sala antes de pedir.')]};
  const mini=x=>{const s=h('span',{class:'f','aria-hidden':'true'},x.foto?null:x.name.slice(0,1));if(x.foto){const i=h('img',{alt:'',loading:'lazy',decoding:'async'});i.onerror=()=>s.replaceChildren(x.name.slice(0,1));i.src=x.foto;s.append(i)}
    const u=new URL(loc.href);u.searchParams.set('p',x.id);u.searchParams.set('l',I.lang());return h('li',{},h('a',{href:u.pathname+u.search},s,h('span',{},h('b',{},de(x,'name')),x.price?h('br'):null,x.price)))};
  const otros=()=>d.mas?.length?h('section',{class:'pl-mas'},h('h2',{},t('También te puede gustar')),h('ul',{},d.mas.map(mini))):'';
  function pinta(){
    if(!d.ok){root.replaceChildren(cab(),h('div',{class:'pl-hoja'},h('div',{class:'pl-foto','data-modo':'nada'}),h('div',{class:'pl-t'},h('h1',{tabindex:'-1'},t('Este plato ya no está en la carta')),h('p',{class:'pl-s'},t('Seguro que hay otro para ti.')),cta())),otros());D.title=m.name||t('Este plato ya no está en la carta');return}
    const x=d.plato,s=de(x,'short'),n=de(x,'ingredients');D.title=m.name?t('{plato}, en {local}',{plato:de(x,'name'),local:m.name}):de(x,'name');
    root.replaceChildren(cab(),h('div',{class:'pl-hoja'},h('div',{class:'pl-foto','data-modo':imagen?.modo||'nada'},imagen?.i),
      h('div',{class:'pl-t'},h('h1',{tabindex:'-1'},de(x,'name')),x.price?h('p',{class:'pl-p'},x.price):null,x.agotado?h('p',{class:'pl-no'},t('Agotado hoy')):null,s?h('p',{class:'pl-s'},s):null,
        h('dl',{class:'pl-d'},n&&n!==s?h('div',{},h('dt',{},t('Qué lleva')),h('dd',{},n)):null,h('div',{'data-alergenos':x.alergenos?'firmado':'pregunta'},h('dt',{},t('Alérgenos')),ale(x.alergenos).map(l=>h('dd',{},l)))),cta())),
      otros());
  }
  pinta();I.onChange(()=>{const foco=D.activeElement?.dataset?.idioma;pinta();if(foco)root.querySelector(`[data-idioma=${I.lang()}]`)?.focus({preventScroll:true})});H.dataset.plato=d.ok?'listo':'fuera';
}
