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
/* y por quien firmó: lo primero, lo de uno; lo último, lo que va sin nombre. «inés» e «Inés» son la misma firma, y se escribe como en su primera foto.
   Agrupa lo que cada uno escribió: dos invitados que firmen igual salen juntos */
const firma=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function porAutor(fotos){const m=new Map();for(const f of [...fotos].sort((a,b)=>a.at-b.at)){const k=f.mine?'1':firma(f.author)?'2'+firma(f.author):'3';if(!m.has(k))m.set(k,{k,quien:f.mine?'mias':f.author?'otro':'nadie',autor:f.mine?'':f.author||'',fotos:[]});m.get(k).fotos.push(f)}
  return [...m.values()].sort((a,b)=>a.k[0]===b.k[0]?a.autor.localeCompare(b.autor,'es',{sensitivity:'base'}):a.k[0]<b.k[0]?-1:1)}
/* B22 · el álbum para imprimir, en hojas A4 de pie: portada, las fotos y una última hoja con quién las hizo. Dos apaisadas seguidas comparten hoja; las de pie van solas, y también la que se pida sola */
export const ALBUM=40;
export function pliegos(fotos,solas=new Set()){const out=[{tipo:'portada'}];let abierta=null;for(const f of fotos){const doble=f.w>=f.h&&!solas.has(f.id);if(doble&&abierta){abierta.fotos.push(f);abierta=null;continue}const p={tipo:'fotos',fotos:[f]};out.push(p);abierta=doble?p:null}
  const a=new Map();for(const f of fotos)if(firma(f.author)&&!a.has(firma(f.author)))a.set(firma(f.author),f.author.trim());if(a.size)out.push({tipo:'fin',autores:[...a.values()].sort((x,y)=>x.localeCompare(y,'es',{sensitivity:'base'})),nadie:fotos.some(f=>!firma(f.author))});return out}
/* unas cuantas repartidas por toda la fiesta, de la primera a la última */
export function muestra(fotos,n){const l=[...fotos].sort((a,b)=>a.at-b.at);return l.length<=n?l:Array.from({length:n},(_,i)=>l[Math.round(i*(l.length-1)/(n-1))])}
export const nombre=x=>String(x??'').normalize('NFC').replace(/[\p{Cc}\p{Cf}<>]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60);
/* cómo se llama cada foto al llevársela: «21 h/2106-ines-ab12.jpg». Ni barras ni puntos sueltos del nombre que escribió el invitado */
const llano=(x,n)=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,n).replace(/-+$/,'');
export function archivoDe(f,tipo='image/jpeg'){const [d,h]=enMadrid(f.at).split('T'),q=llano(f.author,30);return `${d.slice(8)}-${d.slice(5,7)} ${h.slice(0,2)}h/${h.replace(':','')}${q?'-'+q:''}-${String(f.id).slice(-4)}.${/webp/.test(tipo)?'webp':/png/.test(tipo)?'png':'jpg'}`}
archivoDe.titulo=x=>llano(x,50)||'fiesta';
