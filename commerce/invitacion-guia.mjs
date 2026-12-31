/* La invitación, lo que ayuda al invitado (Bodas B04, B08, B36, B37 y B38, 31/12/2026): reservar la fecha, qué ponerse, cómo llegar y los textos en inglés.
   Reglas que comparten el servidor, la página, el Studio y el ensayo. Sin red y sin página. Todo viaja dentro del contenido de la invitación: no hace falta ninguna tabla. Ver docs/INVITACIONES.md */
const linea=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n),HEX=/^#[0-9a-f]{6}$/i,parrafo=(v,n)=>typeof v==='string'?v.replace(/\r/g,'').trim().slice(0,n):'';
/* vestimenta */
export const NIVEL=Object.freeze({comoda:'Ropa cómoda',coctel:'Cóctel',formal:'Traje y vestido largo',etiqueta:'Etiqueta'});
export const SUELO=Object.freeze({cesped:['Hay césped','Mejor tacón ancho o zapato plano.'],arena:['Hay arena','Trae sandalias.'],escalones:['Hay escalones','Si te cuesta subirlos, dínoslo antes.'],fresco:['Refresca por la noche','Trae algo de abrigo.'],sol:['Da el sol','Trae gafas o sombrero.']});
export const MAX_PALETA=5;
export function ropaFrom(r){if(!r||typeof r!=='object')return null;
  const o={nivel:Object.hasOwn(NIVEL,r.nivel||'')?r.nivel:'',paleta:[...new Set((Array.isArray(r.paleta)?r.paleta:[]).filter(c=>HEX.test(c||'')).map(c=>c.toLowerCase()))].slice(0,MAX_PALETA),suelo:Object.keys(SUELO).filter(k=>Array.isArray(r.suelo)&&r.suelo.includes(k)),nota:linea(r.nota,160)};
  return o.nivel||o.paleta.length||o.suelo.length||o.nota?o:null}
/* la guía: cada apartado sale solo si el dueño lo ha escrito */
export const GUIA=Object.freeze({llegar:'Cómo llegar',aparcar:'Dónde aparcar',autobus:'El autobús',dormir:'Dónde dormir',ayuda:'Si te pierdes o llegas tarde'}),TEL=/^\+?\d[\d ]{6,18}\d$/;
export function guiaFrom(r){if(!r||typeof r!=='object')return null;const o={};for(const k of Object.keys(GUIA)){const x=parrafo(r[k],240);if(x)o[k]=x}const tel=linea(r.tel,20);if(TEL.test(tel))o.tel=tel;return Object.keys(o).length?o:null}
/* el camino hasta cada mesa: por su nombre, con hitos que se ven de pie. A cada invitado le llega solo el de las suyas */
const mesaKey=s=>linea(s,40).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'mesa';
export function caminoFrom(l){const o=[],ya=new Set();for(const x of Array.isArray(l)?l.slice(0,60):[]){const m=linea(x?.[0],40),s=linea(x?.[1],160),k=mesaKey(m);if(!m||!s||ya.has(k))continue;ya.add(k);o.push([m,s])}return o.length?o:null}
export const caminoDe=(c,mesa)=>c.camino?.find(([m])=>mesaKey(m)===mesaKey(mesa))?.[1]||'';
export function soloMesas(c,mesas=[]){if(!c.camino)return c;const van=new Set((mesas||[]).filter(Boolean).map(mesaKey)),camino=c.camino.filter(([m])=>van.has(mesaKey(m))),en=c.en&&Object.fromEntries(Object.entries(c.en).filter(([k])=>!k.startsWith('camino.')||van.has(k.slice(7))));return {...c,camino:camino.length?camino:undefined,en}}
/* los textos en inglés. Cada uno recuerda de qué frase salió: si la frase cambia, la traducción vieja no se enseña */
export const huella=s=>{let n=2166136261;for(const c of String(s)){n^=c.codePointAt(0);n=Math.imul(n,16777619)}return (n>>>0).toString(36)};
const CLAVE=/^[a-z]+(?:\.[A-Za-z0-9-]{1,40}){0,2}$/;
export function enFrom(e){if(!e||typeof e!=='object')return null;const o={};for(const [k,v] of Object.entries(e).slice(0,90)){if(!CLAVE.test(k)||!Array.isArray(v)||!/^[0-9a-z]{1,7}$/.test(v[0]||''))continue;const x=parrafo(v[1],600);if(x)o[k]=[v[0],x]}return Object.keys(o).length?o:null}
/* todo lo que ha escrito el dueño y lee el invitado: {k, es, max, sitio, pon} */
export function bloques(c){const L=[],mas=(k,es,max,donde,pon)=>{if(String(es||'').trim())L.push({k,es:String(es).trim(),max,donde,pon})};
  mas('title',c.title,80,'Qué se celebra',(x,s)=>{x.title=s});
  if(c.avance)return L;
  mas('note',c.note,400,'Unas palabras',(x,s)=>{x.note=s});mas('menu',c.menu,400,'Qué se come',(x,s)=>{x.menu=s});
  for(const [i,a] of (c.actos||[]).entries()){mas(`acto.${a.id}.t`,a.titulo,64,'Programa',(x,s)=>{x.actos[i].titulo=s});mas(`acto.${a.id}.n`,a.nota,120,'Programa',(x,s)=>{x.actos[i].nota=s})}
  if(!c.actos?.length)mas('programa',c.programa,600,'Programa',(x,s)=>{x.programa=s});
  mas('faq',c.faq,600,'Preguntas frecuentes',(x,s)=>{x.faq=s});
  mas('ropa',c.ropa?.nota,160,'Qué ponerse',(x,s)=>{x.ropa.nota=s});
  for(const k of Object.keys(GUIA))mas('guia.'+k,c.guia?.[k],240,GUIA[k],(x,s)=>{x.guia[k]=s});
  for(const [i,[m,s]] of (c.camino||[]).entries())mas('camino.'+mesaKey(m),s,160,'El camino hasta la mesa',(x,v)=>{x.camino[i][1]=v});
  for(const [i,s] of (c.choose||[]).entries()){mas(`elige.${s.id}`,s.label,60,'Platos',(x,v)=>{x.choose[i].label=v});for(const [j,o] of s.options.entries())mas(`elige.${s.id}.${o.id}`,o.label,60,'Platos',(x,v)=>{x.choose[i].options[j].label=v})}
  return L}
