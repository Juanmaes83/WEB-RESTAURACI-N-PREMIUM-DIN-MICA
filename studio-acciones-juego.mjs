// AR15 · Elegir cómo se decide un sorteo y leer sus jugadas. Las respuestas correctas solo se ven aquí.
const idiomas={
  'Cómo se decide':'How it is decided','Sorteo simple':'Simple draw','Cuestionario y sorteo':'Quiz and draw','Sorteo con entradas adicionales':'Draw with extra entries','Ruleta':'Wheel','Rasca':'Scratch card',
  'Solo entran en el sorteo quienes lleguen al mínimo de aciertos. Un intento por cuenta.':'Only people who reach the minimum score enter the draw. One attempt per account.',
  'Cada persona tiene una oportunidad y suma otra por cada entrada adicional acreditada. Activa las invitaciones más abajo.':'Each person has one chance and gains another for each accredited extra entry. Turn on invitations below.',
  'El resultado se sabe al momento. Hay un número fijo de jugadas y cada premio sale una vez por unidad.':'The result is known at once. There is a fixed number of plays and each prize comes out once per unit.',
  'Al acabarse las jugadas no se admite a nadie más. Los premios que no hayan salido al terminar el plazo no se entregan. La página lo explica.':'Once the plays run out nobody else can enter. Prizes that have not come out when the period ends are not given. The page explains this.',
  'Aciertos mínimos':'Minimum score','Pregunta':'Question','Opciones, una por línea':'Options, one per line','Número de la opción correcta':'Number of the correct option','Añadir pregunta':'Add question','Quitar pregunta':'Remove question',
  'Jugadas en total':'Total plays','Premio':'Prize','Unidades':'Units','Añadir premio':'Add prize','Quitar premio':'Remove prize','Hace falta la página para tus clientes.':'The public page is required.',
  'Cuestionario':'Quiz','Cuestionarios enviados':'Quizzes sent','Llegaron al mínimo':'Reached the minimum','Jugadas':'Plays','Jugadas hechas':'Plays made','Jugadas libres':'Plays left','Premios que quedan':'Prizes left'
};
export function editorJuego({I,a,editable,alCambiar}){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const campo=(key,input)=>el('label',{},tr('span',key),Object.assign(input,{disabled:!editable}));
  const j=a.juego||{};
  const modo=el('select',{name:'juego',disabled:!editable},...[['simple','Sorteo simple'],['cuestionario','Cuestionario y sorteo'],['ponderado','Sorteo con entradas adicionales'],['ruleta','Ruleta'],['rasca','Rasca']]
    .map(([value,k])=>tr('option',k,{value})));
  modo.value=j.modo||'simple';
  const minimo=el('input',{type:'number',name:'minimoAciertos',min:1,max:5,step:1,value:j.minimo||1}),jugadas=el('input',{type:'number',name:'jugadas',min:1,max:10000,step:1,value:j.jugadas||100});
  // Lista de grupos iguales con un mínimo de uno. El foco no se pierde al añadir o quitar.
  function lista({tope,nuevo,quitar,pintar,datos}){
    const caja=el('div',{className:'ar-list'}),mas=tr('button',nuevo,{type:'button',disabled:!editable,onclick:()=>{sumar();ajustar();caja.lastChild.querySelector('input,textarea').focus()}});
    const ajustar=()=>{mas.hidden=!editable||caja.children.length>=tope;for(const b of caja.querySelectorAll('.ar-quitar'))b.hidden=!editable||caja.children.length<2};
    const sumar=x=>caja.append(el('div',{className:'ar-list ar-grupo'},...pintar(x||{}),tr('button',quitar,{type:'button',className:'ar-quitar',onclick:e=>{e.target.parentNode.remove();ajustar();mas.focus()}})));
    return {main:el('div',{className:'ar-list'},caja,mas),cargar:xs=>{(xs?.length?xs:[null]).forEach(sumar);ajustar()},datos:()=>[...caja.children].map(datos)};
  }
  const v=(g,n)=>g.querySelector(`[name=${n}]`);
  const preguntas=lista({tope:5,nuevo:'Añadir pregunta',quitar:'Quitar pregunta',
    pintar:p=>[campo('Pregunta',el('input',{name:'preguntaTexto',maxLength:200,value:p.texto||''})),campo('Opciones, una por línea',el('textarea',{name:'preguntaOpciones',rows:4,value:(p.opciones||[]).join('\n')})),
      campo('Número de la opción correcta',el('input',{type:'number',name:'preguntaCorrecta',min:1,max:4,step:1,value:(p.correcta??0)+1}))],
    datos:g=>({texto:v(g,'preguntaTexto').value,opciones:v(g,'preguntaOpciones').value.split('\n').map(x=>x.trim()).filter(Boolean),correcta:v(g,'preguntaCorrecta').valueAsNumber-1})});
  const premios=lista({tope:6,nuevo:'Añadir premio',quitar:'Quitar premio',
    pintar:p=>[campo('Premio',el('input',{name:'premioNombre',maxLength:80,value:p.nombre||''})),campo('Unidades',el('input',{type:'number',name:'premioUnidades',min:1,max:1000,step:1,value:p.unidades||1}))],
    datos:g=>({nombre:v(g,'premioNombre').value,unidades:v(g,'premioUnidades').valueAsNumber})});
  preguntas.cargar(j.preguntas);premios.cargar(j.premios);
  const inmediato=()=>['ruleta','rasca'].includes(modo.value);
  const bloques={cuestionario:el('div',{className:'ar-list'},tr('p','Solo entran en el sorteo quienes lleguen al mínimo de aciertos. Un intento por cuenta.'),preguntas.main,campo('Aciertos mínimos',minimo)),
    ponderado:tr('p','Cada persona tiene una oportunidad y suma otra por cada entrada adicional acreditada. Activa las invitaciones más abajo.'),
    inmediato:el('div',{className:'ar-list'},tr('p','El resultado se sabe al momento. Hay un número fijo de jugadas y cada premio sale una vez por unidad.'),
      tr('p','Al acabarse las jugadas no se admite a nadie más. Los premios que no hayan salido al terminar el plazo no se entregan. La página lo explica.'),campo('Jugadas en total',jugadas),premios.main)};
  const nota=tr('p','Hace falta la página para tus clientes.');
  function pinta(){for(const [k,n] of Object.entries(bloques))n.hidden=k!==(inmediato()?'inmediato':modo.value);nota.hidden=modo.value==='simple'}
  modo.onchange=()=>{pinta();alCambiar()};
  pinta();
  return {main:el('fieldset',{},el('style',{textContent:'#studio .fs-acciones .ar-grupo{border-left:4px solid #c6bda9;padding-left:14px}'}),campo('Cómo se decide',modo),...Object.values(bloques),nota),inmediato,ponderado:()=>modo.value==='ponderado',
    datos:()=>modo.value==='simple'?{}:{juego:{modo:modo.value,...(modo.value==='cuestionario'?{minimo:minimo.valueAsNumber,preguntas:preguntas.datos()}:inmediato()?{jugadas:jugadas.valueAsNumber,premios:premios.datos()}:{})}}};
}
export function resumenJuego(I,j,{apartado,cifras,el}){
  I.add(idiomas);
  if(j.modo==='ponderado')return [];
  if(j.modo==='cuestionario')return [apartado('Cuestionario'),cifras([['Cuestionarios enviados',j.hechas],['Llegaron al mínimo',j.superadas]])];
  return [apartado('Jugadas'),cifras([['Jugadas hechas',j.hechas],['Jugadas libres',j.jugadas-j.hechas],['Premios que quedan',j.premios.reduce((n,p)=>n+p.quedan,0)]]),
    el('ul',{className:'ar-motivos'},...j.premios.map(p=>el('li',{},el('span',{textContent:p.nombre}),el('strong',{textContent:p.quedan+' / '+p.unidades}))))];
}
