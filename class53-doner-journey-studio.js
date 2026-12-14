/* CLASS 53 — DEL ASADOR AL ROLLO · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL («Kebab»). Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.doner`) y sube las fotos a la Media
   Library compartida (`project/doner/<marca>/…`).

   Lo propio de este motor:
     · PUBLICAR, textos, largo del recorrido, paralaje y velocidad de giro del cono;
     · las SEIS ETAPAS: antetítulo, título y texto con {nombre}, {carne}, {ensalada} y {salsas};
     · las CARNES (segundo selector): nombre, tono del cono y si se ofrece;
     · el ASADOR (foto del aparato vacío) y dónde está su espetón (centro, alto y anchos del cono),
       la textura de la carne, la carne cortada, el cuchillo y la encimera;
     · la ENSALADA (cada ingrediente con su recorte) y las SALSAS (color, si sale marcada y el id
       del extra del plato que añade en el Pedido);
     · los PANES: nombre, plato de la carta, la variante del plato para CADA carne (pan × carne
       = una variante, p. ej. «Pita · Pollo»; «automática» la busca por el nombre), forma
       (bolsillo o enrollado) y sus dos recortes (abierto y cerrado). «Ver en el asador ↗». */
(() => {
  'use strict';
  const M=()=>window.RestaurantDonerModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantDonerJourney;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.doner';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const BREAD=[['abierto','Pan abierto (recorte con transparencia)'],['cerrado','Pan cerrado (mismo encuadre si es posible)']];
  const SCENES=[['asador','Asador vacío (foto completa, espetón visible)'],['encimera','Encimera (foto completa)']];
  const MEAT=[['texture','Textura de la carne (se repite en horizontal)'],['slices','Carne cortada (recorte)'],['knife','Cuchillo (recorte, vertical)']];
  const SHAPE=[['pocket','Bolsillo (pita)'],['flat','Enrollado (dürüm, wrap)']];
  const SPIT=[['x','Centro del espetón (0–1)'],['top','Arriba del cono (0–1)'],['bottom','Abajo del cono (0–1)'],['topWidth','Ancho arriba (0–1)'],['bottomWidth','Ancho abajo (0–1)']];
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-dnjs-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const norm=()=>M().normalize(raw());
  const ns=()=>engine()?.mediaNamespace?.()||'project/doner/restaurant';
  const num=v=>{const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:undefined};

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null}={}){
    const wrap=el('label',type==='checkbox'?'dnjs-field dnjs-check':'dnjs-field');
    const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.dnjsPath=path;
    c.addEventListener(type==='checkbox'?'change':'input',()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value));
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
        if(!engine()?.state?.()?.mounted){status('Publica el asador para verlo en la página.');return}
        engine().select(id);
        document.getElementById('doner-journey')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      },120);
    };
    setTimeout(go,60);
  }
  function mediaControl(label,current,onRef,key){
    const box=el('div','dnjs-media');box.dataset.dnjsMedia=key;
    const thumb=el('img','dnjs-thumb');thumb.alt='';
    (async()=>{const m=current;if(!m)return;let u=m.src||'';if(m.ref){try{u=await media()?.url?.(m.ref)||u}catch{}}if(u)thumb.src=u})();
    const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.dnjsUpload=key;
    f.onchange=async()=>{const file=f.files?.[0];if(!file)return;const ref=`${ns()}/${key.replace(/[:|]/g,'-')}-${Date.now().toString(36)}`;if(await save(file,ref)){onRef({ref});status('Foto guardada.')}};
    up.append(f);
    const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:label});if(c)onRef({ref:c.ref})};
    box.append(thumb,el('span','dnjs-k',label),up,libb);
    if(current&&!current.ref&&current.src)box.append(el('span','dnjs-badge dnjs-demo','DEMO'));
    return box;
  }
  /* listas en bruto: se editan sobre lo guardado para no perder campos que el panel no muestra */
  const listRaw=k=>clone(raw()[k])||[];
  const writeList=(k,l)=>set(`${KEY}.${k}`,l);
  const editItem=(k,i,fn)=>{const l=listRaw(k);if(!l[i])return;l[i]=fn(l[i]);writeList(k,l)};
  const stagesRaw=()=>{const s=norm();const r=clone(raw().stages)||[];return s.stages.map(st=>({...st,...(r.find(x=>x?.id===st.id)||{})}))};
  const text=(label,val,onChange,data)=>{const lab=el('label','dnjs-field');const c=el('input');c.value=val??'';Object.assign(c.dataset,data);
    c.addEventListener('change',()=>onChange(c.value));lab.append(el('span','',label),c);return lab};
  const select=(label,opts,val,onChange,data)=>{const lab=el('label','dnjs-field');const c=el('select');opts.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});
    if(val&&!opts.some(([v])=>v===val)){const o=el('option','',`${val} (no está en la carta)`);o.value=val;c.append(o)}
    c.value=val??'';Object.assign(c.dataset,data);c.onchange=()=>onChange(c.value);lab.append(el('span','',label),c);return lab};
  const check=(label,val,onChange,data)=>{const lab=el('label','dnjs-field dnjs-check');const c=el('input');c.type='checkbox';c.checked=!!val;Object.assign(c.dataset,data);
    c.onchange=()=>onChange(c.checked);lab.append(c,document.createTextNode(label));return lab};
  const tools=(k,i,len,extra=[])=>{const t=el('div','dnjs-tools');
    const up=button('↑');up.disabled=i===0;up.onclick=()=>{const l=listRaw(k);[l[i-1],l[i]]=[l[i],l[i-1]];writeList(k,l)};
    const dn=button('↓');dn.disabled=i===len-1;dn.onclick=()=>{const l=listRaw(k);[l[i+1],l[i]]=[l[i],l[i+1]];writeList(k,l)};
    const rm=button('Quitar');rm.dataset.dnjsRemove=`${k}:${i}`;rm.onclick=()=>writeList(k,listRaw(k).filter((_,x)=>x!==i));
    t.append(...extra,up,dn,rm);return t};

  function dishes(){return (get('dishes')||window.RestaurantDefaults?.dishes||[]).filter(d=>d&&d.id)}
  function dishOptions(){return [['','— sin plato de la carta —'],...dishes().map(d=>[d.id,`${d.name||d.id}${d.price?` · ${d.price}`:' · sin precio'}`])]}
  /* variantes y extras del plato, tal y como los guarda el Pedido (Class 32) */
  function orderCfg(){return window.RestaurantOrderModel?.normalize?.(get('modules.order')??window.RestaurantDefaults?.modules?.order)||null}
  function variantOptions(dishId){const v=orderCfg()?.variants?.[dishId]||[];return [['','— la primera / sin variantes —'],...v.map(x=>[x.id,`${x.label||x.id}${x.price!==null&&x.price!==undefined?` · ${x.price}`:''}`])]}
  function autoOptions(dishId){const o=variantOptions(dishId);o[0]=['','— automática (por el nombre de la carne) —'];return o}
  function extraOptions(){
    const o=orderCfg();if(!o)return [['','— sin extra —']];
    const ids=new Set(norm().products.map(p=>p.dishId).filter(Boolean));
    const all=[...o.commonExtras,...[...ids].flatMap(id=>o.dishExtras[id]||[])];
    const seen=new Set();
    return [['','— sin extra —'],...all.filter(x=>x&&!seen.has(x.id)&&seen.add(x.id)).map(x=>[x.id,`${x.label||x.name||x.id}${x.price?` · +${x.price}`:''}`])];
  }

  function renderStages(){
    const box=panel.querySelector('[data-dnjs-stages]');if(!box)return;
    box.replaceChildren(...stagesRaw().map((st,i)=>{
      const card=el('div','dnjs-card');card.dataset.dnjsStage=st.id;
      const w=(k,v)=>{const x=stagesRaw();x[i]={...x[i],[k]:v};set(`${KEY}.stages`,x.map(({id,kicker,title,text})=>({id,kicker,title,text})))};
      const mk=(label,k,rows=0)=>{const lab=el('label','dnjs-field');const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;c.value=st[k]||'';c.dataset.dnjsStageField=`${st.id}:${k}`;
        c.addEventListener('change',()=>w(k,c.value));lab.append(el('span','',label),c);return lab};
      card.append(el('strong','',st.kicker),mk('Antetítulo','kicker'),mk('Título','title'),mk('Texto ({nombre}, {carne}, {ensalada}, {salsas})','text',2));
      return card;
    }));
  }
  function renderScene(){
    const box=panel.querySelector('[data-dnjs-scenes]');if(!box)return;
    const s=norm();
    const spit=el('div','dnjs-grid');spit.dataset.dnjsSpit='1';
    SPIT.forEach(([k,label])=>spit.append(text(label,s.spit[k],v=>{const n=num(v);if(n!==undefined)set(`${KEY}.spit.${k}`,n)},{dnjsSpitField:k})));
    box.replaceChildren(
      ...SCENES.map(([k,label])=>mediaControl(label,s.scenes[k],ref=>set(`${KEY}.scenes.${k}`,ref),`scene:${k}`)),
      el('p','studio-help','Dónde está el espetón en la foto del asador (fracciones de la imagen): el cono de carne se dibuja ahí.'),spit,
      ...MEAT.map(([k,label])=>mediaControl(label,s.meat[k],ref=>set(`${KEY}.meat.${k}`,ref),`meat:${k}`)));
  }
  function renderSalad(){
    const box=panel.querySelector('[data-dnjs-salads]');if(!box)return;
    const s=norm();
    box.replaceChildren(...s.salad.map((x,i)=>{
      const card=el('div','dnjs-card');card.dataset.dnjsSalad=x.id;
      card.append(text('Ingrediente',x.name,v=>editItem('salad',i,o=>({...o,name:v})),{dnjsSaladField:`${i}:name`}),
        mediaControl('Recorte',x.media,ref=>editItem('salad',i,o=>({...o,media:ref})),`salad:${x.id}`),tools('salad',i,s.salad.length));
      return card;
    }));
    const add=button('Añadir ingrediente','dnjsAddSalad');
    add.onclick=()=>writeList('salad',[...listRaw('salad'),{id:`ingrediente-${Date.now().toString(36).slice(-4)}`,name:'Nuevo ingrediente',media:null}]);
    add.title='Necesita su recorte para aparecer';
    box.append(add);
  }
  function renderSauces(){
    const box=panel.querySelector('[data-dnjs-sauces]');if(!box)return;
    const s=norm(),ex=extraOptions();
    box.replaceChildren(...s.sauces.map((x,i)=>{
      const card=el('div','dnjs-card');card.dataset.dnjsSauce=x.id;
      const color=el('label','dnjs-field');const ci=el('input');ci.type='color';ci.value=x.color;ci.dataset.dnjsSauceField=`${i}:color`;
      ci.onchange=()=>editItem('sauces',i,o=>({...o,color:ci.value}));color.append(el('span','','Color'),ci);
      const grid=el('div','dnjs-grid');
      grid.append(text('Salsa',x.name,v=>editItem('sauces',i,o=>({...o,name:v})),{dnjsSauceField:`${i}:name`}),color,
        select('Extra del Pedido que añade',ex,x.extra,v=>editItem('sauces',i,o=>({...o,extra:v})),{dnjsSauceField:`${i}:extra`}),
        check('Marcada al empezar',x.on,v=>editItem('sauces',i,o=>({...o,on:v})),{dnjsSauceField:`${i}:on`}));
      card.append(grid,tools('sauces',i,s.sauces.length));
      return card;
    }));
    const add=button('Añadir salsa','dnjsAddSauce');
    add.onclick=()=>writeList('sauces',[...listRaw('sauces'),{id:`salsa-${Date.now().toString(36).slice(-4)}`,name:'Nueva salsa',color:'#e8d9b8',on:false}]);
    box.append(add);
  }
  function renderMeats(){
    const box=panel.querySelector('[data-dnjs-meats]');if(!box)return;
    const s=norm();
    box.replaceChildren(...s.meats.map((x,i)=>{
      const card=el('div','dnjs-card');card.dataset.dnjsMeat=x.id;
      const grid=el('div','dnjs-grid');
      grid.append(text('Carne',x.name,v=>editItem('meats',i,o=>({...o,name:v})),{dnjsMeatField:`${i}:name`}),
        text('Tono del cono (−1 oscura … 1 clara)',x.tone,v=>{const n=num(v);if(n!==undefined)editItem('meats',i,o=>({...o,tone:Math.max(-1,Math.min(1,n))}))},{dnjsMeatField:`${i}:tone`}),
        check('Se ofrece',x.on,v=>editItem('meats',i,o=>({...o,on:v})),{dnjsMeatField:`${i}:on`}),
        check('Marcada al empezar',s.startMeat===x.id,v=>set(`${KEY}.startMeat`,v?x.id:''),{dnjsMeatField:`${i}:start`}));
      card.append(grid,tools('meats',i,s.meats.length));
      return card;
    }));
    const add=button('Añadir carne','dnjsAddMeat');
    add.onclick=()=>writeList('meats',[...listRaw('meats'),{id:`carne-${Date.now().toString(36).slice(-4)}`,name:'Nueva carne',tone:0,on:true}]);
    box.append(add);
  }
  /* las fichas abiertas siguen abiertas al volver a pintar (cada cambio de config repinta) */
  let opened=null;
  function renderProducts(){
    const box=panel.querySelector('[data-dnjs-products]');if(!box)return;
    const s=norm(),rawList=listRaw('products'),opts=dishOptions(),meatsOn=M().meats(s);
    const cards=[...box.querySelectorAll('details[data-dnjs-product]')];
    if(cards.length)opened=new Set(cards.filter(d=>d.open).map(d=>d.dataset.dnjsProduct));
    box.replaceChildren(...s.products.map((p,i)=>{
      const r=rawList[i]||{};
      const card=el('details','dnjs-card');card.dataset.dnjsProduct=p.id;card.open=opened?opened.has(p.id):i===0;
      const sum=el('summary');const dot=el('span','dnjs-dot');dot.style.background=p.accent;
      const ok=!!(p.media.abierto&&p.media.cerrado);
      /* qué carnes de este pan entran de verdad en el Pedido (la misma regla que el motor) */
      const vs=orderCfg()?.variants?.[p.dishId]||[];
      const fine=meatsOn.filter(m=>M().variantFor(p,m,vs).ok).length;
      sum.append(dot,el('strong','',p.name),el('span','dnjs-badge',p.dishId?`carta: ${p.dishId}${meatsOn.length?` · ${fine}/${meatsOn.length} carnes con variante`:p.variant?` · ${p.variant}`:''}`:'sin plato de la carta'),el('span','dnjs-badge',ok?'abierto y cerrado':'faltan fotos'));
      const color=el('label','dnjs-field');const ci=el('input');ci.type='color';ci.value=p.accent;ci.dataset.dnjsProductField=`${i}:accent`;
      ci.onchange=()=>editItem('products',i,x=>({...x,accent:ci.value}));color.append(el('span','','Color'),ci);
      const grid=el('div','dnjs-grid');
      grid.append(text('Nombre',p.name,v=>editItem('products',i,x=>({...x,name:v})),{dnjsProductField:`${i}:name`}),
        select('Plato de la carta (su precio y su id van al Pedido)',opts,p.dishId,v=>editItem('products',i,x=>({...x,dishId:v,variant:''})),{dnjsProductField:`${i}:dishId`}),
        ...(meatsOn.length?meatsOn.map(m=>select(`Variante con ${m.name}`,autoOptions(p.dishId),p.variants[m.id]||'',v=>editItem('products',i,x=>{const vs={...(x.variants||{})};if(v)vs[m.id]=v;else delete vs[m.id];return {...x,variants:vs}}),{dnjsProductField:`${i}:variants:${m.id}`}))
          :[select('Variante de precio del plato',variantOptions(p.dishId),p.variant,v=>editItem('products',i,x=>({...x,variant:v})),{dnjsProductField:`${i}:variant`})]),
        select('Forma',SHAPE,p.shape,v=>editItem('products',i,x=>({...x,shape:v})),{dnjsProductField:`${i}:shape`}),
        color,
        check('Abierto y cerrado con el mismo encuadre',p.registered,v=>editItem('products',i,x=>({...x,registered:v})),{dnjsProductField:`${i}:registered`}),
        check('Mostrar en la web',p.enabled,v=>editItem('products',i,x=>({...x,enabled:v})),{dnjsProductField:`${i}:enabled`}));
      const medias=el('div','dnjs-medias');
      BREAD.forEach(([k,label])=>medias.append(mediaControl(label,M().normalize({products:[{id:'x',media:{[k]:r.media?.[k]}}]}).products[0].media[k]||p.media[k],
        ref=>editItem('products',i,x=>({...x,media:{...(x.media||{}),[k]:ref}})),`${p.id}:${k}`)));
      const view=button('Ver en el asador ↗','dnjsShow',p.id);view.onclick=()=>show(p.id);
      card.append(sum,grid,medias,tools('products',i,s.products.length,[view]));
      return card;
    }));
    const add=button('Añadir pan','dnjsAdd');
    add.onclick=()=>writeList('products',[...listRaw('products'),{id:`pan-${Date.now().toString(36).slice(-4)}`,name:'Nuevo pan',shape:'pocket',media:{}}]);
    box.append(add);
  }
  function render(){
    if(!built||!panel)return;
    const n=norm();
    panel.querySelectorAll('[data-dnjs-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const k=c.dataset.dnjsPath.slice(KEY.length+1),v=get(c.dataset.dnjsPath),fb=n[k];
      if(c.type==='checkbox')c.checked=v===undefined?!!fb:!!v;else c.value=v??fb??'';
    });
    const ready=panel.querySelector('[data-dnjs-ready]');
    if(ready)ready.textContent=!n.enabled?'Sin publicar: la sección no existe en la página y sus fotos no se descargan.'
      :M().ready(n)?`Publicado con ${M().usable(n).length} pan(es).`
      :!n.scenes.asador||!n.meat.texture?'Publicado, pero falta la foto del asador o la textura de la carne: no se muestra.'
      :'Publicado, pero ningún pan tiene sus fotos abierto y cerrado: no se muestra.';
    renderStages();renderScene();renderSalad();renderSauces();renderMeats();renderProducts();
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel dnjs-panel');panel.dataset.panel='doner-journey';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 53 · KEBAB'),el('h3','','Del asador al rollo'),
      el('p','','Un recorrido con el scroll: la carne gira en vertical, se corta, cae en el pan con la ensalada, se añaden las salsas y se cierra. El cono gira de verdad (textura en un cilindro), sin vídeo. Al final se añade al Pedido con el plato, el pan y la carne como una variante («Pita · Pollo») y las salsas como extras.'));
    const P=KEY,s=norm();
    const g=el('div','dnjs-globals');
    const ready=el('p','studio-help dnjs-ready');ready.dataset.dnjsReady='1';
    g.append(field('Publicar «Del asador al rollo»',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Largo del recorrido (pantallas por etapa)',{type:'number',value:s.pace,path:`${P}.pace`,attrs:{min:'0.5',max:'2',step:'0.1',inputmode:'decimal'},parse:Number}),
      field('Paralaje entre planos (0 = quietos)',{type:'number',value:s.depth,path:`${P}.depth`,attrs:{min:'0',max:'1',step:'0.1',inputmode:'decimal'},parse:Number}),
      field('Velocidad de giro del cono (0 = quieto)',{type:'number',value:s.spin,path:`${P}.spin`,attrs:{min:'0',max:'3',step:'0.1',inputmode:'decimal'},parse:Number}),
      field('Avisar «Imágenes de demostración»',{type:'checkbox',value:s.demoMedia,path:`${P}.demoMedia`}));
    const mk=(k,cls='dnjs-list')=>{const n=el('div',cls);n.dataset[k]='1';return n};
    const note=el('p','studio-help');note.dataset.dnjsStatus='1';note.setAttribute('aria-live','polite');
    const st=el('style');st.textContent=`
      .dnjs-panel .dnjs-globals{display:grid;gap:10px;margin:14px 0}
      .dnjs-panel .dnjs-field{display:grid;gap:6px;font-size:12px}
      .dnjs-panel .dnjs-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .dnjs-panel .dnjs-k{font-size:12px;opacity:.75}
      .dnjs-panel .dnjs-ready{font-weight:600}
      .dnjs-panel .dnjs-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .dnjs-panel .dnjs-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .dnjs-panel .dnjs-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .dnjs-panel .dnjs-dot{width:12px;height:12px;border-radius:50%}
      .dnjs-panel .dnjs-badge{font-size:10px;opacity:.65}
      .dnjs-panel .dnjs-demo{color:#f0b44c;opacity:1}
      .dnjs-panel .dnjs-medias,.dnjs-panel [data-dnjs-scenes]{display:grid;gap:8px}
      .dnjs-panel .dnjs-media{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .dnjs-panel .dnjs-thumb{width:56px;height:56px;object-fit:cover;border-radius:8px;background:#1d1c1a}
      .dnjs-panel .dnjs-tools{display:flex;flex-wrap:wrap;gap:8px}`;
    panel.append(intro,g,el('h4','','Etapas'),mk('dnjsStages'),el('h4','','Asador, carne y encimera'),mk('dnjsScenes',''),
      el('h4','','Ensalada'),mk('dnjsSalads'),el('h4','','Salsas'),mk('dnjsSauces'),
      el('h4','','Carnes'),el('p','studio-help','Segundo selector. Cada pan × carne es una variante del plato en el Pedido (p. ej. «Pita · Pollo»): elígela en cada pan. Si la combinación no está en la carta, no se puede añadir. Sin carnes, el selector no aparece.'),mk('dnjsMeats'),
      el('h4','','Panes'),mk('dnjsProducts'),note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Kebab');navButton.type='button';navButton.dataset.panel='doner-journey';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.donerStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&Object.keys(a.dataset||{}).some(k=>/^dnjs/.test(k)))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantDonerStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
