/* FS07 · Bolsa separada por local, moneda y versión (contrato puro, para FS09).
   Hoy la bolsa ya se guarda por local (`restaurant-order:<slug>`). Cuando haya varios locales
   (FS09), cambiar de sede no mezcla bolsas: `scopeKey` da la clave y `switchLoss` dice qué se
   perdería en la sede nueva para enseñarlo y pedir confirmación ANTES de cambiar. */
export const BAG_VERSION=2;
const text=v=>String(v??'').trim();
export function scopeKey({locationId,currency='EUR',version=BAG_VERSION}){
  const loc=text(locationId).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
  if(!loc)throw new Error('locationId requerido');
  return `restaurant-order:${loc}:${text(currency).toUpperCase()||'EUR'}:v${version}`;
}
/* lines: bolsa actual; target: Map id → {orderable, priceMinor, currency} del catálogo de la sede nueva */
export function switchLoss(lines,target,{currency='EUR',targetCurrency='EUR'}={}){
  const lost=[],repriced=[],kept=[];
  if(text(currency).toUpperCase()!==text(targetCurrency).toUpperCase())return {lost:[...(lines||[])],repriced:[],kept:[],reason:'currency'};
  for(const l of lines||[]){
    const ids=l.type==='combo'?(l.choices||[]).map(c=>c.itemId):[l.dishId];
    const missing=ids.filter(id=>!target.get(id)?.orderable);
    if(missing.length){lost.push({...l,missing});continue}
    if(l.type!=='combo'&&l.unitMinor!==undefined&&target.get(l.dishId).priceMinor!==l.unitMinor){repriced.push({...l,from:l.unitMinor,to:target.get(l.dishId).priceMinor});continue}
    kept.push(l);
  }
  return {lost,repriced,kept,reason:lost.length||repriced.length?'changes':'none'};
}
