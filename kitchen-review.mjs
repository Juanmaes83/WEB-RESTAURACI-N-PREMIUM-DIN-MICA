export const groups={
  contains:['Contiene','Gluten','Crustáceos','Huevos','Pescado','Cacahuetes','Soja','Leche','Frutos de cáscara','Apio','Mostaza','Sésamo','Sulfitos','Altramuces','Moluscos'],
  diets:['Preferencias de dieta','Vegetariana','Vegana']
};
groups.traces=['Posibles trazas',...groups.contains.slice(1)];
export function recipe(d){
  return JSON.stringify([d.id,d.name,d.ingredients,d.recipe,d.technique,d.short,d.description,d.allergens,d.note,d.origin,d.components]);
}
export function review(d,fields){
  const selection={};
  for(const [key,[, ...allowed]] of Object.entries(groups)){
    const list=fields[key]||[];
    if(!Array.isArray(list)||list.some(x=>!allowed.includes(x)))throw Error('Selección no válida');
    selection[key]=[...new Set(list)];
  }
  const owner=String(fields.owner||'').trim();
  if(fields.approved&&(!owner||!String(d.ingredients||d.recipe||'').trim()))
    throw Error('Para revisar hacen falta ingredientes y un responsable.');
  return {...selection,owner,approved:!!fields.approved,date:new Date().toISOString(),recipe:recipe(d)};
}
function wellFormed(record){
  return typeof record?.owner==='string' && typeof record.approved==='boolean'
    && typeof record.date==='string' && /^\d{4}-\d{2}-\d{2}T/.test(record.date) && Number.isFinite(Date.parse(record.date))
    && Object.entries(groups).every(([key,options])=>Array.isArray(record[key])
      && record[key].every(value=>options.slice(1).includes(value)));
}
export function approvedFor(d,record){
  return !!d && wellFormed(record) && record.approved && !!record.owner.trim()
    && !!String(d.ingredients||d.recipe||'').trim() && record.recipe===recipe(d);
}
export function summary(d,record){
  if(!approvedFor(d,record))return ['Pendiente de revisión de cocina. Consulta en sala.'];
  const lines=['Revisión de cocina · '+record.date.slice(0,10)];
  for(const [key,[label]] of Object.entries(groups)){
    if(record[key]?.length)lines.push(label+' · '+record[key].join(', '));
  }
  return [...lines,'Consulta en sala antes de pedir si tienes alergias.'];
}
// La carta pública nunca usa el almacenamiento del visitante.
const published=new Map();
export function bindPublication(dishes,rows){
  published.clear();
  if(!Array.isArray(dishes)||!Array.isArray(rows))return;
  for(const d of dishes){
    if(!d?.id||dishes.filter(v=>v?.id===d.id).length!==1)continue;
    const matches=rows.filter(v=>v?.id===d.id);
    if(matches.length!==1)continue;
    const {date,contains,traces,diets}=matches[0];
    const record={owner:'Cocina',approved:true,recipe:recipe(d),date,contains,traces,diets};
    if(approvedFor(d,record))published.set(d.id,record);
  }
}
// Only enabled by the test site response. Never apply a stale request after suspension.
export function watchPublication(load,dishes){
  let timer,active,dialog;
  const recipes=dishes.map(recipe);
  function update(rows){
    const previous=JSON.stringify([...published]);
    bindPublication(dishes,dishes.every((d,i)=>recipe(d)===recipes[i])?rows:[]);
    if(JSON.stringify([...published])!==previous)window.dispatchEvent(new Event('restaurant:kitchen-change'));
  }
  function stop(){
    clearTimeout(timer);
    active?.abort();
    active=null;
  }
  async function check(){
    stop();
    if(dialog?.dataset.outdated==='true')return;
    if(document.hidden||!dialog?.open)return;
    const controller=active=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),7000);
    let rows=[];
    try{rows=await load(controller.signal)}catch{/* No conservar aprobaciones sin verificar. */}
    finally{clearTimeout(timeout)}
    if(active!==controller)return;
    active=null;
    if(!controller.signal.aborted&&rows?.stale){
      // La publicación cambió o se retiró: no se vuelve a consultar hasta recargar.
      update([]);
      dialog.dataset.outdated='true';
      window.dispatchEvent(new Event('restaurant:publication-changed'));
      return;
    }
    update(controller.signal.aborted||!Array.isArray(rows)?[]:rows);
    if(dialog.open&&!document.hidden)timer=setTimeout(check,25000);
  }
  function suspend(){stop();update([])}
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():check());
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',e=>{if(e.persisted)check()});
  function opened(){
    if(!dialog){
      dialog=document.getElementById('reading-menu');
      dialog.addEventListener('close',()=>{if(!dialog.open)suspend()});
      timer=setTimeout(check,25000);
    }else check();
  }
  window.addEventListener('restaurant:reading-open',opened);
  // La carta se abre sola con ?carta=lectura y este módulo se carga después: sin esto no vigilaría nunca.
  if(document.getElementById('reading-menu')?.open)opened();
}
// Solo el laboratorio y la edición privada conservan una copia temporal.
const key=d=>JSON.stringify(['kitchen11',new URLSearchParams(location.search).get('restaurantSite')||document.documentElement.dataset.restaurantId||new URLSearchParams(location.search).get('restaurant'),window.RestaurantStudioConfig.get('brand.name'),d.id]);
export function read(d){
  const search=new URLSearchParams(location.search);
  if(search.has('restaurantSite')||search.has('restaurantPublication')||document.documentElement.dataset.restaurantCloud==='site')
    return published.get(d?.id)||null;
  try{
    const record=JSON.parse(sessionStorage.getItem(key(d)));
    return wellFormed(record)?record:null;
  }catch{return null}
}
export function mount(panel){
  const box=document.createElement('details');
  box.className='kitchen-review';
  box.innerHTML='<summary>Revisión de cocina</summary><label>Plato<select></select></label><p></p><label>Responsable de prueba<input maxlength="60"></label><label><input type="checkbox" name="approved"> Revisado por cocina</label><button type="button">Guardar revisión</button><output role="status"></output><small>Ensayo en esta pestaña. Usa solo alias ficticios.</small>';
  const select=box.querySelector('select'), owner=box.querySelector('input'), approved=box.querySelector('[name=approved]'), result=box.querySelector('output');
  const dishes=()=>window.RestaurantStudioConfig.get('dishes').filter(d=>d?.id&&d.enabled!==false);
  const current=()=>dishes().find(d=>d.id===select.value);
  const checks={};
  for(const [name,[legend,...values]] of Object.entries(groups)){
    const field=document.createElement('fieldset');
    field.innerHTML='<legend>'+legend+'</legend>';
    checks[name]=values.map(value=>{
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';input.value=value;input.name=name;
      label.append(input,value);field.append(label);return input;
    });
    owner.parentElement.before(field);
  }
  let fingerprint,selection=0;
  function show(record){
    const valid=wellFormed(record)&&record.recipe===fingerprint;
    approved.checked=valid&&record.approved;
    owner.value=valid?record.owner:'';
    for(const [name,list] of Object.entries(checks))for(const input of list)input.checked=valid&&record[name].includes(input.value);
  }
  function refresh(){
    const ticket=++selection;
    const id=select.value;
    select.replaceChildren(...dishes().map(d=>new Option(d.name,d.id)));
    if(dishes().some(d=>d.id===id))select.value=id;
    const d=current();
    box.querySelector('button').disabled=!d;
    if(!d){result.textContent='Sin platos activos';return}
    const load=window.RestaurantCloudPreview?.loadKitchen;
    const record=load?null:read(d);
    fingerprint=recipe(d);
    show(record);
    const loading=!!load&&box.open;
    function lock(value){
      for(const field of box.querySelectorAll('input,button'))field.disabled=value;
    }
    lock(loading);
    if(loading)load(d).then(row=>{
      if(ticket!==selection||!current()||recipe(current())!==fingerprint)return;
      lock(false);
      if(!row){result.textContent=summary(d,null)[0];return}
      show(row);
      result.textContent=summary(current(),row)[0];
    }).catch(()=>{
      if(ticket===selection)result.textContent='No se pudo recuperar la revisión. Comprueba los datos antes de guardar.';
    });
    box.querySelector('p').textContent='Ingredientes · '+(d.ingredients||'Sin datos')+' / Texto original · '+(d.allergens||'Sin datos');
    result.textContent=loading?'Recuperando revisión…':summary(d,record)[0];
  }
  box.addEventListener('input',()=>{selection++});
  select.onchange=refresh;
  box.onchange=e=>{
    if(e.target!==approved&&e.target!==select){approved.checked=false;result.textContent='Cambios sin guardar';}
  };
  const saveButton=box.querySelector('button');
  const remote=window.RestaurantCloudPreview?.saveKitchen;
  if(remote)box.querySelector('small').textContent='Se guarda para esta versión de la carta. Solo el propietario. Un cambio de carta exige una nueva revisión.';
  saveButton.onclick=async()=>{
    const d=current();
    if(!d||recipe(d)!==fingerprint){refresh();return}
    selection++;
    const fields={owner:owner.value,approved:approved.checked};
    for(const [name,list] of Object.entries(checks))fields[name]=list.filter(i=>i.checked).map(i=>i.value);
    try{
      const record=review(d,fields);
      if(remote){
        saveButton.disabled=true;
        const version=await remote(d,record);
        result.textContent=(record.approved?'Revisión guardada':'Revisión retirada')+' · versión '+version;
        return;
      }
      sessionStorage.setItem(key(d),JSON.stringify(record));
      refresh();
    }catch(error){result.textContent=error.message}
    finally{saveButton.disabled=!current()}
  };
  document.addEventListener('restaurant:config-applied',()=>{
    for(const d of dishes()){
      const record=read(d);
      if(record?.approved&&record.recipe!==recipe(d))
        sessionStorage.setItem(key(d),JSON.stringify({...record,approved:false}));
    }
    if(!current()||recipe(current())!==fingerprint||!box.open)refresh();
  });
  // El evento toggle puede llegar después del primer campo editado.
  new MutationObserver(()=>{
    if(box.open)refresh();
    else selection++;
  }).observe(box,{attributes:true,attributeFilter:['open']});
  panel.prepend(box);
  refresh();
}
