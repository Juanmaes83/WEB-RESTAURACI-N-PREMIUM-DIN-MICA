// AR11 · Jurado en Studio: configurar criterios, votar sin ver nombres y emitir el fallo. Los puntos los suma la base.
import {limites,media,NOTA,PESOS} from './commerce/acciones-jurado.mjs';
const idiomas={
  'Jurado y puntuación':'Jury and scoring','Cada criterio pesa de 1 a 10. Los pesos deben sumar 10.':'Each criterion weighs 1 to 10. Weights must add up to 10.',
  'Si hay empate, gana quien tenga más puntos en el primer criterio.':'If there is a tie, the entry with more points in the first criterion wins.',
  'Criterio':'Criterion','Peso':'Weight','Añadir criterio':'Add criterion','Quitar criterio':'Remove criterion','Suma de pesos':'Total weight',
  'Personas del jurado':'Jury members','Quien juzga no puede participar. Verá las respuestas sin nombres.':'Jury members cannot enter. They see answers without names.',
  'El responsable elegirá al jurado antes de activar.':'The manager will choose the jury before activating.','Tú':'You',
  'No hay más equipo en este local. Añádelo en Equipo.':'No other staff at this location. Add them in Team.',
  'Originalidad':'Originality','Relación con la propuesta':'Fit with the brief',
  'Valorar candidaturas':'Score entries','Valorar':'Score','Puntúa de 0 a 10. Tu voto no se puede cambiar después.':'Score from 0 to 10. You cannot change your vote afterwards.',
  'No ves nombres ni los votos de otras personas.':'You see no names and no votes from others.','Por qué':'Why',
  'Guardar voto definitivo':'Save final vote','Voto guardado':'Vote saved','Tu puntuación':'Your score','Elige':'Choose','Más candidaturas':'More entries',
  'Has terminado. El responsable emitirá el fallo.':'You are done. The manager will issue the decision.','Referencia':'Reference',
  'Puntúa todos los criterios y explica por qué.':'Score every criterion and explain why.','Ya habías votado esta candidatura de otra forma.':'You had already scored this entry differently.',
  'Ya no puedes votar en este concurso.':'You can no longer vote in this contest.','Trabajando…':'Working…',
  'Sin respuesta. Repite la operación.':'No response. Try again.','Vuelve a iniciar sesión.':'Sign in again.','No tienes permiso para esta operación.':'You lack permission for this action.',
  'La acción ha cambiado. Recarga la versión guardada.':'The action has changed. Reload the saved version.',
  'Votos del jurado':'Jury votes','Emitir el fallo':'Issue the decision','Sí, emitir el fallo':'Yes, issue the decision','Volver':'Go back',
  'Se suman los votos y se fija el resultado. No se puede deshacer y no interviene el azar.':'Votes are added up and the result is final. It cannot be undone and nothing is random.',
  'Faltan votos. El fallo se podrá emitir cuando estén todos.':'Some votes are missing. The decision can be issued once all are in.',
  'Hay un empate que afecta al resultado. Ordena las candidaturas y explica la decisión.':'A tie affects the result. Put the entries in order and explain the decision.',
  'Puesto':'Position','Motivo de la decisión':'Reason for the decision','Decidir y emitir el fallo':'Decide and issue','Cada puesto debe ser distinto y hace falta un motivo.':'Each position must be different and a reason is required.',
  'No hay candidaturas suficientes. Cancela la acción más abajo e indica el motivo.':'There are not enough entries. Cancel the action below and give the reason.',
  'puntos':'points'
};
const errores={voto:'Puntúa todos los criterios y explica por qué.',votada:'Ya habías votado esta candidatura de otra forma.',jurado:'Ya no puedes votar en este concurso.',
  votos:'Faltan votos. El fallo se podrá emitir cuando estén todos.',cupo_insuficiente:'No hay candidaturas suficientes. Cancela la acción más abajo e indica el motivo.',
  desempate:'Cada puesto debe ser distinto y hace falta un motivo.',resuelta:'Ya no puedes votar en este concurso.',
  401:'Vuelve a iniciar sesión.',403:'No tienes permiso para esta operación.',409:'La acción ha cambiado. Recarga la versión guardada.'};
