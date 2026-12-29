import {leerEnlace} from './commerce/acciones-ficha.mjs';

import {participacion} from './accion-participar.mjs';
import {resultadoPropio} from './accion-premio.mjs';
import {galeriaPublica} from './accion-galeria.mjs';
import {invitaciones} from './accion-referido.mjs';
const $=s=>document.querySelector(s);
const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const ref=leerEnlace(location.search);
let en=navigator.language.startsWith('en'),result,problem='',timer,offset=0;
const t=(es,english)=>en?english:es;
const local=()=>en?'en-GB':'es-ES';

const entry=participacion($('#entry'),ref,t);
const prize=resultadoPropio($('#prize'),ref,t);
const gallery=galeriaPublica($('#gallery'),ref,t);
const invite=invitaciones($('#invite'),ref,t);
// Quien llega invitado lo ve antes que las bases.
if(ref?.invitacion)$('.dates').after($('#invite'));
function render(){
  clearTimeout(timer);
  document.documentElement.lang=en?'en':'es';
  $('#lang').lang=en?'es':'en';
  $('#lang').textContent=t('English','Español');
  $('#retry').hidden=problem!=='network';
  $('#retry').textContent=t('Volver a intentar','Try again');
  $('article').hidden=!result;
  $('#entry').hidden=true;
  $('#prize').hidden=true;
  $('#gallery').hidden=true;
  $('#invite').hidden=true;
  if(!result){
    $('#feedback').textContent=problem==='network'?t('No se pudo cargar la ficha.','Could not load this page.'):
      problem?t('Esta acción no está disponible.','This offer or event is unavailable.'):t('Cargando…','Loading…');
    return;
  }
  $('#feedback').textContent='';
  const a=result.ficha;
  const now=Date.now()+offset,start=Date.parse(a.inicio),end=Date.parse(a.fin);
  const closed=now>=end,upcoming=now<start;
  if(!closed)timer=setTimeout(render,Math.min(2147483647,(upcoming?start:end)-now+10));
  document.title=a.titulo+' · '+a.organizador;
  $('#brand').textContent=a.organizador;
  $('h1').textContent=a.titulo;
  $('.type').textContent={promo:t('Promoción','Offer'),sorteo:t('Sorteo','Giveaway'),concurso:t('Concurso','Contest')}[a.tipo];
  $('.status').textContent=closed?t('Finalizada','Ended'):a.beneficio?.agotado?t('Cupón agotado','No uses left'):
    upcoming?t('Próximamente','Coming soon'):t('En curso','Under way');
  const dates=$('.dates'),body=$('.body');
  dates.replaceChildren();body.replaceChildren();
  const format=new Intl.DateTimeFormat(local(),{timeZone:a.zona,dateStyle:'long',timeStyle:'short'});
  for(const [name,value] of [[t('Inicio','Start'),a.inicio],[t('Cierre','Closing time'),a.fin]]){
    const block=el('div','');
    block.append(el('small',name),Object.assign(el('time',format.format(Date.parse(value))),{dateTime:value}));
    dates.append(block);
  }
  dates.append(el('small',a.sede+' · '+a.zona));
  function section(title,...parts){
    const block=document.createElement('section');
    block.append(el('h2',title));
    for(const text of parts)if(text)block.append(el('p',text));
    body.append(block);
    return block;
  }
  if(a.beneficio){
    const c=a.beneficio;
    const eur=n=>new Intl.NumberFormat(local(),{style:'currency',currency:'EUR'}).format(n/100);
    const value=c.porcentaje?c.porcentaje+' %':eur(c.centimos);
    const block=section(t('Descuento de ','Discount of ')+value,t('Código · ','Code · ')+c.codigo,
      c.minimo&&t('Compra mínima · ','Minimum spend · ')+eur(c.minimo),
      c.limite&&t('Límite total de usos · ','Total use limit · ')+c.limite,
      c.exclusiones&&t('Consulta los productos excluidos en las bases.','See terms for exclusions.'));
    if(!closed&&!upcoming&&!c.agotado){
      const link=el('a',t('Ver la carta','View menu'));
      link.href='/?restaurantSite='+ref.restaurantId+'&carta=lectura';
      block.append(link);
    }
  }else{
    section(t('Premio','Prize'),a.premio,t('Unidades · ','Quantity · ')+a.unidades);
  }
  section(t('Requisitos','Eligibility'),a.requisitos);
  section(t('Cómo funciona','How it works'),a.reglas);
  if(a.criterios)section(t('Criterios del jurado','Judging criteria'),a.criterios,
    ...(a.jurado?.criterios||[]).map(c=>c.nombre+' · '+c.peso*10+' %'),
    a.jurado?.personas&&t('Personas en el jurado · ','Jury members · ')+a.jurado.personas,
    a.jurado?.criterios.length>1&&t('En caso de empate decide «','If tied, the deciding criterion is “')+a.jurado.criterios[0].nombre+t('».','”.'));
  if(a.formato==='foto')section(t('Fotos','Photos'),t('Una foto por cuenta. Se revisa antes de mostrarla y puedes retirarla cuando quieras.','One photo per account. It is reviewed before being shown and you can withdraw it at any time.'),
    a.popular&&t('Voto popular: un voto por cuenta durante ','Public vote: one vote per account for ')+a.popular.horas+t(' horas desde que se cierre la lista. Da una mención del público y no cambia el fallo del jurado.',' hours after the list closes. It gives a public mention and does not change the jury decision.'));
  section(t('Bases completas','Full terms'),a.bases);
  section(a.beneficio?t('Aplicación del descuento','Applying the discount'):t('Resolución y comunicación','Decision and announcement'),a.resolucion);
  section(t('Reclamaciones','Claims'),a.reclamacion,a.plazoHoras&&t('Plazo en horas · ','Time limit in hours · ')+a.plazoHoras);
  section(t('Tratamiento de datos','Data processing'),a.privacidad,
    t('Contamos aperturas por día y origen del enlace. Abrir la página no te inscribe.','We count visits by day and link source. Opening this page does not register you.'));
  section(t('Contacto','Contact'),a.organizador,a.contacto);
  if(result.participar===true&&!upcoming&&!a.beneficio)entry(a.version,closed,result.origen,a.formato);
  if(result.participar===true&&a.formato==='foto'&&!upcoming)gallery(a);
  if(result.referidos===true&&!upcoming)invite(a,closed);
  if(result.participar===true&&closed)prize(a);
  $('footer').textContent=t('Versión ','Version ')+a.version+' · '+a.sede;
}
async function load(){
  problem='';render();
  if(!ref){problem='missing';render();return}
  try{
    const r=await fetch('/api/quotes',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'acciones-ficha',...ref}),signal:AbortSignal.timeout(10000)});
    if(r.status===404)problem='missing';
    else{
      const data=await r.json();
      if(!r.ok||!data?.ok||!data.ficha)throw Error();
      offset=data.ahora-Date.now();
      result=data;
    }
  }catch{problem='network'}
  render();
}
$('#lang').onclick=()=>{en=!en;render()};
$('#retry').onclick=load;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&result)render()});
load();
