import {recipe} from './kitchen-review.mjs';
export const glossary=[
 ['Gamba roja','Red prawn'],['a la brasa','charcoal-grilled'],['ahumado','smoked'],
 ['maridaje','wine pairing'],['vino por copa','wine by the glass']
];
const fields={name:'Nombre',short:'Descripción',ingredients:'Ingredientes',technique:'Técnica',pairing:'Maridaje'};
const get=k=>window.RestaurantStudioConfig.get(k);
const key=id=>JSON.stringify(['pilot17',new URLSearchParams(location.search).get('restaurant'),get('brand.name'),id]);
const source=id=>get('dishes').find(d=>d?.id===id);
const fingerprint=id=>JSON.stringify([recipe(source(id)),source(id).pairing,get('i18n.es.dishes')?.[id],get('i18n.en.dishes')?.[id]]);
function read(id){
  try{return JSON.parse(sessionStorage.getItem(key(id)))}catch{return null}
}
// La copia española puede seguir describiendo la receta anterior.
export function recipeChanged(id){
  const record=read(id);
  if(!record||!source(id))return false;
  try{return JSON.parse(record.version)[0]!==recipe(source(id))}
  catch{return true}
}
export function approved(id){
  const record=read(id);
  if(!record?.approved||!source(id)||record.version!==fingerprint(id))return null;
  return record.text;
}
export function mount(panel){
  const box=document.createElement('details');
  box.className='en-editor';
  box.innerHTML='<summary>Inglés · Revisión de carta</summary><label>Plato<select></select></label><p></p><details><summary>Glosario sugerido</summary><ul></ul></details><div></div><label><input type="checkbox"> He revisado la traducción</label><button type="button">Guardar en esta pestaña</button><output role="status"></output>';
  const select=box.querySelector('select'),check=box.querySelector('input'),status=box.querySelector('output');
  for(const pair of glossary){
    const li=document.createElement('li');
    li.textContent=pair.join(' · ');
    box.querySelector('ul').append(li);
  }
  const inputs={};
  for(const [name,title] of Object.entries(fields)){
    const label=document.createElement('label');
    label.textContent=title;
    const input=document.createElement('textarea');
    input.name=name;
    input.lang='en';
    input.rows=2;
    label.append(input);
    box.querySelector('div').append(label);
    inputs[name]=input;
    input.oninput=()=>{check.checked=false;status.textContent='Borrador sin guardar'};
  }
  let version;
  function refresh(){
    const old=select.value;
    select.replaceChildren(...get('dishes').filter(d=>d?.id&&d.enabled!==false).map(d=>new Option(get('i18n.es.dishes')?.[d.id]?.name||d.name,d.id)));
    if(source(old))select.value=old;
    const id=select.value;
    box.querySelector('button').disabled=!id;
    if(!id)return;
    version=fingerprint(id);
    const record=read(id), draft=record?.text||get('i18n.en.dishes')?.[id]||{};
    const original=get('i18n.es.dishes')?.[id]||source(id);
    box.querySelector('p').textContent=[original.short,original.ingredients,source(id).ingredients,original.technique,original.pairing].filter(Boolean).join(' · ');
    for(const [name,input] of Object.entries(inputs))input.value=draft[name]||'';
    check.checked=!!approved(id);
    status.textContent=check.checked?'Revisada':'Pendiente de revisión';
  }
  select.onchange=refresh;
  box.querySelector('button').onclick=()=>{
    const id=select.value;
    if(!source(id)||version!==fingerprint(id)){refresh();return}
    const text=Object.fromEntries(Object.entries(inputs).map(([k,input])=>[k,input.value.trim()]));
    if(check.checked&&(!text.name||!text.short||!text.ingredients)){status.textContent='Completa nombre, descripción e ingredientes';return}
    // Un borrador no valida el cambio de receta. Conservar la referencia anterior.
    const previous=read(id);
    const savedVersion=!check.checked&&previous&&recipeChanged(id)?previous.version:version;
    try{sessionStorage.setItem(key(id),JSON.stringify({text,version:savedVersion,approved:check.checked}));refresh()}
    catch{status.textContent='No se pudo guardar en esta pestaña'}
  };
  document.addEventListener('restaurant:config-applied',()=>{
    for(const d of get('dishes')){
      const r=read(d.id);
      if(r?.approved&&r.version!==fingerprint(d.id))sessionStorage.setItem(key(d.id),JSON.stringify({...r,approved:false}));
    }
    if(!source(select.value)||version!==fingerprint(select.value))refresh();
  });
  panel.prepend(box);
  refresh();
}