const estilo=`
#studio .fs-acciones :is(.ar-jurado,.ar-mesa){border:1px solid #c6bda9!important;border-radius:14px;background:#fffdf6;padding:18px!important}
#studio .fs-acciones .ar-jurado h4,#studio .fs-acciones .ar-fallo h4{margin:0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-criterio{display:grid;grid-template-columns:minmax(0,1fr) 84px;gap:8px;align-items:end;border-bottom:1px solid #e4dccb;padding-bottom:12px}
#studio .fs-acciones .ar-criterio button{grid-column:1/-1}
#studio .fs-acciones label.ar-persona{display:flex;align-items:center;gap:12px;min-height:44px;font-weight:400;cursor:pointer}
#studio .fs-acciones label.ar-persona input{flex:0 0 24px;width:24px;min-width:24px;height:24px;min-height:24px;margin:0;accent-color:#1f6b45}
#studio .fs-acciones .ar-suma{font-weight:650;color:#7a2c10}
#studio .fs-acciones .ar-suma.ar-ok{color:#174f33;background:#e3f0e8}
#studio .fs-acciones .ar-candidata{border:1px solid #ddd4c2;border-radius:10px;padding:14px;background:#fff}
#studio .fs-acciones .ar-candidata small{font-size:14px;color:#544d42}
#studio .fs-acciones .ar-frase{font:650 19px/1.35 system-ui;color:#211e18;white-space:pre-wrap}
#studio .fs-acciones .ar-candidata img{display:block;width:100%;height:auto;max-height:460px;object-fit:contain;background:#26231e;border-radius:8px}
#studio .fs-acciones .ar-notas{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));align-items:end}
#studio .fs-acciones .ar-hecha{background:#eef5f0;border-color:#a9c9b6}
#studio .fs-acciones .ar-avance{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #e4dccb;padding:8px 0;margin:0}
#studio .fs-acciones .ar-avance span:first-child{min-width:0}
#studio .fs-acciones .ar-avance strong{white-space:nowrap}
#studio .fs-acciones .ar-fallo .ar-confirma{border-left:4px solid #a3421a;padding-left:14px}
`;
function taller(I){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  return {el,tr,btn:(key,onclick,className='')=>tr('button',key,{onclick,type:'button',className}),
    campo:(key,input)=>el('label',{},tr('span',key),input),
    numero:(n,d=1)=>n.toLocaleString(I.lang(),{minimumFractionDigits:d,maximumFractionDigits:2}),
    fallo:r=>errores[r.reason]||errores[r.status]||'Sin respuesta. Repite la operación.'};
}
export const puntosTexto=(I,puntos,jurados)=>taller(I).numero(media(puntos,jurados))+' / '+NOTA;

export function editorJurado({I,a,equipo,editable,sede}){
  const {el,tr,btn,campo}=taller(I);
  const main=el('fieldset',{className:'ar-jurado',name:'jurado'},el('style',{textContent:estilo}),tr('h4','Jurado y puntuación'));
  const filas=el('div',{className:'ar-list'}),suma=el('p',{role:'status',className:'ar-suma'}),gente=el('div',{className:'ar-list'});
  const elegidos=new Set(a.jurado?.miembros||[]);
  const contar=()=>{
    const n=[...filas.querySelectorAll('[name=peso]')].reduce((s,x)=>s+(x.valueAsNumber||0),0);
    suma.replaceChildren(tr('span','Suma de pesos'),`: ${n} / ${PESOS}`);
    suma.classList.toggle('ar-ok',n===PESOS);
  };
  const mas=btn('Añadir criterio',()=>{fila('',1);ajustar();filas.lastChild.querySelector('input').focus()});
  const ajustar=()=>{
    contar();
    mas.hidden=!editable||filas.children.length>=limites.criterios;
    for(const b of filas.querySelectorAll('button'))b.hidden=!editable||filas.children.length<2;
  };
  function fila(nombre,peso){
    const f=el('div',{className:'ar-criterio'},campo('Criterio',el('input',{name:'criterio',maxLength:60,value:nombre,disabled:!editable})),
      campo('Peso',el('input',{name:'peso',type:'number',min:1,max:PESOS,step:1,value:peso,disabled:!editable,oninput:contar})),
      btn('Quitar criterio',()=>{f.remove();ajustar();mas.hidden?filas.querySelector('input').focus():mas.focus()}));
    filas.append(f);
  }
  for(const c of a.jurado?.criterios.length?a.jurado.criterios:[{nombre:I.t('Originalidad'),peso:6},{nombre:I.t('Relación con la propuesta'),peso:4}])fila(c.nombre,c.peso);
  function personas(){
    const aqui=equipo.filter(p=>p.sedes.includes(sede()));
    gente.replaceChildren();
    if(!equipo.length)return gente.append(tr('p','El responsable elegirá al jurado antes de activar.'));
    for(const p of aqui){
      const caja=el('input',{type:'checkbox',name:'miembro',value:p.id,checked:elegidos.has(p.id),disabled:!editable,
        onchange:()=>caja.checked?elegidos.add(p.id):elegidos.delete(p.id)});
      gente.append(el('label',{className:'ar-persona'},caja,el('span',{},p.nombre||p.id.slice(0,8),...(p.yo?[' · ',tr('span','Tú')]:[]))));
    }
    if(aqui.length<2)gente.append(tr('p','No hay más equipo en este local. Añádelo en Equipo.'));
  }
  personas();
  main.append(tr('p','Cada criterio pesa de 1 a 10. Los pesos deben sumar 10.'),filas,suma,mas,
    tr('p','Si hay empate, gana quien tenga más puntos en el primer criterio.'),
    tr('h4','Personas del jurado'),tr('p','Quien juzga no puede participar. Verá las respuestas sin nombres.'),gente);
  ajustar();
  return {main,personas,datos(){
    const aqui=new Set(equipo.filter(p=>p.sedes.includes(sede())).map(p=>p.id));
    return {criterios:[...filas.children].map(f=>({nombre:f.querySelector('[name=criterio]').value.trim(),peso:f.querySelector('[name=peso]').valueAsNumber}))
      .filter(c=>c.nombre||!Number.isNaN(c.peso)),miembros:[...elegidos].filter(m=>!equipo.length||aqui.has(m))};
  }};
}

