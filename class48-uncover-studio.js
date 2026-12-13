/* CLASS 48 — DESTAPAR · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL («Destapar»). Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.uncover`) y sube las fotos a la
   Media Library compartida (`project/uncover/<marca>/…`).

   Lo propio de este motor:
     · PUBLICAR, textos en español e inglés, cómo se destapa (al tocar o al llegar con el
       scroll), el vapor (color e intensidad), el contador «Recién destapado» y el utensilio
       que sigue al cursor (foto recortada y dónde está su punta);
     · los PLATOS: el plato de la carta (su id y su precio van al Pedido), el recipiente,
       la historia, el color, las tres fotos (tapado, destapado y la tapa recortada), la caja
       de la tapa y el origen del vapor;
     · las PIEZAS de cada plato: nombre, texto, posición sobre la foto destapada y una foto
       opcional del interior. «Ver en la página ↗» cierra el Studio y lleva a ese plato. */
(() => {
  'use strict';
  const M=()=>window.RestaurantUncoverModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantUncover;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.uncover';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const MEDIA=[['closed','Tapado'],['open','Destapado'],['lid','Tapa recortada (PNG/WebP con transparencia)']];
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-uncs-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const norm=()=>M().normalize(raw());
  const ns=()=>engine()?.mediaNamespace?.()||'project/uncover/restaurant';
  const num=v=>{const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:0};

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null,options=null}={}){
    const wrap=el('label',type==='checkbox'?'uncs-field uncs-check':'uncs-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});c.value=value}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(type==='checkbox')c.checked=!!value;else c.value=value??''}
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.uncsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||options||type==='color'?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  async function save(file,ref){
    if(!file||!/^image\//.test(file.type)){status('Tiene que ser una imagen.');return false}
    status('Guardando en la Media Library…');
    try{await media().save(ref,file);return true}catch(e){console.error(e);status('No se pudo guardar la foto.');return false}
  }
  function show(id){
    window.RestaurantStudioShell?.close?.();
    const t0=performance.now();
    const go=()=>{
      if(document.body.classList.contains('studio-open')&&performance.now()-t0<3000)return setTimeout(go,60);
      setTimeout(async()=>{
        if(!engine()?.state?.()?.mounted)await engine()?.refresh?.();
        if(!engine()?.state?.()?.mounted){status('Publica «Destapar» para verlo en la página.');return}
        engine().select(id);
        document.getElementById('uncover')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      },120);
    };
    setTimeout(go,60);
  }

  /* --------------------------------------------------------------- listas en bruto */
  const dishesRaw=()=>clone(raw().dishes)||[];
  const writeDishes=l=>set(`${KEY}.dishes`,l);
  const editDish=(i,fn)=>{const l=dishesRaw();if(!l[i])return;l[i]=fn(l[i]);writeDishes(l)};
  const editPiece=(i,k,fn)=>editDish(i,d=>{const p=[...(d.pieces||[])];if(!p[k])return d;p[k]=fn(p[k]);return {...d,pieces:p}});

  function mediaControl(label,current,onRef,key){
    const box=el('div','uncs-media');box.dataset.uncsMedia=key;
    const thumb=el('img','uncs-thumb');thumb.alt='';
    (async()=>{const m=current;if(!m)return;let u=m.src||'';if(m.ref){try{u=await media()?.url?.(m.ref)||u}catch{}}if(u)thumb.src=u})();
    const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.uncsUpload=key;
    f.onchange=async()=>{const file=f.files?.[0];if(!file)return;const ref=`${ns()}/${key.replace(/[:|]/g,'-')}-${Date.now().toString(36)}`;if(await save(file,ref)){onRef({ref});status('Foto guardada.')}};
    up.append(f);
    const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:label});if(c)onRef({ref:c.ref})};
    box.append(thumb,el('span','uncs-k',label),up,libb);
    if(current&&!current.ref&&current.src)box.append(el('span','uncs-badge uncs-demo','DEMO'));
    return box;
  }
  function dishOptions(){
    const dishes=(get('dishes')||window.RestaurantDefaults?.dishes||[]).filter(d=>d&&d.id);
    return [['','— sin plato de la carta —'],...dishes.map(d=>[d.id,`${d.name||d.id}${d.price?` · ${d.price}`:' · sin precio'}`])];
  }
  /* un campo de texto de plato o pieza: `k` admite «en.story» */
  function tx(label,val,onWrite,attr,{rows=0,type='text',step=''}={}){
    const lab=el('label','uncs-field');const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(step)c.step=step;
    c.value=val??'';c.dataset.uncsField=attr;c.addEventListener('change',()=>onWrite(type==='number'?num(c.value):c.value));
    lab.append(el('span','',label),c);return lab;
  }
  const setIn=(o,path,v)=>{const [a,b]=path.split('.');return b?{...o,[a]:{...(o[a]||{}),[b]:v}}:{...o,[a]:v}};

  function renderPieces(box,i,d,r){
    const list=el('div','uncs-pieces');
    d.pieces.forEach((p,k)=>{
      const rp=(r.pieces||[])[k]||{};
      const card=el('div','uncs-piece');card.dataset.uncsPiece=`${i}:${k}`;
      const w=(path,v)=>editPiece(i,k,x=>setIn(x,path,v));
      const grid=el('div','uncs-grid');
      grid.append(tx('Nombre',p.name,v=>w('name',v),`${i}:${k}:name`),tx('Name (EN)',p.en.name,v=>w('en.name',v),`${i}:${k}:en.name`),
        tx('Texto',p.text,v=>w('text',v),`${i}:${k}:text`),tx('Text (EN)',p.en.text,v=>w('en.text',v),`${i}:${k}:en.text`),
        tx('Posición x (0–1)',p.x,v=>w('x',M().clamp(v,0,1)),`${i}:${k}:x`,{type:'number',step:'0.01'}),
        tx('Posición y (0–1)',p.y,v=>w('y',M().clamp(v,0,1)),`${i}:${k}:y`,{type:'number',step:'0.01'}));
      const inside=mediaControl('Por dentro (opcional; si no, la lupa amplía la foto)',M().media(rp.inside),ref=>w('inside',ref),`${d.id}:in:${p.id}`);
      const rm=button('Quitar pieza','uncsRemovePiece',`${i}:${k}`);rm.onclick=()=>editDish(i,x=>({...x,pieces:(x.pieces||[]).filter((_,j)=>j!==k)}));
      card.append(el('strong','',p.name),grid,inside,rm);
      list.append(card);
    });
    const add=button('Añadir pieza','uncsAddPiece',String(i));add.disabled=d.pieces.length>=M().MAX_PIECES;
    add.onclick=()=>editDish(i,x=>({...x,pieces:[...(x.pieces||[]),{name:'Nueva pieza',text:'',x:.5,y:.6}]}));
    box.append(el('h5','','Piezas (sobre la foto destapada)'),list,add);
  }
  function renderDishes(){
    const box=panel.querySelector('[data-uncs-dishes]');if(!box)return;
    const s=norm(),rawList=dishesRaw(),opts=dishOptions();
    box.replaceChildren(...s.dishes.map((d,i)=>{
      const r=rawList[i]||{};
      const card=el('details','uncs-card');card.dataset.uncsDish=d.id;card.open=i===0;
      const sum=el('summary');const dot=el('span','uncs-dot');dot.style.background=d.accent;
      sum.append(dot,el('strong','',d.name||d.dishId||d.id),el('span','uncs-badge',d.vessel||'sin recipiente'),
        el('span','uncs-badge',d.dishId?`carta: ${d.dishId}`:'sin plato de la carta'),el('span','uncs-badge',M().complete(d)?'3 fotos':'faltan fotos'));
      const w=(path,v)=>editDish(i,x=>setIn(x,path,v));
      const dish=el('label','uncs-field');const sel=el('select');opts.forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});
      if(d.dishId&&!opts.some(([v])=>v===d.dishId)){const o=el('option','',`${d.dishId} (no está en la carta)`);o.value=d.dishId;sel.append(o)}
      sel.value=d.dishId;sel.dataset.uncsField=`${i}:dishId`;sel.onchange=()=>w('dishId',sel.value);
      dish.append(el('span','','Plato de la carta (su precio y su id van al Pedido)'),sel);
      const color=el('label','uncs-field');const ci=el('input');ci.type='color';ci.value=d.accent;ci.dataset.uncsField=`${i}:accent`;
      ci.onchange=()=>w('accent',ci.value);color.append(el('span','','Color'),ci);
      const grid=el('div','uncs-grid');
      grid.append(dish,color,
        tx('Nombre (si la carta no lo traduce)',d.name,v=>w('name',v),`${i}:name`),tx('Name (EN)',d.en.name,v=>w('en.name',v),`${i}:en.name`),
        tx('Recipiente',d.vessel,v=>w('vessel',v),`${i}:vessel`),tx('Vessel (EN)',d.en.vessel,v=>w('en.vessel',v),`${i}:en.vessel`),
        tx('Historia',d.story,v=>w('story',v),`${i}:story`,{rows:2}),tx('Story (EN)',d.en.story,v=>w('en.story',v),`${i}:en.story`,{rows:2}));
      const medias=el('div','uncs-medias');
      MEDIA.forEach(([k,label])=>medias.append(mediaControl(label,M().media(r.media?.[k])||d.media[k],ref=>editDish(i,x=>({...x,media:{...(x.media||{}),[k]:ref}})),`${d.id}:${k}`)));
      const geo=el('div','uncs-grid uncs-geo');
      ['x','y','w','h'].forEach(k=>geo.append(tx(`Tapa ${k} (0–1)`,d.lid[k],v=>w(`lid.${k}`,M().clamp(v,0,1)),`${i}:lid.${k}`,{type:'number',step:'0.005'})));
      ['x','y','w'].forEach(k=>geo.append(tx(`Vapor ${k} (0–1)`,d.steam[k],v=>w(`steam.${k}`,M().clamp(v,0,1)),`${i}:steam.${k}`,{type:'number',step:'0.01'})));
      const pieces=el('div','uncs-pieces-box');renderPieces(pieces,i,d,r);
      const tools=el('div','uncs-tools');
      const view=button('Ver en la página ↗','uncsShow',d.id);view.onclick=()=>show(d.id);
      const upb=button('↑','uncsUp',String(i));upb.disabled=i===0;upb.onclick=()=>{const l=dishesRaw();[l[i-1],l[i]]=[l[i],l[i-1]];writeDishes(l)};
      const dn=button('↓','uncsDown',String(i));dn.disabled=i===s.dishes.length-1;dn.onclick=()=>{const l=dishesRaw();[l[i+1],l[i]]=[l[i],l[i+1]];writeDishes(l)};
      const rm=button('Quitar plato','uncsRemove',String(i));rm.onclick=()=>writeDishes(dishesRaw().filter((_,k)=>k!==i));
      tools.append(view,upb,dn,rm);
      card.append(sum,grid,el('h5','','Fotos (la misma cámara en las tres)'),medias,el('h5','','Caja de la tapa y origen del vapor (fracciones de la escena)'),geo,pieces,tools);
      return card;
    }));
    const add=button('Añadir plato','uncsAdd');add.disabled=s.dishes.length>=M().MAX_DISHES;
    add.onclick=()=>writeDishes([...dishesRaw(),{id:`plato-${Date.now().toString(36).slice(-4)}`,name:'Nuevo plato',vessel:'',media:{},pieces:[]}]);
    box.append(add);
  }
  function renderUtensil(){
    const box=panel.querySelector('[data-uncs-utensil]');if(!box)return;
    const s=norm(),u=s.utensil;
    const tip=k=>tx(`Punta ${k} (0–1, dentro de la foto)`,u?.tip?.[k]??(k==='x'?0:1),v=>set(`${KEY}.utensil.tip.${k}`,M().clamp(v,0,1)),`utensil.tip.${k}`,{type:'number',step:'0.005'});
    const width=tx('Ancho (fracción de la escena)',u?.width??.34,v=>set(`${KEY}.utensil.width`,M().clamp(v,.08,.9)),'utensil.width',{type:'number',step:'0.01'});
    const rm=button('Sin utensilio','uncsNoUtensil');rm.onclick=()=>set(`${KEY}.utensil`,null);
    box.replaceChildren(mediaControl('Utensilio recortado (palillos, pinzas…)',u?.media||null,ref=>set(`${KEY}.utensil`,{...(raw().utensil||{}),media:ref}),'utensil'),
      el('div','uncs-grid'));
    box.lastChild.append(tip('x'),tip('y'),width);
    if(u)box.append(rm);
  }
  function render(){
    if(!built||!panel)return;
    const n=norm();
    panel.querySelectorAll('[data-uncs-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.uncsPath);
      const fallback={[`${KEY}.enabled`]:n.enabled,[`${KEY}.eyebrow`]:n.eyebrow,[`${KEY}.title`]:n.title,[`${KEY}.lead`]:n.lead,
        [`${KEY}.i18n.en.eyebrow`]:n.i18n.en.eyebrow,[`${KEY}.i18n.en.title`]:n.i18n.en.title,[`${KEY}.i18n.en.lead`]:n.i18n.en.lead,
        [`${KEY}.trigger`]:n.trigger,[`${KEY}.steam.on`]:n.steam.on,[`${KEY}.steam.color`]:n.steam.color,[`${KEY}.steam.amount`]:n.steam.amount,
        [`${KEY}.fresh`]:n.fresh,[`${KEY}.demoMedia`]:n.demoMedia}[c.dataset.uncsPath];
      if(c.type==='checkbox')c.checked=v===undefined?!!fallback:!!v;else c.value=v??fallback??'';
    });
    paintReady();
    renderUtensil();renderDishes();
  }
  /* el aviso de publicación se pinta siempre, aunque el foco siga en un campo del panel */
  function paintReady(){
    const ready=panel?.querySelector('[data-uncs-ready]');if(!ready)return;
    const n=norm();
    ready.textContent=!n.enabled?'Sin publicar: la sección no existe en la página y sus fotos no se descargan.':M().ready(n)?`Publicado con ${M().usable(n).length} plato(s).`:'Publicado, pero ningún plato tiene sus tres fotos: no se muestra.';
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel uncs-panel');panel.dataset.panel='uncover';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 48 · DESTAPAR'),el('h3','','Destapar'),
      el('p','','Una sección con los recipientes apilados: el plato elegido llega tapado y, al tocarlo, la tapa se levanta con vapor. Después se coge una pieza (su ficha y lo que lleva dentro) y se añade al Pedido con el id y el precio del plato de la carta. Las tres fotos de un plato tienen que compartir cámara y encuadre.'));
    const P=KEY,s=norm();
    const g=el('div','uncs-globals');
    const ready=el('p','studio-help uncs-ready');ready.dataset.uncsReady='1';
    g.append(field('Publicar «Destapar»',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Eyebrow (EN)',{value:s.i18n.en.eyebrow,path:`${P}.i18n.en.eyebrow`}),
      field('Title (EN)',{value:s.i18n.en.title,path:`${P}.i18n.en.title`}),
      field('Lead (EN)',{value:s.i18n.en.lead,path:`${P}.i18n.en.lead`,rows:2}),
      field('Cómo se destapa',{value:s.trigger,path:`${P}.trigger`,options:[['tap','Al tocar la tapa o el botón'],['scroll','Solo al llegar con el scroll (una vez por plato)']]}),
      field('Vapor al destapar',{type:'checkbox',value:s.steam.on,path:`${P}.steam.on`}),
      field('Color del vapor',{type:'color',value:s.steam.color,path:`${P}.steam.color`}),
      field('Cantidad de vapor (0–2)',{type:'range',value:s.steam.amount,path:`${P}.steam.amount`,attrs:{min:'0',max:'2',step:'0.1'},parse:Number}),
      field('Contador «Recién destapado»',{type:'checkbox',value:s.fresh,path:`${P}.fresh`}),
      field('Avisar «Imágenes de demostración»',{type:'checkbox',value:s.demoMedia,path:`${P}.demoMedia`}));
    const utensil=el('div','uncs-medias');utensil.dataset.uncsUtensil='1';
    const dishes=el('div','uncs-list');dishes.dataset.uncsDishes='1';
    const note=el('p','studio-help');note.dataset.uncsStatus='1';note.setAttribute('aria-live','polite');
    const st=el('style');st.textContent=`
      .uncs-panel .uncs-globals{display:grid;gap:10px;margin:14px 0}
      .uncs-panel .uncs-field{display:grid;gap:6px;font-size:12px}
      .uncs-panel .uncs-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .uncs-panel .uncs-k{font-size:12px;opacity:.75}
      .uncs-panel .uncs-ready{font-weight:600}
      .uncs-panel .uncs-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .uncs-panel .uncs-geo{grid-template-columns:repeat(4,1fr)}
      .uncs-panel .uncs-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .uncs-panel .uncs-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .uncs-panel .uncs-piece{border-top:1px dashed #3a3934;padding-top:8px;display:grid;gap:8px}
      .uncs-panel .uncs-dot{width:12px;height:12px;border-radius:50%}
      .uncs-panel .uncs-badge{font-size:10px;opacity:.65}
      .uncs-panel .uncs-demo{color:#f0b44c;opacity:1}
      .uncs-panel .uncs-medias{display:grid;gap:8px}
      .uncs-panel .uncs-media{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .uncs-panel .uncs-thumb{width:56px;height:56px;object-fit:cover;border-radius:8px;background:#1d1c1a}
      .uncs-panel .uncs-tools{display:flex;flex-wrap:wrap;gap:8px}
      .uncs-panel h5{margin:6px 0 0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}`;
    panel.append(intro,g,el('h4','','Utensilio que sigue al cursor (opcional)'),utensil,el('h4','','Platos'),dishes,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Destapar');navButton.type='button';navButton.dataset.panel='uncover';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.uncoverStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(built)paintReady();
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.uncsPath||a.dataset.uncsField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantUncoverStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
