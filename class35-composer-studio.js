/* CLASS 35 — ARMA TU PLATO · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.composer`) y sube fotos a la
   Media Library compartida.

   Lo propio de este motor:
     · modo MENÚ: los grupos (entrante, principal, postre…), qué platos de la carta entran
       en cada uno, si el grupo es opcional y la foto con la que se sienta en la bandeja;
     · modo CAJA: cuántos huecos, en cuántas columnas, si hay que llenarla para pedir y
       qué platos se pueden meter;
     · la bandeja: color, borde y si las fotos van recortadas o en círculo.
   Precios, nombres y fichas salen de la carta; aquí no se escribe ningún precio.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantComposerModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantComposer;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.composer';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const uid=p=>`${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-cps-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const norm=()=>M().normalize(raw(),dishes());

  function field(label,{type='text',value='',path,rows=0,attrs={},options=null,parse=null}={}){
    const wrap=el('label',type==='checkbox'?'cps-field cps-check':'cps-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)})}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type}
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.cpsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='color'||options?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  const dishSelect=(value,onChange,data)=>{
    const sel=el('select');Object.assign(sel.dataset,data);
    [['','— elige un plato —'],...dishes().map(d=>[d.id,d.name||d.id])].forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});
    sel.value=value||'';sel.addEventListener('change',()=>onChange(sel.value));return sel;
  };
  async function thumbSrc(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }

  /* ---------------------------------------------------------------- grupos del menú */
  const rawGroups=()=>Array.isArray(raw().groups)?clone(raw().groups):[];
  const writeGroups=l=>set(`${KEY}.groups`,l);
  function editGroup(gi,fn){const l=rawGroups();if(!l[gi])return;l[gi]=fn(clone(l[gi]));writeGroups(l)}
  function editOption(gi,oi,fn){editGroup(gi,g=>{const o=Array.isArray(g.options)?g.options:[];if(o[oi])o[oi]=fn({...o[oi]});g.options=o;return g})}
  async function upload(gi,oi,file){
    if(!file||!/^image\//.test(file.type)){status('La foto tiene que ser una imagen.');return}
    const g=rawGroups()[gi],o=g?.options?.[oi];if(!o)return;
    const ref=`${engine()?.mediaNamespace?.()||'project/composer/restaurant'}/${g.id||'grupo'}/${o.id||'plato'}-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la foto.');return}
    editOption(gi,oi,x=>({...x,image:{ref}}));
    status('Foto guardada. En la bandeja luce mejor recortada (PNG o WebP con fondo transparente).');
  }
  async function choose(gi,oi){
    const chosen=await picker()?.open?.({kind:'image',title:'Foto del plato en la bandeja'});
    if(chosen)editOption(gi,oi,x=>({...x,image:{ref:chosen.ref}}));
  }
  function show(groupId){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>{
      document.querySelector('#composer')?.scrollIntoView({behavior:'instant',block:'center'});
      if(groupId)setTimeout(()=>engine()?.open?.(groupId),300);
    },160);
  }

  function renderGroups(box){
    const s=norm(),list=rawGroups(),open=new Set([...box.querySelectorAll('details[data-cps-group][open]')].map(d=>d.dataset.cpsGroup));
    box.replaceChildren();
    box.append(el('p','studio-help',list.length
      ?'Cada grupo es un paso del menú. Sus platos salen a los lados y el elegido se sienta en la bandeja. Precio, nombre y ficha vienen de la carta.'
      :'Todavía no hay grupos: el menú no se publica hasta que haya dos grupos, o uno con dos platos.'));
    list.forEach((g,gi)=>{
      const card=el('details','cps-card');card.dataset.cpsGroup=g.id||String(gi);card.open=open.has(card.dataset.cpsGroup);
      const sum=el('summary');sum.append(el('strong','',g.label||`Grupo ${gi+1}`),el('span','cps-badge',`${(g.options||[]).length} platos${g.optional?' · opcional':''}`));
      card.append(sum);
      const lab=el('label','cps-field'),li=el('input');li.value=g.label||'';li.dataset.cpsGroupField=`${gi}:label`;
      li.addEventListener('change',()=>editGroup(gi,x=>({...x,label:li.value})));lab.append(el('span','','Nombre del grupo (sale arriba de sus platos y en el pie de la bandeja)'),li);
      const opt=el('label','cps-field cps-check'),oc=el('input');oc.type='checkbox';oc.checked=g.optional===true;oc.dataset.cpsGroupField=`${gi}:optional`;
      oc.addEventListener('change',()=>editGroup(gi,x=>({...x,optional:oc.checked})));opt.append(oc,document.createTextNode('Opcional (se puede dejar sin plato)'));
      card.append(lab,opt);
      (g.options||[]).forEach((o,oi)=>{
        const row=el('div','cps-option');row.dataset.cpsOption=`${gi}:${oi}`;
        const th=el('img','cps-thumb');th.alt='';
        thumbSrc(M().media(o.image)||M().dishImage(dishes().find(d=>d.id===o.dishId))).then(u=>{th.src=u});
        const sel=dishSelect(o.dishId,v=>editOption(gi,oi,x=>({...x,dishId:v})),{cpsOptionDish:`${gi}:${oi}`});
        const name=el('input');name.value=o.label||'';name.placeholder='Nombre (vacío = el de la carta)';name.dataset.cpsOptionLabel=`${gi}:${oi}`;
        name.addEventListener('change',()=>editOption(gi,oi,x=>({...x,label:name.value})));
        const tools=el('div','cps-tools');
        const up=el('label','upload-btn','Subir foto');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.cpsUpload=`${gi}:${oi}`;
        f.addEventListener('change',()=>upload(gi,oi,f.files?.[0]));up.append(f);
        const lib=button('Media Library');lib.onclick=()=>choose(gi,oi);
        tools.append(up,lib);
        if(o.image){const q=button('Usar la foto del plato','cpsClear',`${gi}:${oi}`);q.onclick=()=>editOption(gi,oi,x=>{delete x.image;return x});tools.append(q)}
        const rm=button('Quitar','cpsOptionRemove',`${gi}:${oi}`);rm.disabled=(g.options||[]).length<=1;
        rm.onclick=()=>editGroup(gi,x=>({...x,options:x.options.filter((_,k)=>k!==oi)}));
        tools.append(rm);
        row.append(th,sel,name,tools);card.append(row);
      });
      const tools=el('div','cps-tools');
      const addO=button('Añadir plato','cpsOptionAdd',String(gi));addO.disabled=(g.options||[]).length>=M().MAX_OPTIONS;
      addO.onclick=()=>editGroup(gi,x=>{const used=new Set((x.options||[]).map(o=>o.dishId));const d=dishes().find(y=>!used.has(y.id))||dishes()[0];
        return {...x,options:[...(x.options||[]),{id:uid('plato'),dishId:d?.id||''}]}});
      const see=button('Ver en la página ↗','cpsShow',g.id||'');see.onclick=()=>show(g.id);
      const mv=(d,t)=>{const b=button(t,'cpsGroupMove',`${gi}:${d}`);b.disabled=gi+d<0||gi+d>=list.length;
        b.onclick=()=>{const l=rawGroups();[l[gi],l[gi+d]]=[l[gi+d],l[gi]];writeGroups(l)};return b};
      const rmG=button('Quitar grupo','cpsGroupRemove',String(gi));rmG.onclick=()=>writeGroups(rawGroups().filter((_,k)=>k!==gi));
      tools.append(addO,see,mv(-1,'↑'),mv(1,'↓'),rmG);card.append(tools);
      box.append(card);
    });
    const addG=button('Añadir grupo','cpsGroupAdd');addG.disabled=list.length>=M().MAX_GROUPS;
    addG.onclick=()=>{const l=rawGroups();const used=new Set(l.flatMap(g=>(g.options||[]).map(o=>o.dishId)));
      const free=dishes().filter(d=>!used.has(d.id)),pool=free.length>=2?free:dishes();
      writeGroups([...l,{id:uid('grupo'),label:`Grupo ${l.length+1}`,options:pool.slice(0,2).map(d=>({id:uid('plato'),dishId:d.id}))}])};
    const r=el('div','cps-tools');r.append(addG);box.append(r);
  }

  /* ---------------------------------------------------------------- platos de la caja */
  const rawItems=()=>Array.isArray(raw().box?.items)?clone(raw().box.items):[];
  const writeItems=l=>set(`${KEY}.box.items`,l);
  const ensureItems=()=>rawItems().length?rawItems():norm().box.items.map(it=>({id:it.id,dishId:it.dishId}));
  function renderItems(box){
    const s=norm();box.replaceChildren();
    box.append(el('p','studio-help',s.box.explicit?'Platos elegidos para la caja.'
      :`Sin platos propios: la caja ofrece los ${s.box.items.length} primeros platos de la carta. Al editar uno, se guardan como platos propios.`));
    s.box.items.forEach((it,i)=>{
      const row=el('div','cps-option');row.dataset.cpsItem=String(i);
      const th=el('img','cps-thumb');th.alt='';thumbSrc(it.image).then(u=>{th.src=u});
      const sel=dishSelect(it.dishId,v=>{const l=ensureItems();l[i]={...l[i],dishId:v};writeItems(l)},{cpsItemDish:String(i)});
      const rm=button('Quitar','cpsItemRemove',String(i));rm.disabled=s.box.items.length<=2;
      rm.onclick=()=>writeItems(ensureItems().filter((_,k)=>k!==i));
      row.append(th,sel,rm);box.append(row);
    });
    const add=button('Añadir plato','cpsItemAdd');add.disabled=s.box.items.length>=M().MAX_ITEMS;
    add.onclick=()=>{const l=ensureItems();const used=new Set(l.map(x=>x.dishId));const d=dishes().find(x=>!used.has(x.id))||dishes()[0];
      writeItems([...l,{id:uid('plato'),dishId:d?.id||''}])};
    const reset=button('Volver a los platos de la carta','cpsItemReset');reset.disabled=!s.box.explicit;reset.onclick=()=>writeItems([]);
    const r=el('div','cps-tools');r.append(add,reset);box.append(r);
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-cps-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.cpsPath);
      if(c.type==='checkbox')c.checked=c.dataset.cpsPath.endsWith('requireFull')?v!==false:!!v;
      else if(Array.isArray(v))c.value=v.join(', ');
      else if(v!==undefined&&v!==null)c.value=v;
    });
    const s=norm();
    panel.dataset.mode=s.mode;
    renderGroups(panel.querySelector('[data-cps-groups]'));
    renderItems(panel.querySelector('[data-cps-items]'));
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel cps-panel');panel.dataset.panel='composer';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 35 · ARMA TU PLATO'),el('h3','','Arma tu plato'),
      el('p','','El cliente compone sobre la carta. En modo menú elige un plato de cada grupo y lo ve sentarse en la bandeja; en modo caja llena una caja de raciones hueco a hueco. Con el Pedido encendido, lo añade todo de una vez.'));
    const s=norm(),L=s.labels,B=s.box,S=s.stage,P=`${KEY}`;
    const g=el('div','cps-globals');
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),
      field('Cómo se compone',{value:s.mode,path:`${P}.mode`,options:[['menu','Menú: un plato de cada grupo en la bandeja'],['box','Caja mixta: llenar los huecos']]}),
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Botón del pedido',{value:L.add,path:`${P}.labels.add`}),
      field('Nombre del total',{value:L.total,path:`${P}.labels.total`}),
      field('Botón de la ficha',{value:L.dish,path:`${P}.labels.dish`}),
      field('Fotos de los platos',{value:S.crop,path:`${P}.stage.crop`,options:[['none','Recortadas (fondo transparente)'],['round','Con fondo: recortar en círculo']]}),
      field('Color de la bandeja',{type:'color',value:S.surface,path:`${P}.stage.surface`}),
      field('Color del borde',{type:'color',value:S.rim,path:`${P}.stage.rim`}));
    /* Surtido de ejemplo: llena la caja (o el menú) con un surtido DEMO de la biblioteca, el mismo
       de su preset. Así la heladería, los bombones o las tapas se prueban desde aquí, sin importar nada. */
    const SURTIDOS=[['','Elige un surtido…'],['DEMO-HELADERIA','Heladería · tarrinas y cucuruchos'],['DEMO-PASTELERIA','Pastelería · bombones, macarons y trufas'],
      ['DEMO-CHOCOLATERIA','Chocolatería · tabletas'],['DEMO-TAPAS','Taberna · caja de tapas']];
    const sample=el('label','cps-field cps-sample');sample.append(el('span','','Surtido de ejemplo (fotos DEMO de la biblioteca)'));
    const pick=el('select');pick.dataset.cpsSample='1';SURTIDOS.forEach(([v,t])=>{const o=el('option','',t);o.value=v;pick.append(o)});
    const sampleNote=el('small','cps-sample-note','');sample.append(pick,sampleNote);
    pick.addEventListener('change',async()=>{
      const id=pick.value;if(!id)return;pick.disabled=true;sampleNote.textContent='Cargando…';
      try{
        const j=await (await fetch(`presets/demo/${id}.json`,{cache:'no-cache'})).json();
        const src=j?.config?.modules?.composer;if(!src)throw new Error('sin composer');
        const now=window.RestaurantStudioConfig.get(KEY)||{};
        window.RestaurantStudioConfig.set(KEY,{...now,...JSON.parse(JSON.stringify(src)),enabled:true});
        sampleNote.textContent=`Cargado: ${pick.selectedOptions[0].textContent}. Puedes cambiar cada pieza abajo.`;
        document.documentElement.dataset.composerSample=id;
      }catch(e){console.error('[composer] surtido',e);sampleNote.textContent='No se pudo cargar el surtido.'}
      finally{pick.disabled=false;pick.value='';render()}
    });
    g.append(sample);
    const menuBox=el('div','cps-mode cps-mode-menu');
    menuBox.append(el('h4','','Grupos del menú'),field('Texto para «sin plato» en un grupo opcional',{value:L.none,path:`${P}.labels.none`}));
    const groups=el('div','cps-list');groups.dataset.cpsGroups='1';menuBox.append(groups);
    const boxBox=el('div','cps-mode cps-mode-box');
    const intp=(a,b)=>v=>Math.max(a,Math.min(b,parseInt(v,10)||a));
    boxBox.append(el('h4','','La caja'),
      field('Huecos de la caja',{type:'number',value:B.size,path:`${P}.box.size`,attrs:{min:'2',max:'12',step:'1'},parse:intp(2,12)}),
      field('Columnas',{type:'number',value:B.columns,path:`${P}.box.columns`,attrs:{min:'2',max:'6',step:'1'},parse:intp(2,6)}),
      field('Forma de los huecos',{value:String(B.cellRatio??1),path:`${P}.box.cellRatio`,parse:Number,
        options:[['1','Cuadrados (bombones, pasteles)'],['1.33','Apaisados 4:3'],['2','Alargados 2:1 (tabletas)'],['0.75','Verticales 3:4 (botellas, vasos)']]}),
      field('Hay que llenarla para pedir',{type:'checkbox',value:B.requireFull,path:`${P}.box.requireFull`}),
      field('Recuento ({n} = dentro, {max} = huecos)',{value:L.count,path:`${P}.labels.count`}),
      field('Aviso mientras falta ({n} = huecos libres)',{value:L.pending,path:`${P}.labels.pending`}),
      field('Botón al azar',{value:L.random,path:`${P}.labels.random`}),
      field('Botón vaciar',{value:L.clear,path:`${P}.labels.clear`}),
      /* VARIANTE 5.10 · caja de regalo */
      el('h4','','Caja de regalo'),
      field('Tamaños a elegir (piezas, separadas por comas; vacío = tamaño fijo)',{value:(B.sizes||[]).join(', '),path:`${P}.box.sizes`,
        parse:v=>String(v).split(/[,;\s]+/).map(x=>parseInt(x,10)).filter(x=>x>=2&&x<=12)}),
      field('Pasos «Envolver» y «Nota» al llenarla',{type:'checkbox',value:B.gift?.enabled,path:`${P}.box.gift.enabled`}),
      field('Letras de la tarjeta (máximo)',{type:'number',value:B.gift?.noteMax,path:`${P}.box.gift.noteMax`,attrs:{min:'20',max:'280',step:'10'},parse:intp(20,280)}),
      field('Texto sobre la tarjeta',{value:L.noteLabel,path:`${P}.labels.noteLabel`}));
    const items=el('div','cps-list');items.dataset.cpsItems='1';boxBox.append(el('h4','','Platos que se pueden meter'),items);
    const note=el('p','studio-help');note.dataset.cpsStatus='1';
    const st=el('style');st.textContent=`
      .cps-panel .cps-globals{display:grid;gap:10px;margin:14px 0}
      .cps-panel .cps-field{display:grid;gap:6px;font-size:12px}
      .cps-panel .cps-check{display:flex;gap:8px;align-items:center}
      .cps-panel .cps-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .cps-panel .cps-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .cps-panel .cps-badge{font-size:10px;opacity:.65}
      .cps-panel .cps-option{display:grid;grid-template-columns:40px minmax(0,1fr);gap:6px 10px;align-items:center;padding:6px 0;border-top:1px solid #2a2926}
      .cps-panel .cps-option>.cps-thumb{grid-row:span 3}
      .cps-panel .cps-thumb{width:40px;height:40px;object-fit:contain;border-radius:8px;background:#1d1c1a}
      .cps-panel .cps-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .cps-panel[data-mode="menu"] .cps-mode-box,.cps-panel[data-mode="box"] .cps-mode-menu{display:none}`;
    panel.append(intro,g,menuBox,boxBox,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Arma tu plato');navButton.type='button';navButton.dataset.panel='composer';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.composerStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.cpsPath||a.dataset.cpsGroupField||a.dataset.cpsOptionLabel))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantComposerStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