// Una mesa por concurso. Se abre bajo demanda y sirve también a quien no gestiona acciones.
export function mesaJurado(I,request,mesa){
  const {el,tr,btn,campo,numero,fallo}=taller(I);
  let hechos=mesa.hechos;
  const avance=el('span',{textContent:`${hechos} / ${mesa.total}`}),lista=el('div',{className:'ar-list'}),aviso=el('p',{role:'status',tabIndex:-1});
  const main=el('details',{className:'ar-mesa'},el('style',{textContent:estilo}),
    el('summary',{},tr('span','Valorar candidaturas'),' · '+mesa.titulo+' · ',avance),
    el('div',{className:'ar-list'},tr('p','Puntúa de 0 a 10. Tu voto no se puede cambiar después.'),tr('p','No ves nombres ni los votos de otras personas.'),lista,aviso));
  const terminado=()=>{if(hechos>=mesa.total)aviso.replaceChildren(tr('span','Has terminado. El responsable emitirá el fallo.'))};
  let cargada=false,ocupada=false;
  async function cargar(offset=0){
    if(ocupada)return;
    ocupada=true;
    aviso.replaceChildren(tr('span','Trabajando…'));
    const r=await request('candidaturas',{accionId:mesa.id,datos:{offset}});
    ocupada=false;
    if(!main.isConnected)return;
    if(!r.ok){aviso.replaceChildren(tr('span',fallo(r)));return aviso.focus()}
    cargada=true;
    aviso.replaceChildren();
    for(const c of r.candidaturas)lista.append(tarjeta(c,r));
    if(r.siguiente){
      const b=btn('Más candidaturas',async()=>{b.remove();await cargar(r.siguiente)});
      lista.append(b);
    }
    terminado();
  }
  main.ontoggle=()=>{if(main.open&&!cargada)cargar()};
  function tarjeta(c,r){
    const card=el('article',{className:'ar-list ar-candidata'},...(c.url?[el('img',{src:c.url,alt:c.respuesta,decoding:'async',referrerPolicy:'no-referrer'})]:[]),el('p',{className:'ar-frase',textContent:c.respuesta}),
      el('small',{},tr('span','Referencia'),' '+c.referencia));
    const total=notas=>numero(notas.reduce((s,n,i)=>s+n*r.criterios[i].peso,0)/PESOS)+' / '+NOTA;
    const hecha=voto=>{
      card.classList.add('ar-hecha');
      const resumen=el('p',{tabIndex:-1},tr('strong','Voto guardado'),' · '+r.criterios.map((k,i)=>`${k.nombre} ${voto.notas[i]}`).join(' · ')+' · '+total(voto.notas));
      card.append(resumen,el('p',{textContent:voto.motivo}));
      return resumen;
    };
    if(c.voto){hecha(c.voto);return card}
    const notas=r.criterios.map(k=>{
      const s=el('select',{required:true,name:'nota'},tr('option','Elige',{value:''}));
      for(let n=0;n<=NOTA;n++)s.append(new Option(n,n));
      return {s,l:el('label',{},el('span',{textContent:k.nombre}),s)};
    });
    const motivo=el('textarea',{maxLength:limites.motivo,required:true,name:'motivoVoto'}),mia=el('p',{hidden:true}),estado=el('p',{role:'status',tabIndex:-1});
    const f=el('form',{className:'ar-list'},el('div',{className:'ar-notas'},...notas.map(n=>n.l)),mia,campo('Por qué',motivo),
      tr('button','Guardar voto definitivo',{type:'submit',className:'ar-main'}),estado);
    const valores=()=>notas.map(n=>Number(n.s.value));
    f.onchange=()=>{
      mia.hidden=notas.some(n=>n.s.value==='');
      if(!mia.hidden)mia.replaceChildren(tr('span','Tu puntuación'),': '+total(valores()));
    };
    f.onsubmit=async e=>{
      e.preventDefault();
      if(!motivo.value.trim())return motivo.focus();
      f.inert=true;
      estado.replaceChildren(tr('span','Trabajando…'));
      const v=await request('evaluar',{accionId:mesa.id,revision:r.revision,datos:{entrada:c.id,notas:valores(),motivo:motivo.value}});
      if(!main.isConnected)return;
      f.inert=false;
      if(!v.ok){estado.replaceChildren(tr('span',fallo(v)));return estado.focus()}
      f.remove();
      avance.textContent=`${++hechos} / ${mesa.total}`;
      hecha(v.voto).focus();
      terminado();
    };
    card.append(f);
    return card;
  }
  return main;
}

