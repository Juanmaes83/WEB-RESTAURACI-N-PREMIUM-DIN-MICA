/* CLASS 50 — GALERÍA Y BIBLIOTECA DEL STUDIO

   Lo que faltaba para ver lo que ya existe sin salir del Studio:

   · GALERÍA. Todos los presets del repo (DEMO y laboratorio), con su portada y sus
     módulos, se cargan con un clic. No hay un segundo camino de importación: el preset
     entra por el mismo «Importar JSON» del panel Proyecto (#import-config), así que se
     fusiona con los valores por defecto igual, queda un punto de deshacer y se guarda.
     Antes de cargar se ofrece descargar una copia del proyecto actual.
     Debajo, «Módulos de esta web»: los 20 módulos con su interruptor y un acceso a su
     editor (Comparar y Carta apilada viven dentro de Motion).

   · BIBLIOTECA. Las imágenes de assets/biblioteca/catalogo.json por familias, con
     búsqueda. Cada una dice su ruta, su motor y su trabajo de origen, y se puede poner
     como foto de un plato de la carta.

   El índice de presets lo genera scripts/build-preset-gallery.mjs (presets/galeria.json).
   Sólo se carga con el Studio: el visitante no descarga nada de esto.
*/
(function(){
  'use strict';
  if(window.RestaurantStudioGallery)return;
  const root=document.documentElement;
  const GALLERY='presets/galeria.json',CATALOG='assets/biblioteca/catalogo.json';
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const C=()=>window.RestaurantStudioConfig;
  let nav=null,galleryBtn=null,libraryBtn=null,galleryPanel=null,libraryPanel=null,index=null,catalog=null;
  const state={kind:'',family:'',query:'',picked:null,loading:null,status:''};

  const css=`
  .sg-panel .sg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
  .sg-panel .sg-card{display:grid;grid-template-rows:auto 1fr;border:1px solid rgba(23,20,15,.14);border-radius:14px;overflow:hidden;background:#fbf9f4}
  .sg-panel .sg-cover{aspect-ratio:4/3;background:#e9e3d8 center/cover no-repeat;position:relative}
  .sg-panel .sg-cover img{width:100%;height:100%;object-fit:cover;display:block}
  .sg-panel .sg-kind{position:absolute;left:8px;top:8px;font:600 9px/1 system-ui;letter-spacing:.12em;text-transform:uppercase;padding:5px 7px;border-radius:99px;background:#17140f;color:#f3efe6}
  .sg-panel .sg-kind[data-kind="laboratorio"]{background:#f3efe6;color:#17140f}
  .sg-panel .sg-body{display:grid;gap:8px;padding:10px 12px 12px;align-content:start}
  .sg-panel .sg-title{font:600 14px/1.2 system-ui;margin:0}
  .sg-panel .sg-chips{display:flex;flex-wrap:wrap;gap:4px}
  .sg-panel .sg-chip{font:500 10px/1 system-ui;padding:4px 7px;border-radius:99px;border:1px solid rgba(23,20,15,.18)}
  .sg-panel .sg-meta{font:11px/1.3 system-ui;opacity:.65}
  .sg-panel .sg-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .sg-panel button.sg-btn{font:600 12px/1 system-ui;padding:9px 12px;border-radius:99px;border:1px solid #17140f;background:#17140f;color:#f3efe6;cursor:pointer}
  .sg-panel button.sg-btn.is-ghost{background:transparent;color:#17140f}
  .sg-panel button.sg-btn:disabled{opacity:.45;cursor:progress}
  .sg-panel .sg-confirm{display:grid;gap:8px;padding:10px;border-radius:10px;background:#f1ebe0;font:12px/1.35 system-ui}
  .sg-panel .sg-filters{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
  .sg-panel .sg-filter{font:600 11px/1 system-ui;padding:8px 11px;border-radius:99px;border:1px solid rgba(23,20,15,.22);background:transparent;cursor:pointer}
  .sg-panel .sg-filter[aria-pressed="true"]{background:#17140f;color:#f3efe6;border-color:#17140f}
  .sg-panel .sg-status{font:12px/1.4 system-ui;min-height:1.4em;margin:8px 0}
  .sg-panel .sg-status[data-tone="ok"]{color:#2d6a3e}.sg-panel .sg-status[data-tone="error"]{color:#a33}
  .sg-panel .sg-modules{display:grid;gap:6px;margin:6px 0 18px}
  .sg-panel .sg-module{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:8px 10px;border:1px solid rgba(23,20,15,.12);border-radius:10px;font:13px/1.2 system-ui}
  .sg-panel .sg-module input{width:18px;height:18px}
  .sg-panel .sg-module button{font:600 11px/1 system-ui;padding:6px 10px;border-radius:99px;border:1px solid rgba(23,20,15,.25);background:transparent;cursor:pointer}
  .sg-panel h4{margin:18px 0 8px}
  .sg-panel .sg-search{width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(23,20,15,.2);font:14px system-ui;margin:0 0 10px;background:#fffdf8}
  .sg-panel .sg-shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
  .sg-panel .sg-shot{all:unset;cursor:pointer;display:grid;gap:4px;font:10px/1.2 system-ui;text-align:center}
  .sg-panel .sg-shot img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:#e9e3d8;outline:2px solid transparent;outline-offset:2px}
  .sg-panel .sg-shot[aria-pressed="true"] img,.sg-panel .sg-shot:focus-visible img{outline-color:#17140f}
  .sg-panel .sg-pick{display:grid;grid-template-columns:120px 1fr;gap:12px;padding:12px;border-radius:12px;background:#f1ebe0;margin:0 0 12px;font:12px/1.4 system-ui}
  .sg-panel .sg-pick img{width:120px;height:120px;object-fit:cover;border-radius:10px}
  .sg-panel .sg-pick code{font-size:11px;word-break:break-all}
  .sg-panel select{padding:8px;border-radius:8px;border:1px solid rgba(23,20,15,.2);font:12px system-ui;background:#fffdf8}`;

  function panelShell(id,eyebrow,title,lead){
    const p=el('section','studio-panel sg-panel');p.dataset.panel=id;p.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow',eyebrow),el('h3','',title),el('p','',lead));
    p.append(intro);
    return p;
  }
  function show(btn,panel){
    nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));
    document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
    panel.scrollIntoView?.({block:'start'});
  }
  const getJSON=async url=>{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw new Error(`${url} ${r.status}`);return r.json()};

  /* ------------------------------------------------------------------ GALERÍA */
  function moduleRows(box){
    box.replaceChildren();
    const mods=index?.modules||{};
    for(const [key,label] of Object.entries(mods)){
      const row=el('label','sg-module');row.dataset.sgModule=key;
      const on=el('input');on.type='checkbox';on.checked=C()?.get(`modules.${key}.enabled`)===true;
      on.addEventListener('change',()=>{C()?.set(`modules.${key}.enabled`,on.checked);status(`${label}: ${on.checked?'encendido':'apagado'}`,'ok')});
      const edit=el('button','','Editar');edit.type='button';
      edit.addEventListener('click',e=>{e.preventDefault();openEditor(label)});
      row.append(on,el('span','',label),edit);box.append(row);
    }
  }
  function openEditor(label){
    const buttons=[...nav.querySelectorAll('button')];
    const own=buttons.find(b=>b.textContent.trim()===label);
    (own||buttons.find(b=>b.dataset.panel==='motion'))?.click();
  }
  function status(text,tone=''){
    state.status=text;
    const s=galleryPanel?.querySelector('.sg-status');if(s){s.textContent=text;s.dataset.tone=tone}
  }
  function renderGallery(){
    const grid=galleryPanel.querySelector('.sg-grid'),filters=galleryPanel.querySelector('.sg-filters');
    filters.replaceChildren();
    for(const [k,t] of [['','Todos'],['demo','DEMO'],['laboratorio','Laboratorio']]){
      const n=(index?.presets||[]).filter(p=>!k||p.kind===k).length;
      const b=el('button','sg-filter',`${t} · ${n}`);b.type='button';b.setAttribute('aria-pressed',String(state.kind===k));
      b.addEventListener('click',()=>{state.kind=k;renderGallery()});filters.append(b);
    }
    grid.replaceChildren();
    for(const p of (index?.presets||[]).filter(p=>!state.kind||p.kind===state.kind)){
      const card=el('article','sg-card');card.dataset.sgPreset=p.id;
      const cover=el('div','sg-cover');
      if(p.cover){const i=el('img');i.loading='lazy';i.decoding='async';i.alt='';i.src=p.cover;cover.append(i)}
      const kind=el('span','sg-kind',p.kind==='demo'?'DEMO':'Laboratorio');kind.dataset.kind=p.kind;cover.append(kind);
      const body=el('div','sg-body');
      const chips=el('div','sg-chips');p.modules.forEach(k=>chips.append(el('span','sg-chip',index.modules[k]||k)));
      const meta=el('p','sg-meta',`${p.images?`${p.images} imágenes de la biblioteca · `:''}${p.file}`);
      const actions=el('div','sg-actions');
      const load=el('button','sg-btn','Cargar');load.type='button';load.dataset.sgLoad=p.id;
      load.addEventListener('click',()=>confirmLoad(p,body,load));
      actions.append(load);
      body.append(el('h5','sg-title',p.title),chips,meta,actions);
      card.append(cover,body);grid.append(card);
    }
  }
  function confirmLoad(p,body,load){
    body.querySelector('.sg-confirm')?.remove();
    const box=el('div','sg-confirm');
    box.append(el('span','',`«${p.title}» sustituye el proyecto que estás editando. Se puede deshacer con ↶.`));
    const keep=el('label','');const cb=el('input');cb.type='checkbox';cb.checked=true;cb.dataset.sgBackup='';keep.append(cb,document.createTextNode(' Descargar antes una copia del proyecto actual'));
    const row=el('div','sg-actions');
    const go=el('button','sg-btn','Cargar ahora');go.type='button';go.dataset.sgConfirm=p.id;
    const no=el('button','sg-btn is-ghost','Cancelar');no.type='button';
    no.addEventListener('click',()=>box.remove());
    go.addEventListener('click',async()=>{go.disabled=load.disabled=true;try{await loadPreset(p,cb.checked)}finally{go.disabled=load.disabled=false;box.remove()}});
    row.append(go,no);box.append(keep,row);body.append(box);
  }
  async function loadPreset(p,backup){
    const input=document.getElementById('import-config');
    if(!input){status('No encuentro el importador del panel Proyecto.','error');return false}
    state.loading=p.id;root.dataset.studioGalleryLoading=p.id;status(`Cargando «${p.title}»…`);
    try{
      const text=await (await fetch(p.file,{cache:'no-cache'})).text();JSON.parse(text);
      if(backup)document.getElementById('export-config')?.click();
      const applied=new Promise(r=>{const t=setTimeout(r,4000);document.addEventListener('restaurant:config-applied',()=>{clearTimeout(t);r()},{once:true})});
      const dt=new DataTransfer();dt.items.add(new File([text],p.file.split('/').pop(),{type:'application/json'}));
      input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));
      await applied;
      root.dataset.studioGalleryLoaded=p.id;
      status(`Cargado «${p.title}»: ${p.modules.map(k=>index.modules[k]).join(', ')||'carta y marca'}. Míralo en la preview.`,'ok');
      galleryPanel.querySelector('.sg-modules')&&moduleRows(galleryPanel.querySelector('.sg-modules'));
      return true;
    }catch(e){console.error('[galería]',e);status(`No se pudo cargar «${p.title}».`,'error');return false}
    finally{state.loading=null;delete root.dataset.studioGalleryLoading}
  }
  async function buildGallery(){
    galleryPanel=panelShell('gallery','CLASS 50 · GALERÍA','Empieza desde un ejemplo',
      'Todos los presets del proyecto: las DEMO por tipo de restaurante y los laboratorios de cada motor. Cargar uno sustituye el proyecto (con copia y deshacer).');
    const st=el('p','sg-status');st.setAttribute('role','status');
    const filters=el('div','sg-filters'),grid=el('div','sg-grid');
    const modules=el('div','sg-modules');
    galleryPanel.append(st,filters,grid,el('h4','','Módulos de esta web'),
      el('p','sg-meta','Enciende o apaga cada módulo aquí; «Editar» abre su panel.'),modules);
    document.querySelector('#studio-scroll')?.append(galleryPanel);
    try{index=await getJSON(GALLERY)}catch(e){status('No se pudo leer la galería de presets.','error');console.error(e);return}
    renderGallery();moduleRows(modules);
  }

  /* ---------------------------------------------------------------- BIBLIOTECA */
  const flat=()=>Object.entries(catalog?.familias||{}).flatMap(([fam,list])=>list.map(x=>({...x,fam})));
  function renderLibrary(){
    const filters=libraryPanel.querySelector('.sg-filters'),shots=libraryPanel.querySelector('.sg-shots'),count=libraryPanel.querySelector('.sg-count');
    const all=flat(),fams=Object.keys(catalog?.familias||{});
    filters.replaceChildren();
    for(const f of ['',...fams]){
      const n=f?catalog.familias[f].length:all.length;
      const b=el('button','sg-filter',`${f||'Todas'} · ${n}`);b.type='button';b.dataset.sgFamily=f;b.setAttribute('aria-pressed',String(state.family===f));
      b.addEventListener('click',()=>{state.family=f;renderLibrary()});filters.append(b);
    }
    const q=state.query.trim().toLowerCase();
    const list=all.filter(x=>(!state.family||x.fam===state.family)&&(!q||`${x.id} ${x.es} ${x.en} ${x.fam}`.toLowerCase().includes(q)));
    count.textContent=`${list.length} de ${all.length} imágenes · ${fams.length} familias · DEMO (Nano Banana) y de los motores del proyecto, con su procedencia`;
    shots.replaceChildren();
    for(const x of list){
      const b=el('button','sg-shot');b.type='button';b.dataset.sgImage=x.file;b.setAttribute('aria-pressed',String(state.picked?.file===x.file));
      const i=el('img');i.loading='lazy';i.decoding='async';i.alt=x.es;i.src=x.file;
      b.append(i,el('span','',x.es));b.addEventListener('click',()=>{state.picked=x;renderPick();shots.querySelectorAll('.sg-shot').forEach(s=>s.setAttribute('aria-pressed',String(s===b)))});
      shots.append(b);
    }
    renderPick();
  }
  function renderPick(){
    const box=libraryPanel.querySelector('.sg-pick');const x=state.picked;
    box.hidden=!x;if(!x)return;
    box.replaceChildren();
    const i=el('img');i.src=x.file;i.alt=x.es;
    const info=el('div','');
    info.append(el('strong','',x.es),el('div','sg-meta',`${x.en} · ${x.fam}${x.motor?` · motor ${x.motor}`:''}${x.job?` · trabajo ${x.job.slice(0,8)}`:''}`),el('code','',x.file));
    const actions=el('div','sg-actions');
    const copy=el('button','sg-btn is-ghost','Copiar ruta');copy.type='button';
    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(x.file);copy.textContent='Copiada'}catch{copy.textContent=x.file}});
    const sel=el('select');sel.dataset.sgDish='';sel.append(Object.assign(el('option','','Poner en el plato…'),{value:''}));
    (C()?.get('dishes')||[]).forEach((d,k)=>sel.append(Object.assign(el('option','',d.name||d.id),{value:String(k)})));
    sel.addEventListener('change',()=>{
      if(sel.value==='')return;
      const dishes=JSON.parse(JSON.stringify(C().get('dishes')||[])),k=+sel.value;
      if(!dishes[k])return;
      dishes[k].image=x.file;C().set('dishes',dishes);
      libraryPanel.querySelector('.sg-status').textContent=`«${x.es}» es ahora la foto de «${dishes[k].name||dishes[k].id}».`;
      sel.value='';
    });
    actions.append(copy,sel);info.append(actions);box.append(i,info);
  }
  async function buildLibrary(){
    libraryPanel=panelShell('library','CLASS 50 · BIBLIOTECA','Todas las imágenes generadas',
      'Las fotografías DEMO del proyecto, por familias. Elige una para ver de dónde sale o ponerla en un plato de la carta.');
    const st=el('p','sg-status');st.setAttribute('role','status');
    const search=el('input','sg-search');search.type='search';search.placeholder='Buscar: helado, botella, sushi…';search.setAttribute('aria-label','Buscar en la biblioteca');
    search.addEventListener('input',()=>{state.query=search.value;renderLibrary()});
    const pick=el('div','sg-pick');pick.hidden=true;
    libraryPanel.append(el('p','sg-meta sg-count',''),search,el('div','sg-filters'),st,pick,el('div','sg-shots'));
    document.querySelector('#studio-scroll')?.append(libraryPanel);
    try{catalog=await getJSON(CATALOG)}catch(e){st.textContent='No se pudo leer la biblioteca.';console.error(e);return}
    renderLibrary();
  }

  /* ------------------------------------------------------------------ montaje */
  function install(){
    nav=document.querySelector('#studio .studio-nav');
    if(!nav||galleryBtn)return !!galleryBtn;
    const style=el('style');style.id='studio-gallery-styles';style.textContent=css;document.head.append(style);
    galleryBtn=el('button','','Galería');galleryBtn.type='button';galleryBtn.dataset.panel='gallery';
    libraryBtn=el('button','','Biblioteca');libraryBtn.type='button';libraryBtn.dataset.panel='library';
    nav.insertBefore(libraryBtn,nav.firstChild);nav.insertBefore(galleryBtn,nav.firstChild);
    /* se bajan al pulsarlas: si mientras tanto se ha pulsado otra sección, no se ponen encima (29/12) */
    let pedida=null;nav.addEventListener('click',e=>{const b=e.target.closest('button[data-panel]');if(b)pedida=b},true);
    galleryBtn.addEventListener('click',async()=>{if(!galleryPanel)await buildGallery();else moduleRows(galleryPanel.querySelector('.sg-modules'));if(pedida===galleryBtn)show(galleryBtn,galleryPanel)});
    libraryBtn.addEventListener('click',async()=>{if(!libraryPanel)await buildLibrary();else renderPick();if(pedida===libraryBtn)show(libraryBtn,libraryPanel)});
    root.dataset.studioGallery='ready';
    return true;
  }
  if(!install()){
    const mo=new MutationObserver(()=>{if(install())mo.disconnect()});
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }
  window.RestaurantStudioGallery={
    loadPreset:id=>{const p=index?.presets.find(x=>x.id===id);return p?loadPreset(p,false):Promise.resolve(false)},
    state:()=>({gallery:!!galleryPanel,library:!!libraryPanel,presets:index?.presets.length||0,
      images:flat().length,families:Object.keys(catalog?.familias||{}).length,kind:state.kind,family:state.family,
      picked:state.picked?.file||null,status:state.status,loading:state.loading})
  };
})();
