import {participantes} from './studio-acciones-entradas.mjs';
import {cierreYSorteo} from './studio-acciones-sorteo.mjs';
import {editorJurado,mesaJurado} from './studio-acciones-jurado.mjs';
import {editorFotos,fotosStudio} from './studio-acciones-galeria.mjs';
import {anunciosStudio} from './studio-acciones-publicaciones.mjs';
import {respuestasStudio} from './studio-acciones-mensajes.mjs';
import {editorJuego} from './studio-acciones-juego.mjs';
import {editorReferidos} from './studio-acciones-referidos.mjs';
import {informeStudio} from './studio-acciones-informe.mjs';
import {protegeStudio} from './studio-acciones-freno.mjs';
import {avisoParada,pendientesStudio} from './studio-acciones-parada.mjs';
import {atencionStudio} from './studio-acciones-atencion.mjs';
import {premiosStudio,mostrador} from './studio-acciones-premios.mjs';
import {prepararFicha} from './studio-acciones-ficha.mjs';
import {pieza,verificarPieza} from './commerce/acciones-redes.mjs';
import {editorCupon} from './commerce/cupones-studio.mjs';
import {codeOf} from './commerce/promotions.mjs';
import {accionesAPI} from './acciones-api.mjs';
import {aGuardar,aLocal,cuando} from './commerce/acciones-fechas.mjs';
// AR01 · Un único panel por Studio. La sesión queda en el cierre de la vista privada.
export async function mount({token,projectId}){
  const studio=document.querySelector('#studio'),nav=studio?.querySelector('.studio-nav');
  const scroll=studio?.querySelector('#studio-scroll');
  const ready=()=>projectId&&window.RestaurantLocal?.id()===projectId&&
    scroll?.querySelector('[data-panel="publicar-redes"]')&&!nav?.querySelector('[data-panel="acciones"]');
  if(!nav||!ready()||!token)return;
  try{
    if(!await token())return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:projectId,action:'acciones-status'})});
    const d=await r.json();
    if(!r.ok||d.ok!==true||d.enabled!==true||!ready())return;
  }catch{return}
  const request=accionesAPI({token,projectId});
  const first=await request('listar');
  if(!first.ok||!ready())return;
  const I=window.RestaurantIdiomas;
  I.add({'Acciones':'Actions','Nueva acción':'New action','Todavía no hay acciones.':'No actions yet.'});
  const btn=document.createElement('button'),panel=document.createElement('section');
  btn.type='button';
  btn.dataset.panel='acciones';
  panel.className='studio-panel';
  panel.dataset.panel='acciones';
  panel.hidden=true;
  const host=document.createElement('div');
  host.className='fs-acciones';
  panel.append(host);
  const title=()=>{btn.textContent=I.t('Acciones');panel.setAttribute('aria-label',btn.textContent)};
  title();
  I.onChange(title);
  btn.addEventListener('click',()=>{
    for(const b of nav.querySelectorAll('button'))b.classList.toggle('active',b===btn);
    for(const p of studio.querySelectorAll('.studio-panel'))p.hidden=p!==panel;
    scroll.scrollTop=0;
  });
  window.RestaurantPublicarStudio?.comprobarAccion?.(async q=>{
    if(q.local!==projectId||window.RestaurantLocal.id()!==projectId)return false;
    return !!await verificarPieza(request,q);
  });
  editor(host,I,request,first,projectId);
  scroll.append(panel);
  nav.append(btn);
}

