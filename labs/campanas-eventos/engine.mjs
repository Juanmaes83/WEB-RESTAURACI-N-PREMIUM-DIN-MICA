export function poster(event,now=new Date(),lang='es'){
 if(!event?.id||!event.es||!event.en||!event.zona||!Array.isArray(event.ids)||!Array.isArray(event.programa)||
    !['proximo','próximo','hoy','completo','terminado'].includes(event.estado)||
    !/(Z|[+-]\d\d:\d\d)$/.test(event.fecha))throw Error('Evento incompleto');
 const date=new Date(event.fecha);
 if(!Number.isFinite(date.getTime()))throw Error('Fecha no válida');
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:event.zona,year:'numeric',month:'2-digit',day:'2-digit'});
 const when=day.format(date),today=day.format(now);
 const state=event.estado==='terminado'||when<today?'terminado':
   event.estado==='completo'?'completo':when===today?'hoy':'proximo';
 const label=new Intl.DateTimeFormat(lang,{timeZone:event.zona,dateStyle:'full',timeStyle:'short'}).format(date);
 return {label,state,active:state==='hoy'||state==='proximo'};
}
