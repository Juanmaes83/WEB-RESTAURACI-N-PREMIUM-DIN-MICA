/* CLASS 52 — DEL OBRADOR AL HORNO · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL («Horno»). Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.ovenJourney`) y sube las fotos a la
   Media Library compartida (`project/oven-journey/<marca>/…`).

   Lo propio de este motor:
     · PUBLICAR, textos, largo del recorrido, intensidad del paralaje y vapor;
     · las CINCO ETAPAS: antetítulo, título y texto con {nombre}, {ingredientes}, {temp} y {tiempo};
     · las ESCENAS comunes (mesa, boca del horno, interior del horno);
     · los PRODUCTOS: nombre, plato de la carta (o pizza de Pizza Slice Orbit) cuyo id entra en el
       Pedido, familia, temperatura y tiempo, ingredientes, color y sus tres fotos (ingredientes,
       crudo y horneado; las dos últimas recortadas y con el mismo encuadre).
       «Ver en el horno ↗» cierra el Studio y lleva a ese producto. */
(() => {
  'use strict';
  const M=()=>window.RestaurantOvenJourneyModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantOvenJourney;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.ovenJourney';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const MEDIA=[['ingredientes','Ingredientes (foto completa)'],['crudo','Crudo (recorte con transparencia)'],['horneado','Horneado (mismo encuadre que el crudo)']];
  const SCENES=[['mesa','Mesa de trabajo'],['boca','Boca del horno'],['interior','Interior del horno']];
  const FAMILY=[['pizza','Pizza'],['pan','Pan'],['reposteria','Repostería'],['plato','Plato al horno'],['asado','Ingredientes asados']];
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-ovjs-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const norm=()=>M().normalize(raw());
  const ns=()=>engine()?.mediaNamespace?.()||'project/oven-journey/restaurant';

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null,options=null}={}){
    const wrap=el('label',type==='checkbox'?'ovjs-field ovjs-check':'ovjs-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});c.value=value}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(type==='checkbox')c.checked=!!value;else c.value=value??''}
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.ovjsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||options||type==='range'?'change':'input',write);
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
        if(!engine()?.state?.()?.mounted){status('Publica el horno para verlo en la página.');return}
        engine().select(id);
        document.getElementById('oven-journey')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      },120);
    };
    setTimeout(go,60);
  }

  /* --------------------------------------------------------------- listas en bruto */
  const productsRaw=()=>clone(raw().products)||[];
  const writeProducts=l=>set(`${KEY}.products`,l);
  const editProduct=(i,fn)=>{const l=productsRaw();if(!l[i])return;l[i]=fn(l[i]);writeProducts(l)};
  const stagesRaw=()=>{const s=norm();const r=clone(raw().stages)||[];return s.stages.map(st=>({...st,...(r.find(x=>x?.id===st.id)||{})}))};
  const list=v=>String(v||'').split(/[,·\n]+/).map(x=>x.trim()).filter(Boolean);

  function mediaControl(label,current,onRef,key){
    const box=el('div','ovjs-media');box.dataset.ovjsMedia=key;
    const thumb=el('img','ovjs-thumb');thumb.alt='';
    (async()=>{const m=current;if(!m)return;let u=m.src||'';if(m.ref){try{u=await media()?.url?.(m.ref)||u}catch{}}if(u)thumb.src=u})();
    const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.ovjsUpload=key;
    f.onchange=async()=>{const file=f.files?.[0];if(!file)return;const ref=`${ns()}/${key.replace(/[:|]/g,'-')}-${Date.now().toString(36)}`;if(await save(file,ref)){onRef({ref});status('Foto guardada.')}};
    up.append(f);
    const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:label});if(c)onRef({ref:c.ref})};
    box.append(thumb,el('span','ovjs-k',label),up,libb);
    if(current&&!current.ref&&current.src)box.append(el('span','ovjs-badge ovjs-demo','DEMO'));
    return box;
  }

  function renderStages(){
    const box=panel.querySelector('[data-ovjs-stages]');if(!box)return;
    const l=stagesRaw();
    box.replaceChildren(...l.map((st,i)=>{
      const card=el('div','ovjs-card');card.dataset.ovjsStage=st.id;
      const w=(k,v)=>{const x=stagesRaw();x[i]={...x[i],[k]:v};set(`${KEY}.stages`,x.map(({id,kicker,title,text})=>({id,kicker,title,text})))};
      const mk=(label,k,rows=0)=>{const lab=el('label','ovjs-field');const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;c.value=st[k]||'';c.dataset.ovjsStageField=`${st.id}:${k}`;
        c.addEventListener('change',()=>w(k,c.value));lab.append(el('span','',label),c);return lab};
      card.append(el('strong','',st.kicker),mk('Antetítulo','kicker'),mk('Título','title'),mk('Texto ({nombre}, {ingredientes}, {temp}, {tiempo})','text',2));
      return card;
    }));
  }
  /* la carta y, además, las pizzas de Pizza Slice Orbit (también se piden por su id) */
  function dishOptions(){
    const dishes=(get('dishes')||window.RestaurantDefaults?.dishes||[]).filter(d=>d&&d.id);
    const ids=new Set(dishes.map(d=>d.id));
    const pizzas=(get('pizzaSliceOrbit.products')||[]).filter(p=>p&&p.id&&!ids.has(p.id));
    return [['','— sin plato de la carta —'],...dishes.map(d=>[d.id,`${d.name||d.id}${d.price?` · ${d.price}`:' · sin precio'}`]),
      ...pizzas.map(p=>[p.id,`Pizza · ${p.name||p.id}${p.price!==null&&p.price!==undefined&&p.price!==''?` · ${p.price}`:' · sin precio'}`])];
  }
  /* las fichas abiertas siguen abiertas al volver a pintar (cada cambio de config repinta) */
  let opened=null;
  function renderProducts(){
    const box=panel.querySelector('[data-ovjs-products]');if(!box)return;
    const s=norm(),rawList=productsRaw(),opts=dishOptions();
    const cards=[...box.querySelectorAll('details[data-ovjs-product]')];
    if(cards.length)opened=new Set(cards.filter(d=>d.open).map(d=>d.dataset.ovjsProduct));
    box.replaceChildren(...s.products.map((p,i)=>{
      const r=rawList[i]||{};
      const card=el('details','ovjs-card');card.dataset.ovjsProduct=p.id;card.open=opened?opened.has(p.id):i===0;
      const sum=el('summary');const dot=el('span','ovjs-dot');dot.style.background=p.accent;
      const ok=!!(p.media.crudo&&p.media.horneado);
      sum.append(dot,el('strong','',p.name),el('span','ovjs-badge',p.dishId?`carta: ${p.dishId}`:'sin plato de la carta'),el('span','ovjs-badge',ok?'crudo y horneado':'faltan fotos'));
      const tx=(label,k,val,parse=v=>v)=>{const lab=el('label','ovjs-field');const c=el('input');c.value=val;c.dataset.ovjsProductField=`${i}:${k}`;
        c.addEventListener('change',()=>editProduct(i,x=>({...x,[k]:parse(c.value)})));lab.append(el('span','',label),c);return lab};
      const dish=el('label','ovjs-field');const sel=el('select');opts.forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});
      if(p.dishId&&!opts.some(([v])=>v===p.dishId)){const o=el('option','',`${p.dishId} (no está en la carta)`);o.value=p.dishId;sel.append(o)}
      sel.value=p.dishId;sel.dataset.ovjsProductField=`${i}:dishId`;sel.onchange=()=>editProduct(i,x=>({...x,dishId:sel.value}));
      dish.append(el('span','','Plato de la carta (su precio y su id van al Pedido)'),sel);
      const fam=el('label','ovjs-field');const fs=el('select');FAMILY.forEach(([v,t])=>{const o=el('option','',t);o.value=v;fs.append(o)});
      fs.value=p.family;fs.dataset.ovjsProductField=`${i}:family`;fs.onchange=()=>editProduct(i,x=>({...x,family:fs.value}));fam.append(el('span','','Familia'),fs);
      const color=el('label','ovjs-field');const ci=el('input');ci.type='color';ci.value=p.accent;ci.dataset.ovjsProductField=`${i}:accent`;
      ci.onchange=()=>editProduct(i,x=>({...x,accent:ci.value}));color.append(el('span','','Color'),ci);
      const on=el('label','ovjs-field ovjs-check');const oc=el('input');oc.type='checkbox';oc.checked=p.enabled;oc.dataset.ovjsProductField=`${i}:enabled`;
      oc.onchange=()=>editProduct(i,x=>({...x,enabled:oc.checked}));on.append(oc,document.createTextNode('Mostrar en la web'));
      const grid=el('div','ovjs-grid');
      grid.append(tx('Nombre','name',p.name),dish,fam,tx('Temperatura','temp',p.temp),tx('Tiempo','time',p.time),
        tx('Ingredientes (separados por comas)','ingredients',p.ingredients.join(', '),list),color,on);
      const medias=el('div','ovjs-medias');
      MEDIA.forEach(([k,label])=>medias.append(mediaControl(label,M().normalize({products:[{id:'x',media:{[k]:r.media?.[k]}}]}).products[0].media[k]||p.media[k],
        ref=>editProduct(i,x=>({...x,media:{...(x.media||{}),[k]:ref}})),`${p.id}:${k}`)));
      const tools=el('div','ovjs-tools');
      const view=button('Ver en el horno ↗','ovjsShow',p.id);view.onclick=()=>show(p.id);
      const upb=button('↑','ovjsUp',String(i));upb.disabled=i===0;upb.onclick=()=>{const l=productsRaw();[l[i-1],l[i]]=[l[i],l[i-1]];writeProducts(l)};
      const dn=button('↓','ovjsDown',String(i));dn.disabled=i===s.products.length-1;dn.onclick=()=>{const l=productsRaw();[l[i+1],l[i]]=[l[i],l[i+1]];writeProducts(l)};
      const rm=button('Quitar','ovjsRemove',String(i));rm.onclick=()=>writeProducts(productsRaw().filter((_,k)=>k!==i));
      tools.append(view,upb,dn,rm);
      card.append(sum,grid,medias,tools);
      return card;
    }));
    const add=button('Añadir producto','ovjsAdd');
    add.onclick=()=>writeProducts([...productsRaw(),{id:`horno-${Date.now().toString(36).slice(-4)}`,name:'Nuevo producto',family:'plato',ingredients:[],media:{}}]);
    box.append(add);
  }
  function renderScenes(){
    const box=panel.querySelector('[data-ovjs-scenes]');if(!box)return;
    const s=norm();
    box.replaceChildren(...SCENES.map(([k,label])=>mediaControl(label,s.scenes[k],ref=>set(`${KEY}.scenes.${k}`,ref),`scene:${k}`)));
  }
  function render(){
    if(!built||!panel)return;
    const n=norm();
    panel.querySelectorAll('[data-ovjs-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const k=c.dataset.ovjsPath.slice(KEY.length+1),v=get(c.dataset.ovjsPath),fb=n[k];
      if(c.type==='checkbox')c.checked=v===undefined?!!fb:!!v;else c.value=v??fb??'';
    });
    const ready=panel.querySelector('[data-ovjs-ready]');
    if(ready)ready.textContent=!n.enabled?'Sin publicar: la sección no existe en la página y sus fotos no se descargan.'
      :M().ready(n)?`Publicado con ${M().usable(n).length} producto(s).`:'Publicado, pero ningún producto tiene las fotos de crudo y horneado: no se muestra.';
    renderStages();renderScenes();renderProducts();
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel ovjs-panel');panel.dataset.panel='oven-journey';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 52 · HORNO'),el('h3','','Del obrador al horno'),
      el('p','','Un recorrido con el scroll: ingredientes, preparación, entrada al horno, horneado y salida humeante. El producto va en dos recortes con el mismo encuadre (crudo y horneado) y se dora al ritmo del scroll. Al final se añade al Pedido con el id y el precio de su plato.'));
    const P=KEY,s=norm();
    const g=el('div','ovjs-globals');
    const ready=el('p','studio-help ovjs-ready');ready.dataset.ovjsReady='1';
    g.append(field('Publicar «Del obrador al horno»',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Largo del recorrido (pantallas por etapa)',{type:'number',value:s.pace,path:`${P}.pace`,attrs:{min:'0.5',max:'2',step:'0.1',inputmode:'decimal'},parse:Number}),
      field('Paralaje entre planos (0 = quietos)',{type:'number',value:s.depth,path:`${P}.depth`,attrs:{min:'0',max:'1',step:'0.1',inputmode:'decimal'},parse:Number}),
      field('Vapor al salir del horno',{type:'checkbox',value:s.steam,path:`${P}.steam`}),
      field('Avisar «Imágenes de demostración»',{type:'checkbox',value:s.demoMedia,path:`${P}.demoMedia`}));
    const stages=el('div','ovjs-list');stages.dataset.ovjsStages='1';
    const scenes=el('div','ovjs-medias');scenes.dataset.ovjsScenes='1';
    const products=el('div','ovjs-list');products.dataset.ovjsProducts='1';
    const note=el('p','studio-help');note.dataset.ovjsStatus='1';note.setAttribute('aria-live','polite');
    const st=el('style');st.textContent=`
      .ovjs-panel .ovjs-globals{display:grid;gap:10px;margin:14px 0}
      .ovjs-panel .ovjs-field{display:grid;gap:6px;font-size:12px}
      .ovjs-panel .ovjs-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .ovjs-panel .ovjs-k{font-size:12px;opacity:.75}
      .ovjs-panel .ovjs-ready{font-weight:600}
      .ovjs-panel .ovjs-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .ovjs-panel .ovjs-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .ovjs-panel .ovjs-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .ovjs-panel .ovjs-dot{width:12px;height:12px;border-radius:50%}
      .ovjs-panel .ovjs-badge{font-size:10px;opacity:.65}
      .ovjs-panel .ovjs-demo{color:#f0b44c;opacity:1}
      .ovjs-panel .ovjs-medias{display:grid;gap:8px}
      .ovjs-panel .ovjs-media{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .ovjs-panel .ovjs-thumb{width:56px;height:56px;object-fit:cover;border-radius:8px;background:#1d1c1a}
      .ovjs-panel .ovjs-tools{display:flex;flex-wrap:wrap;gap:8px}`;
    panel.append(intro,g,el('h4','','Etapas'),stages,el('h4','','Escenas comunes'),scenes,el('h4','','Productos'),products,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Horno');navButton.type='button';navButton.dataset.panel='oven-journey';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.ovenJourneyStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.ovjsPath||a.dataset.ovjsProductField||a.dataset.ovjsStageField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantOvenJourneyStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
