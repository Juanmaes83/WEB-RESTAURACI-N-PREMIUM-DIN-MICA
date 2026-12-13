/* CLASS 37 — LUPA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.loupe`) y sube fotos a la Media
   Library compartida (`project/loupe/<marca>/…`).

   Lo propio de este motor:
     · LA LUPA: aumento, tamaño, color del aro y texto grabado;
     · LOS PLATOS: cada uno con su foto (o la de la carta) y, si la hay, la misma foto en
       alta para la lente; el panel dice el aumento REAL que permite cada foto;
     · LO QUE LLEVA: cada elemento con nombre, descripción, rasgos y su sitio en la foto.
       Para colocarlo: «Ver en la página», mover la lupa hasta él y volver para pulsar
       «Usar la posición de la lupa»; o ajustarlo con los deslizadores.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantLoupeModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantLoupe;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.loupe';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const uid=p=>`${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;
  const pct=v=>Math.round(Number(v)*1000)/10;
  const frac=v=>Math.round(Number(v)*10)/1000;
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-lps-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const norm=()=>M().normalize(raw(),dishes());
  const ns=()=>engine()?.mediaNamespace?.()||'project/loupe/restaurant';

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null}={}){
    const wrap=el('label',type==='checkbox'?'lps-field lps-check':'lps-field');
    const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.lpsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='color'?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  async function urlOf(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  const size=u=>new Promise(res=>{if(!u)return res(null);const im=new Image();im.onload=()=>res({w:im.naturalWidth,h:im.naturalHeight});im.onerror=()=>res(null);im.src=u});
  async function save(file,ref){
    if(!file||!/^image\//.test(file.type)){status('Tiene que ser una imagen.');return false}
    status('Guardando en la Media Library…');
    try{await media().save(ref,file);return true}catch(e){console.error(e);status('No se pudo guardar la foto.');return false}
  }
  /* lleva a la página, al plato `itemId` y, si se pide, la lupa al elemento `zoneId` */
  function show(itemId,zoneId=''){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>{
      document.querySelector('#loupe')?.scrollIntoView({behavior:'instant',block:'start'});
      const k=norm().items.findIndex(it=>it.id===itemId);
      Promise.resolve(k>=0?engine()?.select?.(k):null).then(()=>{if(zoneId)setTimeout(()=>engine()?.go?.(zoneId),120)});
    },160);
  }

  /* ---------------------------------------------------------------- los platos */
  const rawItems=()=>Array.isArray(raw().items)?clone(raw().items):[];
  const writeItems=l=>set(`${KEY}.items`,l);
  function editItem(i,fn){const l=rawItems();if(!l[i])return;l[i]=fn(clone(l[i]));writeItems(l)}
  function editZone(i,k,fn){editItem(i,it=>{const z=Array.isArray(it.zones)?it.zones:[];if(!z[k])return it;z[k]=fn({...z[k]});return {...it,zones:z}})}

  /* el aumento real que da una foto a un ancho de pantalla dado */
  async function resolutionNote(node,it,n){
    const want=norm().lens.zoom;
    const u=await urlOf(M().media(it.hires)||M().media(it.image)||n?.image);
    const s=await size(u);if(!node.isConnected)return;
    if(!s){node.textContent='';return}
    const shown=engine()?.state?.()?.zoom?.shown?.w||600;
    const z=M().zoomFor(want,s.w,shown);
    node.textContent=`${it.hires?'Foto en alta':'Foto'}: ${s.w}×${s.h} px. A ${Math.round(shown)} px de ancho, la lupa aumenta ×${z.effective.toFixed(1).replace('.',',')}`+
      (z.limited?` (pides ×${String(want).replace('.',',')}: para llegar, sube la misma foto en alta, de unos ${Math.ceil(want*shown/100)*100} px de ancho).`:'.');
    node.dataset.lpsLimited=z.limited?'1':'';
  }

  /* las notas de resolución, al día aunque el panel no se repinte (se está escribiendo en él) */
  function notes(){
    const s=norm(),list=rawItems();
    panel?.querySelectorAll('[data-lps-res]').forEach(n=>{const it=list[+n.dataset.lpsRes];if(it)resolutionNote(n,it,s.items.find(x=>x.id===it.id))});
  }
  function renderItems(box){
    const s=norm(),list=rawItems(),open=new Set([...box.querySelectorAll('details[data-lps-item][open]')].map(d=>d.dataset.lpsItem));
    box.replaceChildren();
    box.append(el('p','studio-help','Cada plato es una pestaña. La lupa sólo se publica con al menos un plato que tenga foto y un elemento señalado.'));
    list.forEach((it,i)=>{
      const n=s.items.find(x=>x.id===it.id);
      const card=el('details','lps-card');card.dataset.lpsItem=it.id||String(i);card.open=open.has(card.dataset.lpsItem);
      const dishName=dishes().find(d=>d.id===it.dishId)?.name||'';
      const sum=el('summary');sum.append(el('strong','',it.label||dishName||`Plato ${i+1}`),
        el('span','lps-badge',n?`${n.zones.length} elementos`:'sin publicar: falta foto o elementos'));
      card.append(sum);
      /* nombre y plato de la carta */
      const lab=el('label','lps-field'),li=el('input');li.value=it.label||'';li.placeholder=dishName||'Nombre';li.dataset.lpsItemField=`${i}:label`;
      li.addEventListener('change',()=>editItem(i,x=>({...x,label:li.value})));lab.append(el('span','','Nombre (vacío = el de la carta)'),li);
      const dl=el('label','lps-field'),ds=el('select');ds.dataset.lpsItemField=`${i}:dishId`;
      [['','— Ninguno —'],...dishes().map(d=>[d.id,d.name||d.id])].forEach(([v,t])=>{const o=el('option','',t);o.value=v;ds.append(o)});
      ds.value=dishes().some(d=>d.id===it.dishId)?it.dishId:'';
      ds.addEventListener('change',()=>editItem(i,x=>({...x,dishId:ds.value})));
      dl.append(el('span','','Plato de la carta (enlaza a su ficha y presta su foto)'),ds);
      card.append(lab,dl);
      /* foto y foto en alta */
      const photos=el('div','lps-photos');
      [['image','Foto del plato','Foto'],['hires','La misma foto en alta (sólo para la lente)','Alta']].forEach(([k,title,short])=>{
        const row=el('div','lps-tools'),th=el('img','lps-thumb');th.alt='';
        urlOf(M().media(it[k])||(k==='image'?n?.image:null)).then(u=>{th.src=u;th.hidden=!u});
        const up=el('label','upload-btn',`Subir ${short.toLowerCase()}`);const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.lpsUpload=`${i}:${k}`;
        f.addEventListener('change',async()=>{const ref=`${ns()}/${it.id||'plato'}-${k}-${Date.now().toString(36)}`;
          if(await save(f.files?.[0],ref)){editItem(i,x=>({...x,[k]:{ref}}));status(k==='hires'?'Foto en alta guardada: sólo se descarga cuando la sección se acerca.':'Foto guardada. Coloca ahora sus elementos.')}});
        up.append(f);
        const lib=button('Media Library');lib.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title});if(c)editItem(i,x=>({...x,[k]:{ref:c.ref}}))};
        row.append(th,el('span','lps-label',title),up,lib);
        if(it[k]){const q=button(k==='image'?'Usar la de la carta':'Quitar','lpsClear',`${i}:${k}`);q.onclick=()=>editItem(i,x=>{delete x[k];return x});row.append(q)}
        photos.append(row);
      });
      const note=el('p','studio-help lps-res');note.dataset.lpsRes=String(i);resolutionNote(note,it,n);
      photos.append(note);card.append(photos);
      /* los elementos */
      const zs=el('div','lps-zones');zs.append(el('h5','','Lo que lleva (cada elemento, en la lista y sobre la foto)'));
      (Array.isArray(it.zones)?it.zones:[]).forEach((z,k)=>zs.append(zoneRow(i,k,z,it)));
      const addZ=button('Añadir elemento','lpsZoneAdd',String(i));addZ.disabled=(it.zones||[]).length>=M().MAX_ZONES;
      addZ.onclick=()=>{const p=lensHere(it.id);editItem(i,x=>({...x,zones:[...(x.zones||[]),{id:uid('elemento'),label:`Elemento ${(x.zones||[]).length+1}`,x:p?.fx??.5,y:p?.fy??.5,r:.07}]}))};
      const zt=el('div','lps-tools');zt.append(addZ);zs.append(zt);card.append(zs);
      /* herramientas del plato */
      const tools=el('div','lps-tools');
      const see=button('Ver en la página ↗','lpsShow',it.id||'');see.onclick=()=>show(it.id);
      const mv=(d,t)=>{const b=button(t,'lpsItemMove',`${i}:${d}`);b.disabled=i+d<0||i+d>=list.length;
        b.onclick=()=>{const l=rawItems();[l[i],l[i+d]]=[l[i+d],l[i]];writeItems(l)};return b};
      const rm=button('Quitar plato','lpsItemRemove',String(i));rm.onclick=()=>writeItems(rawItems().filter((_,k)=>k!==i));
      tools.append(see,mv(-1,'↑'),mv(1,'↓'),rm);card.append(tools);
      box.append(card);
    });
    const add=button('Añadir plato','lpsItemAdd');add.disabled=list.length>=M().MAX_ITEMS;
    add.onclick=()=>writeItems([...rawItems(),{id:uid('plato'),dishId:dishes()[0]?.id||'',zones:[]}]);
    const r=el('div','lps-tools');r.append(add);box.append(r);
  }
  /* dónde está la lupa ahora, si está sobre este plato */
  function lensHere(itemId){const st=engine()?.state?.();return st?.mounted&&st.active===itemId?st.lens:null}
  function zoneRow(i,k,z,it){
    const row=el('div','lps-zone');row.dataset.lpsZone=`${i}:${k}`;
    const inp=(key,label,{rows=0}={})=>{const w=el('label','lps-field'),c=rows?el('textarea'):el('input');if(rows)c.rows=rows;
      c.value=key==='tags'?(Array.isArray(z.tags)?z.tags.join(', '):(z.tags||'')):(z[key]??'');c.dataset.lpsZoneField=`${i}:${k}:${key}`;
      c.addEventListener('change',()=>editZone(i,k,x=>({...x,[key]:key==='tags'?M().tags(c.value):c.value})));w.append(el('span','',label),c);return w};
    row.append(inp('label','Nombre'),inp('text','Descripción (una o dos líneas)',{rows:2}),inp('tags','Rasgos (separados por comas, hasta 4)'));
    const grid=el('div','lps-grid');
    [['x','Horizontal %',0,100],['y','Vertical %',0,100],['r','Radio %',2,30]].forEach(([key,t,a,b])=>{
      const w=el('label','lps-field'),c=el('input');c.type='range';c.min=String(a);c.max=String(b);c.step='0.5';
      c.value=String(pct(z[key]??(key==='r'?.07:.5)));c.dataset.lpsZoneField=`${i}:${k}:${key}`;
      c.addEventListener('change',()=>editZone(i,k,x=>({...x,[key]:frac(c.value)})));
      w.append(el('span','',t),c);grid.append(w);
    });
    row.append(grid);
    const tools=el('div','lps-tools');
    const see=button('Ver en la página ↗','lpsZoneShow',`${i}:${k}`);see.onclick=()=>show(it.id,z.id);
    const here=button('Usar la posición de la lupa','lpsZoneHere',`${i}:${k}`);
    here.onclick=()=>{const p=lensHere(it.id);
      if(!p){status(engine()?.state?.()?.mounted?'La lupa está sobre otro plato: abre este con «Ver en la página».':'Publica la sección y mueve la lupa en la página hasta el elemento.');return}
      editZone(i,k,x=>({...x,x:Math.round(p.fx*1000)/1000,y:Math.round(p.fy*1000)/1000}));status(`«${z.label}» colocado donde estaba la lupa.`)};
    const mv=(d,t)=>{const b=button(t,'lpsZoneMove',`${i}:${k}:${d}`);b.disabled=k+d<0||k+d>=(it.zones||[]).length;
      b.onclick=()=>editItem(i,x=>{const l=[...(x.zones||[])];[l[k],l[k+d]]=[l[k+d],l[k]];return {...x,zones:l}});return b};
    const rm=button('Quitar','lpsZoneRemove',`${i}:${k}`);rm.onclick=()=>editItem(i,x=>({...x,zones:(x.zones||[]).filter((_,j)=>j!==k)}));
    tools.append(see,here,mv(-1,'↑'),mv(1,'↓'),rm);row.append(tools);
    return row;
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-lps-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.lpsPath);
      if(c.type==='checkbox')c.checked=!!v;
      else if(c.dataset.lpsPct){const d=norm().lens.size;c.value=pct(v??d)}
      else if(v!==undefined&&v!==null)c.value=v;
    });
    renderItems(panel.querySelector('[data-lps-items]'));
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel lps-panel');panel.dataset.panel='loupe';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 37 · LUPA'),el('h3','','Lupa'),
      el('p','','Una lupa sobre la foto del plato y, al lado, la lista de lo que lleva. El cliente pasea la lupa y la lista le dice qué está mirando; o pulsa un elemento y la lupa va a buscarlo.'));
    const s=norm(),P=KEY;
    const g=el('div','lps-globals');
    const sizeField=field('Tamaño de la lupa (% del lado corto de la foto)',{type:'range',value:pct(s.lens.size),path:`${P}.lens.size`,
      attrs:{min:'18',max:'60',step:'1'},parse:v=>frac(v)});
    sizeField.querySelector('input').dataset.lpsPct='1';
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Aviso con ratón',{value:s.hint.pointer,path:`${P}.hint.pointer`}),
      field('Aviso en móvil',{value:s.hint.touch,path:`${P}.hint.touch`}),
      field('Título de la lista',{value:s.labels.list,path:`${P}.labels.list`}),
      field('Enlace a la ficha',{value:s.labels.dish,path:`${P}.labels.dish`}),
      field('Texto cuando la lupa no ha tocado nada',{value:s.labels.empty,path:`${P}.labels.empty`}),
      field('Aumento (×1,5 a ×4; nunca más del que tenga la foto)',{type:'number',value:s.lens.zoom,path:`${P}.lens.zoom`,
        attrs:{min:'1.5',max:'4',step:'0.1'},parse:v=>Math.max(1.5,Math.min(4,Number(v)||2.4))}),
      sizeField,
      field('Color del aro',{type:'color',value:s.lens.rim,path:`${P}.lens.rim`}),
      field('Grabado del aro (vacío = el nombre del restaurante)',{value:s.lens.engraving,path:`${P}.lens.engraving`}));
    const items=el('div','lps-list');items.dataset.lpsItems='1';
    const note=el('p','studio-help');note.dataset.lpsStatus='1';
    const st=el('style');st.textContent=`
      .lps-panel .lps-globals{display:grid;gap:10px;margin:14px 0}
      .lps-panel .lps-field{display:grid;gap:6px;font-size:12px}
      .lps-panel .lps-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .lps-panel .lps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px 12px;align-items:end}
      .lps-panel .lps-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .lps-panel .lps-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .lps-panel .lps-badge{font-size:10px;opacity:.65}
      .lps-panel .lps-photos{display:grid;gap:6px}
      .lps-panel .lps-label{font-size:11px;opacity:.75}
      .lps-panel .lps-res[data-lps-limited="1"]{color:#8a5a0b}
      .lps-panel .lps-zones{display:grid;gap:8px}
      .lps-panel .lps-zones h5{margin:6px 0 0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
      .lps-panel .lps-zone{border:1px solid #2a2926;border-radius:10px;padding:8px 10px;display:grid;gap:8px}
      .lps-panel .lps-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .lps-panel .lps-thumb{width:44px;height:44px;object-fit:cover;border-radius:6px;background:#1d1c1a}`;
    panel.append(intro,g,el('h4','','Los platos'),items,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Lupa');navButton.type='button';navButton.dataset.panel='loupe';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.loupeStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.lpsPath||a.dataset.lpsItemField||a.dataset.lpsZoneField)){notes();return}
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantLoupeStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
