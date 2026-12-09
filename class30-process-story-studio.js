/* CLASS 30 — RELATO DE PROCESO · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.processStory`) y sube fotos a la
   Media Library compartida.

   El control propio de este motor es el REGISTRO: en la miniatura de cada foto se hace
   clic sobre el protagonista y se ajusta su anchura. Con eso el motor lo mantiene en el
   mismo punto de la pantalla aunque cada foto esté encuadrada de otra manera.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantProcessStoryModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantProcessStory;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const KEY='modules.processStory';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  let panel=null,button=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-ps-status]');if(n)n.textContent=t||''};
  const stages=()=>get(`${KEY}.stages`)||[];
  const clone=v=>JSON.parse(JSON.stringify(v));

  function field(label,{type='text',value='',path,rows=0,attrs={}}={}){
    const wrap=el('label',type==='checkbox'?'ps-field ps-check':'ps-field');
    const c=rows?el('textarea'):el('input');
    if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.psPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:type==='range'?+c.value:c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='range'?'change':'input',write);
    if(type==='color')c.addEventListener('input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  const range=(label,path,value,min,max,step)=>field(label,{type:'range',value,path,attrs:{min:String(min),max:String(max),step:String(step)}});

  async function upload(i,file){
    if(!file||!/^image\//.test(file.type)){status('La foto tiene que ser una imagen.');return}
    const st=stages()[i];if(!st)return;
    const ref=`${engine()?.mediaNamespace?.()||'project/process-story/restaurant'}/${st.id}/photo-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la foto.');return}
    set(`${KEY}.stages.${i}.image`,{...(st.image||{}),ref});
    status('Foto guardada. Marca ahora el protagonista en la miniatura: haz clic en su centro.');
  }
  async function choose(i){
    const chosen=await picker()?.open?.({kind:'image',title:'Foto de la etapa'});
    if(chosen)set(`${KEY}.stages.${i}.image`,{...(stages()[i]?.image||{}),ref:chosen.ref});
  }
  async function thumbSrc(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }

  /* registro: clic = centro del protagonista; el deslizador da su anchura */
  function register(i,st){
    const box=el('div','ps-reg');box.dataset.psRegister=st.id;
    box.title='Haz clic en el centro del protagonista';
    const img=el('img');img.alt='';img.draggable=false;
    thumbSrc(st.image).then(u=>{img.src=u});
    const a=M().normalize({enabled:true,stages:[st]}).stages[0]?.anchor||{x:.5,y:.5,size:.3};
    const mark=el('span','ps-mark');
    const draw=v=>{mark.style.left=`${v.x*100}%`;mark.style.top=`${v.y*100}%`;mark.style.width=`${v.size*100}%`};
    draw(a);
    box.append(img,mark);
    box.addEventListener('click',e=>{
      const r=img.getBoundingClientRect();if(!r.width)return;
      const x=+Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)).toFixed(4),y=+Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)).toFixed(4);
      const cur=stages()[i]?.anchor||{};
      set(`${KEY}.stages.${i}.anchor`,{...cur,x,y,size:cur.size??a.size});
    });
    const size=range('Anchura del protagonista',`${KEY}.stages.${i}.anchor.size`,a.size,.02,1,.005);
    size.querySelector('input').addEventListener('input',e=>draw({...a,size:+e.target.value}));
    const wrap=el('div','ps-register');wrap.append(el('span','ps-label','Registro del protagonista'),box,size);
    return wrap;
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-ps-path]').forEach(c=>{
      if(document.activeElement===c||!c.closest('[data-ps-globals]'))return;
      const v=get(c.dataset.psPath);
      if(c.type==='checkbox')c.checked=c.dataset.psPath.endsWith('register')?v!==false:!!v;else if(v!==undefined)c.value=v;
    });
    const open=new Set([...panel.querySelectorAll('details[data-ps-stage][open]')].map(d=>d.dataset.psStage));
    const body=panel.querySelector('[data-ps-body]');body.innerHTML='';
    const list=stages();
    list.forEach((st,i)=>{
      const P=`${KEY}.stages.${i}`,L=st.light||{};
      const card=el('details','ps-card');card.dataset.psStage=st.id;card.open=open.has(st.id);
      const sum=el('summary');sum.append(el('span','ps-badge',String(i+1).padStart(2,'0')),el('strong','',st.title||st.id));
      card.append(sum,
        field('Antetítulo',{value:st.kicker,path:`${P}.kicker`}),
        field('Titular',{value:st.title,path:`${P}.title`}),
        field('Texto',{value:st.text,path:`${P}.text`,rows:2}),
        field('Fondo',{type:'color',value:st.bg,path:`${P}.bg`}),
        field('Texto (color)',{type:'color',value:st.ink,path:`${P}.ink`}),
        range('Luz · calidez (frío ↔ fuego)',`${P}.light.warmth`,L.warmth??0,-1,1,.05),
        range('Luz · exposición',`${P}.light.exposure`,L.exposure??0,-1,1,.05),
        range('Luz · viñeta',`${P}.light.vignette`,L.vignette??0,0,1,.05),
        register(i,st));
      const row=el('div','ps-tools');
      const up=el('label','upload-btn','Subir foto');
      const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.psUpload=st.id;
      f.addEventListener('change',()=>upload(i,f.files?.[0]));up.append(f);
      const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(i);
      row.append(up,pick);
      if(st.image?.ref&&st.image?.src){
        const r=el('button','','Restaurar original');r.type='button';
        r.onclick=()=>{const m={...st.image};delete m.ref;set(`${P}.image`,m)};row.append(r);
      }
      const mv=(d,t)=>{const b=el('button','',t);b.type='button';b.dataset.psMove=`${st.id}:${d}`;b.disabled=i+d<0||i+d>=list.length;
        b.onclick=()=>{const l=clone(stages());[l[i],l[i+d]]=[l[i+d],l[i]];set(`${KEY}.stages`,l)};return b};
      const rm=el('button','','Quitar');rm.type='button';rm.dataset.psRemove=st.id;rm.disabled=list.length<=2;
      rm.onclick=()=>set(`${KEY}.stages`,stages().filter((_,k)=>k!==i));
      row.append(mv(-1,'↑'),mv(1,'↓'),rm);
      if(st.image?.ref)row.append(el('code','ps-ref',st.image.ref));
      card.append(row);body.append(card);
    });
    const add=el('button','','Añadir etapa (copia de la última)');add.type='button';add.dataset.psAdd='1';
    add.onclick=()=>{const l=stages(),c=clone(l[l.length-1]||{});c.id=`etapa-${Date.now().toString(36)}`;c.title=`${c.title||'Etapa'} (copia)`;set(`${KEY}.stages`,[...l,c])};
    body.append(add);
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel ps-panel');panel.dataset.panel='process-story';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 30 · RELATO DE PROCESO'),el('h3','','Relato de proceso'),
      el('p','','Cuenta cómo se hace un plato en etapas numeradas, una foto por etapa. Marca el protagonista en cada foto: se quedará quieto en pantalla mientras cambia de estado, y la luz viajará de etapa en etapa.'));
    const g=el('div','ps-globals');g.dataset.psGlobals='1';
    const s=M().normalize(get(KEY)),D=s.frame.desktop,Mo=s.frame.mobile;
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${KEY}.eyebrow`}),
      field('Titular',{value:s.title,path:`${KEY}.title`}),
      field('Botón final',{value:s.cta.label,path:`${KEY}.cta.label`}),
      field('Enlace del botón (vacío = reserva del restaurante)',{value:s.cta.href,path:`${KEY}.cta.href`}),
      field('Mantener el protagonista en su sitio (registro)',{type:'checkbox',value:s.motion.register,path:`${KEY}.motion.register`}),
      range('Respiración del cambio',`${KEY}.motion.push`,s.motion.push,0,.25,.01),
      range('Fundido de bordes de la foto',`${KEY}.motion.feather`,s.motion.feather,0,.45,.01),
      el('p','ps-sub','Encuadre del protagonista · escritorio'),
      range('Horizontal',`${KEY}.frame.desktop.x`,D.x,0,1,.01),range('Vertical',`${KEY}.frame.desktop.y`,D.y,0,1,.01),range('Tamaño',`${KEY}.frame.desktop.size`,D.size,.05,1.2,.01),
      el('p','ps-sub','Encuadre del protagonista · móvil'),
      range('Horizontal',`${KEY}.frame.mobile.x`,Mo.x,0,1,.01),range('Vertical',`${KEY}.frame.mobile.y`,Mo.y,0,1,.01),range('Tamaño',`${KEY}.frame.mobile.size`,Mo.size,.05,1.2,.01));
    const body=el('div','ps-body');body.dataset.psBody='1';
    const note=el('p','studio-help');note.dataset.psStatus='1';
    const st=el('style');st.textContent=`
      .ps-panel .ps-globals{display:grid;gap:10px;margin:14px 0}
      .ps-panel .ps-field{display:grid;gap:6px;font-size:12px}
      .ps-panel .ps-check{display:flex;gap:8px;align-items:center}
      .ps-panel .ps-sub{margin:8px 0 0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
      .ps-panel .ps-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .ps-panel .ps-card summary{display:flex;gap:10px;align-items:center;cursor:pointer}
      .ps-panel .ps-badge{font-size:10px;opacity:.65}
      .ps-panel .ps-label{font-size:12px}
      .ps-panel .ps-register{display:grid;gap:6px}
      .ps-panel .ps-reg{position:relative;cursor:crosshair;border-radius:8px;overflow:hidden;line-height:0}
      .ps-panel .ps-reg img{width:100%;display:block}
      .ps-panel .ps-mark{position:absolute;aspect-ratio:1;border:2px solid #c8f750;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 0 1px rgba(0,0,0,.5)}
      .ps-panel .ps-mark::after{content:'';position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#c8f750}
      .ps-panel .ps-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .ps-panel .ps-ref{font-size:10px;opacity:.7;word-break:break-all}`;
    panel.append(intro,g,el('h4','','Etapas'),body,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Proceso');button.type='button';button.dataset.panel='process-story';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.processStoryStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&a.dataset.psPath)return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantProcessStoryStudio=Object.freeze({open(){install();button?.click()},render});
})();
