/* CLASS 28 — CARTA SINCRONIZADA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` y sube medios a la Media Library compartida.

   DÓNDE ESCRIBE CADA COSA
     La sección                → modules.syncedCatalog.{enabled,dishIds,eyebrow,title,palette,motion}
     Texto y medios del plato  → dishes.<i>.catalog.{caption,packshot,view}
   La vista admite imagen o vídeo: el tipo sale del fichero subido.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantSyncedCatalogModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantSyncedCatalog;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const KEY='modules.syncedCatalog';
  let panel=null,button=null,built=false;

  const settings=()=>M().normalize(get(KEY));
  const dishes=()=>get('dishes')||[];
  const status=t=>{const n=panel?.querySelector('[data-sc-status]');if(n)n.textContent=t||''};

  function field(label,{type='text',value='',path,rows=0,attrs={},onChange}={}){
    const wrap=el('label',type==='checkbox'?'sc-field sc-check':'sc-field');
    const c=rows?el('textarea'):el('input');
    if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    const write=()=>{const v=type==='checkbox'?c.checked:type==='range'?+c.value:c.value;onChange?onChange(v):set(c.dataset.scPath,v)};
    if(path)c.dataset.scPath=path;
    c.addEventListener(type==='checkbox'||type==='color'||type==='range'?'change':'input',write);
    if(type==='color'||type==='range')c.addEventListener('input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }

  /* ------------------------------------------------------------------ medios */
  async function upload(path,file,key,dish){
    if(!file||!/^(image|video)\//.test(file.type)){status('Selecciona una imagen o un vídeo.');return}
    const ns=engine()?.mediaNamespace?.()||'project/synced-catalog/restaurant';
    const ref=`${ns}/${dish.id}/${key}-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar el archivo.');return}
    const cur=get(path)||{};
    set(path,{...cur,ref,kind:file.type.startsWith('video/')?'video':'image',alt:cur.alt||''});
    status('Guardado en la Media Library y vinculado a este plato.');
  }
  async function choose(path,kind){
    const chosen=await picker()?.open?.({kind,title:'Carta sincronizada'});
    if(!chosen)return;
    const cur=get(path)||{};set(path,{...cur,ref:chosen.ref,kind:chosen.kind||cur.kind});
  }
  function restore(path){const cur={...(get(path)||{})};delete cur.ref;delete cur.kind;set(path,cur);status('Se vuelve a usar el recurso original del plato.')}
  function tools(path,key,dish,{video=false}={}){
    const m=get(path)||{},row=el('div','sc-media-tools');
    const up=el('label','upload-btn',video?'Subir foto o vídeo':'Subir recorte');
    const f=el('input');f.type='file';f.accept=video?'image/*,video/*':'image/*';f.hidden=true;f.dataset.scUpload=`${dish.id}:${key}`;
    f.addEventListener('change',()=>upload(path,f.files?.[0],key,dish));up.append(f);
    const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(path,video?'':'image');
    row.append(up,pick);
    if(m.ref){const r=el('button','','Restaurar original');r.type='button';r.onclick=()=>restore(path);row.append(r,el('code','sc-ref',m.ref))}
    return row;
  }

  /* ------------------------------------------------------------------ render */
  function render(){
    if(!built||!panel)return;
    const s=settings(),all=dishes();
    panel.querySelectorAll('[data-sc-global]').forEach(c=>{
      if(document.activeElement===c)return;
      const k=c.dataset.scGlobal,v=k.split('.').reduce((o,x)=>o?.[x],s);
      if(c.type==='checkbox')c.checked=!!v;else c.value=v;
    });
    const body=panel.querySelector('[data-sc-body]');body.innerHTML='';
    const shown=M().items(all,s).map(x=>x.id);
    const explicit=s.dishIds.length>0;
    all.forEach((d,i)=>{
      const card=el('details','sc-dish-card');card.dataset.scDish=d.id;
      const sum=el('summary');
      const inc=el('input');inc.type='checkbox';inc.dataset.scInclude=d.id;
      inc.checked=explicit?s.dishIds.includes(d.id):shown.includes(d.id);
      inc.addEventListener('click',e=>e.stopPropagation());
      inc.addEventListener('change',()=>{
        const cur=explicit?s.dishIds.slice():shown.slice();
        const next=inc.checked?all.map(x=>x.id).filter(id=>id===d.id||cur.includes(id)):cur.filter(id=>id!==d.id);
        set(`${KEY}.dishIds`,next);
      });
      sum.append(inc,el('strong','',d.name||d.id),el('span','sc-badge',shown.includes(d.id)?`${String(shown.indexOf(d.id)+1).padStart(2,'0')} en la carta`:'fuera'));
      card.append(sum);
      const p=`dishes.${i}.catalog`;
      card.append(field('Texto bajo el nombre',{value:d.catalog?.caption??d.short??'',path:`${p}.caption`,rows:2}),
        el('h5','sc-sub','Recorte (lista)'),tools(`${p}.packshot`,'packshot',d),
        el('h5','sc-sub','Vista del plato (foto o vídeo)'),tools(`${p}.view`,'view',d,{video:true}));
      const jump=el('button','','Ver en la página');jump.type='button';jump.dataset.scJump=d.id;
      jump.onclick=()=>{if(!settings().enabled)set(`${KEY}.enabled`,true);window.RestaurantStudioShell?.close?.();
        setTimeout(()=>{const idx=M().items(dishes(),settings()).findIndex(x=>x.id===d.id);if(idx>=0)engine()?.goTo?.(idx)},260)};
      card.append(jump);
      body.append(card);
    });
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel sc-panel');panel.dataset.panel='synced-catalog';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 28 · CARTA SINCRONIZADA'),el('h3','','Carta sincronizada'),
      el('p','','Dos vistas del mismo plato: la lista de recortes y su foto o vídeo servido. Se mueven a la vez por caminos distintos y comparten una sola selección.'));
    panel.append(intro);
    const g=el('div','sc-globals'),s=settings();
    const add=(w,k)=>{w.querySelector('input,textarea').dataset.scGlobal=k;g.append(w)};
    add(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),'enabled');
    add(field('Antetítulo',{value:s.eyebrow,path:`${KEY}.eyebrow`}),'eyebrow');
    add(field('Titular',{value:s.title,path:`${KEY}.title`}),'title');
    add(field('Fondo',{type:'color',value:s.palette.bg,path:`${KEY}.palette.bg`}),'palette.bg');
    add(field('Texto',{type:'color',value:s.palette.ink,path:`${KEY}.palette.ink`}),'palette.ink');
    add(field('Acento',{type:'color',value:s.palette.accent,path:`${KEY}.palette.accent`}),'palette.accent');
    add(field('Retardo de la vista (0 = a la vez · 0,8 = espera y cruza)',{type:'range',value:s.motion.lag,path:`${KEY}.motion.lag`,attrs:{min:'0',max:'0.8',step:'0.02'}}),'motion.lag');
    add(field('Desenfoque de movimiento',{type:'checkbox',value:s.motion.blur,path:`${KEY}.motion.blur`}),'motion.blur');
    panel.append(g,el('h4','sc-subtitle','Platos · orden y medios'));
    const body=el('div','sc-body-edit');body.dataset.scBody='1';panel.append(body);
    const note=el('p','studio-help');note.dataset.scStatus='1';panel.append(note);
    const st=el('style');st.textContent=`
      .sc-panel .sc-globals{display:grid;gap:10px;margin:14px 0}
      .sc-panel .sc-field{display:grid;gap:6px;font-size:12px}
      .sc-panel .sc-check{display:flex;gap:8px;align-items:center}
      .sc-panel .sc-dish-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .sc-panel .sc-dish-card summary{display:flex;gap:10px;align-items:center;cursor:pointer}
      .sc-panel .sc-badge{margin-left:auto;font-size:10px;opacity:.65}
      .sc-panel .sc-media-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .sc-panel .sc-ref{font-size:10px;opacity:.7;word-break:break-all}
      .sc-panel .sc-sub{margin:6px 0 0;font-size:10px;letter-spacing:.12em;text-transform:uppercase;opacity:.7}`;
    panel.append(st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Carta sincronizada');button.type='button';button.dataset.panel='synced-catalog';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.syncedCatalogStudio='ready';
    return true;
  }

  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.scPath||a.dataset.scGlobal))return;   // no pisar lo que se escribe
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantSyncedCatalogStudio=Object.freeze({open(){install();button?.click()},render});
})();
