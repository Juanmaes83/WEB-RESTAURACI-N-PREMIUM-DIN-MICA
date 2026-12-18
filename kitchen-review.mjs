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
// Piloto aislado por pestaña. No se exportan responsables al Project State.
const key=d=>JSON.stringify(['kitchen11',new URLSearchParams(location.search).get('restaurantSite')||document.documentElement.dataset.restaurantId||new URLSearchParams(location.search).get('restaurant'),window.RestaurantStudioConfig.get('brand.name'),d.id]);
export function read(d){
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
  let fingerprint;
  function refresh(){
    const id=select.value;
    select.replaceChildren(...dishes().map(d=>new Option(d.name,d.id)));
    if(dishes().some(d=>d.id===id))select.value=id;
    const d=current();
    box.querySelector('button').disabled=!d;
    if(!d){result.textContent='Sin platos activos';return}
    const record=read(d);
    fingerprint=recipe(d);
    const valid=record?.recipe===fingerprint;
    approved.checked=valid&&record.approved;
    owner.value=valid?record.owner:'';
    for(const [name,list] of Object.entries(checks))for(const input of list)input.checked=valid&&record[name]?.includes(input.value);
    box.querySelector('p').textContent='Ingredientes · '+(d.ingredients||'Sin datos')+' / Texto original · '+(d.allergens||'Sin datos');
    result.textContent=summary(d,record)[0];
  }
  select.onchange=refresh;
  box.onchange=e=>{
    if(e.target!==approved&&e.target!==select){approved.checked=false;result.textContent='Cambios sin guardar';}
  };
  box.querySelector('button').onclick=()=>{
    const d=current();
    if(!d||recipe(d)!==fingerprint){refresh();return}
    const fields={owner:owner.value,approved:approved.checked};
    for(const [name,list] of Object.entries(checks))fields[name]=list.filter(i=>i.checked).map(i=>i.value);
    try{
      sessionStorage.setItem(key(d),JSON.stringify(review(d,fields)));
      refresh();
    }catch(error){result.textContent=error.message}
  };
  document.addEventListener('restaurant:config-applied',()=>{
    for(const d of dishes()){
      const record=read(d);
      if(record?.approved&&record.recipe!==recipe(d))
        sessionStorage.setItem(key(d),JSON.stringify({...record,approved:false}));
    }
    if(!current()||recipe(current())!==fingerprint||!box.open)refresh();
  });
  box.ontoggle=()=>{if(box.open)refresh()};
  panel.prepend(box);
  refresh();
}
