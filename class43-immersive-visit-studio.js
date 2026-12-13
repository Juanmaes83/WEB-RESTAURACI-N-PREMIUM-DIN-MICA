/* CLASS 43 — VISITA INMERSIVA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL («Visita 2.5D»). Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.immersiveVisit`) y sube las fotos a
   la Media Library compartida (`project/immersive-visit/<marca>/…`).

     · PUBLICAR, textos, modo (guiado o índice libre), zona inicial y fuerza del movimiento;
     · las ESCENAS, en orden: zona (fachada, entrada, barra, cocina, sala, reservado,
       terraza…), nombre, antetítulo, texto, foto original, punto de interés, fuerza propia,
       la acción del botón (siguiente, reservar, ir a una sección o a un enlace) y un enlace
       secundario («Cómo llegar»…). Subir, bajar, quitar y añadir paradas;
     · AVANZADO, por escena: el paquete de capas (fondo, intermedio, sujeto, primer plano;
       cada una con su profundidad), el PORTAL (el hueco por el que se pasa a la siguiente) y
       las ABERTURAS VIVAS (corte M2): destino, huecos (rectángulo o polígono), máscara de la
       Media Library, punto de la pared, punto de destino y tamaño de la vista.
   Una zona sin foto ni capas se omite del recorrido. «Ver en la visita ↗» lleva a ella. */
