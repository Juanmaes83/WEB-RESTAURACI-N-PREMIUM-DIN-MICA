/* CLASS 39 — MEDIDOR · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.meter`).

   Lo propio de este motor:
     · EL ATRIBUTO: una plantilla (picante, curación, maduración, graduación o propio), su
       nombre y su unidad;
     · LA ESCALA: mínimo, máximo, paso y decimales;
     · LOS TRAMOS: hasta qué valor llega cada uno y su nombre; son el filtro de la página;
     · LOS PLATOS: los de la carta, por su id, cada uno con su valor (vacío = «Sin dato») y
       si ese valor es de ejemplo. Los valores se guardan por atributo: cambiar de
       plantilla no reinterpreta los números de otra. «Ver en el medidor» cierra el Studio
       y activa ese plato.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantMeterModel,cfg=()=>window.RestaurantStudioConfig,engine=()=>window.RestaurantMeter;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.meter';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  let panel=null,navButton=null,built=false;
  const raw=()=>get(KEY)||{};
  const dishes=()=>{
    const lang=(document.documentElement.lang||'es').slice(0,2),tr=get('i18n')?.[lang]?.dishes||{};
    return (get('dishes')||[]).filter(d=>d&&d.enabled!==false).map(d=>tr[d.id]?{...d,name:tr[d.id].name||d.name}:d);
  };
  const norm=()=>M().normalize(raw(),dishes());
  const num=v=>{const t=String(v??'').trim().replace(',','.');if(t==='')return null;const n=Number(t);return Number.isFinite(n)?n:null};
  const status=t=>{const n=panel?.querySelector('[data-mts-status]');if(n)n.textContent=t||''};

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null}={}){
    const wrap=el('label',type==='checkbox'?'mts-field mts-check':'mts-field');
    const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.mtsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='number'?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  function colorField(label,path,fallback,clearable){
    const wrap=el('div','mts-field mts-color');wrap.append(el('span','',label));
    const row=el('div','mts-tools'),c=el('input');c.type='color';c.dataset.mtsColor=path;
    const paint=()=>{const v=get(path);c.value=/^#[0-9a-f]{6}$/i.test(v||'')?v:fallback();row.dataset.empty=v?'':'1';if(reset)reset.disabled=!v};
    c.addEventListener('change',()=>{set(path,c.value);paint()});
    let reset=null;if(clearable){reset=button('Usar el de la marca','mtsColorReset',path);reset.onclick=()=>{set(path,'');paint()}}
    row.append(c);if(reset)row.append(reset);wrap.append(row);wrap.paint=paint;paint();
    return wrap;
  }
  /* «Ver en el medidor»: cierra el Studio y activa el plato */
  function show(id){
    window.RestaurantStudioShell?.close?.();
    const t0=performance.now();
    const go=()=>{
      if(document.body.classList.contains('studio-open')&&performance.now()-t0<3000)return setTimeout(go,60);
      setTimeout(()=>{if(!engine()?.state?.()?.mounted){document.querySelector('#meter')?.scrollIntoView({behavior:'instant',block:'start'});return}engine().spot(id)},120);
    };
    setTimeout(go,60);
  }

  /* ---------------------------------------------------------------- plantilla y tramos */
  function applyTemplate(name){
    const t=M().TEMPLATES[name];
    if(!t){const label=String(raw().attribute?.label||'Atributo');set(`${KEY}.attribute`,{key:'propio',label,unit:String(raw().attribute?.unit||'')});return}
    set(`${KEY}.attribute`,clone(t.attribute));set(`${KEY}.scale`,clone(t.scale));set(`${KEY}.bands`,clone(t.bands));
    status(`Plantilla «${t.attribute.label}» aplicada. Los valores de cada plato para ${t.attribute.label.toLowerCase()} se guardan aparte.`);
  }
  const rawBands=()=>Array.isArray(raw().bands)&&raw().bands.length?clone(raw().bands):clone(norm().bands);
  function renderBands(box){
    const s=norm(),list=rawBands();
    box.replaceChildren();
    box.append(el('p','studio-help',`Cada tramo llega hasta su valor (incluido) y empieza donde acaba el anterior. El último llega siempre al máximo (${M().format(s,s.scale.max)}). Son los botones del filtro.`));
    list.forEach((b,i)=>{
      const row=el('div','mts-band');row.dataset.mtsBand=String(i);
      const up=el('input');up.type='number';up.step='any';up.value=b.upTo??'';up.dataset.mtsBandField=`${i}:upTo`;
      up.addEventListener('change',()=>{const l=rawBands();l[i]={...l[i],upTo:num(up.value)??s.scale.max};set(`${KEY}.bands`,l)});
      const nm=el('input');nm.value=b.label||'';nm.dataset.mtsBandField=`${i}:label`;
      nm.addEventListener('change',()=>{const l=rawBands();l[i]={...l[i],label:nm.value};set(`${KEY}.bands`,l)});
      const rm=button('Quitar','mtsBandRemove',String(i));rm.disabled=list.length<=1;
      rm.onclick=()=>set(`${KEY}.bands`,rawBands().filter((_,k)=>k!==i));
      const l1=el('label','mts-field');l1.append(el('span','','Hasta'),up);
      const l2=el('label','mts-field');l2.append(el('span','','Nombre'),nm);
      row.append(l1,l2,rm);box.append(row);
    });
    const add=button('Añadir tramo','mtsBandAdd');add.disabled=list.length>=M().MAX_BANDS;
    add.onclick=()=>{const l=rawBands();l.push({upTo:s.scale.max,label:`Tramo ${l.length+1}`});set(`${KEY}.bands`,l)};
    const r=el('div','mts-tools');r.append(add);box.append(r);
  }

  /* ---------------------------------------------------------------- los platos */
  function writeValue(dishId,patch){
    const s=norm(),k=s.attribute.key,all=clone(raw().values)||{};
    const cur=all[k]?.[dishId]&&typeof all[k][dishId]==='object'?all[k][dishId]:(all[k]?.[dishId]!==undefined?{v:all[k][dishId]}:{});
    const next={...cur,...patch};
    all[k]=all[k]||{};
    if(next.v===null||next.v===undefined)delete all[k][dishId];else all[k][dishId]=next;
    set(`${KEY}.values`,all);
  }
  function renderDishes(box){
    const s=norm(),X=M();
    box.replaceChildren();
    if(!s.items.length){box.append(el('p','studio-help','La carta no tiene platos publicados.'));return}
    box.append(el('p','studio-help',`${s.attribute.label}: de ${X.format(s,s.scale.min)} a ${X.format(s,s.scale.max)}${s.attribute.unit?' '+s.attribute.unit:''}. Vacío = «${s.labels.noData}». Marca «Valor de ejemplo» mientras el restaurante no lo confirme: la página lo dice.`));
    s.items.forEach(it=>{
      const row=el('div','mts-dish');row.dataset.mtsDish=it.id;
      const th=el('img','mts-thumb');th.alt='';if(it.image)th.src=it.image;else th.hidden=true;
      const name=el('strong','',it.name);
      const v=el('input');v.type='text';v.inputMode='decimal';v.placeholder=s.labels.noData;v.value=it.value===null?'':X.format(s,it.value);v.dataset.mtsValue=it.id;
      v.setAttribute('aria-label',`${s.attribute.label} de ${it.name}`);
      v.addEventListener('change',()=>{const n=num(v.value);if(String(v.value).trim()!==''&&n===null){status('Escribe un número o déjalo vacío.');return}
        writeValue(it.id,{v:n===null?null:X.clamp(n,s.scale.min,s.scale.max)})});
      const dl=el('label','mts-check');const d=el('input');d.type='checkbox';d.checked=it.demo;d.disabled=it.value===null;d.dataset.mtsDemo=it.id;
      d.addEventListener('change',()=>writeValue(it.id,{demo:d.checked}));dl.append(d,document.createTextNode(s.labels.demo));
      const bi=X.bandOf(s,it.value);
      const badge=el('span','mts-badge',bi<0?s.labels.noData:s.bands[bi].label);
      const see=button('Ver en el medidor ↗','mtsShow',it.id);see.onclick=()=>show(it.id);
      row.append(th,name,v,dl,badge,see);box.append(row);
    });
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-mts-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.mtsPath);
      if(c.type==='checkbox')c.checked=!!v;else if(v!==undefined&&v!==null)c.value=v;
    });
    panel.querySelectorAll('.mts-color').forEach(w=>w.paint?.());
    const s=norm(),tpl=panel.querySelector('[data-mts-template]');
    if(tpl&&document.activeElement!==tpl)tpl.value=M().TEMPLATES[s.attribute.key]?s.attribute.key:'propio';
    /* el tipo que se ve es el que vale (una plantilla lineal o un mínimo negativo lo vuelven lineal) */
    const ty=panel.querySelector('[data-mts-scale-type]');if(ty&&document.activeElement!==ty)ty.value=s.scale.type;
    const start=panel.querySelector('[data-mts-start]');
    if(start&&document.activeElement!==start){
      start.replaceChildren(...[['','El primero con valor'],...s.items.map(i=>[i.id,i.name])].map(([v,t])=>{const o=el('option','',t);o.value=v;return o}));
      start.value=s.start;
    }
    if(!panel.contains(document.activeElement)||!document.activeElement.dataset.mtsBandField)renderBands(panel.querySelector('[data-mts-bands]'));
    if(!panel.contains(document.activeElement)||!document.activeElement.dataset.mtsValue)renderDishes(panel.querySelector('[data-mts-dishes]'));
    const warn=panel.querySelector('[data-mts-ready]');
    if(warn)warn.textContent=s.enabled&&!M().ready(s)?'La sección no se publica hasta que al menos un plato tenga valor.':'';
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel mts-panel');panel.dataset.panel='meter';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 39 · MEDIDOR'),el('h3','','Medidor'),
      el('p','','Un dial semicircular que enseña un atributo de cada plato (picante, curación, maduración, graduación…). Al elegir un plato, la aguja y la cifra van a su valor; los tramos filtran la carta por intensidad.'));
    const s=norm(),P=KEY;
    const g=el('div','mts-globals');
    const tplWrap=el('label','mts-field');const tpl=el('select');tpl.dataset.mtsTemplate='1';
    [...Object.entries(M().TEMPLATES).map(([k,t])=>[k,t.attribute.label]),['propio','Propio']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;tpl.append(o)});
    tpl.addEventListener('change',()=>applyTemplate(tpl.value));
    tplWrap.append(el('span','','Atributo (plantilla: escala y tramos)'),tpl);
    const scale=el('div','mts-grid');
    const numField=(label,k,parse)=>field(label,{type:'number',value:s.scale[k],path:`${P}.scale.${k}`,attrs:{step:'any'},parse});
    scale.append(numField('Mínimo','min',v=>num(v)??0),numField('Máximo','max',v=>num(v)??5),
      numField('Paso','step',v=>Math.max(.01,num(v)??1)),numField('Decimales (0–2)','decimals',v=>Math.round(Math.max(0,Math.min(2,num(v)??0)))));
    /* tipo de escala: lineal (0–5, meses, días…) o logarítmica (Scoville: de 0 a millones) */
    const typeWrap=el('label','mts-field');const typ=el('select');typ.dataset.mtsPath=`${P}.scale.type`;typ.dataset.mtsScaleType='1';
    [['linear','Lineal'],['log','Logarítmica (de 0 a millones, p. ej. Scoville)']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;typ.append(o)});
    typ.value=s.scale.type;typ.addEventListener('change',()=>set(`${P}.scale.type`,typ.value));
    typeWrap.append(el('span','','Escala'),typ);scale.append(typeWrap);
    const startWrap=el('label','mts-field');const start=el('select');start.dataset.mtsStart='1';
    start.addEventListener('change',()=>set(`${P}.start`,start.value));startWrap.append(el('span','','Plato al abrir la página'),start);
    const brand=k=>()=>/^#[0-9a-f]{6}$/i.test(get(`brand.${k}`)||'')?get(`brand.${k}`):'#ece6da';
    const colors=el('div','mts-grid');
    colors.append(colorField('Color frío (inicio de la escala)',`${P}.dial.cool`,()=>M().DEFAULTS.dial.cool,false),
      colorField('Color caliente (final)',`${P}.dial.hot`,()=>M().DEFAULTS.dial.hot,false),
      colorField('Fondo de la sección',`${P}.dial.ground`,brand('paper'),true),colorField('Texto',`${P}.dial.ink`,brand('ink'),true));
    const ready=el('p','studio-help');ready.dataset.mtsReady='1';
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      tplWrap,
      field('Nombre del atributo',{value:s.attribute.label,path:`${P}.attribute.label`}),
      field('Unidad (vacía = «de máximo»)',{value:s.attribute.unit,path:`${P}.attribute.unit`}),
      scale,startWrap,colors);
    const texts=el('details','mts-texts');texts.append(el('summary','','Textos del medidor'));
    [['noData','Sin valor'],['demo','Aviso de valor de ejemplo'],['all','Filtro sin tramo'],['open','Botón de la ficha'],['filter','Grupo de filtros (lectores de pantalla)'],['empty','Tramo sin platos']]
      .forEach(([k,l])=>texts.append(field(l,{value:s.labels[k],path:`${P}.labels.${k}`})));
    const bands=el('div','mts-list');bands.dataset.mtsBands='1';
    const list=el('div','mts-list');list.dataset.mtsDishes='1';
    const note=el('p','studio-help');note.dataset.mtsStatus='1';
    const st=el('style');st.textContent=`
      .mts-panel .mts-globals{display:grid;gap:10px;margin:14px 0}
      .mts-panel .mts-field{display:grid;gap:6px;font-size:12px}
      .mts-panel .mts-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .mts-panel .mts-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .mts-panel .mts-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .mts-panel .mts-tools[data-empty="1"] input[type=color]{opacity:.45}
      .mts-panel .mts-band{display:grid;grid-template-columns:90px 1fr auto;gap:8px;align-items:end;margin:6px 0}
      .mts-panel .mts-dish{display:grid;grid-template-columns:36px 1fr 80px;gap:6px 10px;align-items:center;border:1px solid #2f2e2a;border-radius:12px;padding:8px 10px;margin:6px 0}
      .mts-panel .mts-dish .mts-check,.mts-panel .mts-dish .mts-badge,.mts-panel .mts-dish button{grid-column:2/-1}
      .mts-panel .mts-badge{font-size:10px;opacity:.65}
      .mts-panel .mts-thumb{width:36px;height:36px;object-fit:cover;border-radius:50%;background:#1d1c1a;grid-row:1/4}
      .mts-panel .mts-texts{margin:10px 0;display:grid;gap:8px}`;
    panel.append(intro,g,el('h4','','Tramos (filtro)'),bands,el('h4','','Valor de cada plato'),list,texts,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Medidor');navButton.type='button';navButton.dataset.panel='meter';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.meterStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&a.dataset.mtsPath)return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantMeterStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
