/* «Volver a la fiesta»: desde la cámara, la voz o el libro del ensayo se vuelve al mismo momento de la web. La dirección se arma aquí: nunca se acepta una de fuera */
import {h,masEjemplo} from './celebraciones-api.mjs';
import {momentoDe} from './commerce/web-evento.mjs';
const I=window.RestaurantIdiomas;I?.add({'Volver a la fiesta':'Back to the party'});
export const vuelta=q=>q.get('desde')==='fiesta'?h('a',{class:'cb-sec we-vuelve','data-vuelta':'',href:'./invitacion.html?web&momento='+momentoDe(q)+masEjemplo(q)},I.t('Volver a la fiesta')):null;