(() => {
  'use strict';
  const M=()=>window.RestaurantImmersiveVisitModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantImmersiveVisit;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.immersiveVisit';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const ROLE_LABELS={fondo:'Fondo extendido',medio:'Intermedio',sujeto:'Sujeto',primer:'Primer plano'};
  const ACTION_LABELS={next:'Ir a la siguiente zona',reserve:'Reservar',section:'Ir a una sección (#id)',url:'Abrir un enlace',none:'Sin botón'};
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-ivss-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const norm=()=>M().normalize(raw());
  const ns=()=>engine()?.mediaNamespace?.()||'project/immersive-visit/restaurant';
  const num=v=>{const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:undefined};

  /* corte O · opciones de «Hora de la visita»: «cada zona a su hora» y las horas que hay */
  const hourOptions=n=>[['','Cada zona a su hora'],...M().HOURS.filter(h=>(n.hours||[]).includes(h)).map(h=>[h,M().HOUR_LABELS[h]])];
  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null,options=null}={}){
    const wrap=el('label',type==='checkbox'?'ivss-field ivss-check':'ivss-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});c.value=value}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(type==='checkbox')c.checked=!!value;else c.value=value??''}
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.ivssPath=path;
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
        if(!engine()?.state?.()?.mounted){status('Publica la visita para verla en la página.');return}
        document.getElementById('immersive-visit')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
        engine().open(id);
      },120);
    };
    setTimeout(go,60);
  }

  const scenesRaw=()=>clone(raw().scenes)||[];
  const writeScenes=l=>set(`${KEY}.scenes`,l);
  const editScene=(i,fn)=>{const l=scenesRaw();if(!l[i])return;l[i]=fn(l[i]);writeScenes(l)};

  function mediaControl(label,current,onRef,key,onClear,kind='image'){
    const box=el('div','ivss-media');box.dataset.ivssMedia=key;
    const thumb=el('img','ivss-thumb');thumb.alt='';
    (async()=>{const m=current;if(!m)return;let u=m.src||'';if(m.ref){try{u=await media()?.url?.(m.ref)||u}catch{}}if(u)thumb.src=u})();
    if(kind==='video'){thumb.hidden=true;if(current)box.append(el('span','ivss-badge','VÍDEO'))}
    const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept=kind==='video'?'video/mp4,video/webm':'image/*';f.hidden=true;f.dataset.ivssUpload=key;
    f.onchange=async()=>{const file=f.files?.[0];if(!file)return;const ref=`${ns()}/${key.replace(/[:|]/g,'-')}-${Date.now().toString(36)}`;if(await save(file,ref)){onRef({ref});status(kind==='video'?'Clip guardado.':'Foto guardada.')}};
    up.append(f);
    const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind,title:label});if(c)onRef({ref:c.ref})};
    box.append(thumb,el('span','ivss-k',label),up,libb);
    if(current&&onClear){const rm=button('Quitar','ivssClear',key);rm.onclick=onClear;box.append(rm)}
    if(current&&!current.ref&&current.src)box.append(el('span','ivss-badge ivss-demo','DEMO'));
    return box;
  }

  /* corte M2 · aberturas vivas: por qué puertas y ventanas de esta zona se ve otra (como mucho 3
     destinos y 6 huecos por destino), la máscara registrada a la foto y dónde cae la vista */
  const pairs=v=>String(v||'').split(/[;\n]+/).map(t=>t.trim().split(/[\s,]+/).map(num)).filter(p=>p.length===2&&p.every(Number.isFinite));
  function openingsEditor(i,x,r,s){
    const box=el('div','ivss-openings');box.dataset.ivssOpenings=x.id;
    box.append(el('h5','','Aberturas vivas'),el('p','studio-help','Por una puerta o una ventana de esta foto se ve otra zona, y se cruza en un solo plano. Coordenadas en fracciones de la foto (0–1). Sin máscara de imagen, los huecos se recortan con sus rectángulos o polígonos.'));
    const editOps=fn=>editScene(i,y=>{const ops=clone(Array.isArray(y.openings)?y.openings:[]);fn(ops);return {...y,openings:ops}});
    const mk=mediaControl('Máscara de huecos (opaca, con los huecos transparentes)',M().media(r.openingMask),ref=>editScene(i,y=>({...y,openingMask:ref,useOpeningMask:true})),`${x.id}:huecos`,r.openingMask?()=>editScene(i,y=>{const o={...y};delete o.openingMask;delete o.useOpeningMask;return o}):null);
    box.append(mk);
    if(r.openingMask){const lab=el('label','ivss-check');const c=el('input');c.type='checkbox';c.checked=r.useOpeningMask!==false;c.dataset.ivssSceneField=`${i}:useOpeningMask`;
      c.onchange=()=>editScene(i,y=>({...y,useOpeningMask:c.checked}));lab.append(c,document.createTextNode('Usar la máscara (desactívala si cambias la foto)'));box.append(lab)}
    const dests=M().tour(s).filter(t=>t.id!==x.id).map(t=>[t.id,t.name]);
    const ops=Array.isArray(r.openings)?r.openings:[];
    ops.forEach((o,k)=>{
      const card=el('fieldset','ivss-opening');card.dataset.ivssOpening=`${x.id}:${k}`;card.append(el('legend','',`Abertura ${k+1}`));
      const g=el('div','ivss-grid');
      const f=(label,get,put,{type='number',step=.005,attrs={}}={})=>{const lab=el('label','ivss-field');const c=el('input');c.type=type;if(type==='number'){c.step=step;c.min=attrs.min??0;c.max=attrs.max??1}
        c.value=get()??'';c.dataset.ivssSceneField=`${i}:openings.${k}.${label}`;c.onchange=()=>editOps(a=>{if(a[k])put(a[k],type==='number'?(c.value===''?undefined:num(c.value)):c.value)});lab.append(el('span','',label),c);return lab};
      const to=el('label','ivss-field');const ts=el('select');[[o.to,`(${o.to})`],...dests].filter((d,j,l)=>l.findIndex(e=>e[0]===d[0])===j).forEach(([v,t])=>{const op=el('option','',t);op.value=v;ts.append(op)});
      dests.forEach(([v,t])=>{const op=[...ts.options].find(q=>q.value===v);if(op)op.textContent=t});
      ts.value=o.to;ts.dataset.ivssSceneField=`${i}:openings.${k}.to`;ts.onchange=()=>editOps(a=>{a[k].to=ts.value});to.append(el('span','','Se ve (y se cruza a)'),ts);
      const setXY=(key,axis)=>(a,v)=>{a[key]={...(a[key]||{})};if(v===undefined)delete a[key][axis];else a[key][axis]=v};
      g.append(to,
        f('Texto del botón (vacío = automático)',()=>o.label,(a,v)=>{a.label=v},{type:'text'}),
        f('Punto de la pared · x',()=>o.at?.x,setXY('at','x')),f('Punto de la pared · y',()=>o.at?.y,setXY('at','y')),
        f('Punto de la zona de destino · x',()=>o.view?.x,setXY('view','x')),f('Punto de la zona de destino · y',()=>o.view?.y,setXY('view','y')),
        f('Tamaño de la vista (0,15–1,2; vacío = el mínimo)',()=>o.zoom,(a,v)=>{if(v===undefined)delete a.zoom;else a.zoom=v},{step:.01,attrs:{min:.15,max:1.2}}));
      const hs=Array.isArray(o.holes)?o.holes:[];
      const cross=el('label','ivss-field');const cs=el('select');hs.forEach((h,j)=>{const op=el('option','',h.label||`Hueco ${j+1}`);op.value=String(j);cs.append(op)});cs.value=String(o.cross??0);
      cs.dataset.ivssSceneField=`${i}:openings.${k}.cross`;cs.onchange=()=>editOps(a=>{a[k].cross=Number(cs.value)});cross.append(el('span','','Hueco por el que se cruza con «Siguiente»'),cs);g.append(cross);
      card.append(g);
      hs.forEach((h,j)=>{
        const row=el('div','ivss-grid ivss-hole-row');row.dataset.ivssHoleRow=`${x.id}:${k}:${j}`;
        const hf=(label,key)=>f(`Hueco ${j+1} · ${label}`,()=>h[key],(a,v)=>{const H=a.holes[j];if(!H)return;if(v===undefined)delete H[key];else H[key]=v});
        row.append(hf('centro x','x'),hf('centro y','y'),hf('ancho','w'),hf('alto','h'),
          f(`Hueco ${j+1} · texto para el lector`,()=>h.label,(a,v)=>{if(a.holes[j])a.holes[j].label=v},{type:'text'}),
          f(`Hueco ${j+1} · polígono (x,y; x,y; …) opcional`,()=>Array.isArray(h.shape)?h.shape.map(p=>p.join(',')).join('; '):'',(a,v)=>{const H=a.holes[j];if(!H)return;const pts=pairs(v);if(pts.length>=3)H.shape=pts;else delete H.shape},{type:'text'}),
          /* encuadre propio: por este hueco se ve otro punto de la zona de destino (la puerta, la sala; las ventanas, sus mesas) */
          f(`Hueco ${j+1} · punto de destino propio (x,y; vacío = el de la abertura)`,()=>h.view?`${h.view.x},${h.view.y}`:'',(a,v)=>{const H=a.holes[j];if(!H)return;const p=pairs(v)[0];if(p)H.view={x:Math.min(1,Math.max(0,p[0])),y:Math.min(1,Math.max(0,p[1]))};else delete H.view},{type:'text'}));
        const rmh=button('Quitar hueco','ivssHoleRemove',`${k}:${j}`);rmh.disabled=hs.length<2;rmh.onclick=()=>editOps(a=>{a[k].holes.splice(j,1);if((a[k].cross||0)>=a[k].holes.length)a[k].cross=0});
        row.append(rmh);card.append(row);
      });
      const t=el('div','ivss-tools');
      const addh=button('Añadir hueco','ivssHoleAdd',String(k));addh.disabled=hs.length>=M().MAX_HOLES;addh.onclick=()=>editOps(a=>{a[k].holes=[...(a[k].holes||[]),{x:.5,y:.5,w:.1,h:.2,label:''}]});
      const rmo=button('Quitar abertura','ivssOpeningRemove',String(k));rmo.onclick=()=>editOps(a=>{a.splice(k,1)});
      t.append(addh,rmo);card.append(t);box.append(card);
    });
    const add=button('Añadir abertura','ivssOpeningAdd',x.id);add.disabled=ops.length>=M().MAX_OPENINGS||!dests.length;
    add.onclick=()=>editOps(a=>{a.push({to:dests[0][0],holes:[{x:.5,y:.5,w:.12,h:.3,label:''}]})});
    box.append(add);
    return box;
  }

  function renderScenes(){
    const box=panel.querySelector('[data-ivss-scenes]');if(!box)return;
    const s=norm(),rawList=scenesRaw();
    const zones=M().ZONES.map(z=>[z,M().ZONE_LABELS[z]]);
    /* repintar (al subir una foto, al cambiar un campo) no pliega lo que se está editando */
    const first=!box.querySelector('details.ivss-card');
    const openIds=new Set([...box.querySelectorAll('details.ivss-card[open]')].map(d=>d.dataset.ivssScene));
    const advIds=new Set([...box.querySelectorAll('details.ivss-card details.ivss-adv[open]')].map(d=>d.closest('details.ivss-card').dataset.ivssScene));
    box.replaceChildren(...s.scenes.map((x,i)=>{
      const r=rawList[i]||{};
      const card=el('details','ivss-card');card.dataset.ivssScene=x.id;card.open=first?i===0:openIds.has(x.id);
      const sum=el('summary');
      sum.append(el('strong','',`${i+1}. ${x.name}`),el('span','ivss-badge',M().ZONE_LABELS[x.zone]),
        el('span','ivss-badge',!M().usable(x)?'sin foto: no se muestra':x.layered?`${x.layers.length} capas`:'foto fija'),
        ...(x.portal?[el('span','ivss-badge','portal')]:[]));
      const inp=(label,k,val,{rows=0,parse=v=>v,type='text',attrs={}}={})=>{const lab=el('label','ivss-field');const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;
        c.value=val??'';Object.entries(attrs).forEach(([a,v])=>c.setAttribute(a,v));c.dataset.ivssSceneField=`${i}:${k}`;
        c.addEventListener('change',()=>editScene(i,y=>{const o={...y};const path=k.split('.');let t=o;for(let j=0;j<path.length-1;j++){t[path[j]]={...(t[path[j]]||{})};t=t[path[j]]}t[path.at(-1)]=parse(c.value);return o}));
        lab.append(el('span','',label),c);return lab};
      const sel=(label,k,val,opts)=>{const lab=el('label','ivss-field');const c=el('select');opts.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});c.value=val;c.dataset.ivssSceneField=`${i}:${k}`;
        c.onchange=()=>editScene(i,y=>{const path=k.split('.');const o={...y};if(path.length===2)o[path[0]]={...(o[path[0]]||{}),[path[1]]:c.value};else o[k]=c.value;return o});lab.append(el('span','',label),c);return lab};
      const grid=el('div','ivss-grid');
      grid.append(sel('Zona','zone',x.zone,zones),inp('Nombre','name',x.name),inp('Antetítulo','kicker',x.kicker),inp('Texto','text',x.text,{rows:2}),
        inp('Punto de interés · horizontal (0–1)','focus.x',x.focus.x,{type:'number',parse:num,attrs:{min:0,max:1,step:.01}}),
        inp('Punto de interés · vertical (0–1)','focus.y',x.focus.y,{type:'number',parse:num,attrs:{min:0,max:1,step:.01}}),
        inp('Fuerza del movimiento de esta zona (0–1, vacío = la general)','intensity',x.intensity??'',{type:'number',parse:v=>v===''?null:num(v),attrs:{min:0,max:1,step:.05}}),
        sel('Botón de la escena','cta.action',x.cta.action,M().ACTIONS.map(a=>[a,ACTION_LABELS[a]])),
        inp('Texto del botón (vacío = automático)','cta.label',x.cta.label),
        inp('Destino del botón (#id o https://…)','cta.href',x.cta.href||r.cta?.href||''),
        inp('Enlace secundario · texto','link.label',r.link?.label||''),
        inp('Enlace secundario · destino','link.href',r.link?.href||''));
      /* una foto propia nueva deja de casar con el paquete de capas (hecho sobre la anterior): la zona pasa a foto fija */
      const photo=mediaControl('Foto original',M().media(r.photo),ref=>editScene(i,y=>({...y,photo:ref,...(Array.isArray(y.layers)&&y.layers.length?{useLayers:false}:{}),...(y.openingMask?{useOpeningMask:false}:{}),...(y.clip?{useClip:false}:{})})),`${x.id}:photo`);
      if(Array.isArray(r.layers)&&r.layers.length)photo.append(el('p','studio-help','Si subes otra foto, la zona pasa a foto fija: las capas se hicieron sobre la foto anterior. Puedes volver a activarlas en «Avanzado».'));
      if(r.openingMask)photo.append(el('p','studio-help','También se desactiva su máscara de huecos (está registrada a la foto anterior); los huecos se recortan con sus rectángulos hasta que subas una máscara nueva.'));
      /* clip en reposo (corte O): vídeo corto en bucle, sin sonido, que empieza en la foto */
      const clip=mediaControl('Clip en reposo (vídeo corto en bucle, sin sonido, que empieza en esta foto)',M().media(r.clip),ref=>editScene(i,y=>({...y,clip:ref,useClip:true})),`${x.id}:clip`,r.clip?()=>editScene(i,y=>{const z={...y};delete z.clip;delete z.useClip;return z}):null,'video');
      if(r.clip){const lab=el('label','ivss-check');const c=el('input');c.type='checkbox';c.checked=r.useClip!==false;c.dataset.ivssSceneField=`${i}:useClip`;
        c.onchange=()=>editScene(i,y=>({...y,useClip:c.checked}));lab.append(c,document.createTextNode('Usar el clip (si cambias la foto se desactiva: ya no empieza en ella)'));clip.append(lab)}
      photo.append(clip);
      /* avanzado: capas y portal */
      const adv=el('details','ivss-adv');adv.open=advIds.has(x.id);adv.append(el('summary','','Avanzado · capas, portal y aberturas'));
      const use=el('label','ivss-check');const uc=el('input');uc.type='checkbox';uc.checked=r.useLayers!==false;uc.dataset.ivssSceneField=`${i}:useLayers`;
      uc.onchange=()=>editScene(i,y=>({...y,useLayers:uc.checked}));use.append(uc,document.createTextNode('Usar el paquete de capas cuando esté completo (dos planos o más)'));
      adv.append(use);
      const layersRaw=Array.isArray(r.layers)?r.layers:[];
      M().LAYER_ROLES.forEach((role,k)=>{
        const cur=layersRaw.find(l=>l?.role===role);
        const row=el('div','ivss-layer');row.dataset.ivssLayer=`${x.id}:${role}`;
        const writeLayer=patch=>editScene(i,y=>{const ls=(Array.isArray(y.layers)?y.layers:[]).filter(l=>l?.role!==role);const old=(y.layers||[]).find(l=>l?.role===role)||{role,depth:[0,.4,.7,1][k]};
          const nl=patch===null?null:{...old,...patch};return {...y,layers:[...ls,...(nl?[nl]:[])].sort((a,b)=>M().LAYER_ROLES.indexOf(a.role)-M().LAYER_ROLES.indexOf(b.role))}});
        row.append(mediaControl(ROLE_LABELS[role],M().media(cur?.media),ref=>writeLayer({media:ref}),`${x.id}:${role}`,cur?()=>writeLayer(null):null));
        if(cur){const d=el('label','ivss-field ivss-depth');const c=el('input');c.type='number';c.min=0;c.max=1;c.step=.05;c.value=cur.depth??'';c.dataset.ivssSceneField=`${i}:layer:${role}:depth`;
          c.onchange=()=>writeLayer({depth:num(c.value)});d.append(el('span','','Profundidad (0 lejos – 1 cerca)'),c);row.append(d)}
        adv.append(row);
      });
      const pg=el('div','ivss-grid');const P=r.portal||{};
      const pin=(label,k)=>{const lab=el('label','ivss-field');const c=el('input');c.type='number';c.min=0;c.max=1;c.step=.005;c.value=P[k]??'';c.dataset.ivssSceneField=`${i}:portal.${k}`;
        c.onchange=()=>editScene(i,y=>{const p={...(y.portal||{})};const v=num(c.value);if(v===undefined)delete p[k];else p[k]=v;return {...y,portal:Object.keys(p).length?p:null}});lab.append(el('span','',label),c);return lab};
      pg.append(pin('Portal · centro horizontal','x'),pin('Portal · centro vertical','y'),pin('Portal · ancho','w'),pin('Portal · alto','h'));
      adv.append(el('p','studio-help','Portal: el hueco (una puerta, una cortina) por el que se entra en la zona siguiente, en fracciones de la foto. Vacío = fundido.'),pg);
      adv.append(openingsEditor(i,x,r,s));
      const tools=el('div','ivss-tools');
      const view=button('Ver en la visita ↗','ivssShow',x.id);view.disabled=!M().usable(x);view.onclick=()=>show(x.id);
      const on=el('label','ivss-check');const oc=el('input');oc.type='checkbox';oc.checked=x.enabled;oc.dataset.ivssSceneField=`${i}:enabled`;oc.onchange=()=>editScene(i,y=>({...y,enabled:oc.checked}));on.append(oc,document.createTextNode('En el recorrido'));
      const upb=button('↑','ivssUp',String(i));upb.disabled=i===0;upb.onclick=()=>{const l=scenesRaw();[l[i-1],l[i]]=[l[i],l[i-1]];writeScenes(l)};
      const dn=button('↓','ivssDown',String(i));dn.disabled=i===s.scenes.length-1;dn.onclick=()=>{const l=scenesRaw();[l[i+1],l[i]]=[l[i],l[i+1]];writeScenes(l)};
      const rm=button('Quitar','ivssRemove',String(i));rm.onclick=()=>writeScenes(scenesRaw().filter((_,k)=>k!==i));
      tools.append(view,on,upb,dn,rm);
      card.append(sum,grid,photo,adv,tools);
      return card;
    }));
    const add=button('Añadir zona','ivssAdd');
    add.onclick=()=>writeScenes([...scenesRaw(),{id:`zona-${Date.now().toString(36).slice(-4)}`,zone:'otra',name:'Nueva zona',cta:{action:'next'}}]);
    box.append(add);
  }
  function render(){
    if(!built||!panel)return;
    const n=norm();
    panel.querySelectorAll('[data-ivss-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.ivssPath);
      const fallback={[`${KEY}.enabled`]:n.enabled,[`${KEY}.eyebrow`]:n.eyebrow,[`${KEY}.title`]:n.title,[`${KEY}.lead`]:n.lead,
        [`${KEY}.mode`]:n.mode,[`${KEY}.start`]:n.start,[`${KEY}.intensity`]:n.intensity,[`${KEY}.demoMedia`]:n.demoMedia,
        [`${KEY}.drift`]:n.drift,[`${KEY}.depthOfField`]:n.depthOfField,[`${KEY}.hour`]:n.hour,[`${KEY}.liveOpenings`]:n.liveOpenings}[c.dataset.ivssPath];
      if(c.type==='checkbox')c.checked=v===undefined?!!fallback:!!v;else c.value=v??fallback??'';
    });
    const start=panel.querySelector(`[data-ivss-path="${KEY}.start"]`);
    if(start&&document.activeElement!==start){start.replaceChildren(...M().tour(n).map(x=>{const o=el('option','',x.name);o.value=x.id;return o}));start.value=n.start}
    /* corte O · hora de la visita: sólo las horas que tiene alguna zona */
    const hour=panel.querySelector(`[data-ivss-path="${KEY}.hour"]`);
    if(hour&&document.activeElement!==hour){hour.replaceChildren(...hourOptions(n).map(([v,t])=>{const o=el('option','',t);o.value=v;return o}));hour.value=n.hour}
    const ready=panel.querySelector('[data-ivss-ready]');
    if(ready)ready.textContent=!n.enabled?'Sin publicar: la sección no existe en la página y sus fotos no se descargan.':M().ready(n)?`Publicada con ${M().tour(n).length} zona(s) en el recorrido.`:'Publicada, pero ninguna zona tiene foto: no se muestra.';
    renderScenes();
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel ivss-panel');panel.dataset.panel='immersive-visit';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 43 · VISITA INMERSIVA'),el('h3','','Visita por zonas'),
      el('p','','Un recorrido por el local antes de reservar: una escena por zona (fachada, barra, cocina, sala, terraza…). Con foto sola, la escena es fija con un leve avance; con un paquete de capas registradas a esa foto, se mueve en 2.5D. «Reservar» queda siempre a mano.'));
    const P=KEY,s=norm();
    const g=el('div','ivss-globals');
    const ready=el('p','studio-help ivss-ready');ready.dataset.ivssReady='1';
    g.append(field('Publicar «Visita inmersiva»',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      field('Recorrido',{value:s.mode,path:`${P}.mode`,options:[['guided','Guiado: empieza por la zona inicial'],['free','Libre: abre el índice de zonas']]}),
      field('Zona inicial',{value:s.start,path:`${P}.start`,options:[]}),
      field('Fuerza del movimiento (0–1)',{type:'range',value:s.intensity,path:`${P}.intensity`,parse:v=>Number(v),attrs:{min:0,max:1,step:.05}}),
      field('Cámara viva: sin puntero (móvil) la escena deriva despacio',{type:'checkbox',value:s.drift,path:`${P}.drift`}),
      field('Profundidad de campo: los planos lejanos, algo desenfocados',{type:'checkbox',value:s.depthOfField,path:`${P}.depthOfField`}),
      field('Aberturas vivas: por puertas y ventanas se ve la zona siguiente, y se cruza en un solo plano',{type:'checkbox',value:s.liveOpenings,path:`${P}.liveOpenings`}),
      field('Hora de la visita: cada zona a la suya, o la misma para todas (si una zona no la tiene, se queda en la suya)',{value:s.hour,path:`${P}.hour`,options:hourOptions(s)}),
      field('Avisar «Imágenes de demostración»',{type:'checkbox',value:s.demoMedia,path:`${P}.demoMedia`}));
    const scenes=el('div','ivss-list');scenes.dataset.ivssScenes='1';
    const note=el('p','studio-help');note.dataset.ivssStatus='1';note.setAttribute('aria-live','polite');
    const st=el('style');st.textContent=`
      .ivss-panel .ivss-globals{display:grid;gap:10px;margin:14px 0}
      .ivss-panel .ivss-field{display:grid;gap:6px;font-size:12px}
      .ivss-panel .ivss-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .ivss-panel .ivss-k{font-size:12px;opacity:.75}
      .ivss-panel .ivss-ready{font-weight:600}
      .ivss-panel .ivss-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .ivss-panel .ivss-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .ivss-panel .ivss-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .ivss-panel .ivss-adv{border-top:1px dashed #2f2e2a;padding-top:8px;display:grid;gap:8px}
      .ivss-panel .ivss-badge{font-size:10px;opacity:.65}
      .ivss-panel .ivss-demo{color:#f0b44c;opacity:1}
      .ivss-panel .ivss-media,.ivss-panel .ivss-layer{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .ivss-panel .ivss-thumb{width:72px;height:40px;object-fit:cover;border-radius:6px;background:#1d1c1a}
      .ivss-panel .ivss-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .ivss-panel .ivss-openings{display:grid;gap:8px;border-top:1px dashed #2f2e2a;padding-top:8px}
      .ivss-panel .ivss-opening{border:1px solid #2f2e2a;border-radius:10px;padding:8px 10px;display:grid;gap:8px;margin:0}
      .ivss-panel .ivss-hole-row{grid-template-columns:repeat(4,1fr);align-items:end}
      .ivss-panel .ivss-hole-row .ivss-field:nth-child(n+5){grid-column:span 2}`;
    panel.append(intro,g,el('h4','','Zonas del recorrido (en orden)'),scenes,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Visita 2.5D');navButton.type='button';navButton.dataset.panel='immersive-visit';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.immersiveVisitStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.ivssPath||a.dataset.ivssSceneField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantImmersiveVisitStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
