/* FS03 · Portada modular — editor en el Studio (panel Pedido, ?tienda=ensayo).

   Ordena los bloques de la tienda arrastrando o con ↑/↓ (teclado), los muestra u oculta,
   edita sus textos y referencias y añade o quita bloques. Cada cambio se guarda al momento
   (con el deshacer del Studio). «Volver a la tienda original» borra la lista: sin ella la
   tienda es la de FS01. Los recomendados se eligen en «Carta comercial» (FS02). */
import {BLOCK_TYPES,normalizeBlocks,moveBlock,moveBlockTo,patchBlock,addBlock,removeBlock,starterBlocks,safeLink,safeMedia} from './blocks.mjs';

const W=window,D=document,KEY='modules.storefront.blocks',TZ='modules.storefront.timezone';
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const write=(k,v)=>{const C=W.RestaurantStudioConfig;if(C.patch)C.patch({[k]:v},{immediate:true});else C.set(k,v)};
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const ZONES=['Europe/Madrid','Atlantic/Canary','Europe/Lisbon','Europe/London','America/Mexico_City','America/Bogota','America/Argentina/Buenos_Aires'];

export function mount(panel){
  if(panel.querySelector('.fs-blocks-admin'))return;
  const box=el('section','fs-admin fs-blocks-admin');box.setAttribute('aria-labelledby','fs-blocks-title');
  const h=el('h4','fs-admin-title','Portada de la tienda · ensayo');h.id='fs-blocks-title';
  const help=el('p','fs-admin-help','Elige qué bloques ve el cliente y en qué orden: arrastra o usa ↑ y ↓. Cada cambio se guarda al momento y se puede deshacer desde el Studio.');
  const status=el('p','fs-admin-status');status.setAttribute('role','status');
  const tzRow=el('label','fs-admin-tz','Huso horario del local (para las fechas de las ofertas) ');
  const tz=el('select');ZONES.forEach(z=>tz.append(new Option(z,z)));tzRow.append(tz);
  const list=el('ol','fs-blocks-list');
  const addRow=el('div','fs-admin-add');
  const addType=el('select');addType.setAttribute('aria-label','Tipo de bloque');Object.entries(BLOCK_TYPES).forEach(([k,v])=>addType.append(new Option(v,k)));
  const addBtn=el('button','','Añadir bloque');addBtn.type='button';addRow.append(addType,addBtn);
  const start=el('button','fs-admin-save','Empezar con la portada modular');start.type='button';
  const reset=el('button','','Volver a la tienda original');reset.type='button';
  const foot=el('div','fs-admin-actions');foot.append(start,reset);
  box.append(h,help,status,tzRow,list,addRow,foot);
  panel.append(box);

  const say=t=>{status.textContent=t};
  const blocks=()=>normalizeBlocks(get(KEY));
  let open=new Set(),dragId='';
  const commitList=(next,msg)=>{write(KEY,next);if(msg)say(msg);render()};

  function field(label,input){const l=el('label','fs-bfield');l.append(el('span','',label),input);return l}
  function textInput(b,key,label,max){
    const i=el(key==='text'?'textarea':'input');i.value=b[key]||'';i.maxLength=max||280;i.dataset.fsBlk=`${b.id}:${key}`;
    i.onchange=()=>commitList(patchBlock(blocks(),b.id,{[key]:i.value}),`${label} guardado.`);
    return field(label,i);
  }
  function dishPicker(b,max){
    const box=el('fieldset','fs-bdishes');box.append(el('legend','',`Platos (máx. ${max})`));
    (get('dishes')||[]).filter(d=>d&&d.id&&d.enabled!==false).forEach(d=>{
      const l=el('label','fs-admin-feat');const c=el('input');c.type='checkbox';c.checked=b.dishIds.includes(d.id);c.dataset.fsBlk=`${b.id}:dish:${d.id}`;
      c.onchange=()=>{const cur=blocks().find(x=>x.id===b.id)?.dishIds||[];
        if(c.checked&&cur.length>=max){c.checked=false;say(`Como máximo ${max} platos.`);return}
        commitList(patchBlock(blocks(),b.id,{dishIds:c.checked?[...cur,d.id]:cur.filter(x=>x!==d.id)}),'Platos actualizados.')};
      l.append(c,D.createTextNode(' '+(d.name||d.id)));box.append(l);
    });
    return box;
  }
  function editor(b){
    const e=el('div','fs-beditor');
    if(b.type==='hero'){e.append(textInput(b,'title','Título',90),textInput(b,'text','Texto'))}
    else if(b.type==='offer'){
      const from=el('input');from.type='date';from.value=b.from;from.dataset.fsBlk=`${b.id}:from`;
      const until=el('input');until.type='date';until.value=b.until;until.dataset.fsBlk=`${b.id}:until`;
      const dates=()=>{if(from.value&&until.value&&until.value<from.value){say('La fecha de fin es anterior a la de inicio.');return}commitList(patchBlock(blocks(),b.id,{from:from.value,until:until.value}),'Fechas guardadas.')};
      from.onchange=dates;until.onchange=dates;
      e.append(textInput(b,'title','Título',90),textInput(b,'text','Texto'),field('Desde',from),field('Hasta (incluido)',until),dishPicker(b,6));
    }
    else if(b.type==='ingredients'){e.append(dishPicker(b,6))}
    else if(b.type==='delivery'){
      for(const [k,t] of [['pickup','Recogida en el local'],['delivery','Entrega a domicilio']]){
        const l=el('label','fs-admin-feat');const c=el('input');c.type='checkbox';c.checked=b[k];c.dataset.fsBlk=`${b.id}:${k}`;
        c.onchange=()=>commitList(patchBlock(blocks(),b.id,{[k]:c.checked}),`${t}: ${c.checked?'sí':'no'}.`);l.append(c,D.createTextNode(' '+t));e.append(l);
      }
      e.append(textInput(b,'text','Nota'));
    }
    else if(b.type==='story'){
      const link=el('input');link.value=b.link;link.dataset.fsBlk=`${b.id}:link`;
      link.onchange=()=>{if(!safeLink(link.value)){say('Enlace no válido: usa https://, tel:, mailto: o #sección.');link.value=blocks().find(x=>x.id===b.id)?.link||'#story';return}commitList(patchBlock(blocks(),b.id,{link:link.value}),'Enlace guardado.')};
      const src=el('input');src.value=b.media?.src||'';src.placeholder='assets/… o https://…';src.dataset.fsBlk=`${b.id}:src`;
      const kind=el('select');[['image','Foto'],['video','Vídeo']].forEach(([v,t])=>kind.append(new Option(t,v)));kind.value=b.media?.kind||'image';
      const alt=el('input');alt.value=b.media?.alt||'';alt.dataset.fsBlk=`${b.id}:alt`;
      const media=()=>{if(src.value&&!safeMedia(src.value)){say('Medio no válido: una ruta assets/… o una dirección https.');return}
        commitList(patchBlock(blocks(),b.id,{media:src.value?{src:src.value,kind:kind.value,alt:alt.value}:null}),src.value?'Medio guardado.':'Medio quitado.')};
      src.onchange=media;kind.onchange=media;alt.onchange=media;
      e.append(textInput(b,'title','Título',90),textInput(b,'text','Texto'),field('Enlace «Conoce la historia»',link),field('Foto o vídeo',src),field('Tipo',kind),field('Descripción del medio',alt),
        el('p','fs-admin-help','El botón «Reservar mesa» abre la reserva de siempre.'));
    }
    else if(b.type==='contact'){
      const rows=[...b.links,{label:'',href:''},{label:'',href:''}].slice(0,4);
      rows.forEach((l,i)=>{
        const lab=el('input');lab.value=l.label;lab.placeholder='Texto';lab.setAttribute('aria-label',`Texto del enlace ${i+1}`);lab.dataset.fsBlk=`${b.id}:l${i}`;
        const href=el('input');href.value=l.href;href.placeholder='#visit, tel:, mailto: o https://';href.setAttribute('aria-label',`Destino del enlace ${i+1}`);href.dataset.fsBlk=`${b.id}:h${i}`;
        const saveLinks=()=>{if(href.value&&!safeLink(href.value)){say('Enlace no válido: usa https://, tel:, mailto: o #sección.');return}
          const next=rows.map((r,k)=>k===i?{label:lab.value,href:href.value}:r);commitList(patchBlock(blocks(),b.id,{links:next}),'Contacto guardado.')};
        lab.onchange=saveLinks;href.onchange=saveLinks;
        const r=el('div','fs-admin-add');r.append(lab,href);e.append(r);
      });
    }
    else e.append(el('p','fs-admin-help',{featured:'Muestra los platos marcados como «Recomendado» en Carta comercial (máximo 8).',categories:'Buscador, categorías y tarjetas de la carta.',composer:'Abre el compositor de platos si está activo en el Studio.'}[b.type]));
    return e;
  }
  /* al retirar un campo con foco, el navegador dispara su «change» (blur) y este vuelve a
     guardar y repintar: se evita la reentrada y se repinta una vez al terminar */
  let painting=false,again=false;
  function render(){
    if(painting){again=true;return}
    painting=true;
    try{paint()}finally{painting=false}
    if(again){again=false;render()}
  }
  function paint(){
    const focus=D.activeElement?.dataset?.fsBlk||'';
    const bs=blocks();
    tz.value=get(TZ)||'Europe/Madrid';
    start.hidden=!!bs;reset.hidden=!bs;addRow.hidden=!bs;
    box.dataset.mode=bs?'custom':'default';
    if(!bs){list.replaceChildren(el('li','fs-admin-help','Ahora la tienda usa su composición original (buscador y carta).'));return}
    list.replaceChildren(...bs.map((b,i)=>{
      const li=el('li','fs-block-row');li.dataset.block=b.id;li.draggable=true;
      const name=el('strong','',BLOCK_TYPES[b.type]+(b.title?` · ${b.title}`:''));
      const vis=el('label','fs-admin-feat');const c=el('input');c.type='checkbox';c.checked=b.visible;c.dataset.fsBlk=`${b.id}:visible`;
      c.setAttribute('aria-label',`Mostrar ${BLOCK_TYPES[b.type]}`);c.onchange=()=>commitList(patchBlock(bs,b.id,{visible:c.checked}),`${BLOCK_TYPES[b.type]} ${c.checked?'visible':'oculto'}.`);
      vis.append(c,D.createTextNode(' Visible'));
      const up=el('button','','↑');up.type='button';up.disabled=i===0;up.setAttribute('aria-label',`Subir ${BLOCK_TYPES[b.type]}`);up.dataset.fsBlk=`${b.id}:up`;
      const down=el('button','','↓');down.type='button';down.disabled=i===bs.length-1;down.setAttribute('aria-label',`Bajar ${BLOCK_TYPES[b.type]}`);down.dataset.fsBlk=`${b.id}:down`;
      up.onclick=()=>commitList(moveBlock(bs,b.id,-1),`${BLOCK_TYPES[b.type]} sube al puesto ${i}.`);
      down.onclick=()=>commitList(moveBlock(bs,b.id,1),`${BLOCK_TYPES[b.type]} baja al puesto ${i+2}.`);
      const ed=el('button','',open.has(b.id)?'Cerrar':'Editar');ed.type='button';ed.setAttribute('aria-expanded',String(open.has(b.id)));ed.dataset.fsBlk=`${b.id}:edit`;
      ed.onclick=()=>{open.has(b.id)?open.delete(b.id):open.add(b.id);render()};
      const rm=el('button','','Quitar');rm.type='button';rm.dataset.fsBlk=`${b.id}:rm`;rm.setAttribute('aria-label',`Quitar ${BLOCK_TYPES[b.type]}`);
      rm.onclick=()=>commitList(removeBlock(bs,b.id),`${BLOCK_TYPES[b.type]} quitado.`);
      const bar=el('div','fs-block-bar');bar.append(el('span','fs-grip','⠿'),name,vis,up,down,ed,rm);
      li.append(bar);if(open.has(b.id))li.append(editor(b));
      li.addEventListener('dragstart',e=>{dragId=b.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',b.id);li.classList.add('is-drag')});
      li.addEventListener('dragend',()=>li.classList.remove('is-drag'));
      li.addEventListener('dragover',e=>{if(dragId){e.preventDefault();e.dataTransfer.dropEffect='move'}});
      li.addEventListener('drop',e=>{e.preventDefault();const id=dragId||e.dataTransfer.getData('text/plain');dragId='';if(id&&id!==b.id)commitList(moveBlockTo(blocks(),id,i),`${BLOCK_TYPES[bs.find(x=>x.id===id)?.type]||'Bloque'} movido al puesto ${i+1}.`)});
      return li;
    }));
    if(focus)list.querySelector(`[data-fs-blk="${CSS.escape(focus)}"]`)?.focus();
  }
  tz.onchange=()=>{write(TZ,tz.value);say(`Huso horario: ${tz.value}.`)};
  addBtn.onclick=()=>{const next=addBlock(blocks(),addType.value);open.add(next.at(-1).id);commitList(next,`${BLOCK_TYPES[addType.value]} añadido al final.`)};
  start.onclick=()=>{commitList(starterBlocks(),'Portada modular activada: misma tienda, con bloques nuevos apagados.');list.querySelector('input')?.focus()};
  reset.onclick=()=>{commitList(null,'Tienda original restaurada.');start.focus()};
  D.addEventListener('restaurant:config-applied',()=>{if(!box.contains(D.activeElement)||D.activeElement?.tagName==='BUTTON')render()});
  render();
}

export function attach(){
  const find=()=>D.querySelector('#studio .studio-panel[data-panel="order"]');
  const tryMount=()=>{const p=find();if(p){mount(p);return true}return false};
  if(tryMount())return;
  const mo=new MutationObserver(()=>{if(tryMount())mo.disconnect()});
  mo.observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});
  setTimeout(()=>mo.disconnect(),30000);
}
