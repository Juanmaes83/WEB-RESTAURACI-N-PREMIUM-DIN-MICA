/* B81 · Las reglas de las canciones que piden los invitados, iguales en la página y el servidor. Ver docs/CANCIONES-DE-LA-FIESTA.md */
export const TITULO=80,ARTISTA=60,MOMENTO=60,MAXIMO=3;
const limpio=(s,n)=>typeof s==='string'?s.normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,n).trim():'';
/* la misma canción escrita de dos formas: sin tildes, mayúsculas ni signos. Otra letra o alfabeto también vale */
const llano=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
/* {title, artist, norm} o null. Un título solo de signos («???») es un título: se compara tal cual */
export function cancionDe(title,artist){const t=limpio(title,TITULO),a=limpio(artist,ARTISTA);return t?{title:t,artist:a,norm:((llano(t)||t)+'|'+llano(a)).slice(0,200)}:null}
export const momentoDe=s=>limpio(s,MOMENTO);
/* lo que se puede proteger: los actos del programa de la invitación, sin repetir */
export const momentos=c=>[...new Set((c?.actos||[]).map(a=>momentoDe(a?.titulo)).filter(Boolean))].slice(0,12);
