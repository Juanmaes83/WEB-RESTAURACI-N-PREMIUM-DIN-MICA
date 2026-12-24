/* Servicios en desarrollo (23/12/2026, orden de Juan de las 10:46–10:53). Fuente única de las fichas que el Studio
   enseña en la pestaña «Servicios» y que el servidor acepta en «servicio-interes».
   Son servicios que Food Studio quiere ofrecer y que TODAVÍA NO EXISTEN: cada ficha lleva, en pequeño,
   «En desarrollo · Contacta con nuestro equipo técnico». No activa nada, no simula resultados y no promete fecha.
   La demanda se mide solo con un clic anónimo o con un contacto con sesión y consentimiento.
   La ficha M de cada servicio está en docs/PLAN-UNIFICADO.md. */
export const STATUS='En desarrollo';
export const CTA='Contacta con nuestro equipo técnico';
export const NOTE_MAX=500;

export const SERVICES=Object.freeze([
  {id:'reserva-online',ficha:'M19',icon:'calendar',name:'Reservas desde tu web y Google',
    benefit:'Tus clientes eligen día, hora y personas sin llamar. Tú confirmas desde el Studio.'},
  {id:'pedido-mesa',ficha:'M03',icon:'table',name:'Pedir desde la mesa',
    benefit:'El cliente escanea el QR de su mesa, elige y la comanda llega a cocina.'},
  {id:'barra-cocina',ficha:'M09',icon:'split',name:'Barra y cocina, cada una con lo suyo',
    benefit:'Cada pedido llega repartido a barra y a cocina, y cada una marca su parte.'},
  {id:'whatsapp-instagram',ficha:'M12',icon:'chat',name:'WhatsApp e Instagram en el Studio',
    benefit:'Los mensajes de tus redes, en el mismo sitio que tu carta y tus pedidos.'},
  {id:'video-platos',ficha:'M14',icon:'play',name:'Vídeo de tus platos',
    benefit:'De la foto de un plato, un vídeo corto listo para tus redes.'},
  {id:'dominio-correo',ficha:'M21',icon:'globe',name:'Tu dominio y tu correo',
    benefit:'Tu web con el nombre de tu restaurante y un correo a juego.'}
].map(Object.freeze));

export const serviceById=id=>SERVICES.find(s=>s.id===id)||null;

/* lo que el servidor acepta: clic (sin nada más) o contacto (consentimiento explícito y nota opcional) */
export function validateInterest(body){
  const errors=[];
  const service=typeof body?.service==='string'?body.service:'';
  if(!serviceById(service))errors.push('service');
  const kind=body?.kind==='contacto'?'contacto':body?.kind==='clic'?'clic':null;
  if(!kind)errors.push('kind');
  let note=null;
  if(kind==='contacto'){
    if(body.consent!==true)errors.push('consent');
    if(body.note!=null&&typeof body.note!=='string')errors.push('note');
    else{note=String(body.note??'').replace(/\s+/g,' ').trim()||null;if(note&&note.length>NOTE_MAX)errors.push('note')}
  }
  return errors.length?{ok:false,errors}:{ok:true,value:{service,kind,note}};
}
