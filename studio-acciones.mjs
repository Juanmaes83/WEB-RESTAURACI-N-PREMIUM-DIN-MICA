import {participantes} from './studio-acciones-entradas.mjs';
import {cierreYSorteo} from './studio-acciones-sorteo.mjs';
import {editorJurado,mesaJurado} from './studio-acciones-jurado.mjs';
import {editorFotos,fotosStudio} from './studio-acciones-galeria.mjs';
import {anunciosStudio} from './studio-acciones-publicaciones.mjs';
import {respuestasStudio} from './studio-acciones-mensajes.mjs';
import {editorJuego} from './studio-acciones-juego.mjs';
import {editorReferidos} from './studio-acciones-referidos.mjs';
import {informeStudio} from './studio-acciones-informe.mjs';
import {avisoParada,pendientesStudio} from './studio-acciones-parada.mjs';
import {atencionStudio} from './studio-acciones-atencion.mjs';
import {premiosStudio,mostrador} from './studio-acciones-premios.mjs';
import {prepararFicha} from './studio-acciones-ficha.mjs';
import {pieza,verificarPieza} from './commerce/acciones-redes.mjs';
import {editorCupon} from './commerce/cupones-studio.mjs';
import {codeOf} from './commerce/promotions.mjs';
import {accionesAPI} from './acciones-api.mjs';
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
  const errores={parada:'Acciones está en parada. Aquí no se empieza nada nuevo.',ficha:'Completa la ficha pública y retira las direcciones de correo.',fichaApagada:'La ficha pública está desactivada.',hora:'Comprueba la hora y el desplazamiento de la sede.',fechas:'El fin debe ser posterior al inicio y, al activar, estar en el futuro.',
    reservado:'Código reservado para otra acción.',agotado:'Cupón agotado.',cupon:'Comprueba código, sede y vigencia en la carta publicada.',carta:'Comprueba la versión publicada de la carta.',
    motivo:'Escribe el motivo de la cancelación.',cantidades:'Revisa unidades, suplentes y plazo.',premios:'Quedan premios por entregar o reasignar.',fotosApagadas:'Los concursos de fotos están desactivados.',referidosApagados:'Las invitaciones están desactivadas.',referidos:'Revisa las invitaciones. No se combinan con ruleta ni rasca.',juegoApagado:'Los cuestionarios, la ruleta y el rasca están desactivados.',juego:'Revisa el cuestionario o los premios y las jugadas.',ponderado:'Activa las invitaciones para sortear con entradas adicionales.',
    formato:'Revisa el formato y las horas de votación.',
    jurado:'Revisa el jurado: pesos que sumen 10 y al menos una persona que siga en la sede.',
    sede:'Revisa la sede de la carta publicada.',zona:'La zona horaria ha cambiado. Revisa las fechas y guarda de nuevo.',
    401:'Vuelve a iniciar sesión.',403:'No tienes permiso para esta operación.',404:'Acción no disponible.',
    409:'Hay cambios. Copia tu texto antes de recargar.',503:'Sin respuesta. Repite la operación sin cambiar el formulario.'};
  const nombres={titulo:'Título',inicio:'Inicio',fin:'Fin exclusivo',bases:'Bases',reglas:'Reglas',premio:'Premio',criterios:'Criterios del jurado',
    unidades:'Unidades',suplentes:'Suplentes',plazoHoras:'Horas para reclamar',codigo:'Código del cupón',motivo:'Motivo de cancelación'};
  I.add({
    'Revisa el jurado: pesos que sumen 10 y al menos una persona que siga en la sede.':'Check the jury: weights adding up to 10 and at least one person still at this location.',
    'Los concursos de fotos están desactivados.':'Photo contests are disabled.','Las invitaciones están desactivadas.':'Invitations are disabled.','Revisa las invitaciones. No se combinan con ruleta ni rasca.':'Check the invitations. They cannot be combined with the wheel or scratch card.','Los cuestionarios, la ruleta y el rasca están desactivados.':'Quizzes, the wheel and scratch cards are disabled.','Revisa el cuestionario o los premios y las jugadas.':'Check the quiz, or the prizes and plays.','Activa las invitaciones para sortear con entradas adicionales.':'Turn on invitations to draw with extra entries.','Revisa el formato y las horas de votación.':'Check the format and voting hours.',
    'Código reservado para otra acción.':'Code reserved for another action.','Cupón agotado.':'Coupon exhausted.',
    'Comprobar cupón':'Check coupon','Cupón publicado y comprobado.':'Published coupon verified.',
    'Preparar publicación':'Prepare post','Quedan premios por entregar o reasignar.':'Some prizes are still to be handed over or reassigned.','Anuncio':'Announcement','Recordatorio':'Reminder',
    'Resultado pendiente de resolución':'Result pending decision','Resultado':'Result',
    'Revisa la acción y sus condiciones antes de compartir.':'Review the action and terms before sharing.',
    'Completa la ficha pública y retira las direcciones de correo.':'Complete the public page and remove email addresses.',
    'La ficha pública está desactivada.':'The public page is disabled.',
    'Promoción':'Promotion','Sorteo':'Giveaway','Concurso':'Contest','Borrador':'Draft','Programada':'Scheduled',
    'Activa':'Active','Cerrada':'Closed','Cancelada':'Cancelled','Archivada':'Archived',
    'Título':'Title','Tipo':'Type','Sede':'Location','Inicio':'Start','Fin exclusivo':'End (exclusive)','Bases':'Terms',
    'Reglas':'Rules','Premio':'Prize','Criterios del jurado':'Judging criteria','Unidades':'Units','Suplentes':'Alternates',
    'Horas para reclamar':'Hours to claim','Código del cupón':'Coupon code','Motivo de cancelación':'Cancellation reason',
    'Guardar borrador':'Save draft','Activar en ensayo':'Activate in test mode','Cancelar acción':'Cancel action','Archivar':'Archive',
    'Volver a la lista':'Back to list','Recargar versión guardada':'Reload saved version','Ver más':'Show more','Actualizar':'Refresh',
    'Acción guardada.':'Action saved.','Revisión':'Revision','Completa los campos para activar.':'Fill in all fields to activate.',
    'Ensayo privado. Los cambios en la web requieren publicación aparte.':'Private test. Website changes require separate publication.',
    'Para guardar basta con el título y la sede. Usa la hora local con su desplazamiento.':'A title and location are enough to save. Use local time with its offset.',
    'Cancelar aquí no retira el cupón de la carta.':'Cancelling here does not remove the coupon from the menu.',
    'Descartar los cambios sin guardar':'Discard unsaved changes',
    'Comprueba la hora y el desplazamiento de la sede.':'Check the time and location offset.',
    'El fin debe ser posterior al inicio y, al activar, estar en el futuro.':'End must follow start and be in the future at activation.',
    'Comprueba código, sede y vigencia en la carta publicada.':'Check the code, location and dates on the published menu.',
    'Comprueba la versión publicada de la carta.':'Check the published menu version.',
    'Escribe el motivo de la cancelación.':'Enter a cancellation reason.','Revisa unidades, suplentes y plazo.':'Check the units, alternates and claim period.',
    'Revisa la sede de la carta publicada.':'Check the location on the published menu.',
    'La zona horaria ha cambiado. Revisa las fechas y guarda de nuevo.':'The time zone has changed. Check the dates and save again.',
    'Vuelve a iniciar sesión.':'Sign in again.','No tienes permiso para esta operación.':'You lack permission for this action.',
    'Acciones está en parada. Aquí no se empieza nada nuevo.':'Actions is paused. Nothing new starts here.','Acción no disponible.':'Action unavailable.','Hay cambios. Copia tu texto antes de recargar.':'Changes detected. Copy your text before reloading.',
    'Sin respuesta. Repite la operación sin cambiar el formulario.':'No response. Retry without changing the form.'
  });
  const el=(tag,props={})=>Object.assign(document.createElement(tag),props);
  const label=(tag,msg,props={})=>el(tag,{...props,textContent:t(msg),langKey:msg});
  const button=(msg,onclick)=>label('button',msg,{type:'button',onclick});
  const style=el('style',{textContent:`
    #studio .fs-acciones,#studio .fs-acciones :is(form,fieldset,label,.ar-list){display:grid;gap:12px;min-width:0;grid-template-columns:minmax(0,1fr)}
    #studio .fs-acciones{max-width:680px;color:#26231e;font:16px/1.45 system-ui;overflow-wrap:anywhere}
    #studio .fs-acciones :is(fieldset,label){margin:0;padding:0;border:0}
    #studio .fs-acciones :is(input,textarea,button,select){min-height:44px;width:100%;min-width:0;box-sizing:border-box;border:1px solid #867c6d;background:#fffdf8;color:#211e18;padding:10px;font:inherit;border-radius:6px;white-space:normal}
    #studio .fs-acciones label{gap:6px;color:#332f29;font:600 15px/1.4 system-ui;text-transform:none;letter-spacing:normal}
    #studio .fs-acciones label :is(input,textarea,select){font:400 16px/1.4 system-ui;text-transform:none;letter-spacing:normal}
    #studio .fs-acciones summary{min-height:44px;cursor:pointer}
    #studio .fs-acciones details{min-width:0}
    #studio .fs-acciones p{margin:4px 0}
    @media(min-width:1051px){
      #studio .fs-acciones form{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
      #studio .fs-acciones form>*{grid-column:1/-1}
      #studio .fs-acciones form>label:has([name=locationId],[name=tipo],[name=inicio],[name=fin],[name=unidades],[name=suplentes]){grid-column:auto}
    }
    #studio .fs-acciones textarea{min-height:96px;resize:vertical}
    #studio .fs-acciones button{cursor:pointer;font-weight:600}
    #studio .fs-acciones button.ar-main{background:#24221c;color:white}
    #studio .fs-acciones button:disabled{opacity:.6;cursor:default}
    #studio .fs-acciones :focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
    #studio .fs-acciones [hidden],#studio .fs-acciones [role=status]:empty{display:none!important}
    #studio .fs-acciones [role=status]{background:#fff0ce;padding:12px}
  `});
  const box=el('fieldset'),notice=el('p',{role:'status',tabIndex:-1});
  host.append(style,label('p','Ensayo privado. Los cambios en la web requieren publicación aparte.'),notice,box);
  let page=first,dirty=false;
  const actas=new Map(),premiosDe=new Map();
  const site=id=>page.sedes.find(s=>s.id===id);
  const translate=()=>{for(const n of host.querySelectorAll('*'))if(n.langKey)n.textContent=t(n.langKey)};
  I.onChange(translate);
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
    const ve=page.sedes.some(s=>s.ver);
    box.replaceChildren(...(page.parada?[avisoParada(I)]:ve?[create]:[]),button('Actualizar',()=>run('listar')));
    if(page.revisionOn&&page.sedes.some(s=>s.entregar))box.append(mostrador(I,seguro,page.sedes));
    if(page.atencionOn&&page.revisionOn&&page.sedes.some(s=>s.entregar))box.append(atencionStudio(I,seguro,page.sedes,page.parada));
    if(page.revisionOn&&page.sedes.some(s=>s.gestionar))box.append(pendientesStudio(I,seguro,page.sedes,id=>run('ver',{accionId:id}),page.parada));
    for(const m of page.mesas||[])box.append(mesaJurado(I,seguro,m));
    if(!ve)return;
    if(!page.items.length)box.append(label('p','Todavía no hay acciones.'));
    for(const a of page.items){
      const b=el('button',{type:'button',onclick:()=>run('ver',{accionId:a.id})});
      b.append(a.titulo+' · '+(site(a.locationId)?.name||a.locationId)+' · ',label('span',tipos[a.tipo]),' · ',label('span',estados[a.estado]));
      box.append(b);
    }
    if(page.cursor)box.append(button('Ver más',()=>run('listar',{cursor:page.cursor})));
  }
  function form(a={},visitas,acta,premios){
    dirty=false;
    message('');
    const saved=!!a.id,editable=!page.parada&&(!saved||a.estado==='borrador');
    const f=el('form'),controls={},groups={};
    const ref={accionId:a.id,revision:a.revision};
    const discard=()=>!dirty||confirm(t('Descartar los cambios sin guardar'));
    box.replaceChildren(button('Volver a la lista',()=>{if(discard())run('listar')}),f);
    if(saved){
      const info=el('p');
      info.append(label('strong',estados[a.estado]),' · ',label('span','Revisión'),' '+a.revision);
      f.append(info);
    }
    function field(k,name,control){
      control.name=k;
      control.disabled=!editable;
      if(a[k]!=null)control.value=a[k];
      const l=el('label');
      l.append(label('span',name),control);
      f.append(l);
      controls[k]=control;
      groups[k]=l;
      return control;
    }
    const where=el('select'),kind=el('select');
    for(const s of page.sedes.filter(s=>s.ver))where.append(new Option(s.name+' · '+s.timezone,s.id));
    for(const [k,v] of Object.entries(tipos))kind.append(label('option',v,{value:k}));
    field('locationId','Sede',where).disabled=saved;
    field('tipo','Tipo',kind);
    field('titulo','Título',el('input',{maxLength:120,required:true}));
    if(editable)f.append(label('p','Para guardar basta con el título y la sede. Usa la hora local con su desplazamiento.'));
    for(const k of ['inicio','fin'])field(k,nombres[k],el('input',{placeholder:'2027-01-05T12:00+01:00',maxLength:25}));
    for(const [k,maxLength] of [['bases',4000],['reglas',2000],['criterios',1000]])field(k,nombres[k],el('textarea',{maxLength}));
    field('codigo',nombres.codigo,el('input',{maxLength:64}));
    const coupons=editable?editorCupon({I,el,label,button,where,code:controls.codigo,published:page.promos||[],message}):null;
    if(coupons)f.append(coupons);
    if(a.condiciones){
      const p=a.condiciones;
      const summary=el('p');
      summary.append(p.code+' · '+(p.kind==='fixed'?p.valueMinor/100+' €':p.percent+' %')+' · '+(p.from||'…')+' → '+(p.until||'…'));
      groups.codigo.append(summary);
    }
    field('premio',nombres.premio,el('input',{maxLength:240}));
    for(const [k,value] of [['unidades',1],['suplentes',0],['plazoHoras',48]]){
      field(k,nombres[k],el('input',{type:'number',min:k==='suplentes'?0:1,max:k==='plazoHoras'?8760:1000,value}));
    }
    const jurado=editorJurado({I,a,equipo:page.equipo||[],editable,sede:()=>where.value});
    const fotos=page.fotosOn||a.formato?editorFotos({I,a,editable}):null;
    if(fotos)f.append(fotos.main);
    f.append(jurado.main);
    const juego=page.juegoOn||a.juego?editorJuego({I,a,editable,alCambiar:()=>update()}):null;
    if(juego)f.append(juego.main);
    const referidos=page.referidosOn||a.referidos?editorReferidos({I,a,editable}):null;
    if(referidos)f.append(referidos.main);
    where.onchange=jurado.personas;
    function update(){
      jurado.main.hidden=kind.value!=='concurso';
      if(fotos)fotos.main.hidden=kind.value!=='concurso';
      if(juego)juego.main.hidden=kind.value!=='sorteo';
      const inmediato=kind.value==='sorteo'&&!!juego?.inmediato();
      if(referidos)referidos.main.hidden=kind.value!=='sorteo'||inmediato;
      if(coupons)coupons.disabled=coupons.hidden=kind.value!=='promo';
      for(const k of ['premio','unidades','suplentes','plazoHoras','criterios','codigo']){
        groups[k].hidden=k==='codigo'?kind.value!=='promo':k==='criterios'?kind.value!=='concurso':kind.value==='promo'||(inmediato&&k!=='plazoHoras');
        controls[k].disabled=!editable||groups[k].hidden;
      }
    }
    kind.onchange=update;
    update();
    const ficha=page.fichaOn?prepararFicha({I,a,f,editable,label,el,button,projectId,visitas,message}):null;
    f.onsubmit=e=>{
      e.preventDefault();
      if(!editable)return;
      const datos=ficha?.datos()||{};
      for(const [k,v] of Object.entries(controls)){
        if(k==='motivo'||groups[k].hidden)continue;
        datos[k]=v.type==='number'?(v.value===''?null:v.valueAsNumber):v.value;
      }
      if(datos.tipo==='concurso'){
        datos.jurado=jurado.datos();
        Object.assign(datos,fotos?.datos());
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
      const activate=button('Activar en ensayo',()=>run('activar',ref));
      if(a.tipo==='promo'&&!page.parada)f.append(button('Comprobar cupón',()=>run('comprobarCupon',ref)));
      if(manage&&editable)f.append(activate);
      if(manage&&!premios?.some(p=>p.estado==='adjudicada')&&['cancelada','cerrada'].includes(a.estado))f.append(button('Archivar',()=>run('archivar',ref)));
      if(manage&&!acta?.resolucion&&!(inmediato&&premios)&&!['archivada','cancelada'].includes(a.estado)){
        if(a.tipo==='promo')f.append(label('p','Cancelar aquí no retira el cupón de la carta.'));
        const reason=field('motivo',nombres.motivo,el('input',{maxLength:500}));
        reason.disabled=false;
        f.append(button('Cancelar acción',()=>{if(discard())run('cancelar',{...ref,datos:{motivo:reason.value}})}));
      }
      f.append(button('Recargar versión guardada',()=>{if(discard())run('ver',{accionId:a.id})}));
      f.oninput=e=>{if(!['motivo','origenEnlace','finalidad'].includes(e.target.name)){dirty=true;activate.disabled=true}};
    }else f.oninput=()=>{dirty=true};
    (editable?controls.titulo:box.firstChild).focus();
  }
  list();
}
