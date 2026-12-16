// Plan puro. Solo admite instantes UTC y zona del restaurante explícita.
export function plan(booking,now,minutes=[1440]){
  if(booking.status!=='confirmed')return null;
  const {start,end,zone,reference}=booking;
  if(![start,end,now].every(Number.isSafeInteger)||!zone||end<=start||!/^[A-Za-z0-9_-]+$/.test(reference||''))throw Error('Reserva incompleta');
  if(start<=now)return null;
  if(minutes.length>2||minutes.some(n=>!Number.isSafeInteger(n)||n<=0))throw Error('Máximo dos avisos anticipados');
  const local=new Intl.DateTimeFormat('es-ES',{dateStyle:'long',timeStyle:'short',timeZone:zone}).format(start);
  const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace('.000Z','Z').replace(/\.\d{3}Z$/,'Z');
  const calendar=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Restaurant Studio//Piloto//ES','BEGIN:VEVENT','UID:'+reference+'@pilot.invalid','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(start),'DTEND:'+stamp(end),'SUMMARY:Reserva de mesa','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const reminders=[...new Set(minutes)].map(n=>start-n*60000).filter(t=>t>now).sort((a,b)=>a-b);
  return {text:'Reserva confirmada para el '+local+' ('+zone+').',calendar,reminders};
}
