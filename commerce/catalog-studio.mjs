/* FS02 · Catálogo administrable — bloque del Studio dentro del panel Pedido (?tienda=ensayo).

   No es otra lista de platos: edita, por plato del Studio, su categoría, su estado
   (borrador / publicado / archivado) y si es recomendado. El agotado sigue en
   «Disponibilidad» del Pedido y aquí solo se muestra. Se trabaja sobre una copia: la
   tienda puede previsualizarla y nada se guarda hasta pulsar «Guardar».
   Guardar comprueba la revisión: si otra sesión guardó antes, aparece un conflicto
   recuperable (cargar la guardada o aplicar mis cambios encima). */
import {normalizeAdmin,setItem,upsertCategory,moveCategory,archiveCategory,restoreCategory,commit,adminRows,STATES} from './catalog-admin.mjs';
import {slug} from './catalog.mjs';

const W=window,D=document,KEY='modules.storefront.catalog';
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const STATE_LABEL={draft:'Borrador',published:'Publicado',archived:'Archivado'};
const markKey=()=>`restaurant.fs02.catalog.${slug(get('brand.name')||'local')}`;
const readMark=()=>{try{return normalizeAdmin(JSON.parse(localStorage.getItem(markKey())||'null'))}catch{return normalizeAdmin(null)}};
/* lo guardado: la configuración o, si otra pestaña guardó una revisión mayor, esa */
const stored=()=>{const c=normalizeAdmin(get(KEY)),m=readMark();return m.revision>c.revision?m:c};

