/* CLASS 41 — RESERVAS CON ELECCIÓN DE MESA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL («Reservas»). Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.reservations`) y sube las fotos
   «desde la mesa» a la Media Library compartida (`project/reservations/<marca>/…`).

   Lo propio de este motor:
     · PUBLICAR, textos y el PROVEEDOR: demo simulada (se anuncia en pantalla) o el servidor
       del restaurante (sólo su dirección y el id del restaurante: las credenciales viven en
       ese servidor, nunca en la página); si confirma la mesa exacta y cuántos minutos la
       retiene;
     · SERVICIO: horas, días hacia delante, días cerrados y comensales;
     · ZONAS y MESAS: nombre, zona, plazas mínimas y máximas, forma, posición en el plano
       (también arrastrando en el plano pequeño), si se reserva al momento o la asigna el
       personal, el id de mesa en el sistema de reservas y la foto desde la mesa;
       «Ver en Reservas ↗» cierra el Studio y abre el diálogo con esa mesa elegida.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantReservationsModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantReservations;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(text,data,val='1')=>{const b=el('button','',text);b.type='button';if(data)b.dataset[data]=val;return b};
  const KEY='modules.reservations';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  const uid=p=>`${p}${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2,4)}`;
  const DAYS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  let panel=null,navButton=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-rvs-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const norm=()=>M().normalize(raw());
  const ns=()=>engine()?.mediaNamespace?.()||'project/reservations/restaurant';

  function field(label,{type='text',value='',path,rows=0,attrs={},parse=null,options=null}={}){
    const wrap=el('label',type==='checkbox'?'rvs-field rvs-check':'rvs-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)});c.value=value}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type;if(type==='checkbox')c.checked=!!value;else c.value=value??''}
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.rvsPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||type==='number'||options?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  async function urlOf(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  async function save(file,ref){
    if(!file||!/^image\//.test(file.type)){status('Tiene que ser una imagen.');return false}
    status('Guardando en la Media Library…');
    try{await media().save(ref,file);return true}catch(e){console.error(e);status('No se pudo guardar la foto.');return false}
  }
  /* «Ver en Reservas»: cierra el Studio y abre el diálogo con esa mesa */
  function show(tableId){
    window.RestaurantStudioShell?.close?.();
    const t0=performance.now();
    const go=()=>{
      if(document.body.classList.contains('studio-open')&&performance.now()-t0<3000)return setTimeout(go,60);
      setTimeout(async()=>{
        if(!engine()?.state?.()?.mounted){await engine()?.refresh?.()}
        if(!engine()?.state?.()?.mounted){status('Publica las reservas para verlas en la página.');return}
        engine().open({table:tableId});
      },120);
    };
    setTimeout(go,60);
  }

  /* ---------------------------------------------------------------- listas en bruto */
  const rawList=k=>{const v=k==='zones'?raw().plan?.zones:k==='features'?raw().plan?.features:raw().tables;return Array.isArray(v)?clone(v):[]};
  const writeList=(k,l)=>set(k==='zones'?`${KEY}.plan.zones`:k==='features'?`${KEY}.plan.features`:`${KEY}.tables`,l);
  function editAt(k,i,fn){const l=rawList(k);if(!l[i])return;l[i]=fn(clone(l[i]));writeList(k,l)}
  const numIn=(label,val,on,attrs={})=>{const w=el('label','rvs-field'),c=el('input');c.type='number';c.value=String(val);c.step=attrs.step||'1';
    Object.entries(attrs).forEach(([a,v])=>c.setAttribute(a,v));c.addEventListener('change',()=>on(Number(c.value)));w.append(el('span','',label),c);return {w,c}};

  /* ---------------------------------------------------------------- zonas */
  function renderZones(box){
    const list=rawList('zones');box.replaceChildren();
    box.append(el('p','studio-help','Cada zona es un rectángulo o un óvalo del plano (de 0 a ancho × 0 a alto): sala, terraza, barra o reservado. Una zona sin reserva en línea deja sus mesas a la vista, marcadas «No se reserva en línea».'));
    list.forEach((z,i)=>{
      const row=el('div','rvs-zone');row.dataset.rvsZone=z.id||String(i);
      const name=el('input');name.value=z.name||'';name.dataset.rvsZoneField=`${i}:name`;name.addEventListener('change',()=>editAt('zones',i,x=>({...x,name:name.value})));
      const kind=el('select');kind.dataset.rvsZoneField=`${i}:kind`;M().KINDS.forEach(k=>{const o=el('option','',{sala:'Sala',terraza:'Terraza',reservado:'Reservado',barra:'Barra'}[k]);o.value=k;kind.append(o)});
      kind.value=z.kind||'sala';kind.addEventListener('change',()=>editAt('zones',i,x=>({...x,kind:kind.value})));
      const shape=el('select');shape.dataset.rvsZoneField=`${i}:shape`;[['rect','Rectangular'],['round','Redonda']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;shape.append(o)});
      shape.value=z.shape==='round'?'round':'rect';shape.title='Forma de la zona';shape.addEventListener('change',()=>editAt('zones',i,x=>({...x,shape:shape.value})));
      const on=el('label','rvs-check'),cb=el('input');cb.type='checkbox';cb.checked=z.bookable!==false;cb.dataset.rvsZoneField=`${i}:bookable`;
      cb.addEventListener('change',()=>editAt('zones',i,x=>({...x,bookable:cb.checked})));on.append(cb,document.createTextNode('En línea'));
      const geo=['x','y','w','h'].map(k=>numIn(k.toUpperCase(),z[k]??0,v=>editAt('zones',i,x=>({...x,[k]:v})),{step:'0.5'}).w);
      const rm=button('Quitar','rvsZoneRemove',String(i));rm.onclick=()=>writeList('zones',rawList('zones').filter((_,k)=>k!==i));
      row.append(name,kind,shape,on,...geo,rm);box.append(row);
    });
    const add=button('Añadir zona','rvsZoneAdd');add.disabled=list.length>=M().MAX_ZONES;
    add.onclick=()=>writeList('zones',[...rawList('zones'),{id:uid('zona'),name:`Zona ${list.length+1}`,kind:'sala',x:2,y:2,w:30,h:20}]);
    const r=el('div','rvs-tools');r.append(add);box.append(r);
  }

  /* ---------------------------------------------------------------- elementos del plano */
  const FEATS=[['window','Ventana'],['bar','Barra'],['door','Puerta'],['kitchen','Cocina'],['plant','Planta'],['label','Rótulo']];
  function renderFeatures(box){
    const list=rawList('features');box.replaceChildren();
    box.append(el('p','studio-help','Ventanas, barra, puerta y cocina dibujadas en el plano. Deciden qué mesas salen como «Junto a la ventana», «Cerca de la barra» o «Rincón tranquilo» (lejos de barra, cocina y puerta).'));
    list.forEach((f,i)=>{
      const row=el('div','rvs-zone rvs-feat');row.dataset.rvsFeature=String(i);
      const type=el('select');type.dataset.rvsFeatureField=`${i}:type`;FEATS.forEach(([v,t])=>{const o=el('option','',t);o.value=v;type.append(o)});
      type.value=FEATS.some(([v])=>v===f.type)?f.type:'label';type.addEventListener('change',()=>editAt('features',i,x=>({...x,type:type.value})));
      const label=el('input');label.value=f.label||'';label.placeholder='Rótulo (opcional)';label.dataset.rvsFeatureField=`${i}:label`;
      label.addEventListener('change',()=>editAt('features',i,x=>({...x,label:label.value})));
      const geo=['x','y','w','h'].map(k=>numIn(k.toUpperCase(),f[k]??0,v=>editAt('features',i,x=>({...x,[k]:v})),{step:'0.5'}).w);
      const rm=button('Quitar','rvsFeatureRemove',String(i));rm.onclick=()=>writeList('features',rawList('features').filter((_,k)=>k!==i));
      row.append(type,label,...geo,rm);box.append(row);
    });
    const add=button('Añadir elemento','rvsFeatureAdd');add.disabled=list.length>=30;
    add.onclick=()=>writeList('features',[...rawList('features'),{type:'window',x:4,y:2,w:20,h:1.2}]);
    const r=el('div','rvs-tools');r.append(add);box.append(r);
  }

  /* ---------------------------------------------------------------- plano pequeño: arrastrar mesas */
  function renderMini(box){
    const s=norm(),W=s.plan.width,H=s.plan.height;box.replaceChildren();
    const plan=el('div','rvs-mini');plan.style.aspectRatio=`${W}/${H}`;
    s.plan.zones.forEach(z=>{const d=el('div',`rvs-mz is-${z.shape}`,z.name);Object.assign(d.style,{left:`${z.x/W*100}%`,top:`${z.y/H*100}%`,width:`${z.w/W*100}%`,height:`${z.h/H*100}%`});plan.append(d)});
    s.tables.forEach((t,i)=>{
      const d=el('button',`rvs-mt is-${t.shape}`,M().short(t));d.type='button';d.dataset.rvsMini=t.id;d.title=`${t.name} · arrastra para moverla (flechas: 1 unidad)`;
      Object.assign(d.style,{left:`${t.x/W*100}%`,top:`${t.y/H*100}%`,width:`${t.w/W*100}%`,height:`${t.h/H*100}%`});
      const idx=()=>rawList('tables').findIndex(x=>M().slug(x.id)===t.id);
      let start=null;
      d.addEventListener('pointerdown',e=>{d.setPointerCapture(e.pointerId);const r=plan.getBoundingClientRect();start={px:e.clientX,py:e.clientY,x:t.x,y:t.y,r}});
      d.addEventListener('pointermove',e=>{if(!start)return;const nx=start.x+(e.clientX-start.px)/start.r.width*W,ny=start.y+(e.clientY-start.py)/start.r.height*H;
        d.style.left=`${Math.max(0,Math.min(W-t.w,nx))/W*100}%`;d.style.top=`${Math.max(0,Math.min(H-t.h,ny))/H*100}%`;start.nx=nx;start.ny=ny});
      d.addEventListener('pointerup',()=>{if(!start)return;const {nx,ny}=start;start=null;if(nx===undefined)return;
        const k=idx();if(k<0)return;editAt('tables',k,x=>({...x,x:Math.round(Math.max(0,Math.min(W-t.w,nx))*2)/2,y:Math.round(Math.max(0,Math.min(H-t.h,ny))*2)/2}))});
      d.addEventListener('keydown',e=>{const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!dir)return;e.preventDefault();
        const k=idx();if(k<0)return;editAt('tables',k,x=>({...x,x:Math.max(0,Math.min(W-t.w,t.x+dir[0])),y:Math.max(0,Math.min(H-t.h,t.y+dir[1]))}));
        requestAnimationFrame(()=>panel.querySelector(`[data-rvs-mini="${CSS.escape(t.id)}"]`)?.focus())});
      plan.append(d);
    });
    box.append(plan,el('p','studio-help','Arrastra una mesa para moverla (o enfócala y usa las flechas). El plano 2D, la lista y la vista 3D de la página salen de esta misma geometría.'));
  }

  /* ---------------------------------------------------------------- mesas */
  function renderTables(box){
    const s=norm(),list=rawList('tables'),open=new Set([...box.querySelectorAll('details[data-rvs-table][open]')].map(d=>d.dataset.rvsTable));
    box.replaceChildren();
    if(!s.plan.zones.length)box.append(el('p','studio-help','Crea antes al menos una zona.'));
    list.forEach((t,i)=>{
      const n=s.tables[i];
      const card=el('details','rvs-card');card.dataset.rvsTable=n?.id||String(i);card.open=open.has(card.dataset.rvsTable);
      const sum=el('summary');
      sum.append(el('strong','',t.name||`Mesa ${i+1}`),el('span','rvs-badge',n?[s.plan.zones.find(z=>z.id===n.zone)?.name,M().seatsText(n),n.mode==='request'?'la asigna el personal':'reserva al momento',n.bookable?'':'no en línea'].filter(Boolean).join(' · '):''));
      card.append(sum);
      const txt=(key,label,ph='')=>{const w=el('label','rvs-field'),c=el('input');c.value=t[key]??'';c.placeholder=ph;c.dataset.rvsTableField=`${i}:${key}`;
        c.addEventListener('change',()=>editAt('tables',i,x=>({...x,[key]:c.value})));w.append(el('span','',label),c);return w};
      const sel=(key,label,opts,val)=>{const w=el('label','rvs-field'),c=el('select');c.dataset.rvsTableField=`${i}:${key}`;
        opts.forEach(([v,tx])=>{const o=el('option','',tx);o.value=v;c.append(o)});c.value=val;c.addEventListener('change',()=>editAt('tables',i,x=>({...x,[key]:c.value})));w.append(el('span','',label),c);return w};
      const grid=el('div','rvs-grid');
      grid.append(txt('name','Nombre'),sel('zone','Zona',s.plan.zones.map(z=>[z.id,z.name]),n?.zone||''),
        numIn('Plazas mínimas',n?.seats.min??1,v=>editAt('tables',i,x=>({...x,seats:{...(x.seats||{}),min:v}})),{min:'1',max:'40'}).w,
        numIn('Plazas máximas',n?.seats.max??2,v=>editAt('tables',i,x=>({...x,seats:{...(x.seats||{}),max:v}})),{min:'1',max:'40'}).w,
        sel('shape','Forma',[['round','Redonda'],['rect','Rectangular']],n?.shape||'round'),
        sel('mode','Cómo se reserva',[['book','Al momento (mesa exacta)'],['request','Solicitud: la asigna el personal']],n?.mode||'book'),
        ...['x','y','w','h'].map(k=>numIn({x:'Posición X',y:'Posición Y',w:'Ancho',h:'Fondo'}[k],n?.[k]??0,v=>editAt('tables',i,x=>({...x,[k]:v})),{step:'0.5'}).w),
        numIn('Giro (grados)',n?.rot??0,v=>editAt('tables',i,x=>({...x,rot:v})),{step:'15'}).w);
      const on=el('label','rvs-check'),cb=el('input');cb.type='checkbox';cb.checked=t.bookable!==false;cb.dataset.rvsTableField=`${i}:bookable`;
      cb.addEventListener('change',()=>editAt('tables',i,x=>({...x,bookable:cb.checked})));on.append(cb,document.createTextNode('Se reserva en línea'));
      const pid=el('label','rvs-field'),pc=el('input');pc.value=t.provider?.tableId??'';pc.placeholder='p. ej. 12';pc.dataset.rvsTableField=`${i}:provider.tableId`;
      pc.addEventListener('change',()=>editAt('tables',i,x=>({...x,provider:{...(x.provider||{}),tableId:pc.value}})));
      pid.append(el('span','','Id de la mesa en el sistema de reservas (vacío = el de aquí)'),pc);
      const prefs=el('div','rvs-prefs');prefs.dataset.rvsPrefs=n?.id||String(i);
      const have=n?M().prefsOf(s,n):[];
      prefs.append(el('span','rvs-k','La mesa cumple (sale del plano; marca o desmarca para corregir):'));
      M().PREFS.forEach(p=>{
        const w=el('label','rvs-check'),c=el('input');c.type='checkbox';c.checked=have.includes(p);c.dataset.rvsTableField=`${i}:pref.${p}`;
        c.addEventListener('change',()=>editAt('tables',i,x=>{
          const tags=new Set(Array.isArray(x.tags)?x.tags:[]),not=new Set(Array.isArray(x.notTags)?x.notTags:[]);
          if(c.checked){tags.add(p);not.delete(p)}else{not.add(p);tags.delete(p)}
          return {...x,tags:[...tags],notTags:[...not]};
        }));
        w.append(c,document.createTextNode(s.labels[p]));prefs.append(w);
      });
      card.append(grid,on,prefs,txt('note','Nota en la ficha','Junto al ventanal…'),pid);
      /* foto desde la mesa */
      const row=el('div','rvs-tools'),pv=el('img','rvs-thumb');pv.alt='';urlOf(M().media(t.photo)).then(u=>{pv.src=u;pv.hidden=!u});
      const up=el('label','upload-btn','Subir foto desde la mesa');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.rvsUpload=String(i);
      f.addEventListener('change',async()=>{const ref=`${ns()}/${n?.id||'mesa'}-${Date.now().toString(36)}`;
        if(await save(f.files?.[0],ref)){editAt('tables',i,x=>({...x,photo:{ref},photoDemo:false}));status('Foto guardada: se ve en la ficha de la mesa.')}});
      up.append(f);
      const libb=button('Media Library');libb.onclick=async()=>{const c=await picker()?.open?.({kind:'image',title:'Vista desde la mesa'});if(c)editAt('tables',i,x=>({...x,photo:{ref:c.ref},photoDemo:false}))};
      row.append(pv,up,libb);
      if(t.photo){const q=button('Quitar foto','rvsPhotoClear',String(i));q.onclick=()=>editAt('tables',i,x=>{delete x.photo;delete x.photoDemo;return x});row.append(q)}
      if(t.photoDemo)row.append(el('span','rvs-badge rvs-demo','imagen de DEMOSTRACIÓN'));
      card.append(row,txt('photoCaption','Pie de la foto','Vista desde la mesa…'),
        el('p','studio-help','Foto desde la silla, a la altura de los ojos, 4:3 horizontal, al menos 1600 × 1200, con luz de servicio y sin personas reconocibles.'));
      const tools=el('div','rvs-tools');
      const see=button('Ver en Reservas ↗','rvsShow',n?.id||'');see.onclick=()=>show(n?.id);
      const rm=button('Quitar mesa','rvsTableRemove',String(i));rm.onclick=()=>writeList('tables',rawList('tables').filter((_,k)=>k!==i));
      tools.append(see,rm);card.append(tools);
      box.append(card);
    });
    const add=button('Añadir mesa','rvsTableAdd');add.disabled=list.length>=M().MAX_TABLES||!s.plan.zones.length;
    add.onclick=()=>{const z=s.plan.zones[0];writeList('tables',[...rawList('tables'),{id:uid('m'),name:`Mesa ${list.length+1}`,zone:z?.id,seats:{min:1,max:2},shape:'round',x:(z?.x||0)+2,y:(z?.y||0)+2,w:7,h:7}])};
    const r=el('div','rvs-tools');r.append(add);box.append(r);
  }

  function renderClosed(box){
    const s=norm();box.replaceChildren();
    DAYS.forEach((d,i)=>{const l=el('label','rvs-check'),c=el('input');c.type='checkbox';c.checked=s.service.closed.includes(i);c.dataset.rvsClosed=String(i);
      c.addEventListener('change',()=>{const cur=new Set(norm().service.closed);c.checked?cur.add(i):cur.delete(i);set(`${KEY}.service.closed`,[...cur].sort())});
      l.append(c,document.createTextNode(d));box.append(l)});
  }

  function render(){
    if(!built||!panel)return;
    const s=norm();
    panel.querySelectorAll('[data-rvs-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const p=c.dataset.rvsPath;let v=get(p);
      if(p.endsWith('service.times'))v=s.service.times.join(', ');
      if(c.type==='checkbox')c.checked=p.endsWith('exactTable')||p.endsWith('view3d')?v!==false:!!v;
      else if(v!==undefined&&v!==null)c.value=v;
    });
    const server=s.provider.type==='server';
    panel.querySelectorAll('[data-rvs-server]').forEach(n=>n.hidden=!server);
    const warn=panel.querySelector('[data-rvs-ready]');
    if(warn)warn.textContent=!s.enabled?'Sin publicar: «Reservar» sigue yendo a donde estaba.':M().ready(s)?(server?'Publicado con el servidor del restaurante.':'Publicado con disponibilidad SIMULADA (se avisa en pantalla).')
      :server&&!s.provider.endpoint?'Falta la dirección del servidor de reservas.':!s.tables.length?'Faltan mesas.':'Faltan horas de servicio.';
    renderClosed(panel.querySelector('[data-rvs-closed]'));
    renderZones(panel.querySelector('[data-rvs-zones]'));
    renderFeatures(panel.querySelector('[data-rvs-features]'));
    renderMini(panel.querySelector('[data-rvs-mini-box]'));
    renderTables(panel.querySelector('[data-rvs-tables]'));
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel rvs-panel');panel.dataset.panel='reservations';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 41 · RESERVAS'),el('h3','','Reservas con elección de mesa'),
      el('p','','Publicado, los botones «Reservar» de la página abren un plano del restaurante: el cliente elige día, hora, comensales y la mesa exacta (en plano, lista o vista 3D), la retiene unos minutos y confirma. Sin publicar, «Reservar» sigue como estaba.'));
    const s=norm(),P=KEY;
    const g=el('div','rvs-globals');
    const ready=el('p','studio-help rvs-ready');ready.dataset.rvsReady='1';
    const srv=el('div','rvs-grid');srv.dataset.rvsServer='1';
    srv.append(field('Dirección del servidor de reservas (proxy del restaurante)',{value:s.provider.endpoint,path:`${P}.provider.endpoint`,attrs:{placeholder:'https://reservas.mirestaurante.es/api',inputmode:'url'}}),
      field('Id del restaurante',{value:s.provider.restaurantId,path:`${P}.provider.restaurantId`}),
      field('El sistema confirma la mesa exacta',{type:'checkbox',value:s.provider.exactTable,path:`${P}.provider.exactTable`}));
    const srvHelp=el('p','studio-help','Sólo la dirección: las claves del sistema de reservas viven en ese servidor, nunca en la página. Si no confirma la mesa exacta, el cliente la SOLICITA y el personal la asigna.');srvHelp.dataset.rvsServer='1';
    const closed=el('div','rvs-days');closed.dataset.rvsClosed='1';
    g.append(field('Publicar reservas con elección de mesa',{type:'checkbox',value:s.enabled,path:`${P}.enabled`}),ready,
      field('Antetítulo',{value:s.eyebrow,path:`${P}.eyebrow`}),
      field('Titular',{value:s.title,path:`${P}.title`}),
      field('Entradilla',{value:s.lead,path:`${P}.lead`,rows:2}),
      el('h4','','Proveedor'),
      field('Disponibilidad',{value:s.provider.type,path:`${P}.provider.type`,options:[['demo','Demo simulada (no reserva nada real)'],['server','Servidor de reservas del restaurante']]}),
      srv,srvHelp,
      field('Minutos que se retiene la mesa',{type:'number',value:s.provider.holdMinutes,path:`${P}.provider.holdMinutes`,attrs:{min:'1',max:'30'},parse:v=>Math.max(1,Math.min(30,Math.round(Number(v)||5)))}),
      el('h4','','Servicio'),
      field('Horas (separadas por comas)',{value:s.service.times.join(', '),path:`${P}.service.times`,parse:v=>v.split(/[,\s]+/).filter(Boolean)}),
      field('Días que se pueden reservar hacia delante',{type:'number',value:s.service.days,path:`${P}.service.days`,attrs:{min:'1',max:'120'},parse:v=>Math.max(1,Math.min(120,Math.round(Number(v)||21)))}),
      el('span','rvs-k','Cerrado'),closed,
      field('Comensales: mínimo',{type:'number',value:s.party.min,path:`${P}.party.min`,attrs:{min:'1',max:'40'},parse:v=>Math.max(1,Math.round(Number(v)||1))}),
      field('Comensales: máximo',{type:'number',value:s.party.max,path:`${P}.party.max`,attrs:{min:'1',max:'40'},parse:v=>Math.max(1,Math.round(Number(v)||8))}),
      field('Vista 3D',{type:'checkbox',value:s.view3d,path:`${P}.view3d`}),
      el('h4','','Cabecera'),
      field('Foto del restaurante arriba (ruta o URL)',{value:s.cover?.src||'',path:`${P}.cover`,parse:v=>v.trim()?{src:v.trim()}:null,attrs:{placeholder:'assets/…/sala.webp'}}),
      field('La foto es de demostración',{type:'checkbox',value:s.coverDemo,path:`${P}.coverDemo`}),
      el('h4','','Tiempo previsto'),
      field('Enseñar el tiempo del día y la hora elegidos',{type:'checkbox',value:s.weather.enabled||raw().weather?.enabled===true,path:`${P}.weather.enabled`}),
      field('Lugar',{value:s.weather.place,path:`${P}.weather.place`,attrs:{placeholder:'Alicante'}}),
      field('Latitud del restaurante',{type:'number',value:s.weather.lat??'',path:`${P}.weather.lat`,attrs:{step:'0.0001',min:'-90',max:'90'},parse:v=>v===''?null:Number(v)}),
      field('Longitud del restaurante',{type:'number',value:s.weather.lon??'',path:`${P}.weather.lon`,attrs:{step:'0.0001',min:'-180',max:'180'},parse:v=>v===''?null:Number(v)}),
      field('Fuente de la previsión',{value:s.weather.provider,path:`${P}.weather.provider`,options:[['met-norway','MET Norway · gratis, también para uso comercial (recomendada)'],['open-meteo','Open-Meteo · gratis sólo NO comercial, o tu propio servidor Open-Meteo']]}),
      field('Servidor de la previsión (opcional, https)',{value:s.weather.endpoint,path:`${P}.weather.endpoint`,attrs:{placeholder:'https://api.open-meteo.com/v1/forecast',inputmode:'url'}}),
      el('p','studio-help','MET Norway (Instituto Meteorológico de Noruega, api.met.no): gratis y sin clave también para una web comercial; datos CC BY 4.0, se cita en el diálogo. Llega hasta 9 días. Sólo se envían las coordenadas del restaurante, al abrir las reservas.'),
      el('p','studio-help rvs-licence','Licencia: la API gratuita de Open-Meteo es sólo para uso NO comercial. Open-Meteo es código abierto: con un servidor Open-Meteo propio (o un plan comercial detrás de tu servidor, sin clave en la página) pon su dirección arriba. MET Norway pide que su tráfico desde webs sea poco (si crece, un servidor intermedio con caché) y que se le cite: el diálogo ya lo hace.'));
    const zones=el('div','rvs-list');zones.dataset.rvsZones='1';
    const feats=el('div','rvs-list');feats.dataset.rvsFeatures='1';
    const mini=el('div','rvs-minibox');mini.dataset.rvsMiniBox='1';
    const tables=el('div','rvs-list');tables.dataset.rvsTables='1';
    const note=el('p','studio-help');note.dataset.rvsStatus='1';note.setAttribute('aria-live','polite');
    const st=el('style');st.textContent=`
      .rvs-panel .rvs-globals{display:grid;gap:10px;margin:14px 0}
      .rvs-panel .rvs-field{display:grid;gap:6px;font-size:12px}
      .rvs-panel .rvs-check{display:flex;gap:8px;align-items:center;font-size:12px}
      .rvs-panel .rvs-k{font-size:12px;opacity:.75}
      .rvs-panel .rvs-days{display:flex;flex-wrap:wrap;gap:6px 14px}
      .rvs-panel .rvs-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .rvs-panel .rvs-ready{font-weight:600}
      .rvs-panel .rvs-zone{display:grid;grid-template-columns:1.4fr 1fr auto repeat(4,52px) auto;gap:6px;align-items:end;margin:6px 0}
      .rvs-panel .rvs-zone input[type=number]{width:52px}
      .rvs-panel .rvs-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:10px}
      .rvs-panel .rvs-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .rvs-panel .rvs-badge{font-size:10px;opacity:.65}
      .rvs-panel .rvs-demo{color:#f0b44c;opacity:1}
      .rvs-panel .rvs-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .rvs-panel .rvs-thumb{width:64px;height:48px;object-fit:cover;border-radius:6px;background:#1d1c1a}
      .rvs-panel .rvs-mini{position:relative;width:100%;background:#0d0c0b;border:1px solid #2f2e2a;border-radius:8px;overflow:hidden;touch-action:none}
      .rvs-panel .rvs-mz{position:absolute;border:1px dashed #3d3b37;font-size:9px;padding:2px 4px;opacity:.7;pointer-events:none}
      .rvs-panel .rvs-mt{position:absolute;padding:0;border:0;background:#efe9dc;color:#121110;font:700 9px/1 sans-serif;border-radius:3px;cursor:grab}
      .rvs-panel .rvs-mt.is-round{border-radius:50%}
      .rvs-panel .rvs-mz.is-round{border-radius:50%}
      .rvs-panel .rvs-feat{grid-template-columns:repeat(4,minmax(0,1fr)) auto;padding:8px 0;border-top:1px solid #2f2e2a}
      .rvs-panel .rvs-feat>select,.rvs-panel .rvs-feat>input{grid-column:span 2;min-width:0}
      .rvs-panel .rvs-feat input[type=number]{width:100%}
      .rvs-panel .rvs-feat>label,.rvs-panel .rvs-feat>button{grid-row:2}
      .rvs-panel .rvs-prefs{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}
      .rvs-panel .rvs-prefs .rvs-k{flex-basis:100%}
      .rvs-panel .rvs-mt:focus-visible{outline:2px solid #d8ff4f;outline-offset:2px}`;
    panel.append(intro,g,el('h4','','Zonas'),zones,el('h4','','Elementos del plano'),feats,el('h4','','Plano'),mini,el('h4','','Mesas'),tables,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Reservas');navButton.type='button';navButton.dataset.panel='reservations';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.reservationsStudio='ready';
    return true;
  }
  /* repintar rehace los botones. Al ir de un campo a «Quitar», el cambio se guarda al pulsar: si se repinta antes de soltar, el botón
     desaparece bajo el dedo y el toque se pierde. Con el dedo puesto se espera; y quien va con el teclado sigue en su botón */
  let pending=0,pulsado=false,debe=false;
  const suelta=()=>{if(pulsado)setTimeout(()=>{pulsado=false;if(debe)pide()},0)};
  document.addEventListener('pointerdown',e=>{if(panel?.contains(e.target))pulsado=true},true);
  document.addEventListener('pointerup',suelta,true);document.addEventListener('pointercancel',suelta,true);
  const mismo=a=>{const k=a?.matches?.('button')&&panel?.contains(a)&&[...a.attributes].find(x=>x.name.startsWith('data-rvs-'));return k?`button[${k.name}="${CSS.escape(k.value)}"]`:null};
  function pide(){
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      if(pulsado){debe=true;return}
      debe=false;const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.rvsPath||a.dataset.rvsTableField||a.dataset.rvsZoneField||a.dataset.rvsFeatureField||a.dataset.rvsMini))return;
      const k=mismo(a);render();if(k&&!a.isConnected)panel.querySelector(k)?.focus({preventScroll:true});
    });
  }
  document.addEventListener('restaurant:config-applied',pide);
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantReservationsStudio=Object.freeze({open(){install();navButton?.click()},render});
})();
