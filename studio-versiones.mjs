/* Studio · Volver a una versión anterior de tu web (V6, 30/12/2026). Dormido salvo VUELTA_ATRAS_TEST y su tabla (supabase/candidates/restaurant_publication_restore.sql).
   Enseña lo último publicado con su foto y con lo que cambiaría, y vuelve a ello en dos toques. El borrador no se toca. Ver docs/VOLVER-ATRAS.md */
import {timeline,cover} from './commerce/versiones.mjs';
export const MOST=8,SHOWN=3;
export async function enabled({projectId,fetchImpl=fetch}){
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'versiones-status',restaurantId:projectId})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}
}
const EN={
'Versiones de tu web':'Versions of your website','¿Algo ha salido mal al publicar? Vuelve a como estaba. Lo que tengas a medias no se pierde.':'Did something go wrong when you published? Go back to how it was. Your unfinished work stays.',
'Lo que se ve ahora':'What people see now','Publicada el {d}':'Published on {d}','Es la del {d}, recuperada':'This is the one from {d}, brought back','Recuperada':'Brought back','Si vuelves a esta:':'If you go back to this one:','Se ve igual que la de ahora.':'It looks the same as the current one.',
'{p}: de {a} a {b}':'{p}: from {a} to {b}','{p}: sin precio':'{p}: no price','Vuelve {p}':'{p} comes back','Desaparece {p}':'{p} goes away','{p} se llamaba {b}':'{p} was called {b}','Cambia la ficha de {p}':'The details of {p} change','Cambia el orden de los platos':'The order of the dishes changes','Cambian el nombre, el logo o los colores':'The name, logo or colours change','Cambian las fotos de la web':'The website photos change','Cambian el horario o el contacto':'The opening hours or contact details change','Cambian los textos':'The words change','Cambian los efectos o los ajustes':'The effects or settings change','Y {n} cambios más':'And {n} more changes','Y un cambio más':'And one more change',
'Verla':'See it','Volver a esta':'Go back to this one','¿Volvemos a la del {d}?':'Go back to the one from {d}?','La verán todos tus clientes en cuanto pulses. Lo que hoy está agotado sigue agotado, y tu borrador se queda como lo tienes.':'All your customers will see it as soon as you press. What is sold out today stays sold out, and your draft stays as it is.','Sí, volver a esta':'Yes, go back','No, dejarlo':'No, leave it','Un momento…':'One moment…',
'Hecho. Tu web está otra vez como el {d}.':'Done. Your website is back to how it was on {d}.','Se ha publicado otra versión mientras mirabas. Aquí tienes la lista al día: elige otra vez.':'Another version was published while you were looking. Here is the updated list: choose again.','Alguien ha guardado cambios en otro aparato. Recarga la página y vuelve a intentarlo. Tu web no ha cambiado.':'Someone saved changes on another device. Reload the page and try again. Your website has not changed.','No se ha podido volver. Tu web sigue igual. Inténtalo otra vez.':'It did not go back. Your website is unchanged. Try again.','No se han podido cargar las versiones.':'The versions could not be loaded.','Volver a intentarlo':'Try again',
'Aún no has publicado tu web. Cuando publiques, aquí quedará cada versión.':'You have not published your website yet. When you do, each version will be kept here.','Esta es tu primera versión. Cuando publiques otra, podrás volver a esta.':'This is your first version. When you publish another, you can come back to this one.','Ver más antiguas':'See older ones','Foto de esa versión':'Photo from that version'};
/* #studio lleva botones con mucho peso: el :is() iguala, dentro y fuera del Studio */
const U=':is(#studio,body) .vs',CSS=`${U}{container-type:inline-size;margin-top:1rem;padding:18px;background:#fffdf8;border:1px solid #e3dccf;border-radius:14px;color:#1d1b17;display:block;font-size:16px;line-height:1.45}
${U} :is(h3,h4,p,ul,ol,li){margin:0;padding:0;list-style:none;color:inherit;letter-spacing:normal;text-transform:none}${U} h3{font-size:22px;line-height:1.2;font-weight:650}${U} h4{font-size:18px;line-height:1.25;font-weight:650}${U} .vs-in{margin-top:6px;color:#4d473d;font-size:15px;max-width:58ch}
${U} .vs-l{display:grid;gap:12px;margin-top:16px}${U} .vs-f{position:relative;overflow:hidden;background:#ddd5c5 center/cover;border-radius:10px;aspect-ratio:16/10}${U} .vs-f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
${U} .vs-f span{position:absolute;inset:0;display:grid;place-items:center;font:600 30px/1 Georgia,serif;color:#5b5140}
${U} .vs-v{display:grid;gap:14px;padding:12px;border:1px solid #d9d1c3;border-radius:12px;background:#fff}${U} .vs-v[data-live]{background:#1d1b17;border-color:#1d1b17;color:#fffdf8}
${U} .vs-c{display:grid;gap:10px;align-content:start;min-width:0}${U} .vs-k{font-size:14px;color:#5b554b}${U} [data-live] .vs-k{color:#d8d0c0}${U} .vs-q{display:grid;gap:5px;font-size:15px}${U} .vs-q li{overflow-wrap:anywhere;padding-left:16px;position:relative}${U} .vs-q li::before{content:"";position:absolute;left:0;top:.6em;width:6px;height:6px;border-radius:50%;background:#a5402d}${U} .vs-q b{font-weight:650}
${U} .vs-b{display:flex;flex-wrap:wrap;gap:8px;align-items:center}${U} :is(button,a.vs-a){box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:10px 16px;border:1px solid #1d1b17;border-radius:9px;background:transparent;color:#1d1b17;font-family:inherit;font-size:15px;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer}${U} [data-live] a.vs-a{border-color:#fffdf8;color:#fffdf8}
${U} button.vs-go{background:#1d1b17;color:#fffdf8}${U} :is(button,a):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} [data-live] a:focus-visible{outline-color:#fff}${U} button[aria-disabled=true]{opacity:.65;cursor:progress}
${U} .vs-s{display:grid;gap:10px;padding:14px;border-radius:10px;background:#f6efdf;font-size:15px}${U} .vs-s strong{font-size:17px;line-height:1.3}${U} .vs-d{margin-top:14px;font-weight:600;font-size:15px}${U} .vs-d:empty{display:none}${U} .vs-m{margin-top:12px}
@container (min-width:330px){${U} .vs-v:not([data-live]){grid-template-columns:112px 1fr}${U} .vs-v:not([data-live]) .vs-f{aspect-ratio:1}}
@container (min-width:520px){${U} .vs-v:not([data-live]) .vs-f{aspect-ratio:16/10}${U} .vs-v:not([data-live]){grid-template-columns:minmax(150px,34%) 1fr;gap:18px}${U} .vs-v[data-live]{grid-template-columns:minmax(180px,44%) 1fr;gap:18px;align-items:center}}
@media (prefers-reduced-motion:no-preference){${U} .vs-s{animation:vs-in .22s ease-out}@keyframes vs-in{from{opacity:0;transform:translateY(-6px)}}}`;
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(Infinity))if(k!=null&&k!==false)n.append(k);return n};
const idiomas=()=>new Promise((ok,no)=>{if(window.RestaurantIdiomas)return ok(window.RestaurantIdiomas);const s=document.createElement('script');s.src='./dos-idiomas.js';s.onload=()=>ok(window.RestaurantIdiomas);s.onerror=no;document.head.append(s)});
/* list(): {rows,restores} · restore({source,live}): {result,publication} · photo(ref): dirección de una foto guardada · link(id): dirección para verla */
export async function mount(panel,{list,restore,photo=async()=>'',link=()=>null,onDone=()=>{}}){
  if(!panel||panel.querySelector('[data-versiones]'))return null;
  const I=await idiomas(),t=I.t;I.add(EN);if(!document.getElementById('vs-css'))document.head.append(h('style',{id:'vs-css'},CSS));if(panel.querySelector('[data-versiones]'))return null;
  const box=h('section',{class:'vs','data-versiones':'','aria-labelledby':'vs-t'}),body=h('div'),say=h('p',{class:'vs-d',role:'status'}),head=h('h3',{id:'vs-t',tabindex:'-1'}),intro=h('p',{class:'vs-in'});box.append(head,intro,say,body);
  let T=null,ask=null,busy=false,more=false,failed=false,said=['',{}];const pics=new Map();
  const when=d=>new Date(d).toLocaleString(I.lang()==='en'?'en-GB':'es-ES',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),tell=(k='',v={})=>{said=[k,v];say.textContent=k?t(k,typeof v==='function'?v():v):''};
  const line=c=>{const b=x=>h('b',{},x),parts=(k,v)=>t(k).split(/(\{\w\})/).map(s=>/^\{\w\}$/.test(s)?b(v[s[1]]):s);
    switch(c.kind){case 'price':return c.then?parts('{p}: de {a} a {b}',{p:c.name,a:c.now||'—',b:c.then}):parts('{p}: sin precio',{p:c.name});case 'back':return parts('Vuelve {p}',{p:c.name});case 'gone':return parts('Desaparece {p}',{p:c.name});case 'name':return parts('{p} se llamaba {b}',{p:c.name,b:c.then});case 'dish':return parts('Cambia la ficha de {p}',{p:c.name});
      default:return t({order:'Cambia el orden de los platos',brand:'Cambian el nombre, el logo o los colores',media:'Cambian las fotos de la web',contact:'Cambian el horario o el contacto',words:'Cambian los textos',extras:'Cambian los efectos o los ajustes'}[c.kind])}};
  const pic=v=>{const f=h('div',{class:'vs-f'}),c=cover(v.snapshot),letter=()=>f.replaceChildren(h('span',{'aria-hidden':'true'},(v.snapshot?.brand?.name||'·').trim().slice(0,1).toUpperCase()));if(!c){letter();return f}
    const id=c.cloudPath||c.url||c.image;if(!pics.has(id))pics.set(id,c.cloudPath?Promise.resolve(photo(c.cloudPath)).catch(()=>''):Promise.resolve(id));pics.get(id).then(src=>{if(!src)return letter();const i=h('img',{alt:'',decoding:'async'});i.onerror=letter;i.src=src;f.append(i)});return f};
  const see=v=>{const u=link(v.id);return u&&h('a',{class:'vs-a',href:u,target:'_blank',rel:'noopener','aria-label':`${t('Verla')} · ${when(v.at)}`},t('Verla'))};
  function card(v){
    const l=v.changes,top=l.length>4?l.slice(0,3):l,rest=l.length-top.length,on=ask===v.id;
    return h('li',{class:'vs-v','data-version':v.id},pic(v),h('div',{class:'vs-c'},h('h4',{},when(v.at)),v.again?h('p',{class:'vs-k'},v.restored?t('Es la del {d}, recuperada',{d:when(v.restored)}):t('Recuperada')):null,
      l.length?[h('p',{class:'vs-k'},t('Si vuelves a esta:')),h('ul',{class:'vs-q'},top.map(c=>h('li',{},line(c))),rest?h('li',{},rest===1?t('Y un cambio más'):t('Y {n} cambios más',{n:rest})):null)]:h('p',{class:'vs-k'},t('Se ve igual que la de ahora.')),
      on?h('div',{class:'vs-s',role:'group','aria-labelledby':'vs-p'},h('strong',{id:'vs-p'},t('¿Volvemos a la del {d}?',{d:when(v.at)})),h('p',{},t('La verán todos tus clientes en cuanto pulses. Lo que hoy está agotado sigue agotado, y tu borrador se queda como lo tienes.')),
        h('div',{class:'vs-b'},h('button',{type:'button',class:'vs-go','data-vs-si':'','aria-disabled':busy?'true':null,onclick:()=>go(v)},t(busy?'Un momento…':'Sí, volver a esta')),h('button',{type:'button','data-vs-no':'','aria-disabled':busy?'true':null,onclick:()=>{if(busy)return;ask=null;draw();focus(`[data-version="${v.id}"] [data-vs-pide]`)}},t('No, dejarlo'))))
        :h('div',{class:'vs-b'},l.length?h('button',{type:'button',class:'vs-go','data-vs-pide':'','aria-label':`${t('Volver a esta')} · ${when(v.at)}`,onclick:()=>{if(busy)return;ask=v.id;tell();draw();focus('[data-vs-si]')}},t('Volver a esta')):null,see(v))));
  }
  const focus=s=>requestAnimationFrame(()=>{const n=box.querySelector(s)||head;n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})});
  function draw(){
    head.textContent=t('Versiones de tu web');intro.textContent=t('¿Algo ha salido mal al publicar? Vuelve a como estaba. Lo que tengas a medias no se pierde.');say.textContent=said[0]?t(said[0],typeof said[1]==='function'?said[1]():said[1]):'';
    if(failed){body.replaceChildren(h('div',{class:'vs-b vs-m'},h('button',{type:'button','data-vs-otra':'',onclick:()=>load()},t('Volver a intentarlo'))));return}
    if(!T){body.replaceChildren(h('p',{class:'vs-in'},t('Un momento…')));return}
    if(!T.length){body.replaceChildren(h('p',{class:'vs-in vs-m'},t('Aún no has publicado tu web. Cuando publiques, aquí quedará cada versión.')));return}
    const [live,...old]=T,shown=more?old:old.slice(0,SHOWN);
    body.replaceChildren(...[h('ol',{class:'vs-l'},h('li',{class:'vs-v','data-live':'','data-version':live.id},pic(live),h('div',{class:'vs-c'},h('h4',{},t('Lo que se ve ahora')),h('p',{class:'vs-k'},live.again&&live.restored?t('Es la del {d}, recuperada',{d:when(live.restored)}):t('Publicada el {d}',{d:when(live.at)})),h('div',{class:'vs-b'},see(live)))),shown.map(card)),
      !old.length?h('p',{class:'vs-in vs-m'},t('Esta es tu primera versión. Cuando publiques otra, podrás volver a esta.')):null,
      old.length>shown.length?h('div',{class:'vs-b vs-m'},h('button',{type:'button','data-vs-mas':'',onclick:()=>{more=true;draw();focus(`[data-version="${old[SHOWN].id}"] :is(button,a)`)}},t('Ver más antiguas'))):null].filter(Boolean));
  }
  async function load(){try{const r=await list();T=timeline(r.rows,r.restores);failed=false;if(said[0]==='No se han podido cargar las versiones.')said=['',{}];if(ask&&!T.some(v=>v.id===ask))ask=null}catch{failed=true;said=['No se han podido cargar las versiones.',{}]}draw()}
  async function go(v){
    if(busy)return;busy=true;const si=box.querySelector('[data-vs-si]');for(const b of box.querySelectorAll('.vs-s button'))b.setAttribute('aria-disabled','true');if(si)si.textContent=t('Un momento…');
    let r;try{r=await restore({source:v.id,live:T[0].id})}catch{r=null}
    busy=false;const seen=v.restored||v.at;
    if(r?.result==='done'||r?.result==='same'){ask=null;said=['Hecho. Tu web está otra vez como el {d}.',()=>({d:when(seen)})];await load();if(r.publication)onDone(r.publication);focus('h3');return}
    if(r?.result==='live'||r?.result==='missing'){ask=null;said=['Se ha publicado otra versión mientras mirabas. Aquí tienes la lista al día: elige otra vez.',{}];await load();focus('h3');return}
    tell(r?.result==='draft'?'Alguien ha guardado cambios en otro aparato. Recarga la página y vuelve a intentarlo. Tu web no ha cambiado.':'No se ha podido volver. Tu web sigue igual. Inténtalo otra vez.');draw();focus('[data-vs-si]');
  }
  panel.append(box);draw();I.onChange(draw);await load();
  return {refresh:load};
}
/* con la nube del Studio: request/table/nav son los de restaurant-cloud-preview.js */
export const cloud=({request,table,projectId,draftVersion,flush,adopt,photo,link,onDone})=>({
  list:async()=>{const id='project_id=eq.'+projectId,[rows,restores]=await Promise.all([request(table('restaurant_preview_publications',`select=id,draft_version,published_at,snapshot&${id}&order=draft_version.desc&limit=${MOST}`)),request(table('restaurant_publication_restores',`select=publication_id,source_id&${id}`))]);return {rows,restores}},
  restore:async({source,live})=>{if(!await flush())return {result:'error'};const r=await request('/rest/v1/rpc/restaurant_publication_restore',{method:'POST',body:{p_project:projectId,p_source:source,p_live:live,p_draft:draftVersion()}});if(r?.result==='done'&&r.draft===r.version+1)adopt(r.draft);/* si alguien guardó después, el Studio avisa al guardar, como siempre */return r},
  photo,link,onDone});