export function mount(panel){
  if(panel.querySelector('.fs-catalog-admin'))return;
  const box=el('section','fs-admin fs-catalog-admin');box.setAttribute('aria-labelledby','fs-admin-title');
  const h=el('h4','fs-admin-title','Carta comercial · ensayo');h.id='fs-admin-title';
  const help=el('p','fs-admin-help','Organiza la tienda de prueba (?tienda=ensayo): categorías, borradores y recomendados. Los precios, extras y agotados se siguen editando arriba, en el Pedido.');
  const status=el('p','fs-admin-status');status.setAttribute('role','status');
  const conflict=el('div','fs-admin-conflict');conflict.hidden=true;conflict.setAttribute('role','alert');

  /* categorías */
  const catsBox=el('fieldset','fs-admin-cats');catsBox.append(el('legend','','Categorías'));
  const catList=el('ol','fs-admin-catlist');
  const addRow=el('div','fs-admin-add');
  const addEs=el('input');addEs.placeholder='Nueva categoría';addEs.setAttribute('aria-label','Nombre de la nueva categoría (español)');
  const addEn=el('input');addEn.placeholder='English name';addEn.setAttribute('aria-label','Nombre de la nueva categoría (inglés)');
  const addBtn=el('button','','Añadir');addBtn.type='button';
  addRow.append(addEs,addEn,addBtn);
  catsBox.append(catList,addRow);

  /* platos */
  const dishBox=el('fieldset','fs-admin-dishes');dishBox.append(el('legend','','Platos de la carta'));
  const filters=el('div','fs-admin-filters');
  const q=el('input');q.type='search';q.placeholder='Buscar plato';q.setAttribute('aria-label','Buscar plato en el catálogo');
  const fState=el('select');fState.setAttribute('aria-label','Filtrar por estado');
  [['','Todos'],['published','Publicados'],['draft','Borradores'],['archived','Archivados'],['featured','Recomendados'],['soldOut','Agotados']].forEach(([v,t])=>fState.append(new Option(t,v)));
  const fCat=el('select');fCat.setAttribute('aria-label','Filtrar por categoría');
  filters.append(q,fState,fCat);
  const counts=el('p','fs-admin-counts');counts.setAttribute('aria-live','polite');
  const table=el('div','fs-admin-rows');
  dishBox.append(filters,counts,table);

  const actions=el('div','fs-admin-actions');
  const preview=el('button','','Previsualizar en la tienda');preview.type='button';preview.setAttribute('aria-pressed','false');
  const undo=el('button','','Deshacer');undo.type='button';
  const discard=el('button','','Descartar');discard.type='button';
  const save=el('button','fs-admin-save','Guardar');save.type='button';
  actions.append(preview,undo,discard,save);
  box.append(h,help,status,conflict,catsBox,dishBox,actions);
  panel.append(box);

  let base=stored(),work=base,history=[],previewOn=false;
  const dirty=()=>JSON.stringify({...work,revision:0})!==JSON.stringify({...base,revision:0});
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.id);
  const say=t=>{status.textContent=t};
  function edit(result,msg){
    if(!result.ok){say(({'reassign-required':'Esta categoría tiene platos: elige a cuál moverlos antes de archivarla.','featured-limit':'Máximo 8 recomendados.','category-archived':'Esa categoría está archivada.','empty-label':'Escribe un nombre.','edge':'Ya está en el extremo.'})[result.error]||'No se pudo aplicar.');return false}
    history.push(work);work=result.value;if(msg)say(msg);render();pushPreview();return true;
  }
  const pushPreview=()=>W.RestaurantStorefront?.preview?.(previewOn?work:null);

  function renderCats(){
    const focus=D.activeElement?.dataset?.fsAdm||'';
    catList.replaceChildren(...work.categories.map((c,i)=>{
      const li=el('li','fs-admin-cat');li.dataset.cat=c.id;if(c.archived)li.dataset.archived='true';
      const es=el('input');es.value=c.labels.es||'';es.setAttribute('aria-label',`Nombre en español de ${c.labels.es}`);es.dataset.fsAdm=`es:${c.id}`;
      const en=el('input');en.value=c.labels.en||'';en.placeholder='English';en.setAttribute('aria-label',`Nombre en inglés de ${c.labels.es}`);en.dataset.fsAdm=`en:${c.id}`;
      es.onchange=()=>edit(upsertCategory(work,{id:c.id,labels:{es:es.value}}),'Nombre actualizado (sin guardar).');
      en.onchange=()=>edit(upsertCategory(work,{id:c.id,labels:{en:en.value}}),'Nombre en inglés actualizado (sin guardar).');
      const up=el('button','','↑');up.type='button';up.setAttribute('aria-label',`Subir ${c.labels.es}`);up.disabled=i===0;up.dataset.fsAdm=`up:${c.id}`;
      const down=el('button','','↓');down.type='button';down.setAttribute('aria-label',`Bajar ${c.labels.es}`);down.disabled=i===work.categories.length-1;down.dataset.fsAdm=`down:${c.id}`;
      up.onclick=()=>edit(moveCategory(work,c.id,-1),`${c.labels.es} sube.`);
      down.onclick=()=>edit(moveCategory(work,c.id,1),`${c.labels.es} baja.`);
      li.append(es,en,up,down);
      if(c.archived){
        const r=el('button','','Restaurar');r.type='button';r.dataset.fsAdm=`restore:${c.id}`;r.onclick=()=>edit(restoreCategory(work,c.id),`${c.labels.es} restaurada.`);li.append(el('span','fs-admin-tag','Archivada'),r);
      }else{
        const to=el('select');to.setAttribute('aria-label',`Mover sus platos a`);to.append(new Option('Mover platos a…',''));
        work.categories.filter(o=>o.id!==c.id&&!o.archived).forEach(o=>to.append(new Option(o.labels.es,o.id)));
        const ar=el('button','','Archivar');ar.type='button';ar.dataset.fsAdm=`archive:${c.id}`;
        ar.onclick=()=>edit(archiveCategory(work,c.id,{dishes:dishes(),reassignTo:to.value}),`${c.labels.es} archivada.`);
        li.append(to,ar);
      }
      return li;
    }));
    if(focus)catList.querySelector(`[data-fs-adm="${CSS.escape(focus)}"]`)?.focus();
  }
  function renderRows(){
    const focus=D.activeElement?.dataset?.fsAdm||'';
    const cats=work.categories.filter(c=>!c.archived);
    const keep=fCat.value;fCat.replaceChildren(new Option('Todas las categorías',''),...work.categories.map(c=>new Option(c.labels.es,c.id)));fCat.value=keep;
    const {rows,counts:c}=adminRows(work,dishes(),{query:q.value,state:fState.value,category:fCat.value,unavailable:get('modules.order.unavailable')||[]});
    counts.textContent=`${rows.length} de ${c.total} · ${c.published} publicados · ${c.draft} borradores · ${c.archived} archivados · ${c.featured} recomendados · ${c.soldOut} agotados`;
    table.replaceChildren(...rows.map(r=>{
      const row=el('div','fs-admin-row');row.dataset.dish=r.id;
      const name=el('strong','',r.name);
      const cat=el('select');cat.setAttribute('aria-label',`Categoría de ${r.name}`);cat.dataset.fsAdm=`cat:${r.id}`;
      const own=work.categories.some(x=>x.id===r.categoryId);
      if(!own)cat.append(new Option(`${r.categoryId} (de la carta)`,r.categoryId));
      cats.forEach(x=>cat.append(new Option(x.labels.es,x.id)));cat.value=r.categoryId;
      cat.onchange=()=>edit(setItem(work,r.id,{categoryId:cat.value}),`${r.name}: categoría cambiada (sin guardar).`);
      const st=el('select');st.setAttribute('aria-label',`Estado de ${r.name}`);st.dataset.fsAdm=`state:${r.id}`;
      STATES.forEach(s=>st.append(new Option(STATE_LABEL[s],s)));st.value=r.state;
      st.onchange=()=>edit(setItem(work,r.id,{state:st.value}),`${r.name}: ${STATE_LABEL[st.value].toLowerCase()} (sin guardar).`);
      const fl=el('label','fs-admin-feat');const fb=el('input');fb.type='checkbox';fb.checked=r.featured;fb.dataset.fsAdm=`feat:${r.id}`;
      fb.onchange=()=>{if(!edit(setItem(work,r.id,{featured:fb.checked}),fb.checked?`${r.name} recomendado.`:`${r.name} ya no es recomendado.`))fb.checked=!fb.checked};
      fl.append(fb,D.createTextNode(' Recomendado'));
      row.append(name,cat,st,fl);
      if(r.soldOut)row.append(el('span','fs-admin-tag','Agotado'));
      if(r.hidden)row.append(el('span','fs-admin-tag','Apagado en la carta'));
      return row;
    }));
    if(focus)table.querySelector(`[data-fs-adm="${CSS.escape(focus)}"]`)?.focus();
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
    renderCats();renderRows();
    save.disabled=!dirty();discard.disabled=!dirty();undo.disabled=!history.length;
    box.dataset.revision=String(base.revision);box.dataset.dirty=String(dirty());
  }
  function showConflict(res){
    conflict.hidden=false;conflict.replaceChildren(el('p','',`Otra sesión guardó la revisión ${res.current.revision} mientras editabas. Tus cambios siguen aquí.`));
    const load=el('button','','Cargar la versión guardada');load.type='button';
    const mine=el('button','','Aplicar mis cambios encima');mine.type='button';
    load.onclick=()=>{base=res.current;work=base;history=[];conflict.hidden=true;say(`Cargada la revisión ${base.revision}.`);render();pushPreview()};
    mine.onclick=()=>{base=res.current;conflict.hidden=true;doSave()};
    conflict.append(load,mine);load.focus();
  }
  function doSave(){
    const res=commit(stored(),work,base.revision);
    if(!res.ok){showConflict(res);return}
    /* «Guardar» es explícito: se persiste ya, sin esperar al guardado diferido del Studio */
    const C=W.RestaurantStudioConfig;if(C.patch)C.patch({[KEY]:res.value},{immediate:true});else C.set(KEY,res.value);
    try{localStorage.setItem(markKey(),JSON.stringify(res.value))}catch{}
    base=normalizeAdmin(res.value);work=base;history=[];
    say(`Guardado · revisión ${base.revision}.`);render();pushPreview();
  }

  addBtn.onclick=()=>{if(edit(upsertCategory(work,{labels:{es:addEs.value,en:addEn.value}}),`Categoría «${addEs.value.trim()}» añadida (sin guardar).`)){addEs.value='';addEn.value='';addEs.focus()}};
  [q,fState,fCat].forEach(n=>n.addEventListener(n===q?'input':'change',renderRows));
  preview.onclick=()=>{previewOn=!previewOn;preview.setAttribute('aria-pressed',String(previewOn));pushPreview();say(previewOn?'La tienda muestra tu copia sin guardar.':'La tienda vuelve a lo guardado.')};
  undo.onclick=()=>{if(!history.length)return;work=history.pop();say('Deshecho.');render();pushPreview()};
  discard.onclick=()=>{work=base;history=[];say('Cambios descartados.');render();pushPreview()};
  save.onclick=doSave;
  /* otra pestaña guardó: si no hay cambios propios se adopta; si los hay, se avisa al guardar */
  const onStorage=e=>{if(e.key!==markKey())return;const s=stored();if(s.revision<=base.revision)return;
    if(!dirty()){base=s;work=s;render();pushPreview();say(`Actualizado a la revisión ${s.revision} guardada en otra sesión.`)}
    else say(`Otra sesión guardó la revisión ${s.revision}. Al guardar podrás elegir qué conservar.`)};
  W.addEventListener('storage',onStorage);
  /* la carta cambió (platos, agotados): se repinta la lista sin tocar la copia de trabajo */
  D.addEventListener('restaurant:config-applied',()=>{if(!box.contains(D.activeElement)||D.activeElement===q)renderRows()});
  render();
  W.RestaurantCatalogAdmin=Object.freeze({state:()=>({base:base.revision,dirty:dirty(),work:JSON.parse(JSON.stringify(work))})});
}

/* espera a que el Pedido monte su panel en el Studio */
export function attach(){
  const find=()=>D.querySelector('#studio .studio-panel[data-panel="order"]');
  const tryMount=()=>{const p=find();if(p){mount(p);return true}return false};
  if(tryMount())return;
  const mo=new MutationObserver(()=>{if(tryMount())mo.disconnect()});
  mo.observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});
  setTimeout(()=>mo.disconnect(),30000);
}