export const traducido=(c,b)=>{const e=c.en?.[b.k];return e&&e[0]===huella(b.es)?e[1]:''};
/* la misma invitación con lo que esté traducido. Los identificadores no cambian: lo ya elegido sigue elegido */
export function enIngles(c){const x=structuredClone(c);for(const b of bloques(c)){const s=traducido(c,b);if(s)b.pon(x,s)}return x}
/* «Reserva la fecha»: el día y la ciudad, y nada más. Ni sitio, ni hora, ni nombre del local */
export function soloFecha(c){if(!c.avance)return c;const {avance,ciudad,title,hosts,look,kind,style,open,font,color,photo,seal,brand,en}=c;
  return {...c,avance,ciudad,title,hosts,look,kind,style,open,font,color,photo,seal,brand,en:en?.title?{title:en.title}:undefined,time:'',place:'',note:'',menu:'',house:'',programa:'',faq:'',actos:[],choose:[],ask:[],carta:'no',firma:'',mano:false,ropa:undefined,guia:undefined,camino:undefined}}
/* el repaso antes de compartir: qué falta y dónde se arregla. «para» impide guardar; lo demás es un consejo */
export function repaso(c,{event='',closes='',hoy='',nueva=true}={}){const L=[],mira=(bien,texto,donde,para=false)=>L.push({bien:!!bien,texto,donde,para});
  mira(c.title,'Qué se celebra','title',true);mira(event&&(!nueva||event>=hoy),event&&nueva&&event<hoy?'El día ya ha pasado':'El día','event',true);
  if(c.avance){mira(c.ciudad,'La ciudad','ciudad');return L}
  mira(closes&&closes<=event,'El último día para contestar','closes',true);
  mira(c.hosts,'Quién invita','hosts');mira(c.time||c.actos?.length,'La hora','time');mira(c.place,'Dónde es','place');mira(c.ropa,'Qué ponerse','ropa');mira(c.guia?.llegar,'Cómo llegar','llegar');mira(c.guia?.tel,'Un teléfono de ayuda','tel');
  const sin=(c.choose||[]).flatMap(s=>s.options).filter(o=>!o.allergens?.length).length;if(c.choose?.length)mira(!sin,'Los alérgenos de cada plato','platos');
  return L}
