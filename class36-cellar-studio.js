/* CLASS 36 — BODEGA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.cellar`) y sube fotos a la Media
   Library compartida.

   Lo propio de este motor:
     · LA ESCENA: una foto del propio local (o, sin foto, la pared y las baldas dibujadas
       con sus colores) y dónde están en ella la pared y las baldas, en % de la foto;
       «Marcar en la página» las dibuja encima para encajarlas;
     · LOS VINOS: nombre, tipo, D.O., añada, uva, notas, precio por copa y por botella,
       color de la etiqueta, foto propia de la botella (opcional) y con qué platos de la
       carta marida; orden y «Ver en la página ↗».
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantCellarModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantCellar;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.cellar';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const uid=p=>`${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-bds-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const norm=()=>M().normalize(raw(),dishes());
  const pct=v=>Math.round(Number(v)*1000)/10;

  function field(label,{type='text',value='',path,rows=0,attrs={},options=null,parse=null}={}){
    const wrap=el('label',type==='checkbox'?'bds-field bds-check':'bds-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)})}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type}
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.bdsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='color'||options?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  /* un deslizador en % que guarda una fracción */
  function slider(label,path,value){
    const w=field(label,{type:'range',value:pct(value),path,attrs:{min:'0',max:'100',step:'0.5'},parse:v=>Math.round(Number(v)*10)/1000});
    w.querySelector('input').dataset.bdsPct='1';
    return w;
  }
  async function thumbSrc(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  async function save(file,ref){
    if(!file||!/^image\//.test(file.type)){status('Tiene que ser una imagen.');return false}
    status('Guardando en la Media Library…');
    try{await media().save(ref,file);return true}catch(e){console.error(e);status('No se pudo guardar la foto.');return false}
  }
  const ns=()=>engine()?.mediaNamespace?.()||'project/cellar/restaurant';

  /* ---------------------------------------------------------------- la escena */
  const rawLedges=()=>{const l=raw().scene?.ledges;return Array.isArray(l)&&l.length?clone(l):norm().scene.ledges.map(x=>({...x}))};
  const writeLedges=l=>set(`${KEY}.scene.ledges`,l);
  function renderScene(box){
    const s=norm(),sc=s.scene;box.replaceChildren();
    const ph=el('div','bds-photo');
    const th=el('img','bds-photo-thumb');th.alt='';thumbSrc(sc.photo).then(u=>{th.src=u;th.hidden=!u});
    const tools=el('div','bds-tools');
    const up=el('label','upload-btn','Subir foto del local');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.bdsPhotoUpload='1';
    f.addEventListener('change',async()=>{const ref=`${ns()}/escena-${Date.now().toString(36)}`;
      if(await save(f.files?.[0],ref)){set(`${KEY}.scene.photo`,{ref});status('Foto guardada. Marca ahora dónde están la pared y las baldas.')}});
    up.append(f);
    const lib=button('Media Library','bdsPhotoLib');lib.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:'Foto del local'});if(c)set(`${KEY}.scene.photo`,{ref:c.ref})};
    tools.append(up,lib);
    if(sc.photo){const q=button('Quitar la foto (pared dibujada)','bdsPhotoClear');q.onclick=()=>set(`${KEY}.scene.photo`,null);tools.append(q)}
    const guides=button('Marcar en la página ↗','bdsGuides');guides.onclick=()=>show('',true);
    tools.append(guides);
    ph.append(th,tools);
    box.append(el('p','studio-help',sc.photo
      ?'La foto del local se escala para cubrir la sección. La pared (donde sale la etiqueta) y las baldas (donde esperan las botellas) se marcan en % de la foto.'
      :'Sin foto: la pared y las baldas se dibujan con los colores de abajo. Sube una foto del local (la pared de la bodega, la barra…) para montar la estantería encima.'),ph);
    const wall=el('div','bds-grid');
    wall.append(slider('Pared · izquierda %',`${KEY}.scene.wall.x`,sc.wall.x),slider('Pared · arriba %',`${KEY}.scene.wall.y`,sc.wall.y),
      slider('Pared · ancho %',`${KEY}.scene.wall.w`,sc.wall.w),slider('Pared · alto %',`${KEY}.scene.wall.h`,sc.wall.h));
    box.append(el('h4','','La pared'),wall,el('h4','','Las baldas'));
    rawLedges().forEach((l,i)=>{
      const row=el('div','bds-grid');row.dataset.bdsLedge=String(i);
      [['x0','Desde %'],['x1','Hasta %'],['y','Altura del pie %']].forEach(([k,t])=>{
        const w=el('label','bds-field'),c=el('input');c.type='range';c.min='0';c.max='100';c.step='0.5';c.value=pct(l[k]);c.dataset.bdsLedgeField=`${i}:${k}`;
        c.addEventListener('input',()=>{const L=rawLedges();if(!L[i])return;L[i]={...L[i],[k]:Math.round(Number(c.value)*10)/1000};writeLedges(L)});
        w.append(el('span','',`Balda ${i+1} · ${t}`),c);row.append(w);
      });
      const rm=button('Quitar balda','bdsLedgeRemove',String(i));rm.disabled=rawLedges().length<=1;rm.onclick=()=>writeLedges(rawLedges().filter((_,k)=>k!==i));
      row.append(rm);box.append(row);
    });
    const add=button('Añadir balda','bdsLedgeAdd');add.disabled=rawLedges().length>=M().MAX_LEDGES;
    add.onclick=()=>{const L=rawLedges(),last=L[L.length-1]||{x0:.2,x1:.8,y:.86};writeLedges([...L,{x0:last.x0,x1:last.x1,y:Math.max(.2,last.y-.22)}])};
    const r=el('div','bds-tools');r.append(add);box.append(r);
  }

  /* ---------------------------------------------------------------- los vinos */
  const rawWines=()=>Array.isArray(raw().wines)?clone(raw().wines):[];
  const writeWines=l=>set(`${KEY}.wines`,l);
  function editWine(i,fn){const l=rawWines();if(!l[i])return;l[i]=fn(clone(l[i]));writeWines(l)}
  function show(id,guides=false){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>{
      document.querySelector('#cellar')?.scrollIntoView({behavior:'instant',block:'start'});
      if(guides)engine()?.guides?.(true);
      if(id)setTimeout(()=>engine()?.pull?.(id),300);
    },160);
  }
  function renderWines(box){
    const s=norm(),list=rawWines(),open=new Set([...box.querySelectorAll('details[data-bds-wine][open]')].map(d=>d.dataset.bdsWine));
    const types=M().types(raw().types);
    box.replaceChildren();
    box.append(el('p','studio-help',list.length>=2
      ?'Cada vino es una botella en la balda. Los precios son los de tu carta de vinos; «Marida con» enlaza a la ficha de esos platos. Si se acaba, márcalo como agotado: es la misma lista que la del Pedido.'
      :'La bodega no se publica hasta que haya al menos dos vinos.'));
    list.forEach((w,i)=>{
      const n=s.wines.find(x=>x.id===w.id);
      const card=el('details','bds-card');card.dataset.bdsWine=w.id||String(i);card.open=open.has(card.dataset.bdsWine);
      const sum=el('summary');sum.append(el('strong','',w.name||`Vino ${i+1}`),el('span','bds-badge',[types.find(t=>t.id===n?.type)?.label,w.do,w.bottle||w.glass].filter(Boolean).join(' · ')));
      card.append(sum);
      const inp=(k,label,{rows=0,type='text'}={})=>{const lab=el('label','bds-field'),c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;
        c.value=w[k]??'';c.dataset.bdsWineField=`${i}:${k}`;c.addEventListener('change',()=>editWine(i,x=>({...x,[k]:c.value})));lab.append(el('span','',label),c);return lab};
      const tl=el('label','bds-field'),ts=el('select');ts.dataset.bdsWineField=`${i}:type`;
      types.forEach(t=>{const o=el('option','',t.label);o.value=t.id;ts.append(o)});ts.value=n?.type||types[0].id;
      ts.addEventListener('change',()=>editWine(i,x=>({...x,type:ts.value})));tl.append(el('span','','Tipo (forma y color de la botella)'),ts);
      const grid=el('div','bds-grid');
      grid.append(inp('winery','Bodega'),inp('do','D.O. o zona'),inp('vintage','Añada'),inp('grape','Uva'),inp('glass','Precio por copa'),inp('bottle','Precio por botella'),inp('format','Formato en cl (75 es la botella normal)',{type:'number'}),inp('gtin','Código de barras'));
      const cl=el('label','bds-field'),cc=el('input');cc.type='color';cc.value=n?.label.color||'#efe7d6';cc.dataset.bdsWineField=`${i}:label`;
      cc.addEventListener('change',()=>editWine(i,x=>({...x,label:{...(x.label||{}),color:cc.value}})));cl.append(el('span','','Color de la etiqueta'),cc);
      /* F4 · el sumiller: el cuerpo lo dice la casa. */
      const bl=el('label','bds-field'),bs=el('select');bs.dataset.bdsWineField=`${i}:body`;
      [['','El habitual de su tipo'],['ligero','Ligero'],['medio','Medio'],['intenso','Intenso']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;bs.append(o)});bs.value=n?.body||'';
      bs.addEventListener('change',()=>editWine(i,x=>{if(bs.value)return {...x,body:bs.value};delete x.body;return x}));bl.append(el('span','','Cuerpo (para el sumiller)'),bs);
      grid.append(cl,bl);
      /* agotado, por copa y por botella: se escribe en la lista del Pedido (modules.order.unavailable), que es la única. Así web, carta y sumiller dicen lo mismo */
      const OFF='modules.order.unavailable',offId=k=>`bodega:${n?.id||w.id}:${k}`,soldOut=el('div','bds-tools');
      [['copa','Copa agotada',w.glass],['botella','Botella agotada',w.bottle]].forEach(([k,t,price])=>{if(!price)return;
        const lab=el('label','bds-check'),c=el('input');c.type='checkbox';c.checked=(get(OFF)||[]).includes(offId(k));c.dataset.bdsWineOut=`${i}:${k}`;
        c.addEventListener('change',()=>{const rest=(get(OFF)||[]).filter(x=>x!==offId(k));set(OFF,c.checked?[...rest,offId(k)]:rest)});lab.append(c,document.createTextNode(t));soldOut.append(lab)});
      card.append(inp('name','Nombre'),tl,grid,soldOut,inp('notes','Notas (una línea)',{rows:2}));
      /* con qué platos marida */
      const pairs=el('fieldset','bds-pairs');pairs.append(el('legend','','Marida con (platos de la carta)'));
      dishes().forEach(d=>{const lab=el('label','bds-check'),c=el('input');c.type='checkbox';c.checked=(w.dishes||[]).includes(d.id);c.dataset.bdsWineDish=`${i}:${d.id}`;
        c.addEventListener('change',()=>editWine(i,x=>{const set_=new Set(x.dishes||[]);c.checked?set_.add(d.id):set_.delete(d.id);return {...x,dishes:[...set_]}}));
        lab.append(c,document.createTextNode(d.name||d.id));pairs.append(lab)});
      /* Ficha 26: el motivo de sala para cada plato marcado */
      (w.dishes||[]).filter(id=>dishes().some(d=>d.id===id)).forEach(id=>{
        const d=dishes().find(x=>x.id===id),lab=el('label','bds-field bds-reason'),c=el('input');c.type='text';c.maxLength=140;
        c.value=(w.reasons||{})[id]||'';c.dataset.bdsWineReason=`${i}:${id}`;c.placeholder='Ej.: la acidez limpia la grasa del arroz';
        c.addEventListener('change',()=>editWine(i,x=>({...x,reasons:{...(x.reasons||{}),[id]:c.value.trim()}})));
        lab.append(el('span','',`Por qué con «${d?.name||id}» (motivo de sala)`),c);pairs.append(lab)});
      card.append(pairs);
      /* foto propia de la botella (opcional) */
      const ph=el('div','bds-tools'),th=el('img','bds-thumb');th.alt='';thumbSrc(M().media(w.image)).then(u=>{th.src=u;th.hidden=!u});
      const up=el('label','upload-btn','Foto de la botella');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.bdsWineUpload=String(i);
      f.addEventListener('change',async()=>{const ref=`${ns()}/${w.id||'vino'}-${Date.now().toString(36)}`;
        if(await save(f.files?.[0],ref)){editWine(i,x=>({...x,image:{ref}}));status('Foto guardada. Mejor recortada, de pie y con fondo transparente (PNG o WebP).')}});
      up.append(f);
      const lib=button('Media Library');lib.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:'Foto de la botella'});if(c)editWine(i,x=>({...x,image:{ref:c.ref}}))};
      ph.append(th,up,lib);
      if(w.image){const q=button('Usar la botella dibujada','bdsWineClear',String(i));q.onclick=()=>editWine(i,x=>{delete x.image;return x});ph.append(q)}
      card.append(ph);
      const tools=el('div','bds-tools');
      const see=button('Ver en la página ↗','bdsShow',w.id||'');see.onclick=()=>show(n?.id||w.id);
      const mv=(d,t)=>{const b=button(t,'bdsWineMove',`${i}:${d}`);b.disabled=i+d<0||i+d>=list.length;
        b.onclick=()=>{const l=rawWines();[l[i],l[i+d]]=[l[i+d],l[i]];writeWines(l)};return b};
      const rm=button('Quitar vino','bdsWineRemove',String(i));rm.onclick=()=>writeWines(rawWines().filter((_,k)=>k!==i));
      tools.append(see,mv(-1,'↑'),mv(1,'↓'),rm);card.append(tools);
      box.append(card);
    });
    const add=button('Añadir vino','bdsWineAdd');add.disabled=list.length>=M().MAX_WINES;
    add.onclick=()=>writeWines([...rawWines(),{id:uid('vino'),name:`Vino ${rawWines().length+1}`,type:'tinto',dishes:[]}]);
    const r=el('div','bds-tools');r.append(add);box.append(r);
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-bds-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.bdsPath);
      if(c.type==='checkbox')c.checked=c.dataset.bdsPath.endsWith('scene.light')?v!==false:!!v;
      else if(c.dataset.bdsPct){const d=c.dataset.bdsPath.split('.').reduce((o,k)=>o?.[k],{modules:{cellar:norm()}});c.value=pct(v??d)}
      else if(v!==undefined&&v!==null)c.value=v;
    });
    renderScene(panel.querySelector('[data-bds-scene]'));
    renderWines(panel.querySelector('[data-bds-wines]'));
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel bds-panel');panel.dataset.panel='cellar';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 36 · BODEGA'),el('h3','','Bodega'),
      el('p','','La carta de vinos como una estantería sobre la pared del local. Al sacar una botella, su etiqueta se despliega en la pared con la D.O., la añada, los precios y los platos con los que marida.'));
    const s=norm(),L=s.labels,S=s.scene,P=KEY;
    const g=el('div','bds-globals');
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Recuento ({n} = vinos)',{value:L.count,path:`${P}.labels.count`}),
      field('Aviso sobre la balda',{value:L.hint,path:`${P}.labels.hint`}),
      field('Nombre del precio por copa',{value:L.glass,path:`${P}.labels.glass`}),
      field('Nombre del precio por botella',{value:L.bottle,path:`${P}.labels.bottle`}),
      field('Texto de «Marida con»',{value:L.pairs,path:`${P}.labels.pairs`}),
      field('Sugerir maridaje en la ficha del plato (ficha 26)',{type:'checkbox',value:s.pairing.enabled,path:`${P}.pairing.enabled`}),
      field('Título del maridaje sugerido',{value:s.pairing.title,path:`${P}.pairing.title`}),
      field('Botón para devolverla',{value:L.back,path:`${P}.labels.back`}),
      field('Alto de las botellas (px del lienzo)',{type:'number',value:s.bottle.height,path:`${P}.bottle.height`,attrs:{min:'120',max:'280',step:'5'},
        parse:v=>Math.max(120,Math.min(280,parseInt(v,10)||200))}),
      field('Botellas sin foto propia',{value:s.bottle.photos,path:`${P}.bottle.photos`,
        options:[['library','Fotografía de la biblioteca según el tipo'],['drawn','Dibujadas con el color de la etiqueta']]}),
      field('Sonido de sala (apagado hasta que el cliente lo pulse)',{type:'checkbox',value:s.sound.enabled,path:`${P}.sound.enabled`}),
      field('Color de la pared (también decide si el texto va claro u oscuro)',{type:'color',value:S.wallColor,path:`${P}.scene.wallColor`}),
      field('Color de las baldas',{type:'color',value:S.ledgeColor,path:`${P}.scene.ledgeColor`}),
      field('Color de acento (cápsulas, filo de la balda)',{type:'color',value:S.accent,path:`${P}.scene.accent`}),
      field('Luz sobre las baldas',{type:'checkbox',value:S.light,path:`${P}.scene.light`}));
    const scene=el('div','bds-list');scene.dataset.bdsScene='1';
    const wines=el('div','bds-list');wines.dataset.bdsWines='1';
    const note=el('p','studio-help');note.dataset.bdsStatus='1';
    const st=el('style');st.textContent=`
      .bds-panel .bds-globals{display:grid;gap:10px;margin:14px 0}
      .bds-panel .bds-field{display:grid;gap:6px;font-size:12px}
      .bds-panel .bds-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .bds-panel .bds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px 12px;align-items:end;margin:6px 0}
      .bds-panel .bds-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .bds-panel .bds-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .bds-panel .bds-badge{font-size:10px;opacity:.65}
      .bds-panel .bds-pairs{display:grid;gap:4px;border:1px solid #2a2926;border-radius:8px;padding:8px}
      .bds-panel .bds-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .bds-panel .bds-thumb{width:28px;height:56px;object-fit:contain;border-radius:4px;background:#1d1c1a}
      .bds-panel .bds-photo{display:grid;gap:8px}
      .bds-panel .bds-photo-thumb{width:100%;max-height:140px;object-fit:cover;border-radius:8px}`;
    panel.append(intro,g,el('h4','','La escena'),scene,el('h4','','Los vinos'),wines,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
    /* B77 · un vino para cada plato de los menús: solo si hay menús de grupo y el sumiller está encendido. Si no, ni se pregunta ni se descarga */
    if(get('modules.configurator')?.templates?.length)fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'sumiller'})}).then(r=>r.json()).then(d=>d?.ok&&d.enabled===true?import(new URL('studio-maridaje.mjs',document.baseURI).href).then(m=>m.mount(panel,{get,set,cellar:norm})):null).catch(()=>{});
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Bodega');navButton.type='button';navButton.dataset.panel='cellar';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.cellarStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.bdsPath||a.dataset.bdsWineField||a.dataset.bdsLedgeField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantCellarStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
