/* CLASS 29 — CAMBIO DE SUPERFICIE · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `surfaceSwap`) y sube etiquetas a la
   Media Library compartida. La etiqueta se sube PLANA (una vuelta completa, frente en
   el centro): el motor la enrolla, así que no hace falta Blender para cambiarla.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantSurfaceSwapModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantSurfaceSwap;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const KEY='modules.surfaceSwap';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  /* objetos que trae el proyecto: render + geometría de su cámara (render-object.py) */
  const OBJECTS=[['tub','Tarrina'],['tin','Lata']];
  let panel=null,button=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-ss-status]');if(n)n.textContent=t||''};
  const items=()=>get(`${KEY}.items`)||[];

  function field(label,{type='text',value='',path,rows=0,attrs={}}={}){
    const wrap=el('label',type==='checkbox'?'ss-field ss-check':'ss-field');
    const c=rows?el('textarea'):el('input');
    if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.ssPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:type==='range'?+c.value:c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='range'?'change':'input',write);
    if(type==='color')c.addEventListener('input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }

  async function upload(i,file){
    if(!file||!/^image\//.test(file.type)){status('La etiqueta tiene que ser una imagen.');return}
    const it=items()[i];if(!it)return;
    const ref=`${engine()?.mediaNamespace?.()||'project/surface-swap/restaurant'}/${it.id}/label-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la etiqueta.');return}
    set(`${KEY}.items.${i}.label`,{...(it.label||{}),ref});
    status('Etiqueta guardada en la Media Library y aplicada a este producto.');
  }
  async function choose(i){
    const chosen=await picker()?.open?.({kind:'image',title:'Etiqueta'});
    if(chosen)set(`${KEY}.items.${i}.label`,{...(items()[i]?.label||{}),ref:chosen.ref});
  }
  async function pickObject(kind){
    try{
      const g=await (await fetch(`assets/surface-swap/objects/${kind}.json`)).json();
      delete g.kind;delete g.labelAspect;
      set(`${KEY}.object`,{image:{src:`assets/surface-swap/objects/${kind}.webp`},geometry:g});
    }catch(e){console.error(e);status('No se pudo cargar el objeto.')}
  }

  function render(){
    if(!built||!panel)return;
    const s=M().normalize(get(KEY));
    panel.querySelectorAll('[data-ss-path]').forEach(c=>{
      if(document.activeElement===c||!c.closest('[data-ss-globals]'))return;
      const v=get(c.dataset.ssPath);
      if(c.type==='checkbox')c.checked=c.dataset.ssPath.endsWith('seam')?v!==false:!!v;else if(v!==undefined)c.value=v;
    });
    const sel=panel.querySelector('[data-ss-object]');
    if(sel)sel.value=/tin\.webp$/.test(s.object.image?.src||'')?'tin':'tub';
    const body=panel.querySelector('[data-ss-body]');body.innerHTML='';
    items().forEach((it,i)=>{
      const card=el('details','ss-card');card.dataset.ssItem=it.id;
      const sum=el('summary');sum.append(el('strong','',it.name||it.id),el('span','ss-badge',String(i+1).padStart(2,'0')));
      card.append(sum,
        field('Nombre',{value:it.name,path:`${KEY}.items.${i}.name`}),
        field('Texto',{value:it.note,path:`${KEY}.items.${i}.note`,rows:2}),
        field('Fondo',{type:'color',value:it.bg,path:`${KEY}.items.${i}.bg`}),
        field('Texto (color)',{type:'color',value:it.ink,path:`${KEY}.items.${i}.ink`}));
      const row=el('div','ss-tools');
      const up=el('label','upload-btn','Subir etiqueta plana');
      const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.ssUpload=it.id;
      f.addEventListener('change',()=>upload(i,f.files?.[0]));up.append(f);
      const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(i);
      row.append(up,pick);
      if(it.label?.ref){
        const r=el('button','','Restaurar original');r.type='button';
        r.onclick=()=>{const l={...it.label};delete l.ref;set(`${KEY}.items.${i}.label`,l)};
        row.append(r,el('code','ss-ref',it.label.ref));
      }
      const rm=el('button','','Quitar');rm.type='button';rm.dataset.ssRemove=it.id;rm.disabled=items().length<=2;
      rm.onclick=()=>set(`${KEY}.items`,items().filter((_,k)=>k!==i));
      row.append(rm);card.append(row);body.append(card);
    });
    const add=el('button','','Añadir producto (copia del último)');add.type='button';add.dataset.ssAdd='1';
    add.onclick=()=>{const l=items(),c=JSON.parse(JSON.stringify(l[l.length-1]||{}));c.id=`producto-${Date.now().toString(36)}`;c.name=`${c.name||'Producto'} (copia)`;set(`${KEY}.items`,[...l,c])};
    body.append(add);
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel ss-panel');panel.dataset.panel='surface-swap';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 29 · CAMBIO DE SUPERFICIE'),el('h3','','Cambio de superficie'),
      el('p','','Un mismo envase, quieto; su etiqueta gira y el acabado nuevo entra por una costura vertical. Sube la etiqueta plana: el motor la enrolla.'));
    const g=el('div','ss-globals');g.dataset.ssGlobals='1';
    const s=M().normalize(get(KEY));
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${KEY}.eyebrow`}),
      field('Titular',{value:s.title,path:`${KEY}.title`}),
      field('Vueltas por cambio (0 = sólo costura)',{type:'range',value:s.motion.turns,path:`${KEY}.motion.turns`,attrs:{min:'0',max:'2',step:'0.5'}}),
      field('Costura visible',{type:'checkbox',value:s.motion.seam,path:`${KEY}.motion.seam`}));
    const ow=el('label','ss-field');ow.append(el('span','','Objeto'));
    const sel=el('select');sel.dataset.ssObject='1';
    OBJECTS.forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});
    sel.addEventListener('change',()=>pickObject(sel.value));ow.append(sel);g.append(ow);
    const body=el('div','ss-body');body.dataset.ssBody='1';
    const note=el('p','studio-help');note.dataset.ssStatus='1';
    const st=el('style');st.textContent=`
      .ss-panel .ss-globals{display:grid;gap:10px;margin:14px 0}
      .ss-panel .ss-field{display:grid;gap:6px;font-size:12px}
      .ss-panel .ss-check{display:flex;gap:8px;align-items:center}
      .ss-panel .ss-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .ss-panel .ss-card summary{display:flex;gap:10px;align-items:center;cursor:pointer}
      .ss-panel .ss-badge{margin-left:auto;font-size:10px;opacity:.65}
      .ss-panel .ss-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .ss-panel .ss-ref{font-size:10px;opacity:.7;word-break:break-all}`;
    panel.append(intro,g,el('h4','','Productos'),body,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Superficie');button.type='button';button.dataset.panel='surface-swap';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.surfaceSwapStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&a.dataset.ssPath)return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantSurfaceSwapStudio=Object.freeze({open(){install();button?.click()},render});
})();
