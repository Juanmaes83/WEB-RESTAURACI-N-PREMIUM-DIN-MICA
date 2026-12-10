/* CLASS 38 — MURO DE LA CARTA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.menuWall`) y sube fotos a la Media
   Library compartida (`project/menu-wall/<marca>/…`).

   Lo propio de este motor:
     · EL MURO: filas y columnas, colores (vacío = los de la marca) y si la etiqueta
       enseña el precio;
     · LOS PLATOS: cada uno con su plato de la carta (nombre, precio y ficha), su vista
       frontal (o la foto de la carta) y la segunda vista que aparece al pasar el ratón;
       «Ver en el muro» cierra el Studio y señala ese plato. Sin lista propia, el muro es
       la carta entera.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantMenuWallModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantMenuWall;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.menuWall';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const uid=p=>`${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-mws-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const norm=()=>M().normalize(raw(),dishes());
  const ns=()=>engine()?.mediaNamespace?.()||'project/menu-wall/restaurant';

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null}={}){
    const wrap=el('label',type==='checkbox'?'mws-field mws-check':'mws-field');
    const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.mwsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='number'?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  /* un color que puede quedar vacío (= el de la marca) */
  function colorField(label,path,fallback){
    const wrap=el('div','mws-field');wrap.append(el('span','',label));
    const row=el('div','mws-tools'),c=el('input');c.type='color';c.dataset.mwsColor=path;
    const reset=button('Usar el de la marca','mwsColorReset',path);
    const paint=()=>{const v=get(path);c.value=/^#[0-9a-f]{6}$/i.test(v||'')?v:fallback();reset.disabled=!v;row.dataset.empty=v?'':'1'};
    c.addEventListener('change',()=>{set(path,c.value);paint()});
    reset.onclick=()=>{set(path,'');paint()};
    row.append(c,reset);wrap.append(row);wrap.paint=paint;paint();
    return wrap;
  }
  async function urlOf(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  async function save(file,ref){
    if(!file||!/^image\//.test(file.type)){status('Tiene que ser una imagen.');return false}
    status('Guardando en la Media Library…');
    try{await media().save(ref,file);return true}catch(e){console.error(e);status('No se pudo guardar la foto.');return false}
  }
  /* «Ver en el muro»: cierra el Studio y señala el plato */
  function show(itemId){
    window.RestaurantStudioShell?.close?.();
    /* espera a que el Studio termine de cerrarse (devuelve el foco a quien lo abrió) */
    const t0=performance.now();
    const go=()=>{
      if(document.body.classList.contains('studio-open')&&performance.now()-t0<3000)return setTimeout(go,60);
      setTimeout(()=>{
        if(!engine()?.state?.()?.mounted){document.querySelector('#menu-wall')?.scrollIntoView({behavior:'instant',block:'start'});return}
        engine().spot(itemId);
      },120);
    };
    setTimeout(go,60);
  }

  /* ---------------------------------------------------------------- los platos */
  const rawItems=()=>Array.isArray(raw().items)?clone(raw().items):[];
  const writeItems=l=>set(`${KEY}.items`,l);
  function editItem(i,fn){const l=rawItems();if(!l[i])return;l[i]=fn(clone(l[i]));writeItems(l)}

  function renderItems(box){
    const s=norm(),list=rawItems(),open=new Set([...box.querySelectorAll('details[data-mws-item][open]')].map(d=>d.dataset.mwsItem));
    box.replaceChildren();
    if(!list.length){
      box.append(el('p','studio-help',`Sin lista propia, el muro enseña la carta entera (${s.items.length} platos) con la foto de cada plato y sin segunda vista.`));
      const own=button('Personalizar los platos del muro','mwsOwn');
      own.onclick=()=>writeItems(s.items.map(it=>({id:it.id,dishId:it.dishId,...(it.image?{image:it.image}:{})})));
      const r=el('div','mws-tools');r.append(own);box.append(r);
      return;
    }
    box.append(el('p','studio-help','Cada plato se repite por el muro sin que dos vecinos sean el mismo. Hace falta foto y nombre (propios o de la carta) y al menos dos platos.'));
    list.forEach((it,i)=>{
      const n=s.items.find(x=>x.id===it.id);
      const card=el('details','mws-card');card.dataset.mwsItem=it.id||String(i);card.open=open.has(card.dataset.mwsItem);
      const dish=dishes().find(d=>d.id===it.dishId);
      const sum=el('summary');const th=el('img','mws-thumb');th.alt='';urlOf(M().media(it.image)||M().media(dish?.image)).then(u=>{th.src=u;th.hidden=!u});
      sum.append(th,el('strong','',it.label||dish?.name||`Plato ${i+1}`),
        el('span','mws-badge',n?[n.price,it.hover?'con segunda vista':'sin segunda vista'].filter(Boolean).join(' · '):'sin publicar: falta foto o nombre'));
      card.append(sum);
      const txt=(key,label,ph)=>{const w=el('label','mws-field'),c=el('input');c.value=it[key]||'';c.placeholder=ph||'';c.dataset.mwsItemField=`${i}:${key}`;
        c.addEventListener('change',()=>editItem(i,x=>({...x,[key]:c.value})));w.append(el('span','',label),c);return w};
      const dl=el('label','mws-field'),ds=el('select');ds.dataset.mwsItemField=`${i}:dishId`;
      [['','— Ninguno —'],...dishes().map(d=>[d.id,d.name||d.id])].forEach(([v,t])=>{const o=el('option','',t);o.value=v;ds.append(o)});
      ds.value=dishes().some(d=>d.id===it.dishId)?it.dishId:'';
      ds.addEventListener('change',()=>editItem(i,x=>({...x,dishId:ds.value})));
      dl.append(el('span','','Plato de la carta (presta nombre, precio y foto, y abre su ficha)'),ds);
      card.append(dl,txt('label','Nombre en la etiqueta (vacío = el de la carta)',dish?.name),txt('price','Precio en la etiqueta (vacío = el de la carta)',dish?.price||''));
      const photos=el('div','mws-photos');
      [['image','Vista frontal (en reposo)','frontal'],['hover','Segunda vista (al pasar el ratón)','segunda vista']].forEach(([k,title,short])=>{
        const row=el('div','mws-tools'),pv=el('img','mws-thumb');pv.alt='';
        urlOf(M().media(it[k])||(k==='image'?M().media(dish?.image):null)).then(u=>{pv.src=u;pv.hidden=!u});
        const up=el('label','upload-btn',`Subir ${short}`);const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.mwsUpload=`${i}:${k}`;
        f.addEventListener('change',async()=>{const ref=`${ns()}/${it.id||'plato'}-${k}-${Date.now().toString(36)}`;
          if(await save(f.files?.[0],ref)){editItem(i,x=>({...x,[k]:{ref}}));status(k==='hover'?'Segunda vista guardada: se descarga cuando el muro se acerca.':'Vista frontal guardada.')}});
        up.append(f);
        const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title});if(c)editItem(i,x=>({...x,[k]:{ref:c.ref}}))};
        row.append(pv,el('span','mws-label',title),up,libb);
        if(it[k]){const q=button(k==='image'?'Usar la de la carta':'Quitar','mwsClear',`${i}:${k}`);q.onclick=()=>editItem(i,x=>{delete x[k];return x});row.append(q)}
        photos.append(row);
      });
      photos.append(el('p','studio-help','Las dos vistas, con fondo transparente y el plato centrado, a la misma escala: la segunda sustituye a la primera en el mismo hueco.'));
      card.append(photos);
      const tools=el('div','mws-tools');
      const see=button('Ver en el muro ↗','mwsShow',it.id||'');see.onclick=()=>show(it.id);
      const mv=(d,t)=>{const b=button(t,'mwsItemMove',`${i}:${d}`);b.disabled=i+d<0||i+d>=list.length;
        b.onclick=()=>{const l=rawItems();[l[i],l[i+d]]=[l[i+d],l[i]];writeItems(l)};return b};
      const rm=button('Quitar plato','mwsItemRemove',String(i));rm.onclick=()=>writeItems(rawItems().filter((_,k)=>k!==i));
      tools.append(see,mv(-1,'↑'),mv(1,'↓'),rm);card.append(tools);
      box.append(card);
    });
    const add=button('Añadir plato','mwsItemAdd');add.disabled=list.length>=M().MAX_ITEMS;
    add.onclick=()=>{const used=new Set(rawItems().map(x=>x.dishId));const d=dishes().find(x=>!used.has(x.id))||dishes()[0];
      writeItems([...rawItems(),{id:uid('plato'),dishId:d?.id||''}])};
    const r=el('div','mws-tools');r.append(add);box.append(r);
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-mws-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.mwsPath);
      if(c.type==='checkbox')c.checked=c.dataset.mwsPath.endsWith('showPrice')?v!==false:!!v;
      else if(v!==undefined&&v!==null)c.value=v;
    });
    panel.querySelectorAll('.mws-color').forEach(w=>w.paint?.());
    const s=norm();
    const note=panel.querySelector('[data-mws-size]');
    if(note)note.textContent=`${s.grid.rows} × ${s.grid.cols} = ${s.grid.rows*s.grid.cols} huecos para ${s.items.length} platos.`;
    renderItems(panel.querySelector('[data-mws-items]'));
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel mws-panel');panel.dataset.panel='menuWall';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 38 · MURO DE LA CARTA'),el('h3','','Muro de la carta'),
      el('p','','Toda la carta en un muro que se arrastra por filas y columnas y da la vuelta sin fin. Al pasar por un plato, su foto cambia y sale una etiqueta con nombre y precio; al pulsarlo, se abre su ficha.'));
    const s=norm(),P=KEY;
    const g=el('div','mws-globals');
    const brand=k=>()=>/^#[0-9a-f]{6}$/i.test(get(`brand.${k}`)||'')?get(`brand.${k}`):'#ece6da';
    const ground=colorField('Fondo del muro',`${P}.wall.ground`,brand('paper')),ink=colorField('Texto',`${P}.wall.ink`,brand('ink')),
      tag=colorField('Etiqueta',`${P}.wall.tag`,()=>'#fdfdfc');
    [ground,ink,tag].forEach(w=>w.classList.add('mws-color'));
    const grid=el('div','mws-grid');
    grid.append(field('Filas (1–6)',{type:'number',value:s.grid.rows,path:`${P}.grid.rows`,attrs:{min:String(M().MIN_ROWS),max:String(M().MAX_ROWS),step:'1'},
        parse:v=>Math.max(M().MIN_ROWS,Math.min(M().MAX_ROWS,Math.round(Number(v)||3)))}),
      field('Columnas (2–12)',{type:'number',value:s.grid.cols,path:`${P}.grid.cols`,attrs:{min:String(M().MIN_COLS),max:String(M().MAX_COLS),step:'1'},
        parse:v=>Math.max(M().MIN_COLS,Math.min(M().MAX_COLS,Math.round(Number(v)||8)))}));
    const size=el('p','studio-help');size.dataset.mwsSize='1';
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Aviso con ratón',{value:s.hint.pointer,path:`${P}.hint.pointer`}),
      field('Aviso en móvil',{value:s.hint.touch,path:`${P}.hint.touch`}),
      field('Texto para lectores de pantalla al abrir',{value:s.labels.open,path:`${P}.labels.open`}),
      grid,size,
      field('Precio en la etiqueta',{type:'checkbox',value:s.showPrice,path:`${P}.showPrice`}),
      ground,ink,tag);
    const items=el('div','mws-list');items.dataset.mwsItems='1';
    const note=el('p','studio-help');note.dataset.mwsStatus='1';
    const st=el('style');st.textContent=`
      .mws-panel .mws-globals{display:grid;gap:10px;margin:14px 0}
      .mws-panel .mws-field{display:grid;gap:6px;font-size:12px}
      .mws-panel .mws-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .mws-panel .mws-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .mws-panel .mws-tools[data-empty="1"] input[type=color]{opacity:.45}
      .mws-panel .mws-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .mws-panel .mws-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .mws-panel .mws-badge{font-size:10px;opacity:.65}
      .mws-panel .mws-photos{display:grid;gap:6px}
      .mws-panel .mws-label{font-size:11px;opacity:.75}
      .mws-panel .mws-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .mws-panel .mws-thumb{width:40px;height:40px;object-fit:contain;border-radius:6px;background:#1d1c1a}`;
    panel.append(intro,g,el('h4','','Los platos'),items,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Muro');navButton.type='button';navButton.dataset.panel='menuWall';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.menuWallStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.mwsPath||a.dataset.mwsItemField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantMenuWallStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
