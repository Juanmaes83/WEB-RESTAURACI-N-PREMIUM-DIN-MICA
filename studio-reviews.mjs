/* Studio · Conseguir más reseñas. El dueño enlaza su ficha de Google (búsqueda con /api/kitchen action places,
   o pegando el id), y obtiene un QR para mesa/ticket que abre opinion.html: a todos se les ofrece lo mismo
   (reseña en Google o mensaje privado al buzón). Se guarda en modules.reviews.googlePlaceId. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const C=()=>window.RestaurantStudioConfig;
const validId=id=>/^[A-Za-z0-9_-]{10,300}$/.test(String(id||''));
export function opinionUrl({origin,restaurantId,name,placeId}){
  const u=new URL('/opinion.html',origin);u.searchParams.set('r',restaurantId);if(name)u.searchParams.set('n',String(name).slice(0,80));if(validId(placeId))u.searchParams.set('g',placeId);
  return u.toString();
}
function loadQr(){return window.qrcode?Promise.resolve(window.qrcode):new Promise((ok,ko)=>{const s=document.createElement('script');s.src='./vendor/qrcode-generator.js';s.onload=()=>ok(window.qrcode);s.onerror=ko;document.head.append(s)})}
function qrCanvas(qrcode,text,size=480){
  const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),m=4,cell=Math.floor(size/(n+m*2));
  const c=document.createElement('canvas');c.width=c.height=cell*(n+m*2);const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*cell,(r+m)*cell,cell,cell);
  return c;
}
export function mount(panel,{token,projectId,origin=location.origin,fetchImpl=fetch}){
  if(!panel||panel.querySelector('[data-reviews-qr]'))return;
  const box=h('section',{class:'rs-bill rs-reviews','data-reviews-qr':'1','aria-labelledby':'rs-reviews-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  const name=()=>C()?.get?.('brand.name')||'';
  const pid=()=>C()?.get?.('modules.reviews.googlePlaceId')||'';
  async function search(q,out){
    live.textContent='Buscando en Google…';out.replaceChildren();
    try{
      const r=await fetchImpl('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,action:'places',q})});
      const d=await r.json().catch(()=>({}));
      if(!d.ok){live.textContent=d.reason==='places-off'?'La búsqueda en Google aún no está activada: pega el id de tu ficha.':'No se pudo buscar.';return}
      live.textContent=d.results.length?'Elige tu restaurante:':'No aparece. Pega el id de tu ficha.';
      for(const p of d.results){const b=h('button',{type:'button',class:'rs-bill__ghost','data-reviews-pick':p.placeId},p.name+(p.address?' · '+p.address:''));
        b.onclick=()=>{C().set('modules.reviews.googlePlaceId',p.placeId);live.textContent='Ficha de Google enlazada.';render()};out.append(h('li',{},b))}
    }catch{live.textContent='Sin conexión.'}
  }
  async function render(){
    const id=pid(),url=opinionUrl({origin,restaurantId:projectId,name:name(),placeId:id});
    const q=h('input',{type:'search','aria-label':'Buscar mi restaurante en Google',placeholder:'Nombre y ciudad de tu restaurante',value:name()});
    const out=h('ul',{class:'rs-reviews__results'});
    const find=h('form',{class:'rs-team__form'},q,h('button',{type:'submit',class:'rs-bill__ghost'},'Buscar en Google'));find.onsubmit=e=>{e.preventDefault();search(q.value,out)};
    const manual=h('input',{type:'text','aria-label':'Id de la ficha de Google (Place ID)',placeholder:'O pega el Place ID (ChIJ…)',value:id});
    manual.onchange=()=>{const v=manual.value.trim();if(!v||validId(v)){C().set('modules.reviews.googlePlaceId',v);live.textContent=v?'Ficha de Google enlazada.':'Ficha quitada.';render()}else live.textContent='Ese id no parece válido.'};
    const qrBox=h('div',{class:'rs-reviews__qr'});
    const parts=[h('header',{class:'rs-bill__head'},h('h4',{id:'rs-reviews-title'},'Conseguir más reseñas'),
        h('span',{class:'rs-bill__badge rs-bill__badge--'+(id?'ok':'none')},id?'Google enlazado':'Sin Google')),
      h('p',{class:'rs-bill__lead'},'Pon este QR en mesas, tickets y bolsas. Abre una página donde cada cliente elige: reseña en Google o mensaje privado a tu buzón.'),
      find,out,manual,qrBox,live,
      h('p',{class:'rs-bill__note'},'Normas de Google: pide opinión a todos por igual, no solo a quien está contento, y sin premios ni descuentos a cambio.')];
    box.replaceChildren(...parts);
    try{
      const qrcode=await loadQr();const c=qrCanvas(qrcode,url);c.setAttribute('role','img');c.setAttribute('aria-label','Código QR de opinión');c.dataset.reviewsQrCanvas='';
      const dl=h('a',{class:'rs-bill__cta',download:'qr-resenas.png',href:c.toDataURL('image/png'),'data-reviews-download':''},'Descargar QR (PNG)');
      const link=h('a',{href:url,target:'_blank',rel:'noopener','data-reviews-link':''},'Ver la página que abre el QR');
      qrBox.replaceChildren(c,dl,link);
    }catch{qrBox.replaceChildren(h('p',{},'No se pudo crear el QR. Enlace: ',h('a',{href:url},url)))}
  }
  render();
}
