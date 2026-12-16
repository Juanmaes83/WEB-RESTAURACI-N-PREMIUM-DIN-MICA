/* FICHA 32 — PRODUCTORES Y PROCEDENCIA

   Cada plato puede enlazarse a una ficha de productor: nombre, procedencia, historia breve,
   fotografía y ubicación. La ubicación sólo se publica si el local la marca como AUTORIZADA;
   si no, se muestra únicamente la comarca o región que el local escriba como «zona». No se
   guardan coordenadas ni se carga ningún mapa externo (ficha 04).

   Navegar entre carta y procedencia:
   - En la ficha del plato aparece «Productor» con enlace a su ficha en la sección «Productores».
   - En «Productores», cada ficha lista sus platos y abre la ficha del plato
     (evento `restaurant:class6-open-dish`, el mismo que usa la Ruta dorada de Class 45).

   Al eliminar un productor, el plato sigue disponible y sin enlace roto: un enlace a un
   productor que ya no existe simplemente no se pinta.

   Datos (Project State):
     modules.producers.enabled            false por defecto
     modules.producers.title              título de la sección
     modules.producers.list[]             {id,name,zone,place,placeApproved,story,photo,dishes[]}
*/
(() => {
  'use strict';
  const KEY='modules.producers';
  const str=(v,max=160)=>String(v??'').trim().slice(0,max);
  const slug=s=>str(s,60).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'productor';

  /* Puro: normaliza la configuración. Ids únicos; platos sin duplicar. */
  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const seen=new Set();
    const list=(Array.isArray(r.list)?r.list:[]).map(p=>{
      if(!p||typeof p!=='object')return null;
      let id=slug(p.id||p.name);while(seen.has(id))id+='-2';seen.add(id);
      return {id,name:str(p.name,80),zone:str(p.zone,80),place:str(p.place,120),placeApproved:p.placeApproved===true,
        story:str(p.story,280),photo:/^data:image\/webp;base64,/.test(String(p.photo||''))&&String(p.photo).length<=180000?String(p.photo):str(p.photo,400),dishes:[...new Set((Array.isArray(p.dishes)?p.dishes:[]).map(d=>str(d,60)).filter(Boolean))]};
    }).filter(p=>p&&p.name);
    return {enabled:r.enabled===true,title:str(r.title,80)||'Productores',list};
  }
  /* Puro: la ubicación que se puede publicar */
  const publicPlace=p=>p.placeApproved&&p.place?p.place:(p.zone||'');
  /* Puro: productores de un plato (sólo los que existen) */
  const forDish=(cfg,dishId)=>cfg.list.filter(p=>p.dishes.includes(dishId));
  /* Puro: platos de un productor que siguen activos en la carta */
  const dishesOf=(p,dishes)=>p.dishes.map(id=>(dishes||[]).find(d=>d&&d.id===id&&d.enabled!==false)).filter(Boolean);
  /* Puro: quitar un productor sin tocar los platos */
  const remove=(cfg,id)=>({...cfg,list:cfg.list.filter(p=>p.id!==id)});
  const safePhoto=u=>/^(https:\/\/|\.?\/?assets\/|data:image\/(png|jpe?g|webp);)/i.test(u)?u:'';

  const api={normalize,publicPlace,forDish,dishesOf,remove,safePhoto};
  if(typeof module!=='undefined'&&module.exports){module.exports=api}
  if(typeof window==='undefined'||typeof document==='undefined')return;
  if(window.RestaurantProducers)return;

  const root=document.documentElement;
  const get=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const set=(p,v)=>window.RestaurantStudioConfig?.set?.(p,v);
  const conf=()=>normalize(get(KEY));
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const dishName=d=>{const names=(get('i18n')??window.RestaurantDefaults?.i18n)?.[(root.lang||'es').slice(0,2)]?.dishes||{};return names[d.id]?.name||d.name||d.id};
  const openDish=id=>window.dispatchEvent(new CustomEvent('restaurant:class6-open-dish',{detail:{id}}));

  function style(){
    if(document.getElementById('pr-styles'))return;
    const s=el('style');s.id='pr-styles';s.textContent=`
.pr-section{padding:clamp(48px,8vw,96px) clamp(20px,6vw,80px);background:var(--paper,#ece6da);color:var(--ink,#080807)}
.pr-section h2{font:400 clamp(30px,5vw,54px)/1.05 var(--display,Italiana,serif);margin:0 0 28px}
.pr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:20px;list-style:none;margin:0;padding:0}
.pr-card{border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:14px;padding:18px;display:grid;gap:10px;align-content:start;scroll-margin-top:90px}
.pr-card:target,.pr-card.is-target{outline:2px solid var(--accent,#d8ff4f);outline-offset:3px}
.pr-card img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px}
.pr-card h3{margin:0;font-size:1.25rem}.pr-place{margin:0;opacity:.75;font-size:.95rem}.pr-story{margin:0;line-height:1.5}
.pr-dishes{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.pr-dishes button,.pr-link{font:inherit;font-size:.9rem;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.pr-detail{margin:16px 0;padding:14px 16px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:12px;display:grid;gap:6px}
.pr-detail p{margin:0}.pr-detail .pr-kicker{font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.pr-dishes button:focus-visible,.pr-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}`;
    document.head.append(s);
  }

  /* ---------- sección pública ---------- */
  function renderSection(){
    const c=conf();
    let sec=document.getElementById('producers');
    const list=c.list.filter(p=>p.name);
    if(!c.enabled||!list.length){sec?.remove();delete root.dataset.producers;return}
    style();
    if(!sec){
      sec=el('section','pr-section');sec.id='producers';sec.setAttribute('aria-labelledby','producers-title');
      const anchor=document.getElementById('experience');
      if(anchor)anchor.after(sec);else (document.querySelector('footer')?.before(sec)??document.body.append(sec));
    }
    const h=el('h2','',c.title);h.id='producers-title';
    const grid=el('ul','pr-grid');
    const dishes=get('dishes')||[];
    for(const p of list){
      const li=el('li','pr-card');li.id='productor-'+p.id;li.dataset.producer=p.id;
      const photo=safePhoto(p.photo);
      if(photo){const img=el('img');img.src=photo;img.alt=`${p.name}`;img.loading='lazy';img.decoding='async';li.append(img)}
      li.append(el('h3','',p.name));
      const place=publicPlace(p);if(place){const pl=el('p','pr-place',place);pl.dataset.prPlace='';li.append(pl)}
      if(p.story)li.append(el('p','pr-story',p.story));
      const ds=dishesOf(p,dishes);
      if(ds.length){
        const ul=el('ul','pr-dishes');ul.setAttribute('aria-label',`Platos con producto de ${p.name}`);
        for(const d of ds){const b=el('button','',`Ver ${dishName(d)}`);b.type='button';b.dataset.prOpenDish=d.id;b.onclick=()=>openDish(d.id);const i=el('li');i.append(b);ul.append(i)}
        li.append(ul);
      }
      grid.append(li);
    }
    sec.replaceChildren(h,grid);
    root.dataset.producers='ready';
  }

  /* ---------- bloque en la ficha del plato ---------- */
  function currentDishId(){
    const pd=document.querySelector('#product-detail[aria-hidden="false"]');
    if(pd?.dataset.product)return pd.dataset.product;
    if(document.querySelector('#dish-detail.is-open'))return document.querySelector('#detail-visual .orbit-dish[data-id]')?.dataset.id||null;
    return null;
  }
  function renderDetail(){
    document.querySelectorAll('[data-pr-detail]').forEach(n=>n.remove());
    const c=conf(),id=currentDishId();
    if(!c.enabled||!id)return;
    const ps=forDish(c,id);if(!ps.length)return;
    const host=document.querySelector('#product-detail[aria-hidden="false"] .upd-grid')||document.querySelector('#dish-detail .detail-columns');
    if(!host)return;
    style();
    for(const p of ps){
      const box=el('aside','pr-detail');box.dataset.prDetail=p.id;
      box.append(el('p','pr-kicker','Productor'),el('p','',p.name));
      const place=publicPlace(p);if(place)box.append(el('p','pr-place',place));
      if(document.getElementById('productor-'+p.id)){
        const a=el('a','pr-link',`Conocer a ${p.name}`);a.href='#productor-'+p.id;a.dataset.prGoto=p.id;
        a.addEventListener('click',e=>{
          e.preventDefault();
          const PD=window.RestaurantProductDetail;
          if(PD?.close)PD.close();else document.querySelector('#dish-detail.is-open .detail-close, #dish-detail.is-open [data-close]')?.click();
          const card=document.getElementById('productor-'+p.id);
          setTimeout(()=>{card?.scrollIntoView({block:'center'});card?.classList.add('is-target');setTimeout(()=>card?.classList.remove('is-target'),2400)},250);
        });
        box.append(a);
      }
      host.after(box);
    }
  }

  /* ---------- Studio ---------- */
  let panel=null,navButton=null;
  function save(next){set(KEY,{...(get(KEY)||{}),...next})}
  /* imagen → WebP de 640 px como máximo (se guarda en la ficha; menos de ~120 KB) */
  async function shrink(file){
    if(!/^image\/(png|jpe?g|webp|avif|gif)$/i.test(file.type))throw new Error('Usa una imagen JPG, PNG, WebP o AVIF.');
    if(file.size>15*1048576)throw new Error('La imagen supera 15 MB.');
    const bmp=await createImageBitmap(file);const k=Math.min(1,640/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close?.();
    for(const q of [0.82,0.7,0.55]){const url=c.toDataURL('image/webp',q);if(url.startsWith('data:image/webp')&&url.length<=180000)return url}
    throw new Error('No se pudo reducir la imagen.');
  }
  /* alta rápida: busca la ficha de Google del productor y rellena nombre, zona y dirección; si no tiene, a mano */
  function googleFinder(){
    const cloud=window.RestaurantCloudPreview;if(!cloud?.token||!cloud.projectId?.())return null;
    const box=el('form','pr-google');box.dataset.prGoogle='';
    const q=el('input');q.type='search';q.placeholder='Nombre del productor y pueblo (p. ej. «Quesos La Granja Xàtiva»)';q.setAttribute('aria-label','Buscar productor en Google');q.dataset.prGoogleQ='';
    const go=el('button','','Buscar en Google');go.type='submit';
    const out=el('ul','pr-google-results');const msg=el('p','pr-google-msg');msg.setAttribute('role','status');
    box.append(el('strong','','Añadir desde Google'),q,go,msg,out);
    box.onsubmit=async e=>{e.preventDefault();msg.textContent='Buscando…';out.replaceChildren();
      try{
        const r=await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await cloud.token()},
          body:JSON.stringify({restaurantId:cloud.projectId(),action:'places',q:q.value})});
        const d=await r.json().catch(()=>({}));
        if(!d.ok){msg.textContent=d.reason==='places-off'?'La búsqueda en Google no está activada todavía. Añádelo a mano.':d.reason==='query'?'Escribe al menos 3 letras.':'No se pudo buscar. Añádelo a mano.';return}
        if(!d.results.length){msg.textContent='No aparece en Google. Añádelo a mano con «Añadir productor».';return}
        msg.textContent='Elige el productor:';
        for(const p of d.results){const li=el('li');const b=el('button','',p.name);b.type='button';b.dataset.prGooglePick=p.placeId;
          li.append(b,el('small','',' '+[p.kind,p.address].filter(Boolean).join(' · ')));
          b.onclick=()=>{save({list:[...(get(KEY)?.list||[]),{name:p.name,zone:p.zone,place:p.address,placeApproved:false,story:'',dishes:[]}]});
            msg.textContent=p.name+' añadido. Revisa los datos, sube su foto y marca sus platos.'};
          out.append(li)}
      }catch{msg.textContent='Sin conexión. Añádelo a mano.'}};
    return box;
  }
  function photoField(current,onSet,i){
    const box=el('div','pr-photo');box.dataset.prPhoto=String(i);
    const prev=el('div','pr-photo-prev');const msg=el('p','pr-photo-msg');msg.setAttribute('role','status');
    const input=el('input');input.type='file';input.accept='image/*';input.id='pr-photo-'+i;input.className='pr-photo-input';input.dataset.prPhotoInput=String(i);
    const label=el('label','pr-photo-drop');label.htmlFor=input.id;label.append(el('strong','','Foto del productor'),el('span','',' Arrastra una imagen aquí o pulsa para elegirla'));
    const paint=u=>{prev.replaceChildren();const ok=safePhoto(u||'');if(ok){const img=el('img');img.src=ok;img.alt='Foto del productor';prev.append(img);const rm=el('button','','Quitar foto');rm.type='button';rm.dataset.prPhotoRemove=String(i);rm.onclick=()=>onSet('');prev.append(rm)}};
    const take=async f=>{if(!f)return;msg.textContent='Preparando la foto…';try{const u=await shrink(f);onSet(u);msg.textContent='Foto guardada.'}catch(e){msg.textContent=e.message}};
    input.onchange=()=>take(input.files[0]);
    label.ondragover=e=>{e.preventDefault();label.classList.add('is-over')};label.ondragleave=()=>label.classList.remove('is-over');
    label.ondrop=e=>{e.preventDefault();label.classList.remove('is-over');take(e.dataTransfer?.files?.[0])};
    paint(current);box.append(input,label,prev,msg,el('small','','Usa fotos propias o con permiso del productor.'));return box;
  }
  function buildPanel(){
    if(panel)return panel;
    panel=el('section','studio-panel pr-panel');panel.dataset.panel='producers';panel.hidden=true;
    document.querySelector('#studio-scroll')?.append(panel);
    renderPanel();
    return panel;
  }
  function renderPanel(){
    if(!panel)return;
    const raw=get(KEY)||{},c=normalize(raw),dishes=(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','FICHA 32 · PROCEDENCIA'),el('h3','','Productores'),
      el('p','','Relaciona cada plato con quien hace su producto. La ubicación exacta sólo se publica si la marcas como autorizada; si no, se ve la zona.'));
    const on=el('label','pr-field');const cb=el('input');cb.type='checkbox';cb.checked=c.enabled;cb.dataset.prEnabled='';
    cb.onchange=()=>save({enabled:cb.checked});on.append(cb,el('span','',' Mostrar productores en la web'));
    const list=el('div','pr-s-list');
    (Array.isArray(raw.list)?raw.list:[]).forEach((p,i)=>{
      const card=el('fieldset','pr-s-card');card.dataset.prProducerIndex=String(i);
      const edit=(field,value)=>{const l=[...(get(KEY)?.list||[])];l[i]={...l[i],[field]:value};save({list:l})};
      const txt=(label,field,max,ph='')=>{const l=el('label','pr-field');const inp=el('input');inp.type='text';inp.maxLength=max;inp.value=p[field]||'';inp.placeholder=ph;inp.dataset.prField=field;inp.onchange=()=>edit(field,inp.value);l.append(el('span','',label),inp);return l};
      card.append(el('legend','',p.name||'Productor nuevo'),txt('Nombre','name',80),txt('Zona (siempre visible)','zone',80,'Ej.: Vega Baja'),
        txt('Ubicación exacta','place',120,'Ej.: Finca Los Almendros, Callosa'));
      const ap=el('label','pr-field');const a=el('input');a.type='checkbox';a.checked=p.placeApproved===true;a.dataset.prField='placeApproved';
      a.onchange=()=>edit('placeApproved',a.checked);ap.append(a,el('span','',' El productor autoriza publicar la ubicación exacta'));
      const st=el('label','pr-field');const ta=el('textarea');ta.rows=3;ta.maxLength=280;ta.value=p.story||'';ta.dataset.prField='story';ta.onchange=()=>edit('story',ta.value);st.append(el('span','','Historia breve'),ta);
      /* más ágil: la foto se arrastra o se elige (también la cámara del móvil); lo opcional va plegado en «Más datos» */
      card.append(photoField(p.photo,v=>edit('photo',v),i));
      const more=el('details','pr-more');more.append(el('summary','','Más datos: ubicación exacta, autorización e historia'));
      more.append(card.querySelector('[data-pr-field=place]').closest('label'),ap,st,txt('Foto por enlace (opcional)','photo',400,'https://…'));
      if(p.place||p.story)more.open=true;
      card.append(more);
      const dl=el('div','pr-s-dishes');dl.append(el('span','','Platos'));
      for(const d of dishes){
        const l=el('label','');const c2=el('input');c2.type='checkbox';c2.checked=(p.dishes||[]).includes(d.id);c2.dataset.prDish=d.id;
        c2.onchange=()=>{const cur=new Set(get(KEY)?.list?.[i]?.dishes||[]);c2.checked?cur.add(d.id):cur.delete(d.id);edit('dishes',[...cur])};
        l.append(c2,document.createTextNode(' '+dishName(d)));dl.append(l);
      }
      const del=el('button','','Eliminar productor');del.type='button';del.dataset.prRemove=String(i);
      del.onclick=()=>{const l=[...(get(KEY)?.list||[])];l.splice(i,1);save({list:l})};
      card.append(dl,del);list.append(card);
    });
    const finder=googleFinder();
    const add=el('button','','Añadir productor');add.type='button';add.dataset.prAdd='';
    add.onclick=()=>save({list:[...(get(KEY)?.list||[]),{name:'Productor nuevo',dishes:[]}]});
    const css=el('style');css.textContent='.pr-panel .pr-field{display:grid;gap:4px;margin:0 0 10px}.pr-panel .pr-field input[type=text],.pr-panel textarea{width:100%;font:inherit}.pr-panel .pr-s-card{border:1px solid #bdb8ac;border-radius:10px;padding:12px;margin:0 0 14px}.pr-panel .pr-s-dishes{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0}.pr-panel .pr-photo-input{position:absolute;width:1px;height:1px;opacity:0}.pr-panel .pr-photo-drop{display:block;border:2px dashed #bdb8ac;border-radius:10px;padding:16px;text-align:center;cursor:pointer;margin:0 0 8px}.pr-panel .pr-photo-drop.is-over,.pr-panel .pr-photo-input:focus+.pr-photo-drop{border-color:#242b22;background:#f3efe6}.pr-panel .pr-photo-prev{display:flex;gap:10px;align-items:center}.pr-panel .pr-photo-prev img{width:96px;height:96px;object-fit:cover;border-radius:8px}.pr-panel .pr-google{display:grid;gap:6px;border:1px solid #bdb8ac;border-radius:10px;padding:12px;margin:0 0 14px}.pr-panel .pr-google input{min-height:44px;font:inherit}.pr-panel .pr-google-results{list-style:none;padding:0;margin:0;display:grid;gap:6px}.pr-panel .pr-google-results button{min-height:40px}.pr-panel .pr-more{margin:4px 0 10px}.pr-panel .pr-more summary{cursor:pointer;min-height:44px;display:flex;align-items:center}';
    panel.replaceChildren(intro,on,...(finder?[finder]:[]),list,add,css);
  }
  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Productores');navButton.type='button';navButton.dataset.panel='producers';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      buildPanel();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
    });
    root.dataset.producersStudio='ready';
    return true;
  }

  let pending=0;
  const refresh=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{
    renderSection();renderDetail();
    const a=document.activeElement;
    if(panel&&!panel.hidden&&!(a&&panel.contains(a)&&a.matches('input[type=text],textarea')))renderPanel();
  })};
  document.addEventListener('restaurant:config-applied',refresh);
  for(const n of ['restaurant:dish-detail-open','restaurant:product-detail-open'])window.addEventListener(n,()=>setTimeout(renderDetail,60));
  const visual=document.getElementById('detail-visual');
  if(visual)new MutationObserver(()=>renderDetail()).observe(visual,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id']});
  const timer=setInterval(()=>{if(install())clearInterval(timer)},150);setTimeout(()=>clearInterval(timer),30000);
  renderSection();
  window.RestaurantProducers=Object.freeze({...api,render:()=>{renderSection();renderDetail()},open(){install();navButton?.click()}});
})();
