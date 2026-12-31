/* E5 · Las reglas de la cámara de la fiesta, iguales en la página, el Studio y el servidor. Ver docs/CAMARA-DE-LA-FIESTA.md */
export const CARRETES=[12,24,36],LOOKS=['pelicula','natural'],PAGINA=48,DIAS=90;
const DIA=/^\d{4}-\d{2}-\d{2}$/;
/* la hora de Madrid escrita como en un reloj («2027-06-12T12:00») → el instante, también con el cambio de hora */
export function instante(texto){
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(texto||''))return null;
  const utc=Date.parse(texto+':00Z');if(!Number.isFinite(utc))return null;
  const desfase=ms=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(ms).map(x=>[x.type,x.value]));return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`)-ms};
  const a=utc-desfase(utc);return utc-desfase(a);
}
export const enMadrid=ms=>new Date(ms).toLocaleString('sv-SE',{timeZone:'Europe/Madrid'}).slice(0,16).replace(' ','T');
/* lo de siempre: al día siguiente, a mediodía. Da tiempo a revisar */
export const revelarPorDefecto=event=>{const d=new Date(event+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)+'T12:00'};
export function configFrom(x,event){
  const shots=Number(x?.shots),ms=instante(x?.reveal);
  if(!Number.isInteger(shots)||shots<1||shots>36)return {ok:false,field:'shots'};
  if(!LOOKS.includes(x.look))return {ok:false,field:'look'};
  if(ms==null||!DIA.test(event||'')||ms<instante(event+'T00:00')||ms>instante(event+'T00:00')+30*864e5)return {ok:false,field:'reveal'};
  return {ok:true,config:{shots,look:x.look,status:x.status==='paused'?'paused':'open',reveal:new Date(ms).toISOString()}};
}
/* cuánto falta, en dos cifras como mucho: días y horas, horas y minutos, o minutos */
export function falta(ms){const m=Math.max(0,Math.ceil(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?[['d',d],...(h?[['h',h]]:[])]:h?[['h',h],...(m%60?[['m',m%60]]:[])]:[['m',m]]}
/* el rollo de todos, por horas de Madrid */
export function porHoras(fotos){const out=[];for(const f of [...fotos].sort((a,b)=>a.at-b.at)){const k=enMadrid(f.at).slice(0,13);if(out.at(-1)?.k!==k)out.push({k,hora:k.slice(11,13)+':00',fotos:[]});out.at(-1).fotos.push(f)}return out}
export const nombre=x=>String(x??'').normalize('NFC').replace(/[\p{Cc}\p{Cf}<>]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60);
