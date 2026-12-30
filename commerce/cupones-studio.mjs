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
    'Porcentaje (%)':'Percentage (%)','Euros (€)':'Euros (€)','En':'In',
    'Cuánto descuenta':'How much it takes off',
    'Pedido mínimo, en euros':'Minimum order, in euros','Desde el día':'From','Hasta el día, incluido':'Until, included',
    'Platos que no entran':'Dishes left out','Más opciones':'More options',
    'Cuántas veces se puede usar en total. 0, sin límite':'How many times it can be used in all. 0, no limit','Crear el cupón':'Create the coupon',
    'Cupón creado. Contará cuando publiques tu web.':'Coupon created. It will count once you publish your website.',
    'Escribe arriba el código: de 3 a 24 letras, números o guiones.':'Type the code above: 3 to 24 letters, numbers or hyphens.',
    'Ya existe ese código.':'This code already exists.','Revisa el local y las fechas.':'Check the location and dates.',
    'Revisa los importes, el porcentaje y los usos.':'Check amounts, percentage and uses.',
    'No se pudo guardar el cupón.':'Unable to save the coupon.'
  });
  const errors={codigo:'Escribe arriba el código: de 3 a 24 letras, números o guiones.',duplicado:'Ya existe ese código.',
    fecha:'Revisa el local y las fechas.',importe:'Revisa los importes, el porcentaje y los usos.'};
  const box=el('fieldset'),pick=el('select'),details=el('details'),dentro=el('div',{className:'ar-list'}),fields={};
  box.append(pick,details);
  details.append(label('summary','Crear cupón'),dentro);
  pick.setAttribute('aria-label',I.t('Elegir cupón publicado'));
  function choices(){
    pick.replaceChildren(label('option','Elegir cupón publicado',{value:''}));
    for(const p of published)if(!p.locationId||p.locationId===where.value)
      pick.append(new Option(p.code+' · '+(p.kind==='fixed'?p.valueMinor/100+' €':p.percent+' %'),p.code));
  }
  choices();
  where.addEventListener('change',choices);
  const select=value=>{code.value=value;code.dispatchEvent(new Event('input',{bubbles:true}))};
  pick.onchange=()=>select(pick.value);
  // Lo que casi siempre se toca, a la vista; lo demás, plegado, como en «Cupones».
  const juntos=()=>{const d=el('div',{className:'ar-dos'});dentro.append(d);return d};
  function add(k,title,control,donde){
    control.name='c25-'+k;
    fields[k]=control;
    const l=el('label');
    l.append(label('span',title),control);
    donde.append(l);
  }
  const kind=el('select');
  kind.append(label('option','Porcentaje (%)',{value:'percent'}),label('option','Euros (€)',{value:'fixed'}));
  // Se escribe en euros, como en la carta; el cupón guarda céntimos.
  const numero=(k,title,value,step,donde)=>add(k,title,el('input',{type:'number',min:0,step,value}),donde);
  const cuanto=juntos(),dias=juntos(),mas=el('details'),resto=el('div',{className:'ar-list'});
  numero('value','Cuánto descuenta','','any',cuanto);
  add('kind','En',kind,cuanto);
  add('from','Desde el día',el('input',{type:'date'}),dias);
  add('until','Hasta el día, incluido',el('input',{type:'date'}),dias);
  mas.append(label('summary','Más opciones'),resto);
  dentro.append(mas);
  numero('minSubtotalMinor','Pedido mínimo, en euros',0,'any',resto);
  numero('maxUses','Cuántas veces se puede usar en total. 0, sin límite',0,1,resto);
  const cena=window.RestaurantStudioConfig?.get?.('dishes'),platos=(Array.isArray(cena)?cena:[]).filter(d=>d?.id&&d.name);
  if(platos.length){
    const caja=el('details'),lista=el('div',{className:'ar-list'});
    lista.style.cssText='max-height:260px;overflow:auto';
    for(const d of platos){
      const l=el('label'),i=el('input',{type:'checkbox',name:'c25-fuera',value:d.id});
      l.style.cssText='display:flex;align-items:center;gap:12px;min-height:44px;font-weight:400;cursor:pointer';
      i.style.cssText='flex:0 0 24px;width:24px;min-width:24px;height:24px;min-height:24px;margin:0 0 0 4px';
      l.append(i,el('span',{textContent:d.name}));
      lista.append(l);
    }
    caja.append(label('summary','Platos que no entran'),lista);
    resto.append(caja);
  }
  const centimos=n=>Number.isFinite(n)?Math.round(n*100):n;
  dentro.append(button('Crear el cupón',()=>{
    try{
      const config=window.RestaurantStudioConfig,key='modules.storefront.checkout.promos';
      const prev=config.get(key)??[];
      const raw={code:code.value,locationId:where.value};
      for(const [k,v] of Object.entries(fields))raw[k]=v.type==='number'?v.valueAsNumber:v.value;
      if(raw.kind==='fixed')raw.value=centimos(raw.value);
      raw.minSubtotalMinor=centimos(raw.minSubtotalMinor);
      raw.excludeIds=[...dentro.querySelectorAll('[name=c25-fuera]:checked')].map(i=>i.value);
      const r=nuevoCupon(raw,[...prev,...published]);
      if(r.error)return message(errors[r.error]);
      config.patch({[key]:[...prev,r.promo]},{immediate:true});
      if(!config.get(key)?.some(p=>p.code===r.promo.code))throw Error();
      select(r.promo.code);
      details.open=false;
      message('Cupón creado. Contará cuando publiques tu web.');
    }catch{message('No se pudo guardar el cupón.')}
  }));
  return box;
}