function editor(host,I,request,first,projectId){
  const {t}=I;
  const tipos={promo:'Promoción',sorteo:'Sorteo',concurso:'Concurso'};
  const estados={borrador:'Borrador',programada:'Programada',activa:'Activa',cerrada:'Cerrada',cancelada:'Cancelada',archivada:'Archivada'};
  const errores={parada:'Acciones está en parada. Aquí no se empieza nada nuevo.',ficha:'Completa la página para tus clientes y retira las direcciones de correo.',fichaApagada:'La página para tus clientes está desactivada.',hora:'Esa hora no existe en tu local por el cambio de hora. Elige otra.',fechas:'Tiene que terminar después de empezar, y en un día que aún no haya pasado.',
    reservado:'Código reservado para otra acción.',agotado:'Cupón agotado.',cupon:'Revisa el cupón en tu carta publicada: código, local y fechas.',carta:'Comprueba la versión publicada de la carta.',
    motivo:'Escribe el motivo de la cancelación.',cantidades:'Revisa unidades, suplentes y plazo.',premios:'Quedan premios por entregar o reasignar.',fotosApagadas:'Los concursos de fotos están desactivados.',referidosApagados:'Las invitaciones están desactivadas.',referidos:'Revisa las invitaciones. No se combinan con ruleta ni rasca.',juegoApagado:'Los cuestionarios, la ruleta y el rasca están desactivados.',juego:'Revisa el cuestionario o los premios y las jugadas.',ponderado:'Activa las invitaciones para sortear con entradas adicionales.',
    formato:'Revisa el formato y las horas de votación.',
    jurado:'Revisa el jurado: pesos que sumen 10 y al menos una persona que siga en el local.',
    sede:'Revisa el local: tiene que estar en tu carta publicada.',zona:'El horario de tu local ha cambiado. Revisa las fechas y guarda de nuevo.',
    401:'Vuelve a iniciar sesión.',403:'No tienes permiso para esta operación.',404:'Acción no disponible.',
    409:'Hay cambios. Copia tu texto antes de recargar.',503:'Sin respuesta. Repite la operación sin cambiar el formulario.'};
  const nombres={titulo:'Título',inicio:'Empieza',fin:'Termina',bases:'Las bases completas',reglas:'Cómo funciona, en corto',premio:'Premio',criterios:'Criterios del jurado',
    unidades:'Cuántos premios hay',suplentes:'Suplentes, por si alguien no contesta',plazoHoras:'Horas para reclamar el premio',codigo:'Código del cupón',motivo:'Por qué se cancela'};
  I.add({
    'Revisa el jurado: pesos que sumen 10 y al menos una persona que siga en el local.':'Check the jury: weights adding up to 10 and at least one person still at this location.',
    'Los concursos de fotos están desactivados.':'Photo contests are disabled.','Las invitaciones están desactivadas.':'Invitations are disabled.','Revisa las invitaciones. No se combinan con ruleta ni rasca.':'Check the invitations. They cannot be combined with the wheel or scratch card.','Los cuestionarios, la ruleta y el rasca están desactivados.':'Quizzes, the wheel and scratch cards are disabled.','Revisa el cuestionario o los premios y las jugadas.':'Check the quiz, or the prizes and plays.','Activa las invitaciones para sortear con entradas adicionales.':'Turn on invitations to draw with extra entries.','Revisa el formato y las horas de votación.':'Check the format and voting hours.',
    'Código reservado para otra acción.':'Code reserved for another action.','Cupón agotado.':'Coupon exhausted.',
    'Comprobar cupón':'Check coupon','Cupón publicado y comprobado.':'Published coupon verified.',
    'Preparar publicación':'Prepare post','Quedan premios por entregar o reasignar.':'Some prizes are still to be handed over or reassigned.','Anuncio':'Announcement','Recordatorio':'Reminder',
    'Resultado pendiente de resolución':'Result pending decision','Resultado':'Result',
    'Revisa la acción y sus condiciones antes de compartir.':'Review the action and terms before sharing.',
    'Completa la página para tus clientes y retira las direcciones de correo.':'Complete the public page and remove email addresses.',
    'La página para tus clientes está desactivada.':'The public page is disabled.',
    'Promoción':'Promotion','Sorteo':'Giveaway','Concurso':'Contest','Borrador':'Draft','Programada':'Scheduled',
    'Activa':'Active','Cerrada':'Closed','Cancelada':'Cancelled','Archivada':'Archived',
    'Título':'Title','Local':'Location','Empieza':'Starts','Termina':'Ends','Las bases completas':'Full terms',
    'Cómo funciona, en corto':'How it works, in short','Premio':'Prize','Criterios del jurado':'Judging criteria','Cuántos premios hay':'How many prizes there are','Suplentes, por si alguien no contesta':'Alternates, in case someone does not reply',
    'Horas para reclamar el premio':'Hours to claim the prize','Código del cupón':'Coupon code','Por qué se cancela':'Why it is cancelled',
    'Guardar borrador':'Save draft','Activar':'Activate','Cancelar acción':'Cancel action','Archivar':'Archive',
    'Volver a la lista':'Back to list','Recargar versión guardada':'Reload saved version','Ver más':'Show more','Actualizar':'Refresh',
    'Acción guardada.':'Action saved.','Completa los campos para activar.':'Fill in all fields to activate.',
    'Nada sale en tu web ni en tus redes hasta que tú lo publicas.':'Nothing goes on your website or social media until you publish it.',
    'Un descuento con un código, unos días concretos.':'A discount with a code, on set days.','Quien participa puede ganar. Decide la suerte.':'Anyone who enters can win. Luck decides.','Ideas o fotos de tus clientes. Decide un jurado.':'Ideas or photos from your customers. A jury decides.',
    'Qué quieres hacer':'What you want to do','Cuándo':'When','A la hora de tu local.':'In your location’s time.','El descuento':'The discount','El premio':'The prize','Las condiciones':'The terms','Lo leerá tu cliente. Pide a tu asesor que revise las bases.':'Your customer will read this. Ask your adviser to check the terms.',
    'Más opciones':'More options','Lo que pusiste':'What you set up','Cancelar esta acción':'Cancel this action','Por ejemplo: Una cena para dos':'For example: Dinner for two','Del {a} al {b}':'From {a} to {b}','Sin fechas todavía':'No dates yet','Tus acciones':'Your actions','Versión':'Version','Difundirla':'Share it',
    'Con el título ya puedes guardar y seguir otro día.':'With a title you can already save and carry on another day.',
    'Cancelar aquí no retira el cupón de la carta.':'Cancelling here does not remove the coupon from the menu.',
    'Descartar los cambios sin guardar':'Discard unsaved changes',
    'Esa hora no existe en tu local por el cambio de hora. Elige otra.':'That time does not exist at your location because of the clock change. Choose another.',
    'Tiene que terminar después de empezar, y en un día que aún no haya pasado.':'It has to end after it starts, on a day that has not passed yet.',
    'Revisa el cupón en tu carta publicada: código, local y fechas.':'Check the code, location and dates on the published menu.',
    'Comprueba la versión publicada de la carta.':'Check the published menu version.',
    'Escribe el motivo de la cancelación.':'Enter a cancellation reason.','Revisa unidades, suplentes y plazo.':'Check the units, alternates and claim period.',
    'Revisa el local: tiene que estar en tu carta publicada.':'Check the location: it has to be on your published menu.',
    'El horario de tu local ha cambiado. Revisa las fechas y guarda de nuevo.':'Your location’s time zone has changed. Check the dates and save again.',
    'Vuelve a iniciar sesión.':'Sign in again.','No tienes permiso para esta operación.':'You lack permission for this action.',
    'Acciones está en parada. Aquí no se empieza nada nuevo.':'Actions is paused. Nothing new starts here.','Acción no disponible.':'Action unavailable.','Hay cambios. Copia tu texto antes de recargar.':'Changes detected. Copy your text before reloading.',
    'Sin respuesta. Repite la operación sin cambiar el formulario.':'No response. Retry without changing the form.'
  });
  const el=(tag,props={})=>Object.assign(document.createElement(tag),props);
  const label=(tag,msg,props={})=>el(tag,{...props,textContent:t(msg),langKey:msg});
  const button=(msg,onclick)=>label('button',msg,{type:'button',onclick});
  const style=el('style',{textContent:`
    #studio .fs-acciones,#studio .fs-acciones :is(form,fieldset,label,.ar-list){display:grid;gap:12px;min-width:0;grid-template-columns:minmax(0,1fr)}
    #studio .fs-acciones{max-width:760px;gap:16px!important;color:#17140f;font:16px/1.45 system-ui;overflow-wrap:anywhere}
    #studio .fs-acciones :is(fieldset,label){margin:0;padding:0;border:0}
    #studio .fs-acciones :is(input,textarea,button,select){min-height:44px;width:100%;min-width:0;box-sizing:border-box;border:1px solid #17140f;background:#fffdf8;color:#17140f;padding:10px;font:inherit;border-radius:0;white-space:normal}
    #studio .fs-acciones label{gap:6px;color:#332f29;font:600 15px/1.4 system-ui;text-transform:none;letter-spacing:normal}
    #studio .fs-acciones label :is(input,textarea,select){font:400 16px/1.4 system-ui;text-transform:none;letter-spacing:normal}
    #studio .fs-acciones summary{display:flex;align-items:center;gap:8px;min-height:48px;cursor:pointer;list-style:none;font:600 16px/1.3 system-ui}
    #studio .fs-acciones summary::-webkit-details-marker{display:none}
    #studio .fs-acciones summary::before{content:'+';flex:none;width:16px;font-size:20px}
    #studio .fs-acciones details[open]>summary::before{content:'–'}
    #studio .fs-acciones details{min-width:0}
    #studio .fs-acciones p{margin:4px 0}
    #studio .fs-acciones textarea{min-height:96px;resize:vertical}
    #studio .fs-acciones button{cursor:pointer;font-weight:600}
    #studio .fs-acciones button.ar-main{background:#17140f;color:#fff;min-height:52px;font-size:17px}
    #studio .fs-acciones button:disabled{opacity:.6;cursor:default}
    #studio .fs-acciones :focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
    #studio .fs-acciones [hidden],#studio .fs-acciones [role=status]:empty{display:none!important}
    #studio .fs-acciones [role=status]{background:#fff;border-left:3px solid #17140f;padding:12px}
    #studio .fs-acciones.fs-acciones :is(section,article,fieldset,details,form,[class^=ar-]:not(.ar-n),.ar-jurado,.ar-mesa,.ar-fotos,.ar-foto,.ar-candidata,input:not([type=radio]),textarea,select,button,img){border-radius:0!important}
    #studio .fs-acciones h4{margin:0;font:600 20px/1.25 system-ui;letter-spacing:0;text-transform:none;color:#17140f}
    #studio .fs-acciones h4:focus{outline:none}
    #studio .fs-acciones :is(input,textarea):not([type=checkbox],[type=radio]),#studio .fs-acciones select{background-color:#fff}
    #studio .fs-acciones select{appearance:none;-webkit-appearance:none;min-height:48px;padding-right:34px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%2317140f' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E") no-repeat right 12px center}
    #studio .fs-acciones ::placeholder{color:#6b6457;opacity:1}
    #studio .fs-acciones .ar-paso{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin:0;padding:20px 0 6px;border:0;border-top:1px solid #d6cfc1}
    #studio .fs-acciones .ar-dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px;align-items:end}
    #studio .fs-acciones .ar-tipos{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))!important;gap:10px!important}
    #studio .fs-acciones label.ar-tipo{position:relative;display:grid;grid-template-columns:72px minmax(0,1fr);gap:2px 12px;align-items:center;align-content:center;min-height:96px;padding:10px;border:1px solid #17140f;background:#fffdf8;cursor:pointer}
    #studio .fs-acciones .ar-tipo img{grid-row:1/3;width:72px;height:72px;object-fit:contain}
    #studio .fs-acciones .ar-tipo strong{align-self:end;font:600 17px/1.25 system-ui}
    #studio .fs-acciones .ar-tipo small{align-self:start;font:400 14px/1.35 system-ui;color:#4c463b}
    #studio .fs-acciones .ar-tipo input{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0;cursor:pointer}
    #studio .fs-acciones .ar-tipo:has(:checked){background:#fff;box-shadow:inset 0 0 0 3px #17140f}
    #studio .fs-acciones .ar-tipo:has(:focus-visible){outline:3px solid #1f5fd0;outline-offset:2px}
    @media(min-width:760px){#studio .fs-acciones label.ar-tipo{grid-template-columns:minmax(0,1fr);align-content:start}#studio .fs-acciones .ar-tipo img{grid-row:auto;width:96px;height:96px}#studio .fs-acciones :is(.ar-main,.ar-corto){width:auto;justify-self:start;min-width:220px}}
    #studio .fs-acciones button.ar-ficha{display:grid;grid-template-columns:64px minmax(0,1fr);gap:4px 14px;align-items:center;text-align:left;padding:12px;font-weight:400}
    #studio .fs-acciones .ar-ficha img{grid-row:1/4;width:64px;height:64px;object-fit:contain}
    #studio .fs-acciones .ar-ficha b{font:600 17px/1.3 system-ui}
    #studio .fs-acciones .ar-ficha small{font:400 15px/1.4 system-ui;color:#4c463b}
    #studio .fs-acciones .ar-estado{font:600 15px/1.4 system-ui;color:#4c463b}
    #studio .fs-acciones .ar-estado[data-e=activa]{color:#1f5c35}
    #studio .fs-acciones .ar-estado[data-e=cancelada]{color:#8f2a18}
    #studio .fs-acciones button.ar-suave{width:auto;justify-self:start;border-color:transparent;background:none;text-decoration:underline;text-underline-offset:3px;font-weight:400;padding-inline:0}
  `});
  const box=el('fieldset'),notice=el('p',{role:'status',tabIndex:-1});
  host.append(style,label('p','Nada sale en tu web ni en tus redes hasta que tú lo publicas.'),notice,box);
  const fotos={promo:['tapas/croquetas-jamon','Un descuento con un código, unos días concretos.'],sorteo:['momentos-volver/campana-plata','Quien participa puede ganar. Decide la suerte.'],concurso:['bebidas-champagne/cubitera','Ideas o fotos de tus clientes. Decide un jurado.']};
  const foto=k=>el('img',{src:new URL('./assets/biblioteca/'+fotos[k][0]+'.webp',import.meta.url).href,alt:'',loading:'lazy',decoding:'async',width:96,height:96});
  const estado=k=>{const n=label('span',estados[k],{className:'ar-estado'});n.dataset.e=k;return n};
  const fechas=(a,zona)=>{const [x,y]=[a.inicio,a.fin].map(v=>cuando(v,zona,I.lang()));return x&&y?I.t('Del {a} al {b}',{a:x,b:y}):x||y||t('Sin fechas todavía')};
  let page=first,dirty=false,repintar=null;
  const actas=new Map(),premiosDe=new Map();
  const site=id=>page.sedes.find(s=>s.id===id);
  const translate=()=>{for(const n of host.querySelectorAll('*'))if(n.langKey)n.textContent=t(n.langKey)};
  I.onChange(()=>{translate();repintar?.()});
  function message(msg){
    notice.langKey=msg;
    notice.textContent=msg?t(msg):'';
    if(msg&&msg!=='Acción guardada.')notice.focus();
  }
  async function run(op,fields={}){
    if(box.disabled)return;
    box.disabled=true;
    message('');
    const r=await request(op,fields);
    box.disabled=false;
    if(!r.ok){
      message(errores[r.reason]||errores[r.status]||nombres[r.reason]||'Completa los campos para activar.');
      return;
    }
    if(op==='comprobarCupon')return message('Cupón publicado y comprobado.');
    if(op==='listar'){
      if(fields.cursor)r.items=[...page.items,...r.items];
      page=r;
      list();
    }else{
      // Solo `ver` trae el acta y los premios. Cancelar o archivar no los cambia: siguen en pantalla.
      if('acta' in r){actas.set(r.accionId,r.acta);premiosDe.set(r.accionId,r.premios)}
      form(r.resultado,r.visitas,actas.get(r.accionId),premiosDe.get(r.accionId));
      if(op!=='ver')message('Acción guardada.');
    }
  }
  const seguro=(op,fields)=>window.RestaurantLocal.id()===projectId?request(op,fields):Promise.resolve({ok:false});
  function list(){
    dirty=false;
    message('');
    const create=button('Nueva acción',()=>form());
    create.className='ar-main';
    const ve=page.sedes.some(s=>s.ver),lista=el('div',{className:'ar-list'});
    // Lo del dueño primero: crear y sus acciones. Lo de mostrador y lo pendiente, debajo.
    box.replaceChildren(...(page.parada?[avisoParada(I)]:ve?[create]:[]));
    if(ve)box.append(lista);
    if(page.revisionOn&&page.sedes.some(s=>s.entregar))box.append(mostrador(I,seguro,page.sedes));
    if(page.atencionOn&&page.revisionOn&&page.sedes.some(s=>s.entregar))box.append(atencionStudio(I,seguro,page.sedes,page.parada));
    if(page.revisionOn&&page.sedes.some(s=>s.gestionar))box.append(pendientesStudio(I,seguro,page.sedes,id=>run('ver',{accionId:id}),page.parada));
    if((page.frenoOn||page.limpiezaOn)&&page.revisionOn&&page.sedes.some(s=>s.gestionar))box.append(protegeStudio(I,seguro,page.sedes));
    for(const m of page.mesas||[])box.append(mesaJurado(I,seguro,m));
    box.append(button('Actualizar',()=>run('listar')));
    box.lastChild.className='ar-suave';
    repintar=null;
    if(!ve)return;
    const varios=page.sedes.filter(s=>s.ver).length>1;
    (repintar=()=>{
      lista.replaceChildren(label('h4','Tus acciones'));
      if(!page.items.length)lista.append(label('p','Todavía no hay acciones.'));
      for(const a of page.items){
        const b=el('button',{type:'button',className:'ar-ficha',onclick:()=>run('ver',{accionId:a.id})}),que=el('small'),dias=el('small');
        que.append(label('span',tipos[a.tipo]),' · ',estado(a.estado),...(varios?[' · '+(site(a.locationId)?.name||a.locationId)]:[]));
        dias.append(fechas(a,site(a.locationId)?.timezone||'Europe/Madrid'));
        b.append(foto(a.tipo),el('b',{textContent:a.titulo}),que,dias);
        lista.append(b);
      }
      if(page.cursor)lista.append(button('Ver más',()=>run('listar',{cursor:page.cursor})));
    })();
  }
  function form(a={},visitas,acta,premios){
    dirty=false;
    repintar=null;
    message('');
    const saved=!!a.id,editable=!page.parada&&(!saved||a.estado==='borrador');
    const f=el('form'),controls={},groups={};
    const ref={accionId:a.id,revision:a.revision};
    const discard=()=>!dirty||confirm(t('Descartar los cambios sin guardar'));
    box.replaceChildren(button('Volver a la lista',()=>{if(discard())run('listar')}),f);
    box.firstChild.className='ar-corto';
    f.dataset.version=a.revision||0;
    if(saved){
      const info=el('div',{className:'ar-list'}),que=el('p'),dias=el('p');
      que.append(label('span',tipos[a.tipo]),' · ',estado(a.estado));
      info.append(el('h4',{textContent:a.titulo}),que,dias);
      (repintar=()=>{dias.textContent=fechas(a,a.zona||site(a.locationId)?.timezone||'Europe/Madrid')})();
      f.append(info);
    }
    // Lo ya activado no se edita: se guarda plegado para que lo primero sea lo que hay que hacer.
    let cuerpo=f;
    if(!editable){cuerpo=el('details',{className:'ar-puesto'});cuerpo.append(label('summary','Lo que pusiste'));f.append(cuerpo)}
    const paso=(titulo,nota)=>{const p=el('section',{className:'ar-paso'});p.append(label('h4',titulo));if(nota&&editable)p.append(label('p',nota));cuerpo.append(p);return p};
    const plegado=padre=>{const d=el('details'),l=el('div',{className:'ar-list'});d.append(label('summary','Más opciones'),l);padre.append(d);return {d,l}};
    function field(k,name,control,padre){
      control.name=k;
      control.disabled=!editable;
      if(a[k]!=null)control.value=a[k];
      const l=el('label');
      l.append(label('span',name),control);
      padre.append(l);
      controls[k]=control;
      groups[k]=l;
      return control;
    }
    const zona=()=>site(where.value)?.timezone||a.zona||'Europe/Madrid';
    const que=paso('Qué quieres hacer',saved?'':'Con el título ya puedes guardar y seguir otro día.');
    const opciones=el('div',{className:'ar-tipos'});
    opciones.setAttribute('role','radiogroup');
    for(const [k,v] of Object.entries(tipos)){
      const o=el('label',{className:'ar-tipo'}),i=el('input',{type:'radio',name:'tipo',value:k,checked:k===(a.tipo||'promo'),disabled:!editable,onchange:()=>update()});
      o.append(i,foto(k),label('strong',v),label('small',fotos[k][1]));
      opciones.append(o);
    }
    const kind={get value(){return opciones.querySelector(':checked').value}};
    que.append(opciones);
    const titulo=field('titulo',nombres.titulo,el('input',{maxLength:120,required:true,placeholder:t('Por ejemplo: Una cena para dos')}),que);
    const where=el('select');
    for(const s of page.sedes.filter(s=>s.ver))where.append(new Option(s.name,s.id));
    field('locationId','Local',where,que).disabled=saved;
    groups.locationId.hidden=where.options.length<2;
    const dias=paso('Cuándo','A la hora de tu local.'),dos=el('div',{className:'ar-dos'});
    dias.append(dos);
    for(const k of ['inicio','fin']){
      field(k,nombres[k],el('input',{type:'datetime-local'}),dos);
      controls[k].value=aLocal(a[k],a.zona||zona());
    }
    const regalo=paso('El premio'),tituloRegalo=regalo.firstChild;
    field('codigo',nombres.codigo,el('input',{maxLength:64}),regalo);
    const coupons=editable?editorCupon({I,el,label,button,where,code:controls.codigo,published:page.promos||[],message}):null;
    if(coupons)regalo.append(coupons);
    if(a.condiciones){
      const p=a.condiciones;
      const summary=el('p');
      summary.append(p.code+' · '+(p.kind==='fixed'?p.valueMinor/100+' €':p.percent+' %')+' · '+(p.from||'…')+' → '+(p.until||'…'));
      groups.codigo.append(summary);
    }
    const numero=(k,value,padre)=>field(k,nombres[k],el('input',{type:'number',min:k==='suplentes'?0:1,max:k==='plazoHoras'?8760:1000,value}),padre);
    field('premio',nombres.premio,el('input',{maxLength:240}),regalo);
    numero('unidades',1,regalo);
    const jurado=editorJurado({I,a,equipo:page.equipo||[],editable,sede:()=>where.value});
    const obras=page.fotosOn||a.formato?editorFotos({I,a,editable}):null;
    if(obras)regalo.append(obras.main);
    field('criterios',nombres.criterios,el('textarea',{maxLength:1000}),regalo);
    regalo.append(jurado.main);
    const juego=page.juegoOn||a.juego?editorJuego({I,a,editable,alCambiar:()=>update()}):null;
    if(juego)regalo.append(juego.main);
    const referidos=page.referidosOn||a.referidos?editorReferidos({I,a,editable}):null;
    if(referidos)regalo.append(referidos.main);
    const mas=plegado(regalo);
    numero('suplentes',0,mas.l);
    numero('plazoHoras',48,mas.l);
    const leer=paso('Las condiciones','Lo leerá tu cliente. Pide a tu asesor que revise las bases.');
    field('reglas',nombres.reglas,el('textarea',{maxLength:2000}),leer);
    field('bases',nombres.bases,el('textarea',{maxLength:4000}),leer);
    where.onchange=jurado.personas;
    function update(){
      jurado.main.hidden=kind.value!=='concurso';
      if(obras)obras.main.hidden=kind.value!=='concurso';
      mas.d.hidden=kind.value==='promo';
      tituloRegalo.langKey=kind.value==='promo'?'El descuento':'El premio';
      tituloRegalo.textContent=t(tituloRegalo.langKey);
      if(juego)juego.main.hidden=kind.value!=='sorteo';
      const inmediato=kind.value==='sorteo'&&!!juego?.inmediato();
      if(referidos)referidos.main.hidden=kind.value!=='sorteo'||inmediato;
      if(coupons)coupons.disabled=coupons.hidden=kind.value!=='promo';
      for(const k of ['premio','unidades','suplentes','plazoHoras','criterios','codigo']){
        groups[k].hidden=k==='codigo'?kind.value!=='promo':k==='criterios'?kind.value!=='concurso':kind.value==='promo'||(inmediato&&k!=='plazoHoras');
        controls[k].disabled=!editable||groups[k].hidden;
      }
    }
    update();
    const ficha=page.fichaOn?prepararFicha({I,a,f,donde:paso('Página para tus clientes'),editable,label,el,button,projectId,visitas,message}):null;
    f.onsubmit=e=>{
      e.preventDefault();
      if(!editable)return;
      const datos=ficha?.datos()||{};
      for(const [k,v] of Object.entries(controls)){
        if(k==='motivo'||groups[k].hidden)continue;
        datos[k]=v.type==='number'?(v.value===''?null:v.valueAsNumber):v.type==='datetime-local'?aGuardar(v.value,zona(),a[k]):v.value;
      }
      datos.tipo=kind.value;
      if(datos.tipo==='concurso'){
        datos.jurado=jurado.datos();
        Object.assign(datos,obras?.datos());
      }
      if(datos.tipo==='sorteo')Object.assign(datos,juego?.datos(),juego?.inmediato()?{}:referidos?.datos());
      if(datos.tipo==='promo'&&datos.codigo){
        const draft=window.RestaurantStudioConfig.get('modules.storefront.checkout.promos')||[];
        datos.condiciones=draft.find(p=>codeOf(p.code)===codeOf(datos.codigo));
      }
      run(saved?'guardar':'crear',{...(saved?ref:{}),datos});
    };
    if(editable)f.append(label('button','Guardar borrador',{type:'submit',className:'ar-main'}));
    if(saved){
      if(!page.parada&&['activa','programada','cerrada'].includes(a.estado)){
        // Con la acción cerrada solo se publica el resultado, y solo si hay un premio adjudicado.
        const hayResultado=a.estado==='cerrada'&&!!premios?.some(p=>p.entrada);
        const purpose=el('select',{name:'finalidad'});
        purpose.onchange=()=>ficha?.refresh?.(purpose.value);
        purpose.setAttribute('aria-label',t('Preparar publicación'));
        for(const [k,v] of [['anuncio','Anuncio'],['aviso','Recordatorio'],['resultado',hayResultado?'Resultado':'Resultado pendiente de resolución']])
          purpose.append(label('option',v,{value:k,disabled:(k==='resultado')!==hayResultado}));
        if(hayResultado){purpose.value='resultado';ficha?.refresh?.('resultado')}
        const prepare=button('Preparar publicación',async()=>{
          box.disabled=true;
          try{
            const finalidad=purpose.value;
            const current=await verificarPieza(request,{accionId:a.id,accionVersion:a.revision,finalidad});
            if(!current)return message('Revisa la acción y sus condiciones antes de compartir.');
            const draft=pieza(current,finalidad,site(a.locationId).name,I.lang()==='en',ficha?.url?.(finalidad));
            if(window.RestaurantStudioOrden)window.RestaurantStudioOrden.va('redes');
            else window.RestaurantPublicarStudio.show();
            await window.RestaurantPublicarStudio.ui.empieza(draft);
          }finally{box.disabled=false}
        });
        prepare.disabled=purpose.disabled=a.estado==='cerrada'&&!hayResultado;
        f.append(purpose,prepare);
      }
      const manage=site(a.locationId)?.gestionar;
      const inmediato=['ruleta','rasca'].includes(a.juego?.modo);
      if(page.revisionOn&&manage&&a.tipo!=='promo'&&!inmediato&&['activa','programada','cerrada'].includes(a.estado))
        box.append(a.formato==='foto'?fotosStudio(I,seguro,a,!!acta):participantes(I,seguro,a,!!acta,page.fuentesOn&&(!page.parada||a.estado==='cerrada')));
      if(page.publicarOn&&page.revisionOn&&manage&&!['borrador','archivada'].includes(a.estado))box.append(anunciosStudio(I,seguro,a));
      if(page.mensajesOn&&page.revisionOn&&manage&&a.ficha&&['activa','programada'].includes(a.estado))box.append(respuestasStudio(I,seguro,a));
      if(manage&&a.estado!=='borrador')box.append(informeStudio(I,seguro,a));
      const recargar=async destino=>{
        const anterior=box.firstChild;
        await run('ver',{accionId:a.id});
        if(box.firstChild===anterior)return false;
        box.querySelector(destino)?.focus();
        return true;
      };
      // El acta llega con la acción: recargar la recupera sin pedir otro sorteo.
      if(page.revisionOn&&manage&&a.tipo!=='promo'&&!inmediato&&(acta||a.estado==='cerrada'))
        f.before(cierreYSorteo(I,seguro,a,acta,()=>recargar('.ar-acta'),page.equipo||[]));
      if(page.revisionOn&&manage&&premios)f.before(premiosStudio(I,seguro,a,site(a.locationId).name,premios,()=>recargar('.ar-premios'),page.atencionOn,!page.parada));
      const activate=button('Activar',()=>run('activar',ref));
      if(a.tipo==='promo'&&!page.parada)f.append(button('Comprobar cupón',()=>run('comprobarCupon',ref)));
      if(manage&&editable)f.append(activate);
      if(manage&&!premios?.some(p=>p.estado==='adjudicada')&&['cancelada','cerrada'].includes(a.estado))f.append(button('Archivar',()=>run('archivar',ref)));
      if(manage&&!acta?.resolucion&&!(inmediato&&premios)&&!['archivada','cancelada'].includes(a.estado)){
        if(a.tipo==='promo')f.append(label('p','Cancelar aquí no retira el cupón de la carta.'));
        const fuera=el('details'),dentro=el('div',{className:'ar-list'});
        fuera.append(label('summary','Cancelar esta acción'),dentro);
        f.append(fuera);
        const reason=field('motivo',nombres.motivo,el('input',{maxLength:500}),dentro);
        reason.disabled=false;
        dentro.append(button('Cancelar acción',()=>{if(discard())run('cancelar',{...ref,datos:{motivo:reason.value}})}));
      }
      f.append(button('Recargar versión guardada',()=>{if(discard())run('ver',{accionId:a.id})}));
      f.lastChild.className='ar-suave';
      f.oninput=e=>{if(!['motivo','origenEnlace','finalidad'].includes(e.target.name)){dirty=true;activate.disabled=true}};
    }else f.oninput=()=>{dirty=true};
    (editable?titulo:box.firstChild).focus({preventScroll:editable});
    if(editable&&!saved)box.scrollIntoView({block:'nearest'});
  }
  list();
}
