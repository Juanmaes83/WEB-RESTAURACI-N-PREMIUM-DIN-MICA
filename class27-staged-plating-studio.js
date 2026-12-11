/* CLASS 27 — EMPLATADO POR ETAPAS · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe únicamente por
   `RestaurantStudioConfig.set` (mutate → applyAll → persist) y sube medios a la Media
   Library compartida (`RestaurantMedia` → `RestaurantStore`). Ningún almacén propio.

   DÓNDE ESCRIBE CADA COSA
     La sección                  → modules.stagedPlating.{enabled,dishId,showLabels}
     Textos, paleta, medios       → dishes.<i>.plating.*   (el plato es su dueño)

   Las refs de medios llevan el restaurante en el nombre
   (`project/staged-plating/<marca>/<plato>/<pieza>-<t>`), así que dos restaurantes con
   un `dish-02` cada uno nunca comparten un fichero por casualidad.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantStagedPlatingModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,
        engine=()=>window.RestaurantStagedPlating;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const SECTION='modules.stagedPlating';
  const STAGE_NAMES={suspended:'Etapa 1 · Suspendido',decomposed:'Etapa 2 · Despiece',served:'Etapa 3 · Servido'};
  let panel=null,button=null,built=false;

  const settings=()=>M().normalize(get(SECTION));
  const dishes=()=>get('dishes')||[];
  function target(){
    const list=dishes(),s=settings();
    const d=M().resolveDish(list,s.dishId)||list.find(x=>x.id===s.dishId)||list[0]||null;
    return {dish:d,index:d?list.indexOf(d):-1};
  }
  const base=()=>`dishes.${target().index}.plating`;
  const status=t=>{const n=panel?.querySelector('[data-sp-status]');if(n)n.textContent=t||''};

  function input(label,{type='text',value='',path,rows=0,attrs={}}={}){
    const wrap=el('label',type==='checkbox'?'sp-field sp-check':'sp-field');
    const c=rows?el('textarea'):el('input');
    if(rows)c.rows=rows;else c.type=type;
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    if(path){
      c.dataset.spPath=path;
      c.addEventListener(type==='checkbox'||type==='color'?'change':'input',()=>{
        set(c.dataset.spPath,type==='checkbox'?c.checked:c.value);
      });
      if(type==='color')c.addEventListener('input',()=>set(c.dataset.spPath,c.value));
    }
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));
    else wrap.append(el('span','',label),c);
    return wrap;
  }

  /* ------------------------------------------------------------------ medios */
  async function upload(path,file,key){
    if(!file||!file.type.startsWith('image/')){status('Selecciona una imagen (PNG o WebP con transparencia).');return}
    const {dish}=target();if(!dish)return;
    const ns=engine()?.mediaNamespace?.()||'project/staged-plating/restaurant';
    const ref=`${ns}/${dish.id}/${key}-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la imagen.');return}
    const current=get(path)||{};
    set(path,{...current,ref,alt:current.alt||''});
    status('Imagen guardada en la Media Library y vinculada a esta pieza.');
  }
  async function choose(path){
    const chosen=await picker()?.open?.({kind:'image',title:'Recorte para el emplatado'});
    if(!chosen)return;
    const current=get(path)||{};
    set(path,{...current,ref:chosen.ref});
  }
  function restore(path){
    const current={...(get(path)||{})};delete current.ref;
    set(path,current);status('Se vuelve a usar el recurso original del preset.');
  }
  function mediaTools(path,key){
    const m=get(path)||{};
    const row=el('div','sp-media');
    const up=el('label','upload-btn','Subir imagen');
    const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.spUpload=key;
    f.addEventListener('change',()=>upload(path,f.files?.[0],key));
    up.append(f);
    const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(path);
    row.append(up,pick);
    if(m.ref){
      const r=el('button','','Restaurar original');r.type='button';r.onclick=()=>restore(path);
      row.append(r,el('code','sp-ref',m.ref));
    }else if(m.src){row.append(el('code','sp-ref',m.src.split('/').slice(-2).join('/')))}
    return row;
  }

  /* ------------------------------------------------------------------ render */
  function render(){
    if(!built||!panel)return;
    const s=settings(),{dish,index}=target();
    panel.querySelectorAll('[data-sp-global]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.spGlobal);
      if(c.type==='checkbox')c.checked=c.dataset.spGlobal.endsWith('showLabels')?v!==false:v===true;
    });
    const sel=panel.querySelector('[data-sp-dish]');
    if(sel&&document.activeElement!==sel){
      sel.innerHTML='';
      dishes().forEach(d=>{
        const n=d.plating?.pieces?.length;
        const o=el('option','',`${d.name||d.id}${n?` · ${n} piezas`:' · sin composición'}`);o.value=d.id;sel.append(o);
      });
      sel.value=dish?.id||'';
    }
    const body=panel.querySelector('[data-sp-body]');
    body.innerHTML='';
    if(!dish){body.append(el('p','studio-help','No hay platos en la carta.'));return}
    if(!dish.plating?.pieces?.length){
      const p=el('p','studio-help','Este plato todavía no tiene composición por etapas. Crea una base con sus ingredientes y sube un recorte con transparencia por pieza.');
      const b=el('button','studio-primary','Crear composición base');b.type='button';b.dataset.spTemplate='1';
      b.onclick=()=>{set(`dishes.${index}.plating`,M().template(dish));set(`${SECTION}.dishId`,dish.id)};
      body.append(p,b);return;
    }
    const pl=M().normalizePlating(dish.plating),root=`dishes.${index}.plating`;

    const jump=el('div','sp-jump');
    [['suspended','Ver etapa 1'],['decomposed','Ver etapa 2'],['served','Ver etapa 3']].forEach(([k,t])=>{
      const b=el('button','',t);b.type='button';b.dataset.spJump=k;
      b.onclick=()=>{if(!settings().enabled)set(`${SECTION}.enabled`,true);
        window.RestaurantStudioShell?.close?.();
        setTimeout(()=>engine()?.goTo?.(k),220)};
      jump.append(b);
    });
    body.append(jump);

    for(const k of M().STAGES){
      const g=el('fieldset','sp-group');g.append(el('legend','',STAGE_NAMES[k]));
      const st=pl.stages[k],p=`${root}.stages.${k}`;
      g.append(input('Antetítulo',{value:st.eyebrow,path:`${p}.eyebrow`}),
        input('Titular',{value:st.title,path:`${p}.title`}),
        input('Texto',{value:st.body,path:`${p}.body`,rows:2}));
      if(k==='served')g.append(input('Botón de reserva',{value:st.cta,path:`${p}.cta`}));
      g.append(input('Fondo',{type:'color',value:pl.palette[k],path:`${root}.palette.${k}`}));
      body.append(g);
    }

    const plate=el('fieldset','sp-group');plate.append(el('legend','','Plato de servicio'));
    plate.append(mediaTools(`${root}.plate.media`,'plate'));
    body.append(plate);

    const list=el('div','sp-pieces');
    pl.pieces.forEach((pc,i)=>{
      const card=el('details','sp-piece-card');card.dataset.spPiece=pc.id;
      const sum=el('summary');
      sum.append(el('strong','',pc.label||pc.id),el('span','sp-badge',`${String(i+1).padStart(2,'0')} · ${pc.ingredient||'pieza'}${pc.media?.ref?' · Media Library':''}`));
      card.append(sum);
      const p=`${root}.pieces.${i}`;
      card.append(input('Etiqueta',{value:pc.label,path:`${p}.label`}),
        input('Nota',{value:pc.note,path:`${p}.note`}),
        mediaTools(`${p}.media`,pc.id));
      list.append(card);
    });
    body.append(el('h4','sp-subtitle','Piezas · la misma pieza en las tres etapas'),list);
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel sp-panel');panel.dataset.panel='staged-plating';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 27 · EMPLATADO POR ETAPAS'),el('h3','','Emplatado'),
      el('p','','Un plato en tres estados —suspendido, despiece y servido— recorrido con el scroll. Las mismas piezas viajan de una composición a otra y terminan en el plato. Los textos, etiquetas y medios pertenecen al plato de este restaurante.'));
    panel.append(intro);
    const g=el('div','sp-globals');
    const on=input('Publicar sección',{type:'checkbox',value:settings().enabled,path:`${SECTION}.enabled`});
    on.querySelector('input').dataset.spGlobal=`${SECTION}.enabled`;
    const labels=input('Mostrar etiquetas',{type:'checkbox',value:settings().showLabels,path:`${SECTION}.showLabels`});
    labels.querySelector('input').dataset.spGlobal=`${SECTION}.showLabels`;
    const dishRow=el('label','sp-field');dishRow.append(el('span','','Plato'));
    const sel=el('select');sel.dataset.spDish='1';
    sel.addEventListener('change',()=>set(`${SECTION}.dishId`,sel.value));
    dishRow.append(sel);
    g.append(on,labels,dishRow);
    panel.append(g);
    const body=el('div','sp-body-edit');body.dataset.spBody='1';panel.append(body);
    const note=el('p','studio-help');note.dataset.spStatus='1';panel.append(note);
    const style=el('style');style.textContent=`
      .sp-panel .sp-globals,.sp-panel .sp-group{display:grid;gap:10px;margin:14px 0}
      .sp-panel .sp-group{border:1px solid #2f2e2a;border-radius:14px;padding:12px 14px}
      .sp-panel legend{padding:0 6px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#bdb6aa}
      .sp-panel .sp-field{display:grid;gap:6px;font-size:12px}
      .sp-panel .sp-check{display:flex;gap:8px;align-items:center}
      .sp-panel .sp-media,.sp-panel .sp-jump{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
      .sp-panel .sp-ref{font-size:10px;opacity:.7;word-break:break-all}
      .sp-panel .sp-piece-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .sp-panel .sp-piece-card summary{display:flex;justify-content:space-between;gap:8px;cursor:pointer}
      .sp-panel .sp-badge{font-size:10px;opacity:.65}`;
    panel.append(style);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Emplatado');button.type='button';button.dataset.panel='staged-plating';
    const project=nav.querySelector('[data-panel="project"]');
    nav.insertBefore(button,project||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.stagedPlatingStudio='ready';
    return true;
  }

  /* El panel se redibuja con cada cambio de config, salvo el campo que tiene el foco. */
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&a.dataset.spPath){
        /* mientras se escribe, sólo se actualizan las piezas que no son el campo activo */
        return;
      }
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);

  window.RestaurantStagedPlatingStudio=Object.freeze({open(){install();button?.click()},render});
})();
