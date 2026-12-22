/* M05 · Revisión humana del informe de 3 mejoras (piedra C01) — en rama, sin fusionar.
 *
 * El informe de menu-audit.js es siempre un borrador. Aquí una persona lo revisa antes de entregarlo:
 *  - decide qué mejoras entran y puede reescribir «qué haríamos» y el beneficio (tono de ayuda);
 *  - firma con su nombre; cualquier cambio después de firmar quita la firma;
 *  - solo un informe firmado y con al menos una mejora se imprime (una página, con el nombre del local);
 *  - la respuesta del local se registra (activar, hablar 15 minutos, lo piensa, no) con fecha.
 * Sin cifras: un texto con porcentajes o «x veces» se rechaza, igual que en el borrador.
 * Funciones puras, sin DOM ni red: las usa visita.html y las prueban las pruebas.
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.RestaurantAuditReview=factory();
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const text=v=>typeof v==='string'?v.trim():'';
  const MAX=280;
  /* cifras mágicas: «+20 %», «20%», «el doble», «3 veces más» */
  const MAGIC=/\d+\s*%|\bel doble\b|\bel triple\b|\d+\s*(?:x|veces)\b/i;
  const ANSWERS=Object.freeze({
    activar:'Quiere activar la ficha',
    hablar:'Hablamos 15 minutos otro día',
    pensarlo:'Lo piensa',
    no:'No le interesa'
  });

  function start(report){
    const items=(report?.improvements||[]).map(m=>({id:m.id,title:text(m.title),dishes:[...(m.dishes||[])],more:m.more||0,
      action:text(m.action),benefit:text(m.benefit),keep:true}));
    return {restaurant:text(report?.restaurant)||'el local',items,reviewer:'',reviewedAt:null,response:null};
  }

  function check(t){
    const v=text(t);
    if(!v)return 'vacío';
    if(v.length>MAX)return 'demasiado largo';
    if(MAGIC.test(v))return 'sin cifras inventadas';
    return '';
  }

  /* todo cambio devuelve un estado nuevo y quita la firma */
  function edit(state,index,patch){
    const items=state.items.map((it,i)=>i!==index?it:{...it,
      ...(typeof patch.keep==='boolean'?{keep:patch.keep}:{}),
      ...('action' in patch?{action:text(patch.action)}:{}),
      ...('benefit' in patch?{benefit:text(patch.benefit)}:{})});
    return {...state,items,reviewer:'',reviewedAt:null};
  }

  function problems(state){
    const out=[];
    const kept=state.items.filter(i=>i.keep);
    if(!kept.length)out.push('Elige al menos una mejora.');
    state.items.forEach((it,i)=>{if(!it.keep)return;
      for(const k of ['action','benefit']){const p=check(it[k]);if(p)out.push(`Mejora ${i+1}, ${k==='action'?'qué haríamos':'beneficio'}: ${p}.`)}});
    return out;
  }

  function sign(state,reviewer,now=new Date()){
    const who=text(reviewer);
    if(who.length<2)return {ok:false,state,problems:['Pon el nombre de quien revisa.']};
    const p=problems(state);
    if(p.length)return {ok:false,state,problems:p};
    return {ok:true,state:{...state,reviewer:who.slice(0,60),reviewedAt:new Date(now).toISOString()},problems:[]};
  }

  const signed=state=>!!(state?.reviewer&&state?.reviewedAt);

  /* lo que va al papel: solo si está firmado */
  function printable(state){
    if(!signed(state))return null;
    const kept=state.items.filter(i=>i.keep).slice(0,3);
    return {restaurant:state.restaurant,date:state.reviewedAt.slice(0,10),reviewer:state.reviewer,
      title:`${['Una cosa','Dos cosas','Tres cosas'][kept.length-1]} de la carta de ${state.restaurant} que podemos mejorar`,
      items:kept.map(i=>({title:i.title,dishes:i.dishes,more:i.more,action:i.action,benefit:i.benefit})),
      footer:'Informe revisado por una persona. Sin cifras inventadas: cada punto dice qué se ve hoy en vuestra web.'};
  }

  function respond(state,answer,note='',now=new Date()){
    if(!signed(state))return {ok:false,state,problem:'Primero se revisa y se entrega el informe.'};
    if(!Object.hasOwn(ANSWERS,answer))return {ok:false,state,problem:'Respuesta no válida.'};
    return {ok:true,problem:'',state:{...state,response:{answer,label:ANSWERS[answer],note:text(note).slice(0,MAX),at:new Date(now).toISOString()}}};
  }

  /* registro de la visita para guardar o descargar (sin datos de clientes del local) */
  function record(state,restaurantId){
    return {kind:'food-studio-visita',version:1,restaurantId:text(restaurantId),restaurant:state.restaurant,
      reviewer:state.reviewer,reviewedAt:state.reviewedAt,
      improvements:state.items.filter(i=>i.keep).map(i=>({id:i.id,title:i.title,action:i.action,benefit:i.benefit})),
      response:state.response};
  }

  return Object.freeze({start,edit,check,problems,sign,signed,printable,respond,record,ANSWERS,MAX});
});
