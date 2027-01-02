import {h} from './celebraciones-api.mjs';
import {cuentaAtras,empieza,fase,horario,MAX_ACTOS,zonaDe} from './commerce/programa-evento.mjs';

export const avisos={
  datos:'Cada momento necesita título y hora de inicio.',
  reloj:'Esta hora no existe o se repite por el cambio horario. Elige otra.',
  orden:'Revisa el orden y los solapamientos. El fin debe ser posterior al inicio.',
  zona:'Revisa el día y la zona horaria del evento.'
};
export const palabras={
  'Programa del día':'Schedule','Preguntas frecuentes':'Frequently asked questions','Confirmar asistencia':'RSVP',
  'Hora del evento':'Event time','Día siguiente':'Next day','Ahora':'Now','Hora actualizada':'Time updated',
  'Información pública para todas las personas con el enlace.':'Public information for everyone with the link.',
  'Programa en texto':'Schedule as text','Zona horaria':'Time zone','Añadir momento':'Add moment',
  'Quitar momento':'Remove moment','Momento':'Moment','Actividad':'Activity','Lugar':'Place','Nota pública':'Public note',
  'Inicio':'Start','Fin opcional':'End (optional)','Día del evento':'Event day','Fecha del bloque':'Day of activity',
  'El programa por horas sustituye al texto mientras tenga momentos.':'The timed schedule replaces the text while it contains activities.',
  'Cada momento necesita título y hora de inicio.':'Each activity needs a title and start time.',
  'Esta hora no existe o se repite por el cambio horario. Elige otra.':'This time is missing or repeated due to a clock change. Choose another.',
  'Revisa el orden y los solapamientos. El fin debe ser posterior al inicio.':'Check order and overlaps. End must follow start.',
  'Revisa el día y la zona horaria del evento.':'Check the event date and time zone.',
  'El programa no es válido. Revisa los horarios.':'Invalid schedule. Check the times.'
};

/* B05 · la cuenta atrás en palabras. Las mismas en la invitación y en la página de quien organiza */
export const palabrasCuenta={'Falta 1 día':'1 day to go','Faltan {n} días':'{n} days to go','Es hoy':'It’s today',
  'Empieza en {h} h y {m} min':'Starts in {h} h {m} min','Empieza en {h} h':'Starts in {h} h','Empieza en {m} min':'Starts in {m} min',
  'Ya ha empezado':'It has started','La hora es la del lugar de la fiesta.':'The time shown is local to the party.'};
export function diceCuenta(x,t){
  if(!x)return '';
  if(x.fase==='dias')return t(x.dias===1?'Falta 1 día':'Faltan {n} días',{n:x.dias});
  if(x.fase==='horas')return t(x.horas&&x.minutos?'Empieza en {h} h y {m} min':x.horas?'Empieza en {h} h':'Empieza en {m} min',{h:x.horas,m:x.minutos});
  return t(x.fase==='empezada'?'Ya ha empezado':'Es hoy');
}
/* se pone al día sola y sin anunciarse a cada minuto. La nota sale solo si el móvil va a otra hora que el lugar */
export function nodoCuenta(v,fecha,t,reloj=Date.now){
  const p=h('p',{class:'inv-faltan'}),caja=h('div',{class:'inv-cuenta'},p),ini=empieza(v,fecha),hm=zona=>new Date(ini).toLocaleString('sv-SE',{timeZone:zona});
  if(ini!==null&&hm()!==hm(zonaDe(v)))caja.append(h('p',{class:'cb-nota','data-hora-lugar':''},t('La hora es la del lugar de la fiesta.')));
  const pintar=()=>{const s=diceCuenta(cuentaAtras(v,fecha,reloj()),t);if(p.textContent!==s)p.textContent=s;caja.hidden=!s};
  pintar();return {caja,pintar};
}

