/* CLASS 42 — DEL OBRADOR A LA CAJA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL («Obrador»). Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.ovenToBox`) y sube las fotos a la
   Media Library compartida (`project/oven-to-box/<marca>/…`).

   Lo propio de este motor:
     · PUBLICAR, textos y si sigue a la pizza elegida en el Half Orbit;
     · las CUATRO ETAPAS (masa, ingredientes, horno, corte): antetítulo, título y texto,
       con {pizza} e {ingredientes} para que cada pizza cuente lo suyo;
     · las PIZZAS: nombre, el plato de la carta al que corresponde (su id entra en el
       Pedido), ids del Half Orbit, ingredientes, color y una foto por etapa más la de la
       caja. La masa y la caja vacía pueden ser comunes a todas;
       «Ver en el obrador ↗» cierra el Studio y lleva a esa pizza. */
(() => {
  'use strict';
  const M=()=>window.RestaurantOvenToBoxModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantOvenToBox;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.ovenToBox';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const MEDIA=[['masa','Masa (si no, la común)'],['ingredientes','Ingredientes'],['horno','Horno'],['corte','Corte'],['caja','En la caja']];
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-otbs-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const norm=()=>M().normalize(raw());
  const ns=()=>engine()?.mediaNamespace?.()||'project/oven-to-box/restaurant';

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null,options=null}={}){
    const wrap=el('label',type==='checkbox'?'otbs-field otbs-check':'otbs-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});c.value=value}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(type==='checkbox')c.checked=!!value;else c.value=value??''}
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.otbsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||options?'change':'input',write);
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
        if(!engine()?.state?.()?.mounted){status('Publica el obrador para verlo en la página.');return}
        engine().select(id);
        document.getElementById('oven-to-box')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      },120);
    };
    setTimeout(go,60);
  }

  /* --------------------------------------------------------------- listas en bruto */
  const pizzasRaw=()=>clone(raw().pizzas)||[];
  const writePizzas=l=>set(`${KEY}.pizzas`,l);
  const editPizza=(i,fn)=>{const l=pizzasRaw();if(!l[i])return;l[i]=fn(l[i]);writePizzas(l)};
  const stagesRaw=()=>{const s=norm();const r=clone(raw().stages)||[];return s.stages.map(st=>({...st,...(r.find(x=>x?.id===st.id)||{})}))};

  function mediaControl(label,current,onRef,key){
    const box=el('div','otbs-media');box.dataset.otbsMedia=key;
    const thumb=el('img','otbs-thumb');thumb.alt='';
    (async()=>{const m=current;if(!m)return;let u=m.src||'';if(m.ref){try{u=await media()?.url?.(m.ref)||u}catch{}}if(u)thumb.src=u})();
    const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.otbsUpload=key;
    f.onchange=async()=>{const file=f.files?.[0];if(!file)return;const ref=`${ns()}/${key.replace(/[:|]/g,'-')}-${Date.now().toString(36)}`;if(await save(file,ref)){onRef({ref});status('Foto guardada.')}};
    up.append(f);
    const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:label});if(c)onRef({ref:c.ref})};
    box.append(thumb,el('span','otbs-k',label),up,libb);
    if(current&&!current.ref&&current.src)box.append(el('span','otbs-badge otbs-demo','DEMO'));
    return box;
  }

  function renderStages(){
    const box=panel.querySelector('[data-otbs-stages]');if(!box)return;
    const list=stagesRaw();
    box.replaceChildren(...list.map((st,i)=>{
      const card=el('div','otbs-card');card.dataset.otbsStage=st.id;
      const w=(k,v)=>{const l=stagesRaw();l[i]={...l[i],[k]:v};set(`${KEY}.stages`,l.map(({id,kicker,title,text})=>({id,kicker,title,text})))};
      const mk=(label,k,rows=0)=>{const lab=el('label','otbs-field');const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;c.value=st[k]||'';c.dataset.otbsStageField=`${st.id}:${k}`;
        c.addEventListener('change',()=>w(k,c.value));lab.append(el('span','',label),c);return lab};
      card.append(el('strong','',st.id),mk('Antetítulo','kicker'),mk('Título','title'),mk('Texto ({pizza}, {ingredientes})','text',2));
      return card;
    }));
  }
  function dishOptions(){
    const dishes=(get('dishes')||window.RestaurantDefaults?.dishes||[]).filter(d=>d&&d.id);
    return [['','— sin plato de la carta —'],...dishes.map(d=>[d.id,`${d.name||d.id}${d.price?` · ${d.price}`:' · sin precio'}`])];
  }
  function renderPizzas(){
    const box=panel.querySelector('[data-otbs-pizzas]');if(!box)return;
    const s=norm(),rawList=pizzasRaw();
    const opts=dishOptions();
    box.replaceChildren(...s.pizzas.map((p,i)=>{
      const r=rawList[i]||{};
      const card=el('details','otbs-card');card.dataset.otbsPizza=p.id;card.open=i===0;
      const sum=el('summary');const dot=el('span','otbs-dot');dot.style.background=p.accent;
      sum.append(dot,el('strong','',p.name),el('span','otbs-badge',p.dishId?`carta: ${p.dishId}`:'sin plato de la carta'),
        el('span','otbs-badge',M().complete(p)?'4 etapas':'faltan fotos'));
      const tx=(label,k,val,parse=v=>v)=>{const lab=el('label','otbs-field');const c=el('input');c.value=val;c.dataset.otbsPizzaField=`${i}:${k}`;
        c.addEventListener('change',()=>editPizza(i,x=>({...x,[k]:parse(c.value)})));lab.append(el('span','',label),c);return lab};
      const dish=el('label','otbs-field');const sel=el('select');opts.forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});
      if(p.dishId&&!opts.some(([v])=>v===p.dishId)){const o=el('option','',`${p.dishId} (no está en la carta)`);o.value=p.dishId;sel.append(o)}
      sel.value=p.dishId;sel.dataset.otbsPizzaField=`${i}:dishId`;sel.onchange=()=>editPizza(i,x=>({...x,dishId:sel.value}));
      dish.append(el('span','','Plato de la carta (su precio y su id van al Pedido)'),sel);
      const color=el('label','otbs-field');const ci=el('input');ci.type='color';ci.value=p.accent;ci.dataset.otbsPizzaField=`${i}:accent`;
      ci.onchange=()=>editPizza(i,x=>({...x,accent:ci.value}));color.append(el('span','','Color'),ci);
      const grid=el('div','otbs-grid');
      grid.append(tx('Nombre','name',p.name),dish,tx('Ingredientes (separados por comas)','ingredients',p.ingredients.join(', '),v=>M().list(v)),
        tx('Ids en el Half Orbit / pizzaSliceOrbit','orbitIds',p.orbitIds.join(', '),v=>M().list(v)),color);
      const medias=el('div','otbs-medias');
      MEDIA.forEach(([k,label])=>medias.append(mediaControl(label,M().media(r.media?.[k])||(k==='masa'?null:p.media[k]),ref=>editPizza(i,x=>({...x,media:{...(x.media||{}),[k]:ref}})),`${p.id}:${k}`)));
      const tools=el('div','otbs-tools');
      const view=button('Ver en el obrador ↗','otbsShow',p.id);view.onclick=()=>show(p.id);
      const upb=button('↑','otbsUp',String(i));upb.disabled=i===0;upb.onclick=()=>{const l=pizzasRaw();[l[i-1],l[i]]=[l[i],l[i-1]];writePizzas(l)};
      const dn=button('↓','otbsDown',String(i));dn.disabled=i===s.pizzas.length-1;dn.onclick=()=>{const l=pizzasRaw();[l[i+1],l[i]]=[l[i],l[i+1]];writePizzas(l)};
      const rm=button('Quitar','otbsRemove',String(i));rm.onclick=()=>writePizzas(pizzasRaw().filter((_,k)=>k!==i));
      tools.append(view,upb,dn,rm);
      card.append(sum,grid,medias,tools);
      return card;
    }));
    const add=button('Añadir pizza','otbsAdd');
    add.onclick=()=>writePizzas([...pizzasRaw(),{id:`pizza-${Date.now().toString(36).slice(-4)}`,name:'Nueva pizza',ingredients:[],media:{}}]);
    box.append(add);
  }
  function renderShared(){
    const box=panel.querySelector('[data-otbs-shared]');if(!box)return;
    const s=norm();
    box.replaceChildren(
      mediaControl('Masa común',s.shared.masa,ref=>set(`${KEY}.shared.masa`,ref),'shared:masa'),
      mediaControl('Caja vacía (para la animación)',s.box.empty,ref=>set(`${KEY}.box.empty`,ref),'shared:box'));
  }
  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-otbs-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.otbsPath),n=norm();
      const fallback={[`${KEY}.enabled`]:n.enabled,[`${KEY}.eyebrow`]:n.eyebrow,[`${KEY}.title`]:n.title,[`${KEY}.lead`]:n.lead,
        [`${KEY}.syncHalfOrbit`]:n.syncHalfOrbit,[`${KEY}.demoMedia`]:n.demoMedia}[c.dataset.otbsPath];
      if(c.type==='checkbox')c.checked=v===undefined?!!fallback:!!v;else c.value=v??fallback??'';
    });
    const s=norm(),ready=panel.querySelector('[data-otbs-ready]');
    if(ready)ready.textContent=!s.enabled?'Sin publicar: la sección no existe en la página y sus fotos no se descargan.':M().ready(s)?`Publicado con ${M().usable(s).length} pizza(s).`:'Publicado, pero ninguna pizza tiene las cuatro fotos: no se muestra.';
    renderStages();renderShared();renderPizzas();
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel otbs-panel');panel.dataset.panel='oven-to-box';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 42 · OBRADOR'),el('h3','','Del obrador a la caja'),
      el('p','','Una sección con las pizzas en arco: la elegida se ve sobre la tabla en cuatro etapas (masa, ingredientes, horno, corte), entra en su caja y se añade al Pedido con el id y el precio de su plato de la carta. Las fotos de una pizza tienen que compartir cámara y encuadre.'));
    const P=KEY,s=norm();
    const g=el('div','otbs-globals');
    const ready=el('p','studio-help otbs-ready');ready.dataset.otbsReady='1';
    g.append(field('Publicar «Del obrador a la caja»',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Seguir a la pizza elegida en el Half Orbit',{type:'checkbox',value:s.syncHalfOrbit,path:`${P}.syncHalfOrbit`}),
      field('Avisar «Imágenes de demostración»',{type:'checkbox',value:s.demoMedia,path:`${P}.demoMedia`}));
    const stages=el('div','otbs-list');stages.dataset.otbsStages='1';
    const shared=el('div','otbs-medias');shared.dataset.otbsShared='1';
    const pizzas=el('div','otbs-list');pizzas.dataset.otbsPizzas='1';
    const note=el('p','studio-help');note.dataset.otbsStatus='1';note.setAttribute('aria-live','polite');
    const st=el('style');st.textContent=`
      .otbs-panel .otbs-globals{display:grid;gap:10px;margin:14px 0}
      .otbs-panel .otbs-field{display:grid;gap:6px;font-size:12px}
      .otbs-panel .otbs-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .otbs-panel .otbs-k{font-size:12px;opacity:.75}
      .otbs-panel .otbs-ready{font-weight:600}
      .otbs-panel .otbs-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .otbs-panel .otbs-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .otbs-panel .otbs-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .otbs-panel .otbs-dot{width:12px;height:12px;border-radius:50%}
      .otbs-panel .otbs-badge{font-size:10px;opacity:.65}
      .otbs-panel .otbs-demo{color:#f0b44c;opacity:1}
      .otbs-panel .otbs-medias{display:grid;gap:8px}
      .otbs-panel .otbs-media{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .otbs-panel .otbs-thumb{width:56px;height:56px;object-fit:cover;border-radius:8px;background:#1d1c1a}
      .otbs-panel .otbs-tools{display:flex;flex-wrap:wrap;gap:8px}`;
    panel.append(intro,g,el('h4','','Etapas'),stages,el('h4','','Fotos comunes'),shared,el('h4','','Pizzas'),pizzas,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Obrador');navButton.type='button';navButton.dataset.panel='oven-to-box';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.ovenToBoxStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.otbsPath||a.dataset.otbsPizzaField||a.dataset.otbsStageField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantOvenToBoxStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
