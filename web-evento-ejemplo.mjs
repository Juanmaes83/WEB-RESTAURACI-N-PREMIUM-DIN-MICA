/* C49, fase 5 · «Una fiesta, una web»: la puerta desde «Celebrar algo aquí» a la fiesta de ejemplo, y la vuelta al presupuesto. Todo es inventado: ni bodas de verdad ni fotos de clientes.
   ejemplo=<local> en la dirección solo dice qué local lo enseña. No abre nada de ese local. Ver docs/INVITACIONES.md */
import {h,ejemplo} from './celebraciones-api.mjs';
const I=window.RestaurantIdiomas,t=I.t,M='./assets/momentos/',H='./assets/biblioteca/momentos-horas-grupos/',C='./assets/biblioteca/celebraciones/';
I.add({'Una fiesta, una web':'One party, one website','Vuestros invitados guardan un solo enlace. Cambia solo con el día: primero invita, luego acompaña y al final guarda las fotos.':'Your guests keep a single link. It changes with the day: first it invites, then it guides, and at the end it keeps the photos.',
  'Mirad también la web de la fiesta':'See the party website too','Antes':'Before','Durante':'During','Después':'After','La invitación, quién viene y qué come cada uno.':'The invitation, who is coming and what each guest will eat.','Su mesa, el programa, la cámara y un mensaje de voz.':'Their table, the schedule, the camera and a voice message.','Las fotos que elegís y el libro de la fiesta.':'The photos you choose and the party book.',
  'Ver una fiesta de ejemplo':'See a sample party','La fiesta de ejemplo es inventada: los nombres, la fecha y las fotos.':'The sample party is made up: the names, the date and the photos.','Antes: ver la invitación de ejemplo':'Before: see the sample invitation','Durante: ver la fiesta de ejemplo':'During: see the sample party','Después: ver los recuerdos de ejemplo':'After: see the sample memories','Nuria y Tomás':'Nuria y Tomás',
  '¿Y la vuestra?':'What about yours?','Elegid cuántos sois y el menú, y mirad cuánto sería.':'Choose how many you are and the menu, and see what it would cost.','Calcular nuestra fiesta':'Work out our party'});
/* su hoja de estilo llega con ella: apagada, no se pide nada */
await new Promise(ok=>document.head.append(h('link',{rel:'stylesheet',href:'./web-evento-ejemplo.css',onload:ok,onerror:ok})));
const id=q=>q.get('r')||ejemplo(q);
const a=(q,k)=>`./invitacion.html?web&momento=${k}&ejemplo=${encodeURIComponent(id(q)||'si')}`;
/* cada momento con su objeto: el arco con la rama de la invitación, las copias en papel y el álbum de tela */
const ARTE={invitacion:()=>h('span',{class:'ej-arco'},h('img',{class:'ej-foto',src:M+'sala-alta.webp',alt:'',loading:'lazy'}),h('img',{class:'ej-rama',src:H+'cenital-centro.webp',alt:'',loading:'lazy'}),h('b',{},'Nuria y Tomás')),
  fiesta:()=>h('span',{class:'ej-copias'},[C+'tres-copas.webp',M+'vaho-templado.webp',C+'tarta-en-barra.webp'].map((s,i)=>h('span',{style:`--i:${i-1};--g:${[-6,3,-2][i]}deg`},h('img',{src:s,alt:'',loading:'lazy'})))),
  recuerdos:()=>h('span',{class:'ej-libro'},h('span',{},'Nuria y Tomás'))};
export const atajo=()=>h('a',{class:'ej-ir',href:'#una-web'},t('Mirad también la web de la fiesta'));
export function seccion(q){
  const s=h('section',{class:'ej','aria-labelledby':'ej-h',id:'una-web',tabIndex:-1},h('div',{class:'ej-dice'},h('h2',{id:'ej-h'},t('Una fiesta, una web')),h('p',{},t('Vuestros invitados guardan un solo enlace. Cambia solo con el día: primero invita, luego acompaña y al final guarda las fotos.')),h('a',{class:'cb-main','data-ejemplo':'',href:a(q,'invitacion')},t('Ver una fiesta de ejemplo')),h('p',{class:'cb-nota'},t('La fiesta de ejemplo es inventada: los nombres, la fecha y las fotos.'))),
    h('ul',{class:'ej-tres'},[['invitacion','Antes','La invitación, quién viene y qué come cada uno.','Antes: ver la invitación de ejemplo'],['fiesta','Durante','Su mesa, el programa, la cámara y un mensaje de voz.','Durante: ver la fiesta de ejemplo'],['recuerdos','Después','Las fotos que elegís y el libro de la fiesta.','Después: ver los recuerdos de ejemplo']].map(([k,n,x,voz])=>h('li',{},h('a',{'data-momento':k,href:a(q,k),'aria-label':t(voz)},h('span',{class:'ej-arte','aria-hidden':'true'},ARTE[k]()),h('span',{class:'ej-pie'},h('b',{},t(n)),h('span',{},t(x))))))));
  return s;
}
/* al final de la fiesta de ejemplo */
export const cierre=q=>h('section',{class:'ej-cierre','aria-labelledby':'ej-c'},h('h2',{id:'ej-c'},t('¿Y la vuestra?')),h('p',{},t('Elegid cuántos sois y el menú, y mirad cuánto sería.')),h('a',{class:'cb-main','data-presupuesto':'',href:'./tu-fiesta.html'+(ejemplo(q)?'?r='+encodeURIComponent(ejemplo(q)):'')},t('Calcular nuestra fiesta')));