export function editorPrograma(D,t,actualiza,repinta){
  const items=D.actos??=[];
  D.zona||='Europe/Madrid';
  const cambio=()=>actualiza('actos',items);
  const fila=(a,i)=>{
    const campo=(k,label,type,maxLength)=>h('label',{class:'tl-c'},t(label),h('input',{
      type,value:a[k],maxLength,'data-acto':k,oninput:e=>{a[k]=e.target.value;cambio()}
    }));
    return h('div',{class:'tl-acto',role:'group','aria-labelledby':'acto-'+i,'data-momento':i},
      h('h4',{id:'acto-'+i},t('Momento')+' '+(i+1)),
      campo('titulo','Actividad','text',64),
      h('label',{class:'tl-c'},t('Fecha del bloque'),h('select',{onchange:e=>{a.dia=Number(e.target.value);cambio()}},
        ['Día del evento','Día siguiente'].map((l,n)=>h('option',{value:String(n),selected:a.dia===n},t(l))))),
      h('div',{class:'tl-2'},campo('inicio','Inicio','time'),campo('fin','Fin opcional','time')),
      campo('lugar','Lugar','text',80),campo('nota','Nota pública','text',120),
      h('label',{class:'tl-aviso'},h('input',{type:'checkbox',checked:a.cambio,onchange:e=>{a.cambio=e.target.checked;cambio()}}),t('Hora actualizada')),
      h('button',{class:'tl-b',type:'button',onclick:()=>{items.splice(i,1);cambio();repinta('[data-agrega]')}},t('Quitar momento')));
  };
  const zonas=[...new Set([D.zona,'Europe/Madrid','Atlantic/Canary','UTC',...(Intl.supportedValuesOf?.('timeZone')||[])])];
  return [h('h3',{},t('Programa del día')),h('p',{},t('Información pública para todas las personas con el enlace.')),
    h('label',{class:'tl-c'},t('Zona horaria'),h('select',{'data-inv':'zona',onchange:e=>actualiza('zona',e.target.value)},
      zonas.map(z=>h('option',{value:z,selected:z===D.zona},z)))),
    ...items.map(fila),
    h('button',{type:'button',class:'tl-b','data-agrega':'',disabled:items.length>=MAX_ACTOS,onclick:()=>{
      items.push({id:crypto.randomUUID(),dia:items.at(-1)?.dia||0,inicio:'',fin:'',titulo:'',lugar:'',nota:'',cambio:false});
      cambio();repinta('[data-momento="'+(items.length-1)+'"] input');
    }},t('Añadir momento')),h('p',{},t('El programa por horas sustituye al texto mientras tenga momentos.'))];
}

export function programaInvitado(v,d,t,reloj=Date.now){
  const {filas=[]}=horario(v,d.event);
  const lista=h('ol',{class:'inv-horas'});
  const estados=filas.map(a=>{
    const estado=h('strong',{}),li=h('li',{},
      h('div',{},a.dia?h('small',{},t('Día siguiente')):null,h('time',{},a.inicio+(a.fin?' – '+a.fin:''))),
      h('div',{},estado,h('b',{},a.titulo),a.lugar?h('span',{},a.lugar):null,
        a.nota?h('span',{},a.nota):null,a.cambio?h('em',{},t('Hora actualizada')):null));
    lista.append(li);
    return ahora=>{
      const valor=fase(a,ahora,v.zona);
      if(li.dataset.fase===valor)return;
      li.dataset.fase=valor;
      if(valor==='actual')li.setAttribute('aria-current','time');else li.removeAttribute('aria-current');
      estado.textContent=valor==='actual'?t('Ahora'):'';
    };
  });
  const pintar=()=>{const ahora=reloj();estados.forEach(f=>f(ahora))};
  pintar();
  const detalle=(titulo,valor)=>valor?h('details',{class:'inv-preguntas'},h('summary',{},t(titulo)),h('p',{},valor)):null;
  return {pintar:filas.length?pintar:null,nodos:[
    filas.length?h('section',{class:'inv-programa'},h('h2',{},t('Programa del día')),
      h('small',{},t('Hora del evento')+' · '+v.zona),lista):detalle('Programa del día',v.programa),
    detalle('Preguntas frecuentes',v.faq)
  ]};
}
