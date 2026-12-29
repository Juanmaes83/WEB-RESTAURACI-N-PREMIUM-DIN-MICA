// C25 · El proyecto conserva su flujo habitual de guardado y publicación.
import {codeOf,normalizePromo} from './promotions.mjs';

const day=s=>!s||(/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s);
const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<=2147483647;
export function nuevoCupon(raw,promos=[]){
  const {kind,value,minSubtotalMinor,maxUses,from,until,locationId}=raw;
  const code=codeOf(raw.code);
  if(!/^[A-Z0-9-]{3,24}$/.test(code))return {error:'codigo'};
  if(promos.some(p=>codeOf(p?.code)===code))return {error:'duplicado'};
  if(!locationId||!day(from)||!day(until)||(from&&until&&from>until))return {error:'fecha'};
  if(!integer(maxUses)||!integer(minSubtotalMinor)||!integer(value)||!value||
    !['percent','fixed'].includes(kind)||(kind==='percent'&&value>100))return {error:'importe'};
  const promo=normalizePromo({code,kind,locationId,from,until,maxUses,minSubtotalMinor,
    excludeIds:raw.excludeIds,stackable:false,[kind==='fixed'?'valueMinor':'percent']:value});
  return {promo};
}

export function editorCupon({I,el,label,button,where,code,published,message}){
  I.add({
    'Elegir cupón publicado':'Choose published coupon','Crear cupón':'Create coupon',
    'Porcentaje':'Percentage','Importe fijo en céntimos':'Fixed amount in cents',
    'Descuento':'Discount','Valor entero según modalidad':'Whole number in the selected unit',
    'Compra mínima en céntimos':'Minimum subtotal in cents','Desde':'From','Hasta (incluido)':'Through (inclusive)',
    'Excluir identificadores de platos, separados por comas':'Exclude dish IDs, comma separated',
    'Usos totales (0 sin límite)':'Total uses (0 for unlimited)','Añadir al borrador de la web':'Add to website draft',
    'Pendiente de publicar en la web.':'Pending website publication.',
    'Usa de 3 a 24 letras, dígitos o guiones.':'Use 3 to 24 letters, digits or hyphens.',
    'Ya existe ese código.':'This code already exists.','Revisa sede y fechas.':'Check location and dates.',
    'Revisa los importes, el porcentaje y los usos.':'Check amounts, percentage and uses.',
    'No se pudo guardar el cupón.':'Unable to save the coupon.'
  });
  const errors={codigo:'Usa de 3 a 24 letras, dígitos o guiones.',duplicado:'Ya existe ese código.',
    fecha:'Revisa sede y fechas.',importe:'Revisa los importes, el porcentaje y los usos.'};
  const box=el('fieldset'),pick=el('select'),details=el('details'),fields={};
  box.append(pick,details);
  details.append(label('summary','Crear cupón'));
  function choices(){
    pick.replaceChildren(label('option','Elegir cupón publicado',{value:''}));
    for(const p of published)if(!p.locationId||p.locationId===where.value)
      pick.append(new Option(p.code+' · '+(p.kind==='fixed'?p.valueMinor/100+' €':p.percent+' %'),p.code));
  }
  choices();
  where.addEventListener('change',choices);
  const select=value=>{code.value=value;code.dispatchEvent(new Event('input',{bubbles:true}))};
  pick.onchange=()=>select(pick.value);
  function add(k,title,control){
    control.name='c25-'+k;
    fields[k]=control;
    const l=el('label');
    l.append(label('span',title),control);
    details.append(l);
  }
  const kind=el('select');
  kind.append(label('option','Porcentaje',{value:'percent'}),label('option','Importe fijo en céntimos',{value:'fixed'}));
  add('kind','Descuento',kind);
  for(const [k,title,value] of [['value','Valor entero según modalidad',''],['minSubtotalMinor','Compra mínima en céntimos',0],['maxUses','Usos totales (0 sin límite)',0]])
    add(k,title,el('input',{type:'number',value}));
  add('from','Desde',el('input',{type:'date'}));
  add('until','Hasta (incluido)',el('input',{type:'date'}));
  add('excludeIds','Excluir identificadores de platos, separados por comas',el('input'));
  details.append(button('Añadir al borrador de la web',()=>{
    try{
      const config=window.RestaurantStudioConfig,key='modules.storefront.checkout.promos';
      const prev=config.get(key)??[];
      const raw={code:code.value,locationId:where.value};
      for(const [k,v] of Object.entries(fields))raw[k]=v.type==='number'?v.valueAsNumber:v.value;
      raw.excludeIds=raw.excludeIds.split(',');
      const r=nuevoCupon(raw,[...prev,...published]);
      if(r.error)return message(errors[r.error]);
      config.patch({[key]:[...prev,r.promo]},{immediate:true});
      if(!config.get(key)?.some(p=>p.code===r.promo.code))throw Error();
      select(r.promo.code);
      details.open=false;
      message('Pendiente de publicar en la web.');
    }catch{message('No se pudo guardar el cupón.')}
  }));
  return box;
}
