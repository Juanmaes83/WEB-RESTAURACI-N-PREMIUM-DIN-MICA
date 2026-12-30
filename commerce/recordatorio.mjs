/* C7 · El recordatorio de una reserva: qué dice y cuándo toca. Sin red ni base: lo usan el servidor, el Studio y las pruebas.
   La hora exacta la decide la base (supabase/candidates/reservation_reminders.sql); aquí está la misma regla para enseñar el ejemplo. */
export const HOURS=[24,48,3];
const pad=n=>String(n).padStart(2,'0');
/* hora del local, sin zona: 'AAAA-MM-DD','HH:MM' → {day,time}. Nunca entre las 22:00 y las 10:00: se adelanta a las 20:00 */
export function dueLocal(day,time,hours){
  const d=new Date(`${day}T${time}:00Z`);d.setUTCHours(d.getUTCHours()-hours);const h=d.getUTCHours();
  if(h<10){d.setUTCDate(d.getUTCDate()-1);d.setUTCHours(20,0)}else if(h>=22)d.setUTCHours(20,0);
  return {day:d.toISOString().slice(0,10),time:`${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`};
}
const long=(day,en)=>new Intl.DateTimeFormat(en?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
/* el mensaje va en los dos idiomas: la reserva no guarda en cuál se pidió */
export function reminderText({name,guest,day,time,party}){
  const local=String(name||'').trim()||'el restaurante',who=String(guest||'').trim();
  return {es:`Hola${who?' '+who:''}: te esperamos en ${local} el ${long(day,false)} a las ${time}, ${party===1?'1 persona':party+' personas'}. ¿No puedes venir? Cancela la reserva en la página donde la pediste y la mesa queda libre para otros.`,
    en:`Hello${who?' '+who:''}: we look forward to seeing you at ${String(name||'').trim()||'the restaurant'} on ${long(day,true)} at ${time}, ${party===1?'1 guest':party+' guests'}. Can’t make it? Cancel on the page where you booked, so someone else can have the table.`};
}
