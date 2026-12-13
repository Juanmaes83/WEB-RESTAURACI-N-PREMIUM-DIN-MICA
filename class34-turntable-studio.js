/* CLASS 34 — MESA GIRATORIA · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.turntable`) y sube fotos a la
   Media Library compartida.

   Lo propio de este motor: qué platos van en la mesa y en qué orden, qué datos salen en
   la ficha (origen, técnica, maridaje…), las raciones que se pueden pedir y cómo es la
   mesa (inclinación, profundidad, desenfoque del fondo, giro solo y colores).
   Sin platos propios, la mesa toma los primeros platos de la carta.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantTurntableModel,cfg=()=>window.RestaurantStudioConfig,
        media=()=>window.RestaurantMedia,picker=()=>window.RestaurantMediaPicker,engine=()=>window.RestaurantTurntable;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const KEY='modules.turntable';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  let panel=null,button=null,built=false;
  const status=t=>{const n=panel?.querySelector('[data-tt-status]');if(n)n.textContent=t||''};
  const raw=()=>get(KEY)||{};
  const items=()=>Array.isArray(raw().items)?raw().items:[];
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  const FIELD_NAMES={meta:'Etiqueta corta',origin:'Origen',technique:'Técnica',pairing:'Maridaje',ingredients:'Ingredientes',allergens:'Alérgenos',note:'Nota del chef',short:'Descripción'};

  function field(label,{type='text',value='',path,rows=0,attrs={},options=null,parse=null}={}){
    const wrap=el('label',type==='checkbox'?'tt-s-field tt-s-check':'tt-s-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)})}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type}
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.ttPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):type==='range'?+c.value:c.value);
    c.addEventListener(type==='checkbox'||type==='color'||type==='range'||options?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }
  const range=(label,path,value,min,max,step)=>field(label,{type:'range',value,path,attrs:{min:String(min),max:String(max),step:String(step)}});

  /* qué datos del plato salen en la ficha: lista [{label, field}] */
  function factsEditor(){
    const box=el('div','tt-s-facts');box.dataset.ttFacts='1';
    const draw=()=>{
      const s=M().normalize(raw(),dishes());const list=s.facts;
      box.replaceChildren(el('span','tt-s-sub','Datos en la ficha'));
      const writeFacts=l=>set(`${KEY}.facts`,l);
      list.forEach((f,i)=>{
        const r=el('div','tt-s-tools');
        const lab=el('input');lab.value=f.label;lab.dataset.ttFact=`${i}:label`;lab.setAttribute('aria-label','Nombre del dato');
        lab.addEventListener('change',()=>{const l=clone(list);l[i]={...l[i],label:lab.value};writeFacts(l)});
        const sel=el('select');sel.dataset.ttFact=`${i}:field`;
        M().FIELDS.forEach(k=>{const o=el('option','',FIELD_NAMES[k]||k);o.value=k;sel.append(o)});sel.value=f.field;
        sel.addEventListener('change',()=>{const l=clone(list);l[i]={...l[i],field:sel.value};writeFacts(l)});
        const rm=el('button','','Quitar');rm.type='button';rm.dataset.ttFactRemove=String(i);rm.onclick=()=>writeFacts(list.filter((_,k)=>k!==i));
        r.append(lab,sel,rm);box.append(r);
      });
      const add=el('button','','Añadir dato');add.type='button';add.dataset.ttFactAdd='1';add.disabled=list.length>=4;
      add.onclick=()=>{const used=new Set(list.map(f=>f.field));const k=M().FIELDS.find(x=>!used.has(x))||'note';writeFacts([...list,{label:FIELD_NAMES[k]||k,field:k}])};
      box.append(add);
    };
    box.draw=draw;draw();return box;
  }

  /* platos propios: la primera edición copia los de la carta para no empezar de cero */
  function ensureItems(){
    if(items().length)return clone(items());
    const s=M().normalize(raw(),dishes());
    return s.items.map(it=>({id:it.id,dishId:it.dishId}));
  }
  const writeItems=l=>set(`${KEY}.items`,l);
  async function upload(i,file){
    if(!file||!/^image\//.test(file.type)){status('La foto tiene que ser una imagen.');return}
    const l=ensureItems(),it=l[i];if(!it)return;
    const ref=`${engine()?.mediaNamespace?.()||'project/turntable/restaurant'}/${it.id}/plato-${Date.now().toString(36)}`;
    status('Guardando en la Media Library…');
    try{await media().save(ref,file)}catch(e){console.error(e);status('No se pudo guardar la foto.');return}
    l[i]={...it,image:{ref}};writeItems(l);
    status('Foto guardada. En la mesa luce mejor recortada (PNG o WebP con fondo transparente).');
  }
  async function choose(i){
    const chosen=await picker()?.open?.({kind:'image',title:'Foto del plato en la mesa'});
    if(!chosen)return;
    const l=ensureItems();if(!l[i])return;l[i]={...l[i],image:{ref:chosen.ref}};writeItems(l);
  }
  async function thumbSrc(m){
    if(m?.ref){try{const u=await media()?.url?.(m.ref);if(u)return u}catch{}}
    return m?.src||'';
  }
  function show(i,openCard=false){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>{
      document.querySelector('#turntable')?.scrollIntoView({behavior:'instant',block:'center'});
      const e=engine();e?.turnTo?.(i);if(openCard)setTimeout(()=>e?.open?.(i),500);
    },160);
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-tt-path]').forEach(c=>{
      if(document.activeElement===c||!c.closest('[data-tt-globals]'))return;
      const v=get(c.dataset.ttPath);
      if(c.type==='checkbox')c.checked=!!v;else if(v!==undefined&&v!==null)c.value=Array.isArray(v)?v.join(', '):v;
    });
    panel.querySelector('[data-tt-facts]')?.draw?.();
    const s=M().normalize(raw(),dishes());
    const open=new Set([...panel.querySelectorAll('details[data-tt-item][open]')].map(d=>d.dataset.ttItem));
    const body=panel.querySelector('[data-tt-body]');body.innerHTML='';
    body.append(el('p','studio-help',s.explicit
      ?'Platos elegidos por el restaurante, en el orden en que giran.'
      :`Sin platos propios: la mesa lleva los ${s.items.length} primeros platos de la carta. Al editar uno, se guardan como platos propios.`));
    const menu=dishes();
    s.items.forEach((it,i)=>{
      const card=el('details','tt-s-card');card.dataset.ttItem=it.id;card.open=open.has(it.id);
      const sum=el('summary'),th=el('img','tt-s-thumb');th.alt='';thumbSrc(it.image).then(u=>{th.src=u});
      sum.append(el('span','tt-s-badge',M().pad(i,s.items.length)),th,el('strong','',it.label||it.id),el('span','tt-s-badge',it.price||''));
      const edit=(k,v)=>{const l=ensureItems();if(!l[i])return;l[i]={...l[i],[k]:v};writeItems(l)};
      const raw_=items()[i]||{};
      const input=(label,k,value)=>{const w=el('label','tt-s-field');const c=el('input');c.value=value||'';c.placeholder=k==='label'?it.label:k==='meta'?it.meta:'';
        c.dataset.ttItemField=`${it.id}:${k}`;c.addEventListener('change',()=>edit(k,c.value));w.append(el('span','',label),c);return w};
      const dishSel=el('select');dishSel.dataset.ttItemField=`${it.id}:dishId`;
      [['','— ninguno —'],...menu.map(d=>[d.id,d.name||d.id])].forEach(([v,t])=>{const o=el('option','',t);o.value=v;dishSel.append(o)});
      dishSel.value=it.dishId||'';dishSel.addEventListener('change',()=>edit('dishId',dishSel.value));
      const dishWrap=el('label','tt-s-field');dishWrap.append(el('span','','Plato de la carta (da la foto, el precio, la ficha y el pedido)'),dishSel);
      card.append(sum,dishWrap,input('Nombre en la mesa (vacío = el de la carta)','label',raw_.label),
        input('Etiqueta arriba a la derecha (vacío = la de la carta)','meta',raw_.meta));
      const r=el('div','tt-s-tools');r.append(el('span','tt-s-sub','Foto en la mesa'));
      const up=el('label','upload-btn','Subir');const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.ttUpload=it.id;
      f.addEventListener('change',()=>upload(i,f.files?.[0]));up.append(f);
      const pick=el('button','','Media Library');pick.type='button';pick.onclick=()=>choose(i);
      r.append(up,pick);
      if(raw_.image){const q=el('button','','Usar la foto del plato');q.type='button';q.dataset.ttClear=it.id;
        q.onclick=()=>{const l=ensureItems();if(!l[i])return;const nn={...l[i]};delete nn.image;l[i]=nn;writeItems(l)};r.append(q)}
      card.append(r);
      const tools=el('div','tt-s-tools');
      const see=el('button','','Ver en la página ↗');see.type='button';see.dataset.ttShow=it.id;see.onclick=()=>show(i,true);
      const mv=(d,t)=>{const b=el('button','',t);b.type='button';b.dataset.ttMove=`${it.id}:${d}`;b.disabled=i+d<0||i+d>=s.items.length;
        b.onclick=()=>{const l=ensureItems();[l[i],l[i+d]]=[l[i+d],l[i]];writeItems(l)};return b};
      const rm=el('button','','Quitar de la mesa');rm.type='button';rm.dataset.ttRemove=it.id;rm.disabled=s.items.length<=2;
      rm.onclick=()=>writeItems(ensureItems().filter((_,k)=>k!==i));
      tools.append(see,mv(-1,'↑'),mv(1,'↓'),rm);card.append(tools);
      body.append(card);
    });
    const add=el('button','','Añadir plato');add.type='button';add.dataset.ttAdd='1';add.disabled=s.items.length>=12;
    add.onclick=()=>{const l=ensureItems();const used=new Set(l.map(x=>x.dishId));const d=menu.find(x=>!used.has(x.id))||menu[0];
      writeItems([...l,{id:`plato-${Date.now().toString(36)}`,dishId:d?.id||''}])};
    const reset=el('button','','Volver a los platos de la carta');reset.type='button';reset.dataset.ttReset='1';reset.disabled=!s.explicit;
    reset.onclick=()=>writeItems([]);
    const rr=el('div','tt-s-tools');rr.append(add,reset);body.append(rr);
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel tt-s-panel');panel.dataset.panel='turntable';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 34 · MESA GIRATORIA'),el('h3','','Mesa giratoria'),
      el('p','','Una bandeja giratoria con los platos alrededor. Se gira arrastrando; el plato de delante da su número, nombre y precio, y con un clic pasa a una ficha con sus datos y «Añadir al pedido» (si el Pedido está encendido) o «Ver la ficha».'));
    const g=el('div','tt-s-globals');g.dataset.ttGlobals='1';
    const s=M().normalize(raw(),dishes()),T=s.table,L=s.labels;
    g.append(field('Publicar sección',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),
      field('Antetítulo',{value:s.eyebrow,path:`${KEY}.eyebrow`}),
      field('Titular',{value:s.title,path:`${KEY}.title`}),
      field('Entradilla',{value:s.lead,path:`${KEY}.lead`,rows:2}),
      field('Recuento arriba a la izquierda ({n} = número de platos)',{value:L.count,path:`${KEY}.labels.count`}),
      field('Aviso para girar',{value:L.hint,path:`${KEY}.labels.hint`}),
      field('Botón para volver',{value:L.back,path:`${KEY}.labels.back`}),
      field('Botón del pedido',{value:L.add,path:`${KEY}.labels.add`}),
      field('Botón de la ficha',{value:L.dish,path:`${KEY}.labels.dish`}),
      field('Platos de la carta si no hay platos propios',{type:'number',value:s.fromMenu,path:`${KEY}.fromMenu`,attrs:{min:'0',max:'12',step:'1'},parse:v=>Math.max(0,Math.min(12,parseInt(v,10)||0))}),
      factsEditor(),
      field('Nombre de las raciones',{value:s.qty.label,path:`${KEY}.qty.label`}),
      field('Raciones que se pueden pedir (separadas por comas)',{value:s.qty.options.join(', '),path:`${KEY}.qty.options`,
        parse:v=>String(v).split(/[,\s]+/).map(x=>parseInt(x,10)).filter(x=>x>=1&&x<=12)}),
      range('Inclinación de la mesa',`${KEY}.table.tilt`,T.tilt,.15,.6,.01),
      range('Profundidad (lo pequeño que se ve el fondo)',`${KEY}.table.depth`,T.depth,0,.8,.01),
      range('Desenfoque del fondo',`${KEY}.table.blur`,T.blur,0,8,.1),
      range('Giro solo (grados por segundo, 0 = quieta)',`${KEY}.table.auto`,T.auto,0,20,1),
      field('Fotos de los platos',{value:T.crop,path:`${KEY}.table.crop`,options:[['none','Recortadas (fondo transparente)'],['round','Con fondo: recortar en círculo']]}),
      field('Color del borde',{type:'color',value:T.rim,path:`${KEY}.table.rim`}),
      field('Color de la mesa',{type:'color',value:T.surface,path:`${KEY}.table.surface`}));
    const body=el('div','tt-s-body');body.dataset.ttBody='1';
    const note=el('p','studio-help');note.dataset.ttStatus='1';
    const st=el('style');st.textContent=`
      .tt-s-panel .tt-s-globals{display:grid;gap:10px;margin:14px 0}
      .tt-s-panel .tt-s-field{display:grid;gap:6px;font-size:12px}
      .tt-s-panel .tt-s-check{display:flex;gap:8px;align-items:center}
      .tt-s-panel .tt-s-facts{display:grid;gap:6px}
      .tt-s-panel .tt-s-sub{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-right:4px}
      .tt-s-panel .tt-s-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .tt-s-panel .tt-s-card summary{display:flex;gap:10px;align-items:center;cursor:pointer;flex-wrap:wrap}
      .tt-s-panel .tt-s-thumb{width:36px;height:36px;object-fit:contain;border-radius:8px;background:#1d1c1a}
      .tt-s-panel .tt-s-badge{font-size:10px;opacity:.65}
      .tt-s-panel .tt-s-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}`;
    panel.append(intro,g,el('h4','','Platos en la mesa'),body,note,st);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Mesa giratoria');button.type='button';button.dataset.panel='turntable';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.turntableStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.ttPath||a.dataset.ttItemField||a.dataset.ttFact))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantTurntableStudio=Object.freeze({open(){install();button?.click()},render});
})();
