function instant(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.test(value)||
   !Number.isFinite(Date.parse(value)))throw Error('Fecha ISO con desfase requerida');
 return new Date(value);
}

// Comparamos fechas civiles, sin suponer que la jornada dura 24 horas.
function localClock(zone){
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'});
 return date=>{
   const parts=Object.fromEntries(format.formatToParts(date).map(p=>[p.type,Number(p.value)]));
   return {day:Date.UTC(parts.year,parts.month-1,parts.day)/86400000,hour:parts.hour};
 };
}

export function poster(event,now=new Date(),lang='es'){
 if(!event?.id||!event.es||!event.en||!event.zona||!Array.isArray(event.ids)||!Array.isArray(event.programa)||
    !['proximo','próximo','hoy','ahora','completo','terminado'].includes(event.estado))throw Error('Evento incompleto');
 const date=instant(event.fecha),end=event.fin==null?null:instant(event.fin);
 if(end&&end<date)throw Error('El fin es anterior al inicio');
 const local=localClock(event.zona);
 const start=local(date),current=local(now);
 const tomorrow=start.day+1;
 const expired=end?now>=end:current.day>tomorrow||(current.day===tomorrow&&current.hour>=6);
 const state=event.estado==='terminado'||expired?'terminado':
   event.estado==='completo'?'completo':now>=date?'ahora':start.day===current.day?'hoy':'proximo';
 const fmt=new Intl.DateTimeFormat(lang,{timeZone:event.zona,dateStyle:'full',timeStyle:'short'});
 const zone=fmt.resolvedOptions().timeZone;
 const city=zone.split('/').pop().replaceAll('_',' ');
 const hint=zone===Intl.DateTimeFormat().resolvedOptions().timeZone?'':lang==='es'?'hora de '+city:city+' time';
 return {label:fmt.format(date),hint,state,active:state!=='completo'&&state!=='terminado'};
}

export function allowed(actions,state){
 if(state==='terminado'||!Array.isArray(actions))return [];
 return actions.filter(a=>state!=='completo'||a?.siCompleto===true);
}
