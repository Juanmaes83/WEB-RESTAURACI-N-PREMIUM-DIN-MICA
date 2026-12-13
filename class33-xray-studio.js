/* CLASS 33 — RAYOS X · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.xray`) y sube fotos a la Media
   Library compartida.

   Lo propio de este motor: cada escena tiene una foto de FUERA y, si el restaurante la
   tiene, una foto de DENTRO con el mismo encuadre (el corte del plato, la cocina detrás
   de la sala). Sin foto de dentro, la lente revela la misma foto con otra mirada.
   Sin escenas propias, la sección toma los primeros platos de la carta.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantXrayModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantXray;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const KEY='modules.xray';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  let panel=null,button=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-xr-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const items=()=>Array.isArray(raw().items)?raw().items:[];
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const LOOK_NAMES={radiografia:'Radiografía',calor:'Calor'};

  function field(label,{type='text',value='',path,rows=0,attrs={},options=null,parse=null}={}){
    const wrap=el('label',type==='checkbox'?'xr-s-field xr-s-check':'xr-s-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)})}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type}
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.xrPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):type==='range'?+c.value:c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='range'||options?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  const range=(label,path,value,min,max,step)=>field(label,{type:'range',value,path,attrs:{min:String(min),max:String(max),step:String(step)}});

  /* escenas propias: la primera edición copia las de la carta para no empezar de cero */
  function ensureItems(){
    if(items().length)return clone(items());
    const s=M().normalize(raw(),dishes());
    return s.items.map(it=>({id:it.id,dishId:it.dishId,label:'',caption:''}));
  }
  const writeItems=l=>set(`${KEY}.items`,l);
  async function upload(i,slot,file){
    if(!file||!/^image\//.test(file.type)){status('La foto tiene que ser una imagen.');return}
    const l=ensureItems(),it=l[i];if(!it)return;
    const ref=`${engine()?.mediaNamespace?.()||'project/xray/restaurant'}/${it.id}/${slot}-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la foto.');return}
    l[i]={...it,[slot]:{ref}};writeItems(l);
    status(slot==='inner'?'Foto de dentro guardada. Tiene que tener el MISMO encuadre que la de fuera.':'Foto de fuera guardada.');
  }
  async function choose(i,slot){
    const chosen=await picker()?.open?.({kind:'image',title:slot==='inner'?'Foto de dentro':'Foto de fuera'});
    if(!chosen)return;
    const l=ensureItems();if(!l[i])return;l[i]={...l[i],[slot]:{ref:chosen.ref}};writeItems(l);
  }
  async function thumbSrc(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  function show(i){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>{
      document.querySelector('#xray')?.scrollIntoView({behavior:'instant',block:'center'});
      const e=engine();e?.select?.(i);setTimeout(()=>e?.lensAt?.(.5,.5),250);
    },160);
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-xr-path]').forEach(c=>{
      if(document.activeElement===c||!c.closest('[data-xr-globals]'))return;
      const v=get(c.dataset.xrPath);
      if(c.type==='checkbox')c.checked=!!v;else if(v!==undefined&&v!==null)c.value=v;
    });
    const s=M().normalize(raw(),dishes());
    const open=new Set([...panel.querySelectorAll('details[data-xr-item][open]')].map(d=>d.dataset.xrItem));
    const body=panel.querySelector('[data-xr-body]');body.innerHTML='';
    body.append(el('p','studio-help',s.explicit
      ?'Escenas elegidas por el restaurante, en este orden.'
      :`Sin escenas propias: la sección muestra los ${s.items.length} primeros platos de la carta. Al editar una, se guardan como escenas propias.`));
    const menu=dishes();
    s.items.forEach((it,i)=>{
      const card=el('details','xr-s-card');card.dataset.xrItem=it.id;card.open=open.has(it.id);
      const sum=el('summary'),th=el('img','xr-s-thumb');th.alt='';thumbSrc(it.outer).then(u=>{th.src=u});
      const th2=el('img','xr-s-thumb');th2.alt='';if(it.inner)thumbSrc(it.inner).then(u=>{th2.src=u});else th2.hidden=true;
      sum.append(el('span','xr-s-badge',String(i+1).padStart(2,'0')),th,th2,el('strong','',it.label||it.id),
        el('span','xr-s-badge',it.inner?'con foto de dentro':LOOK_NAMES[it.look]||it.look));
      const edit=(k,v)=>{const l=ensureItems();if(!l[i])return;l[i]={...l[i],[k]:v};writeItems(l)};
      const input=(label,k,value,rows=0)=>{const w=el('label','xr-s-field');const c=rows?el('textarea'):el('input');if(rows)c.rows=rows;
        c.value=value||'';c.dataset.xrItemField=`${it.id}:${k}`;c.addEventListener('change',()=>edit(k,c.value));w.append(el('span','',label),c);return w};
      const dishSel=el('select');dishSel.dataset.xrItemField=`${it.id}:dishId`;
      [['','— ninguno —'],...menu.map(d=>[d.id,d.name||d.id])].forEach(([v,t])=>{const o=el('option','',t);o.value=v;dishSel.append(o)});
      dishSel.value=it.dishId||'';dishSel.addEventListener('change',()=>edit('dishId',dishSel.value));
      const dishWrap=el('label','xr-s-field');dishWrap.append(el('span','','Plato de la carta (da la foto de fuera y «Ver la ficha»)'),dishSel);
      const lookSel=el('select');lookSel.dataset.xrItemField=`${it.id}:look`;
      M().LOOKS.forEach(v=>{const o=el('option','',LOOK_NAMES[v]||v);o.value=v;lookSel.append(o)});
      lookSel.value=it.look==='foto'?s.look:it.look;lookSel.disabled=!!it.inner;lookSel.addEventListener('change',()=>edit('look',lookSel.value));
      const lookWrap=el('label','xr-s-field');lookWrap.append(el('span','',it.inner?'Mirada (no se usa: hay foto de dentro)':'Mirada de la lente sin foto de dentro'),lookSel);
      card.append(sum,input('Nombre de la escena',`label`,it.label),input('Pie de foto',`caption`,it.caption,2),dishWrap,lookWrap);
      const row=(slot,title)=>{
        const r=el('div','xr-s-tools');r.append(el('span','xr-s-sub',title));
        const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.xrUpload=`${it.id}:${slot}`;
        f.addEventListener('change',()=>upload(i,slot,f.files?.[0]));up.append(f);
        const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(i,slot);
        r.append(up,pick);
        const has=items()[i]?.[slot];
        if(has){const q=el('button','',slot==='inner'?'Quitar foto de dentro':'Usar la foto del plato');q.type='button';q.dataset.xrClear=`${it.id}:${slot}`;
          q.onclick=()=>{const l=ensureItems();if(!l[i])return;const n={...l[i]};delete n[slot];l[i]=n;writeItems(l)};r.append(q)}
        return r;
      };
      card.append(row('outer','Foto de fuera'),row('inner','Foto de dentro (mismo encuadre)'));
      const tools=el('div','xr-s-tools');
      const see=el('button','','Ver en la página ↗');see.type='button';see.dataset.xrShow=it.id;see.onclick=()=>show(i);
      const mv=(d,t)=>{const b=el('button','',t);b.type='button';b.dataset.xrMove=`${it.id}:${d}`;b.disabled=i+d<0||i+d>=s.items.length;
        b.onclick=()=>{const l=ensureItems();[l[i],l[i+d]]=[l[i+d],l[i]];writeItems(l)};return b};
      const rm=el('button','','Quitar escena');rm.type='button';rm.dataset.xrRemove=it.id;rm.disabled=s.items.length<=1;
      rm.onclick=()=>writeItems(ensureItems().filter((_,k)=>k!==i));
      tools.append(see,mv(-1,'↑'),mv(1,'↓'),rm);card.append(tools);
      body.append(card);
    });
    const add=el('button','','Añadir escena');add.type='button';add.dataset.xrAdd='1';
    add.onclick=()=>{const l=ensureItems();const used=new Set(l.map(x=>x.dishId));const d=menu.find(x=>!used.has(x.id))||menu[0];
      writeItems([...l,{id:`escena-${Date.now().toString(36)}`,dishId:d?.id||'',label:'',caption:''}])};
    const reset=el('button','','Volver a los platos de la carta');reset.type='button';reset.dataset.xrReset='1';reset.disabled=!s.explicit;
    reset.onclick=()=>writeItems([]);
    const r=el('div','xr-s-tools');r.append(add,reset);body.append(r);
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel xr-s-panel');panel.dataset.panel='xray';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 33 · RAYOS X'),el('h3','','Rayos X'),
      el('p','','Una lente sigue al cursor y deja ver lo que hay dentro: el corte del plato o la cocina detrás de la sala. Sube la foto de dentro con el mismo encuadre que la de fuera; sin ella, la lente revela la misma foto como radiografía o en calor.'));
    const g=el('div','xr-s-globals');g.dataset.xrGlobals='1';
    const s=M().normalize(raw(),dishes()),L=s.lens;
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${KEY}.eyebrow`}),
      field('Titular (entra palabra a palabra)',{value:s.title,path:`${KEY}.title`}),
      field('Entradilla',{value:s.lead,path:`${KEY}.lead`,rows:2}),
      field('Aviso con ratón',{value:s.hint.pointer,path:`${KEY}.hint.pointer`}),
      field('Aviso en móvil',{value:s.hint.touch,path:`${KEY}.hint.touch`}),
      field('Botón para destapar',{value:s.labels.inside,path:`${KEY}.labels.inside`}),
      field('Botón para volver',{value:s.labels.outside,path:`${KEY}.labels.outside`}),
      field('Mirada por defecto (sin foto de dentro)',{value:s.look,path:`${KEY}.look`,options:M().LOOKS.map(v=>[v,LOOK_NAMES[v]||v])}),
      field('Platos de la carta si no hay escenas propias',{type:'number',value:s.fromMenu,path:`${KEY}.fromMenu`,attrs:{min:'0',max:'12',step:'1'},parse:v=>Math.max(0,Math.min(12,parseInt(v,10)||0))}),
      range('Tamaño de la lente',`${KEY}.lens.size`,L.size,.15,.7,.01),
      range('Borde difuminado',`${KEY}.lens.edge`,L.edge,0,.6,.01),
      range('Rapidez con la que sigue al cursor',`${KEY}.lens.follow`,L.follow,.05,1,.01),
      field('Color del aro',{type:'color',value:L.ring,path:`${KEY}.lens.ring`}));
    const body=el('div','xr-s-body');body.dataset.xrBody='1';
    const note=el('p','studio-help');note.dataset.xrStatus='1';
    const st=el('style');st.textContent=`
      .xr-s-panel .xr-s-globals{display:grid;gap:10px;margin:14px 0}
      .xr-s-panel .xr-s-field{display:grid;gap:6px;font-size:12px}
      .xr-s-panel .xr-s-check{display:flex;gap:8px;align-items:center}
      .xr-s-panel .xr-s-sub{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-right:4px}
      .xr-s-panel .xr-s-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .xr-s-panel .xr-s-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .xr-s-panel .xr-s-thumb{width:36px;height:36px;object-fit:cover;border-radius:8px;background:#1d1c1a}
      .xr-s-panel .xr-s-badge{font-size:10px;opacity:.65}
      .xr-s-panel .xr-s-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}`;
    panel.append(intro,g,el('h4','','Escenas'),body,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Rayos X');button.type='button';button.dataset.panel='xray';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.xrayStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.xrPath||a.dataset.xrItemField))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantXrayStudio=Object.freeze({open(){install();button?.click()},render});
})();
