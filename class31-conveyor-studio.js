/* CLASS 31 — CINTA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.conveyor`) y sube fotos a la Media
   Library compartida.

   Lo propio de este motor: el orden de los platos ES el orden de la cinta, cada plato
   elige su cerámica (o va sin plato si la foto ya lo trae) y la cinta tiene su ritmo
   (distancia entre platos, pausa en cada uno, recorrido por plato).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantConveyorModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantConveyor;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const KEY='modules.conveyor';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  let panel=null,button=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-cv-status]');if(n)n.textContent=t||''};
  const items=()=>get(`${KEY}.items`)||[];
  const clone=v=>JSON.parse(JSON.stringify(v));

  function field(label,{type='text',value='',path,rows=0,attrs={},options=null}={}){
    const wrap=el('label',type==='checkbox'?'cv-field cv-check':'cv-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)})}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type}
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.cvPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:type==='range'?+c.value:c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='range'||options?'change':'input',write);
    if(type==='color')c.addEventListener('input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  const range=(label,path,value,min,max,step)=>field(label,{type:'range',value,path,attrs:{min:String(min),max:String(max),step:String(step)}});

  async function upload(i,file){
    if(!file||!/^image\//.test(file.type)){status('La foto tiene que ser una imagen.');return}
    const it=items()[i];if(!it)return;
    const ref=`${engine()?.mediaNamespace?.()||'project/conveyor/restaurant'}/${it.id}/photo-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la foto.');return}
    set(`${KEY}.items.${i}.image`,{...(it.image||{}),ref});
    status('Foto guardada. Mejor una foto cenital con fondo transparente; si ya trae su plato, elige «Sin plato».');
  }
  async function choose(i){
    const chosen=await picker()?.open?.({kind:'image',title:'Foto del plato'});
    if(chosen)set(`${KEY}.items.${i}.image`,{...(items()[i]?.image||{}),ref:chosen.ref});
  }
  async function thumbSrc(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  function show(i){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>engine()?.goTo?.(i),120);
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-cv-path]').forEach(c=>{
      if(document.activeElement===c||!c.closest('[data-cv-globals]'))return;
      const v=get(c.dataset.cvPath);
      if(c.type==='checkbox')c.checked=c.dataset.cvPath.endsWith('loop')?v!==false:!!v;else if(v!==undefined)c.value=v;
    });
    const open=new Set([...panel.querySelectorAll('details[data-cv-item][open]')].map(d=>d.dataset.cvItem));
    const body=panel.querySelector('[data-cv-body]');body.innerHTML='';
    const list=items();
    list.forEach((it,i)=>{
      const P=`${KEY}.items.${i}`;
      const card=el('details','cv-card');card.dataset.cvItem=it.id;card.open=open.has(it.id);
      const sum=el('summary');
      const th=el('img','cv-thumb');th.alt='';thumbSrc(it.image).then(u=>{th.src=u});
      sum.append(el('span','cv-badge',String(i+1).padStart(2,'0')),th,el('strong','',it.name||it.id));
      card.append(sum,
        field('Nombre',{value:it.name,path:`${P}.name`}),
        field('Descripción',{value:it.desc,path:`${P}.desc`,rows:2}),
        field('Precio',{value:it.price,path:`${P}.price`}),
        field('Plato',{value:it.plate||'ceramic',path:`${P}.plate`,options:[['ceramic','Cerámica (la foto va encima)'],['none','Sin plato (la foto ya lo trae)']]}),
        field('Color del plato',{type:'color',value:it.plateColor||'#efece6',path:`${P}.plateColor`}),
        field('Color del borde',{type:'color',value:it.plateRim||'#d9d4cb',path:`${P}.plateRim`}),
        range('Tamaño de la comida en el plato',`${P}.scale`,it.scale??1,.4,1.4,.01));
      const row=el('div','cv-tools');
      const up=el('label','upload-btn','Subir foto');
      const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.cvUpload=it.id;
      f.addEventListener('change',()=>upload(i,f.files?.[0]));up.append(f);
      const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(i);
      const see=el('button','','Ver en la cinta ↗');see.type='button';see.dataset.cvShow=it.id;see.onclick=()=>show(i);
      row.append(up,pick,see);
      if(it.image?.ref&&it.image?.src){
        const r=el('button','','Restaurar original');r.type='button';
        r.onclick=()=>{const m={...it.image};delete m.ref;set(`${P}.image`,m)};row.append(r);
      }
      const mv=(d,t)=>{const b=el('button','',t);b.type='button';b.dataset.cvMove=`${it.id}:${d}`;b.disabled=i+d<0||i+d>=list.length;
        b.onclick=()=>{const l=clone(items());[l[i],l[i+d]]=[l[i+d],l[i]];set(`${KEY}.items`,l)};return b};
      const rm=el('button','','Quitar');rm.type='button';rm.dataset.cvRemove=it.id;rm.disabled=list.length<=2;
      rm.onclick=()=>set(`${KEY}.items`,items().filter((_,k)=>k!==i));
      row.append(mv(-1,'←'),mv(1,'→'),rm);
      if(it.image?.ref)row.append(el('code','cv-ref',it.image.ref));
      card.append(row);body.append(card);
    });
    const add=el('button','','Añadir plato (copia del último)');add.type='button';add.dataset.cvAdd='1';
    add.onclick=()=>{const l=items(),c=clone(l[l.length-1]||{});c.id=`plato-${Date.now().toString(36)}`;c.name=`${c.name||'Plato'} (copia)`;set(`${KEY}.items`,[...l,c])};
    body.append(add);
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel cv-panel');panel.dataset.panel='conveyor';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 31 · CINTA'),el('h3','','Cinta'),
      el('p','','La carta desfila en una cinta vista desde arriba o colgada de una barra (charcutería, obrador). El orden de la lista es el orden de la cinta; el plato que pasa por el centro muestra su nombre, descripción y precio.'));
    const g=el('div','cv-globals');g.dataset.cvGlobals='1';
    const s=M().normalize(get(KEY)),D=s.layout.desktop,Mo=s.layout.mobile,B=s.belt,Mv=s.motion,Hg=s.hang;
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${KEY}.eyebrow`}),
      field('Titular',{value:s.title,path:`${KEY}.title`}),
      field('Botón',{value:s.cta.label,path:`${KEY}.cta.label`}),
      field('Enlace del botón (vacío = reserva del restaurante)',{value:s.cta.href,path:`${KEY}.cta.href`}),
      el('p','cv-sub','Ritmo de la cinta'),
      range('Distancia entre platos',`${KEY}.motion.pitch`,Mv.pitch,1.05,3,.01),
      range('Pausa en cada plato',`${KEY}.motion.dwell`,Mv.dwell,0,.8,.01),
      range('Recorrido por plato (scroll)',`${KEY}.motion.length`,Mv.length,30,160,1),
      field('Cinta sin fin (los platos vuelven a pasar)',{type:'checkbox',value:Mv.loop,path:`${KEY}.motion.loop`}),
      el('p','cv-sub','Estilo'),
      field('Cómo desfila la carta',{value:s.style,path:`${KEY}.style`,options:[['belt','Cinta vista desde arriba'],['hang','Colgado: barra con ganchos y etiqueta al pasar']]}),
      field('Barra (colgado)',{type:'color',value:Hg.bar,path:`${KEY}.hang.bar`}),
      field('Cordel (colgado)',{type:'color',value:Hg.cord,path:`${KEY}.hang.cord`}),
      range('Balanceo máximo, en grados (0 = sin balanceo)',`${KEY}.hang.sway`,Hg.sway,0,30,1),
      range('Largo del cordel',`${KEY}.hang.drop`,Hg.drop,.1,1,.01),
      range('Alto de las piezas (1 = plato; más para jamones o panes largos)',`${KEY}.hang.tall`,Hg.tall,1,2.6,.05),
      el('p','cv-sub','Cinta y mesa'),
      field('Lamas',{type:'color',value:B.slat,path:`${KEY}.belt.slat`}),
      field('Juntas',{type:'color',value:B.seam,path:`${KEY}.belt.seam`}),
      field('Raíles',{type:'color',value:B.rail,path:`${KEY}.belt.rail`}),
      field('Mesa',{type:'color',value:B.table,path:`${KEY}.belt.table`}),
      field('Texto',{type:'color',value:B.ink,path:`${KEY}.belt.ink`}),
      range('Lamas por plato',`${KEY}.belt.slats`,B.slats,2,9,1),
      el('p','cv-sub','Posición · escritorio'),
      range('Altura de la cinta',`${KEY}.layout.desktop.y`,D.y,.15,.85,.01),range('Alto máximo de la cinta',`${KEY}.layout.desktop.band`,D.band,.12,.7,.01),
      range('Platos visibles a lo ancho',`${KEY}.layout.desktop.visible`,D.visible,1.2,5,.1),
      el('p','cv-sub','Posición · móvil'),
      range('Altura de la cinta',`${KEY}.layout.mobile.y`,Mo.y,.15,.85,.01),range('Alto máximo de la cinta',`${KEY}.layout.mobile.band`,Mo.band,.12,.7,.01),
      range('Platos visibles a lo ancho',`${KEY}.layout.mobile.visible`,Mo.visible,1.2,5,.1));
    const body=el('div','cv-body');body.dataset.cvBody='1';
    const note=el('p','studio-help');note.dataset.cvStatus='1';
    const st=el('style');st.textContent=`
      .cv-panel .cv-globals{display:grid;gap:10px;margin:14px 0}
      .cv-panel .cv-field{display:grid;gap:6px;font-size:12px}
      .cv-panel .cv-check{display:flex;gap:8px;align-items:center}
      .cv-panel .cv-sub{margin:8px 0 0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
      .cv-panel .cv-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .cv-panel .cv-card summary{display:flex;gap:10px;align-items:center;cursor:pointer}
      .cv-panel .cv-thumb{width:36px;height:36px;object-fit:contain;border-radius:50%;background:#1d1c1a}
      .cv-panel .cv-badge{font-size:10px;opacity:.65}
      .cv-panel .cv-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .cv-panel .cv-ref{font-size:10px;opacity:.7;word-break:break-all}`;
    panel.append(intro,g,el('h4','','Platos (en el orden de la cinta)'),body,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Cinta');button.type='button';button.dataset.panel='conveyor';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.conveyorStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&a.dataset.cvPath)return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantConveyorStudio=Object.freeze({open(){install();button?.click()},render});
})();