// Va dentro del acta de una lista cerrada. Enseña quién ha terminado, nunca las notas.
export function falloJurado(I,request,a,acta,equipo,recargar){
  const {el,tr,btn,campo,fallo}=taller(I);
  const persona=id=>{
    const p=equipo.find(x=>x.id===id);
    return p?.yo?tr('span','Tú'):el('span',{textContent:p?.nombre||id.slice(0,8)});
  };
  const main=el('div',{className:'ar-list ar-fallo'},el('style',{textContent:estilo}),tr('h4','Votos del jurado'));
  for(const v of acta.votacion||[])main.append(el('p',{className:'ar-avance'},persona(v.jurado),el('strong',{textContent:`${v.hechos} / ${v.total}`})));
  const aviso=el('p',{role:'status',tabIndex:-1}),zona=el('div',{className:'ar-list'});
  main.append(aviso,zona);
  const completo=(acta.votacion||[]).every(v=>v.hechos>=v.total);
  if((acta.votacion?.[0]?.total??acta.total)<acta.unidades+acta.suplentes)aviso.append(tr('span',errores.cupo_insuficiente));
  else if(!completo)aviso.append(tr('span',errores.votos));
  else inicio();
  async function enviar(datos){
    zona.inert=true;
    aviso.replaceChildren(tr('span','Trabajando…'));
    const r=await request('fallar',{accionId:a.id,revision:a.revision,datos});
    if(!main.isConnected)return;
    zona.inert=false;
    if(r.ok&&await recargar())return;
    if(r.reason==='empate')return empate(r.empatadas);
    aviso.replaceChildren(tr('span',fallo(r)));
    aviso.focus();
  }
  function inicio(){
    zona.replaceChildren(btn('Emitir el fallo',()=>{
      const volver=btn('Volver',()=>{inicio();zona.querySelector('button').focus()});
      aviso.replaceChildren();
      zona.replaceChildren(el('div',{className:'ar-list ar-confirma'},
        tr('p','Se suman los votos y se fija el resultado. No se puede deshacer y no interviene el azar.'),
        btn('Sí, emitir el fallo',()=>enviar({}),'ar-main'),volver));
      volver.focus();
    },'ar-main'));
  }
  function empate(lista){
    const filas=lista.map(x=>{
      const s=el('select',{name:'puesto'},new Option('–',''));
      lista.forEach((_,i)=>s.append(new Option(i+1,i)));
      return {x,s};
    });
    const motivo=el('textarea',{maxLength:limites.motivo,name:'motivoFallo'});
    aviso.replaceChildren(tr('span','Hay un empate que afecta al resultado. Ordena las candidaturas y explica la decisión.'));
    zona.replaceChildren(el('div',{className:'ar-list ar-confirma'},...filas.map(({x,s})=>el('article',{className:'ar-list ar-candidata'},
      el('p',{className:'ar-frase',textContent:x.respuesta}),el('small',{textContent:x.referencia+' · '+puntosTexto(I,x.puntos,acta.votacion.length)}),campo('Puesto',s))),
      campo('Motivo de la decisión',motivo),btn('Decidir y emitir el fallo',()=>{
        const orden=[];
        for(const {x,s} of filas)if(s.value!=='')orden[s.value]=x.id;
        if(Object.keys(orden).length!==filas.length||!motivo.value.trim()){aviso.replaceChildren(tr('span',errores.desempate));return aviso.focus()}
        enviar({desempate:{orden,motivo:motivo.value}});
      },'ar-main')));
    aviso.focus();
  }
  return main;
}
