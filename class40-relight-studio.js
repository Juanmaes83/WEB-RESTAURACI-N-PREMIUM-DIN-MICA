/* CLASS 40 — LUZ RASANTE · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.relight`) y sube fotos y mapas a la
   Media Library compartida (`project/relight/<marca>/…`).

   Lo propio de este motor (los ajustes del «taller de luz» de la referencia):
     · LA LUZ: a qué sigue (cursor y scroll, sólo cursor, sólo scroll), de dónde viene al
       empezar, lo cálida que es, cuánto relieve, brillo, aspereza, luz ambiente y sombra;
     · LOS PLATOS: cada uno con su plato de la carta, su foto cenital (recorte con fondo
       transparente) y su mapa de normales (OpenGL, misma toma y encuadre); casilla de
       «relieve de demostración»; «Ver en Luz rasante» cierra el Studio y lo enseña.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantRelightModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantRelight;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.relight';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const uid=p=>`${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-lrs-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const norm=()=>M().normalize(raw(),dishes());
  const ns=()=>engine()?.mediaNamespace?.()||'project/relight/restaurant';

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null}={}){
    const wrap=el('label',type==='checkbox'?'lrs-field lrs-check':'lrs-field');
    const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.lrsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='number'||type==='range'?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  /* deslizador con su cifra al lado */
  function slider(label,path,value,min,max,step){
    const w=field(label,{type:'range',value,path,attrs:{min:String(min),max:String(max),step:String(step)},parse:Number});
    const c=w.querySelector('input'),out=el('output','lrs-out',String(value));
    c.addEventListener('input',()=>{out.textContent=c.value});w.append(out);w.paint=()=>{out.textContent=c.value};
    return w;
  }
  async function urlOf(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  async function save(file,ref){
    if(!file||!/^image\//.test(file.type)){status('Tiene que ser una imagen.');return false}
    status('Guardando en la Media Library…');
    try{await media().save(ref,file);return true}catch(e){console.error(e);status('No se pudo guardar la imagen.');return false}
  }
  function show(itemId){
    window.RestaurantStudioShell?.close?.();
    const t0=performance.now();
    const go=()=>{
      if(document.body.classList.contains('studio-open')&&performance.now()-t0<3000)return setTimeout(go,60);
      setTimeout(()=>{
        if(!engine()?.state?.()?.mounted){document.querySelector('#relight')?.scrollIntoView({behavior:'instant',block:'start'});return}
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
    const s=norm(),list=rawItems(),open=new Set([...box.querySelectorAll('details[data-lrs-item][open]')].map(d=>d.dataset.lrsItem));
    box.replaceChildren();
    if(!list.length){
      box.append(el('p','studio-help',`Sin lista propia se usan los ${s.items.length} platos de la carta con su foto, SIN mapa de relieve (luz aproximada). Personalízalos para subir el recorte cenital y el mapa de cada uno.`));
      const own=button('Personalizar los platos','lrsOwn');
      own.onclick=()=>writeItems(s.items.map(it=>({id:it.id,dishId:it.dishId})));
      const r=el('div','lrs-tools');r.append(own);box.append(r);
      return;
    }
    list.forEach((it,i)=>{
      const n=s.items.find(x=>x.id===(it.id||it.dishId));
      const key=it.id||it.dishId||String(i);
      const card=el('details','lrs-card');card.dataset.lrsItem=key;card.open=open.has(key);
      const dish=dishes().find(d=>d.id===it.dishId);
      const sum=el('summary');const th=el('img','lrs-thumb');th.alt='';urlOf(M().media(it.image)||M().media(dish?.image)).then(u=>{th.src=u;th.hidden=!u});
      sum.append(th,el('strong','',it.name||dish?.name||`Plato ${i+1}`),
        el('span','lrs-badge',n?[it.normal?'con mapa de relieve':'sin mapa: luz aproximada',n.demo?'demo':''].filter(Boolean).join(' · '):'sin publicar: falta foto o nombre'));
      card.append(sum);
      const dl=el('label','lrs-field'),ds=el('select');ds.dataset.lrsItemField=`${i}:dishId`;
      [['','— Ninguno —'],...dishes().map(d=>[d.id,d.name||d.id])].forEach(([v,t])=>{const o=el('option','',t);o.value=v;ds.append(o)});
      ds.value=dishes().some(d=>d.id===it.dishId)?it.dishId:'';
      ds.addEventListener('change',()=>editItem(i,x=>({...x,dishId:ds.value})));
      dl.append(el('span','','Plato de la carta (presta nombre, texto, precio y su ficha)'),ds);
      card.append(dl);
      const photos=el('div','lrs-photos');
      [['image','Foto cenital (recorte con fondo transparente)','foto'],['normal','Mapa de normales (OpenGL, misma toma)','mapa']].forEach(([k,title,short])=>{
        const row=el('div','lrs-tools'),pv=el('img','lrs-thumb');pv.alt='';
        urlOf(M().media(it[k])||(k==='image'?M().media(dish?.image):null)).then(u=>{pv.src=u;pv.hidden=!u});
        const up=el('label','upload-btn',`Subir ${short}`);const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.lrsUpload=`${i}:${k}`;
        f.addEventListener('change',async()=>{const ref=`${ns()}/${it.id||it.dishId||'plato'}-${k}-${Date.now().toString(36)}`;
          if(await save(f.files?.[0],ref)){editItem(i,x=>({...x,[k]:{ref}}));status(k==='normal'?'Mapa guardado.':'Foto guardada.')}});
        up.append(f);
        const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title});if(c)editItem(i,x=>({...x,[k]:{ref:c.ref}}))};
        row.append(pv,el('span','lrs-label',title),up,libb);
        if(it[k]){const q=button(k==='image'?'Usar la de la carta':'Quitar','lrsClear',`${i}:${k}`);q.onclick=()=>editItem(i,x=>{delete x[k];return x});row.append(q)}
        photos.append(row);
      });
      photos.append(el('p','studio-help','El mapa tiene que ser de la MISMA toma y encuadre que la foto (cada contorno en su sitio). Sin mapa, el plato se ve con una luz aproximada, sin relieve.'));
      card.append(photos);
      const demo=el('label','lrs-check'),dc=el('input');dc.type='checkbox';dc.checked=it.demo!==false;dc.dataset.lrsDemo=String(i);
      dc.addEventListener('change',()=>editItem(i,x=>({...x,demo:dc.checked})));
      demo.append(dc,document.createTextNode('Relieve de demostración (se avisa en la web)'));card.append(demo);
      const tools=el('div','lrs-tools');
      const see=button('Ver en Luz rasante ↗','lrsShow',key);see.onclick=()=>show(n?.id||key);
      const mv=(d,t)=>{const b=button(t,'lrsItemMove',`${i}:${d}`);b.disabled=i+d<0||i+d>=list.length;
        b.onclick=()=>{const l=rawItems();[l[i],l[i+d]]=[l[i+d],l[i]];writeItems(l)};return b};
      const rm=button('Quitar plato','lrsItemRemove',String(i));rm.onclick=()=>writeItems(rawItems().filter((_,k)=>k!==i));
      tools.append(see,mv(-1,'↑'),mv(1,'↓'),rm);card.append(tools);
      box.append(card);
    });
    const add=button('Añadir plato','lrsItemAdd');add.disabled=list.length>=M().MAX_ITEMS;
    add.onclick=()=>{const used=new Set(rawItems().map(x=>x.dishId));const d=dishes().find(x=>!used.has(x.id))||dishes()[0];
      writeItems([...rawItems(),{id:uid('plato'),dishId:d?.id||''}])};
    const r=el('div','lrs-tools');r.append(add);box.append(r);
  }
  function renderStart(){
    const sel=panel?.querySelector('[data-lrs-start]');if(!sel)return;
    const s=norm();sel.replaceChildren();
    s.items.forEach(it=>{const o=el('option','',it.name);o.value=it.id;sel.append(o)});
    sel.value=s.start;sel.disabled=!s.items.length;
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-lrs-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.lrsPath);
      if(c.type==='checkbox')c.checked=!!v;
      else if(v!==undefined&&v!==null)c.value=v;
      else if(c.type==='range'){const d=c.dataset.lrsPath.split('.').slice(2).reduce((o,k)=>o?.[k],M().DEFAULTS);if(d!==undefined)c.value=d}
      c.closest('.lrs-field')?.paint?.();
    });
    const f=panel.querySelector('[data-lrs-follow]');if(f&&document.activeElement!==f)f.value=norm().follow;
    renderStart();
    renderItems(panel.querySelector('[data-lrs-items]'));
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel lrs-panel');panel.dataset.panel='relight';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 40 · LUZ RASANTE · EXPERIMENTAL'),el('h3','','Luz rasante'),
      el('p','','La foto cenital de cada plato, reiluminada con su mapa de normales: la luz sigue al cursor, al dedo, al teclado o al scroll, y el relieve aparece. Sin WebGL o sin mapa, una luz aproximada.'));
    const s=norm(),P=KEY;
    const g=el('div','lrs-globals');
    const follow=el('label','lrs-field'),fs=el('select');fs.dataset.lrsFollow='1';
    [['both','Cursor y scroll'],['pointer','Sólo cursor y dedo'],['scroll','Sólo scroll']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;fs.append(o)});
    fs.value=s.follow;fs.addEventListener('change',()=>set(`${P}.follow`,fs.value));
    follow.append(el('span','','La luz sigue a'),fs);
    const start=el('label','lrs-field'),ss=el('select');ss.dataset.lrsStart='1';ss.addEventListener('change',()=>set(`${P}.start`,ss.value));
    start.append(el('span','','Plato al abrir'),ss);
    const sliders=el('div','lrs-sliders');
    sliders.append(
      slider('Relieve','modules.relight.relief',s.relief,0,2.5,.05),
      slider('Brillo','modules.relight.sheen',s.sheen,0,1,.01),
      slider('Aspereza','modules.relight.roughness',s.roughness,.05,1,.01),
      slider('Luz ambiente','modules.relight.ambient',s.ambient,0,.9,.01),
      slider('Sombra del plato','modules.relight.shadow',s.shadow,0,1,.01),
      slider('Calidez de la luz','modules.relight.light.warmth',s.light.warmth,0,1,.01),
      slider('Luz inicial · horizontal (−1 izquierda, 1 derecha)','modules.relight.light.x',Number(get(`${P}.light.x`)??M().DEFAULTS.light.x),-1,1,.05),
      slider('Luz inicial · vertical (−1 abajo, 1 arriba)','modules.relight.light.y',Number(get(`${P}.light.y`)??M().DEFAULTS.light.y),-1,1,.05),
      slider('Luz inicial · altura (baja = rasante)','modules.relight.light.z',Number(get(`${P}.light.z`)??M().DEFAULTS.light.z),.05,1,.05));
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Aviso con ratón',{value:s.hint.pointer,path:`${P}.hint.pointer`}),
      field('Aviso en móvil',{value:s.hint.touch,path:`${P}.hint.touch`}),
      field('Botón para comparar',{value:s.labels.flat,path:`${P}.labels.flat`}),
      field('Aviso de relieve de demostración',{value:s.labels.demo,path:`${P}.labels.demo`}),
      follow,start,sliders);
    const items=el('div','lrs-list');items.dataset.lrsItems='1';
    const note=el('p','studio-help');note.dataset.lrsStatus='1';
    const st=el('style');st.textContent=`
      .lrs-panel .lrs-globals{display:grid;gap:10px;margin:14px 0}
      .lrs-panel .lrs-field{display:grid;gap:6px;font-size:12px;position:relative}
      .lrs-panel .lrs-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .lrs-panel .lrs-sliders{display:grid;gap:8px}
      .lrs-panel .lrs-out{position:absolute;right:0;top:0;font-size:11px;opacity:.7;font-variant-numeric:tabular-nums}
      .lrs-panel .lrs-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .lrs-panel .lrs-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .lrs-panel .lrs-badge{font-size:10px;opacity:.65}
      .lrs-panel .lrs-photos{display:grid;gap:6px}
      .lrs-panel .lrs-label{font-size:11px;opacity:.75}
      .lrs-panel .lrs-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .lrs-panel .lrs-thumb{width:40px;height:40px;object-fit:contain;border-radius:6px;background:#1d1c1a}`;
    panel.append(intro,g,el('h4','','Los platos'),items,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Luz');navButton.type='button';navButton.dataset.panel='relight';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.relightStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.lrsPath||a.dataset.lrsItemField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantRelightStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
