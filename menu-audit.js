/* PIEDRA C01 · M05 · Informe de 3 mejoras de la carta (borrador).
 *
 * Lee SOLO lo observable en la web publicada del local (nombre, precio, foto, descripción y
 * alérgenos de cada plato; dirección, horario y contacto del local) y propone como mucho tres
 * mejoras, en orden de importancia.
 * Reglas:
 *  - Sin cifras inventadas: cada mejora dice cuántos platos y cuáles, nada de «+20 % de ventas».
 *  - Alérgenos: nunca se deducen. Si faltan, se pide confirmarlos con cocina.
 *  - Siempre es un BORRADOR: una persona lo revisa antes de entregarlo al local.
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.RestaurantMenuAudit=factory();
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const text=v=>typeof v==='string'?v.trim():'';
  const hasPrice=v=>typeof v==='number'?Number.isFinite(v)&&v>0:/\d/.test(text(v));
  const hasPhoto=d=>!!(text(d?.image)||text(d?.cloudPath)||text(d?.catalog?.view?.src));
  const visible=d=>d&&typeof d==='object'&&d.enabled!==false&&text(d.name);
  /* alérgenos sin confirmar: vacíos, o marcados así a propósito (M04 los deja «Alérgenos sin confirmar: pregunta al
     equipo» y la revisión de cocina, «pendiente de revisión»). Un texto así no es una declaración: cuenta como mejora. */
  const unconfirmed=d=>!text(d.allergens)||d.allergensStatus==='sin-confirmar'||d.allergensStatus==='sin-confirmar-visible'
    ||/sin confirmar|pendiente de revisi/i.test(text(d.allergens));

  /* orden = importancia para el cliente que lee la carta */
  const RULES=[
    {id:'precio',test:d=>!hasPrice(d.price),
      title:n=>`${n} ${n===1?'plato no tiene':'platos no tienen'} precio`,
      action:'Poner el precio de cada plato en la carta digital, igual que en la de papel.',
      benefit:'El cliente decide sin tener que preguntar en sala.'},
    {id:'alergenos',test:unconfirmed,
      title:n=>`${n} ${n===1?'plato no tiene':'platos no tienen'} los alérgenos confirmados`,
      action:'Confirmar con cocina, plato a plato, los alérgenos y las posibles trazas. Hasta entonces se muestran como «pendiente de revisión de cocina».',
      benefit:'Quien tiene una alergia sabe qué puede pedir y a quién preguntar.'},
    {id:'foto',test:d=>!hasPhoto(d),
      title:n=>`${n} ${n===1?'plato no tiene':'platos no tienen'} foto`,
      action:'Hacer una foto real de cada plato, con luz natural, y subirla desde el panel.',
      benefit:'El cliente ve lo que va a llegar a la mesa.'},
    {id:'descripcion',test:d=>!text(d.short)&&!text(d.description),
      title:n=>`${n} ${n===1?'plato no tiene':'platos no tienen'} descripción`,
      action:'Escribir una línea por plato: ingrediente principal y cómo se cocina.',
      benefit:'Ayuda a elegir y a entender el precio.'}
  ];

  /* datos del local que el cliente busca antes de ir. Un dato de ejemplo (dominio .demo o
     example) cuenta como que falta: no es del local. */
  const placeholder=v=>/\.demo\b|example\.|ejemplo\./i.test(text(v));
  const VISIT=[['service','horario'],['address','dirección'],['contact','contacto']];
  const visitRule={id:'visita',
    missing:c=>VISIT.filter(([k])=>!text(c?.visit?.[k])||placeholder(c.visit[k])).map(([,label])=>label),
    action:'Poner en la web el horario, la dirección y un teléfono o correo del local, los mismos que en la puerta.',
    benefit:'El cliente sabe cuándo abrís y cómo llegar sin llamar.'};

  function audit(config,{limit=3,sample=5}={}){
    const dishes=(Array.isArray(config?.dishes)?config.dishes:[]).filter(visible);
    const findings=[];
    const gaps=visitRule.missing(config);
    for(const rule of RULES){
      if(rule.id==='foto'&&gaps.length)findings.push({id:'visita',title:`Falta en la web: ${gaps.join(', ')}`,
        count:gaps.length,dishes:[],more:0,action:visitRule.action,benefit:visitRule.benefit});
      const hit=dishes.filter(rule.test);
      if(!hit.length)continue;
      findings.push({id:rule.id,title:rule.title(hit.length),count:hit.length,
        dishes:hit.slice(0,sample).map(d=>text(d.name)),more:Math.max(0,hit.length-sample),
        action:rule.action,benefit:rule.benefit});
    }
    if(gaps.length&&!findings.some(f=>f.id==='visita'))findings.push({id:'visita',title:`Falta en la web: ${gaps.join(', ')}`,
      count:gaps.length,dishes:[],more:0,action:visitRule.action,benefit:visitRule.benefit});
    return {draft:true,review:'Borrador: lo revisa una persona antes de entregarlo al local.',
      restaurant:text(config?.brand?.name),dishes:dishes.length,
      improvements:findings.slice(0,limit),pendingMore:Math.max(0,findings.length-limit)};
  }

  return Object.freeze({audit,RULES:['precio','alergenos','visita','foto','descripcion']});
});
