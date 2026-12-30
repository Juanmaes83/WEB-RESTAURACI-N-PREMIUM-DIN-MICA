/* C32 · «Cómo te encuentran»: informe gratuito de un local en Google y en los asistentes de IA. Herramienta comercial de Studio
   (solo con sesión y usuario autorizado, server/sales-tools.mjs; private/ no se sirve como archivo).
   No repite el informe de la carta (menu-audit.js, C01): aquél mira los platos; éste, lo que se ve antes de llegar a la carta.
   · Nadie rastrea nada: una persona mira lo público y lo apunta. Cada dato lleva de dónde sale y qué día se miró.
   · Lo que no se ha mirado sale como «sin mirar». Nunca se rellena ni se supone.
   · Sin promesas de puestos, sin notas nuestras y sin comparar con otros locales.
   · Solo se imprime firmado por una persona; cualquier cambio quita la firma. No se envía nada. Ver docs/INFORME-LOCAL.md */
const SI_NO=[['si','Sí'],['no','No']];
export const CAMPOS=Object.freeze([
  {id:'estrellas',label:'Estrellas en Google',tipo:'numero',min:1,max:5,paso:0.1,dice:v=>`${String(v).replace('.',',')} de 5`},
  {id:'resenas',label:'Cuántas reseñas tiene',tipo:'numero',min:0,max:1e6,paso:1,dice:v=>String(v)},
  {id:'contesta',label:'¿El local contesta a las reseñas?',tipo:'lista',opciones:[['si','Sí, casi siempre'],['algunas','Solo algunas'],['no','No']],mal:['algunas','no'],
    mejora:['Contestar a las reseñas','Responder a cada una con calma, también a las buenas.','Quien duda entre dos sitios ve que hay alguien detrás.']},
  {id:'horario',label:'¿El horario está puesto y es el de verdad?',tipo:'lista',opciones:[['si','Sí'],['distinto','Está, pero no coincide'],['no','No está']],mal:['distinto','no'],
    mejora:['Poner bien el horario','Escribir en Google el mismo horario que en la puerta, también los festivos.','Nadie se encuentra la puerta cerrada.']},
  {id:'carta',label:'¿Se puede ver la carta desde Google?',tipo:'lista',opciones:SI_NO,mal:['no'],
    mejora:['Enlazar la carta','Poner en Google un enlace a la carta al día, que se lea bien en el móvil.','El cliente ve qué hay y cuánto cuesta antes de decidir.']},
  {id:'fotos',label:'¿Hay fotos de platos puestas por el local?',tipo:'lista',opciones:SI_NO,mal:['no'],
    mejora:['Subir fotos propias','Subir fotos reales y recientes de los platos, la sala y la entrada.','Lo primero que se ve lo elige el local y no otra persona.']},
  {id:'reserva',label:'¿Hay teléfono o un botón para reservar?',tipo:'lista',opciones:SI_NO,mal:['no'],
    mejora:['Poner cómo reservar','Añadir el teléfono y un enlace para reservar.','Quien ya se ha decidido no tiene que buscar más.']},
  {id:'web',label:'¿Sale la web del local?',tipo:'lista',opciones:SI_NO,mal:['no'],
    mejora:['Añadir la web','Enlazar la web del local en su ficha de Google.','Lo que se cuenta del local lo cuenta el local.']}]);
export const FUENTES=Object.freeze(['Google Maps','La web del local','Lo dice el local']);
export const ASISTENTES=Object.freeze(['ChatGPT','Gemini','Perplexity','Claude','Copilot','Otro']);
const MEJORA_IA={id:'ia',titulo:'Contar en la web lo que la gente pregunta',haria:'Escribir en la web, con frases claras, qué cocina es, en qué barrio está, el horario y qué hay para alergias.',gana:'Los asistentes leen lo que está escrito. Si no está, no pueden contarlo.'};
const DIA=/^\d{4}-\d{2}-\d{2}$/,txt=(v,n=120)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n);
export const hoy=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fechaOk=(f,h)=>DIA.test(f)&&!Number.isNaN(Date.parse(f+'T12:00:00Z'))&&new Date(f+'T12:00:00Z').toISOString().slice(0,10)===f&&f<=h;
export const enDia=f=>DIA.test(f)?f.split('-').reverse().join('/'):'';
export const vacio=()=>({local:'',sitio:'',ejemplo:false,datos:{},ia:[],quitadas:[],firma:'',firmado:''});

/* lo que se escribió → el informe. Pura: la prueban sin página */
export function informe(e,{dia=hoy()}={}){
  const errores=[],sabido=[],falta=[],mejoras=[];
  if(!txt(e.local))errores.push('Falta el nombre del local.');
  for(const c of CAMPOS){
    const d=e.datos?.[c.id]||{},v=txt(d.valor,20);if(!v){falta.push(c.label);continue}
    let dice;
    if(c.tipo==='numero'){const n=Number(v.replace(',','.'));if(!Number.isFinite(n)||n<c.min||n>c.max||(c.paso===1&&!Number.isInteger(n))||(c.paso!==1&&Math.abs(n*10-Math.round(n*10))>1e-6)){errores.push(`${c.label}: revisa el número.`);continue}dice=c.dice(n)}
    else{dice=c.opciones.find(o=>o[0]===v)?.[1];if(!dice){errores.push(`${c.label}: elige una respuesta.`);continue}}
    if(!FUENTES.includes(d.fuente)){errores.push(`${c.label}: di de dónde sale.`);continue}
    if(!fechaOk(d.fecha||'',dia)){errores.push(`${c.label}: pon qué día se miró.`);continue}
    sabido.push({id:c.id,label:c.label,dice,fuente:d.fuente,fecha:d.fecha});
    if(c.mal?.includes(v))mejoras.push({id:c.id,titulo:c.mejora[0],haria:c.mejora[1],gana:c.mejora[2]});
  }
  const ia=[];
  (e.ia||[]).forEach((p,i)=>{const pregunta=txt(p.pregunta,160);if(!pregunta&&!p.sale)return;const q=`Pregunta ${i+1}`;
    if(!pregunta)return errores.push(`${q}: escribe lo que preguntaste.`);if(!ASISTENTES.includes(p.asistente))return errores.push(`${q}: elige el asistente.`);
    if(!['si','no'].includes(p.sale))return errores.push(`${q}: di si salió el local.`);if(!fechaOk(p.fecha||'',dia))return errores.push(`${q}: pon qué día se preguntó.`);
    ia.push({pregunta,asistente:p.asistente,sale:p.sale==='si',fecha:p.fecha})});
  if(!ia.length)falta.push('Qué contestan los asistentes de IA');
  /* solo se propone si se ha preguntado y no ha salido ninguna vez */
  if(ia.length&&!ia.some(p=>p.sale))mejoras.push(MEJORA_IA);
  if(!errores.length&&!sabido.length&&!ia.length)errores.push('Apunta al menos un dato.');
  const orden=['horario','reserva','carta','fotos','contesta','ia','web'];mejoras.sort((a,b)=>orden.indexOf(a.id)-orden.indexOf(b.id));
  const valen=mejoras.filter(m=>!(e.quitadas||[]).includes(m.id));
  return {local:txt(e.local,80),sitio:txt(e.sitio,80),ejemplo:e.ejemplo===true,errores,sabido,falta,ia,propuestas:mejoras,mejoras:valen.slice(0,3),firma:txt(e.firma,60),firmado:e.firmado||''};
}
export const listo=(e,o)=>{const r=informe(e,o);return !r.errores.length&&!!r.firma&&DIA.test(r.firmado)};
export const cambia=(e,p)=>({...e,...p,firma:'',firmado:''});
export function firma(e,quien,{dia=hoy()}={}){const n=txt(quien,60);return n.length>=2&&!informe(e,{dia}).errores.length?{...e,firma:n,firmado:dia}:null}
export function ejemplo(dia=hoy()){
  const d=(valor,fuente='Google Maps')=>({valor,fuente,fecha:dia});
  return {...vacio(),local:'Casa Prueba',sitio:'Calle Inventada 1',ejemplo:true,datos:{estrellas:d('4.3'),resenas:d('212'),contesta:d('algunas'),horario:d('distinto','Lo dice el local'),carta:d('no'),fotos:d('si')},
    ia:[{pregunta:'¿Dónde como un buen arroz cerca del puerto?',asistente:'ChatGPT',sale:'no',fecha:dia},{pregunta:'¿Qué tal es Casa Prueba?',asistente:'Gemini',sale:'si',fecha:dia}]};
}

/* ───────── la pantalla ───────── */
const CLAVE='fs-informe-local';
function h(tag,attrs={},...kids){const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);return n}
export function mount(root){
  let e=vacio();try{const g=JSON.parse(localStorage.getItem(CLAVE)||'null');if(g&&typeof g==='object')e={...vacio(),...g,datos:g.datos||{},ia:Array.isArray(g.ia)?g.ia.slice(0,3):[]}}catch{}
  const hoja=h('section',{class:'inf-hoja','aria-label':'El informe'}),aviso=h('p',{class:'inf-aviso no-print',role:'status'}),form=h('div',{class:'inf-form no-print'});
  const guarda=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(e))}catch{}},pon=p=>{const tenia=!!e.firma;e=cambia(e,p);guarda();pinta();if(tenia)aviso.textContent='Has cambiado algo: hay que volver a firmarlo.'};
  const elige=(attrs,ops,v,f)=>{const s=h('select',{...attrs,onchange:()=>f(s.value)},...ops.map(([a,b])=>h('option',{value:a},b)));s.value=v??'';if(s.selectedIndex<0)s.value='';return s};
  const dato=(id,p)=>{const antes=e.datos[id]||{},d={...antes,...p};if('valor' in p&&p.valor&&!antes.valor){d.fuente||='Google Maps';d.fecha||=hoy()}pon({datos:{...e.datos,[id]:d}})};
  function formulario(){
    const campo=c=>{const d=e.datos[c.id]||{},f=h('fieldset',{'data-campo':c.id},h('legend',{},c.label));
      const v=c.tipo==='numero'?h('input',{type:'text',inputmode:c.paso===1?'numeric':'decimal','aria-label':c.label,value:d.valor||'',onchange:x=>{dato(c.id,{valor:x.target.value.trim().replace(',','.')});sinc(f,c.id)}})
        :elige({'aria-label':c.label},[['','Sin mirar'],...c.opciones],d.valor,x=>{dato(c.id,{valor:x});sinc(f,c.id)});
      v.dataset.que='valor';const s=elige({'data-que':'fuente'},[['','Elige'],...FUENTES.map(x=>[x,x])],d.fuente,x=>dato(c.id,{fuente:x})),dia=h('input',{type:'date','data-que':'fecha',max:hoy(),value:d.fecha||'',onchange:x=>dato(c.id,{fecha:x.target.value})});
      f.append(v,h('div',{class:'inf-dos'},h('label',{},'De dónde sale',s),h('label',{},'Qué día se miró',dia)));return f};
    const ia=[0,1,2].map(i=>{const p=e.ia[i]||{},set=x=>{const l=[0,1,2].map(k=>e.ia[k]||{});l[i]={...l[i],...x};if(x.pregunta&&!l[i].fecha)l[i].fecha=hoy();pon({ia:l});const f=form.querySelector(`[data-ia="${i}"] input[type=date]`);if(f)f.value=l[i].fecha||''};
      return h('fieldset',{'data-ia':i},h('legend',{},`Pregunta ${i+1}`),h('label',{},'Lo que preguntaste, tal cual',h('input',{type:'text',maxlength:160,value:p.pregunta||'',onchange:x=>set({pregunta:x.target.value})})),
        h('div',{class:'inf-dos'},h('label',{},'A quién',elige({},[['','Elige'],...ASISTENTES.map(x=>[x,x])],p.asistente,x=>set({asistente:x}))),h('label',{},'¿Salió el local?',elige({},[['','Elige'],...SI_NO],p.sale,x=>set({sale:x}))),h('label',{},'Qué día',h('input',{type:'date',max:hoy(),value:p.fecha||'',onchange:x=>set({fecha:x.target.value})}))))});
    form.replaceChildren(h('div',{class:'inf-b'},h('button',{type:'button','data-inf':'ejemplo',onclick:()=>nuevo(ejemplo(),'Es un ejemplo con datos inventados.')},'Ver un ejemplo'),h('button',{type:'button','data-inf':'otro',onclick:()=>nuevo(vacio(),'Informe en blanco.')},'Empezar de cero')),
      h('h2',{},'1. El local'),h('div',{class:'inf-dos'},h('label',{},'Nombre',h('input',{type:'text',name:'local',maxlength:80,value:e.local,onchange:x=>pon({local:x.target.value})})),h('label',{},'Calle o barrio',h('input',{type:'text',name:'sitio',maxlength:80,value:e.sitio,onchange:x=>pon({sitio:x.target.value})}))),
      h('h2',{},'2. Lo que se ve en Google'),h('p',{},'Abre su ficha en Google Maps y apunta lo que veas. Lo que no mires se queda en «sin mirar» y así sale en el informe.'),...CAMPOS.map(campo),
      h('h2',{},'3. Lo que contesta la IA'),h('p',{},'Pregunta como lo haría un cliente y apunta si sale el local. La respuesta cambia de un día a otro: por eso se guarda la fecha.'),...ia);
  }
  const sinc=(f,id)=>{for(const k of ['fuente','fecha']){const n=f.querySelector(`[data-que=${k}]`);if(n)n.value=e.datos[id]?.[k]||''}};
  /* «empezar de cero» borra lo escrito: se puede deshacer */
  function nuevo(x,dice){const antes=e,habia=JSON.stringify(e)!==JSON.stringify(vacio());e=x;guarda();formulario();pinta();aviso.replaceChildren(dice+' ');if(habia)aviso.append(h('button',{type:'button','data-inf':'deshacer',onclick:()=>{e=antes;guarda();formulario();pinta();aviso.textContent='Recuperado.'}},'Recuperar lo anterior'))}
  function pinta(){
    const r=informe(e),ok=listo(e);aviso.textContent='';hoja.classList.toggle('borrador',!ok);
    hoja.replaceChildren(...[h('p',{class:'inf-sello'},r.ejemplo?'EJEMPLO · Local y datos inventados':ok?'':'Borrador · sin firmar. No se entrega.'),h('h1',{},'Cómo te encuentran'),h('p',{class:'inf-local'},[r.local||'Nombre del local',r.sitio].filter(Boolean).join(' · ')),
      h('h2',{},'Lo que ve quien te busca en Google'),r.sabido.length?h('dl',{class:'inf-datos'},...r.sabido.map(d=>h('div',{'data-sabido':d.id},h('dt',{},d.label),h('dd',{},h('strong',{},d.dice),h('small',{},`${d.fuente}, ${enDia(d.fecha)}`))))):h('p',{},'Todavía no hay datos.'),
      r.ia.length?[h('h2',{},'Cuando preguntan a una IA'),h('ul',{class:'inf-ia'},...r.ia.map(p=>h('li',{},`«${p.pregunta}»`,h('strong',{},p.sale?' Sales.':' No sales.'),h('small',{},`${p.asistente}, ${enDia(p.fecha)}`)))),h('p',{class:'inf-nota'},'Es lo que contestó ese día. Otro día puede contestar otra cosa, y nadie puede prometer un puesto.')]:null,
      r.mejoras.length?[h('h2',{},'Por dónde empezaríamos'),h('ol',{class:'inf-mejoras'},...r.mejoras.map(m=>h('li',{'data-mejora':m.id},h('strong',{},m.titulo),h('p',{},m.haria),h('p',{},m.gana))))]:null,
      r.falta.length?h('p',{class:'inf-nota','data-falta':''},h('strong',{},'Sin mirar: '),r.falta.map(x=>x.replace(/[¿?]/g,'')).join(' · ')+'.'):null,
      ok?h('p',{class:'inf-firma'},`Revisado por ${r.firma} el ${enDia(r.firmado)}.`):null,
      h('div',{class:'no-print inf-cierre'},r.propuestas.length>1?h('fieldset',{},h('legend',{},'Qué mejoras entran (como mucho, tres)'),...r.propuestas.map(m=>h('label',{class:'inf-si'},h('input',{type:'checkbox','data-quita':m.id,...(e.quitadas.includes(m.id)?{}:{checked:''}),onchange:x=>{pon({quitadas:x.target.checked?e.quitadas.filter(q=>q!==m.id):[...e.quitadas,m.id]});hoja.querySelector(`[data-quita="${m.id}"]`)?.focus()}}),m.titulo))):null,
        r.errores.length?h('ul',{class:'inf-mal','data-errores':''},...r.errores.map(x=>h('li',{},x))):!ok?h('div',{class:'inf-dos'},h('label',{},'Quién lo ha revisado',h('input',{type:'text',name:'firma',maxlength:60,autocomplete:'name'})),h('button',{type:'button','data-inf':'firmar',onclick:()=>{const f=firma(e,hoja.querySelector('[name=firma]').value);if(!f){aviso.textContent='Escribe tu nombre para firmarlo.';return hoja.querySelector('[name=firma]').focus()}e=f;guarda();pinta();aviso.textContent='Firmado. Ya se puede imprimir.';hoja.querySelector('[data-inf=imprimir]')?.focus()}},'Lo he comprobado')):null,
        ok?h('button',{type:'button','data-inf':'imprimir',onclick:()=>window.print()},'Imprimir o guardar en PDF'):null)].flat().filter(Boolean));
    hoja.append(aviso);
  }
  root.replaceChildren(h('div',{class:'inf'},h('header',{class:'no-print'},h('h1',{},'Cómo te encuentran'),h('p',{},'Un informe gratuito para llevar a la visita. Lo rellenas tú con lo que se ve en Google y en la IA. Se guarda solo en este navegador y no se envía a nadie.')),form,hoja));
  formulario();pinta();
}
export const STYLE=`.fs-tool{color:#1d1b17;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}.inf{max-width:52rem;margin:0 auto}.inf *{box-sizing:border-box}.inf h1{font-size:1.8rem;line-height:1.15;margin:.2rem 0 .5rem}.inf h2{font-size:1.2rem;line-height:1.3;margin:1.5rem 0 .5rem}.inf p{margin:0 0 .7rem;overflow-wrap:anywhere}
.inf fieldset{min-width:0;margin:0 0 .8rem;padding:.8rem 1rem 1rem;border:1px solid #b9b1a2;border-radius:12px;background:#fff}.inf legend{padding:0 .3rem;font-weight:650}.inf label{display:grid;gap:.3rem;min-width:0;font-size:1rem}.inf input,.inf select{display:block;width:100%;min-width:0;min-height:48px;padding:.5rem .7rem;font:inherit;font-size:16px;color:inherit;background:#fff;border:1px solid #7d7568;border-radius:10px}.inf select{appearance:none;-webkit-appearance:none;height:auto;padding-right:2.2rem;background:#fff linear-gradient(45deg,transparent 50%,#1d1b17 50%) calc(100% - 18px) 55%/6px 6px no-repeat;background-image:linear-gradient(45deg,transparent 50%,#1d1b17 50%),linear-gradient(-45deg,transparent 50%,#1d1b17 50%);background-position:calc(100% - 18px) 55%,calc(100% - 12px) 55%}
.inf-dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:.7rem;margin:.7rem 0;align-items:end}.inf-b{display:flex;flex-wrap:wrap;gap:.6rem;margin:1rem 0}.inf button{min-height:48px;padding:.6rem 1.1rem;font:inherit;font-weight:650;color:#1d1b17;background:#fff;border:1px solid #1d1b17;border-radius:10px;cursor:pointer}.inf [data-inf=firmar],.inf [data-inf=imprimir]{background:#1d1b17;color:#fff}.inf :is(button,input,select):focus-visible{outline:3px solid #8a4b00;outline-offset:2px}
.inf .inf-si{display:flex;align-items:center;gap:.7rem;min-height:44px}.inf .inf-si input{width:24px;height:24px;min-height:0;flex:none}.inf-hoja{margin:2rem 0 0;padding:clamp(1rem,4vw,2.2rem);background:#fff;border:1px solid #b9b1a2;border-radius:6px}.inf-sello{font-weight:650;color:#8a4b00}.inf-sello:empty{display:none}.inf-local{font-size:1.15rem}.inf-datos{margin:0}.inf-datos div{display:grid;grid-template-columns:1fr auto;gap:.2rem 1rem;padding:.5rem 0;border-top:1px solid #d9d3c7}.inf-datos dd{margin:0;text-align:right}.inf small{display:block;font-size:.875rem;color:#5e584d}.inf-ia,.inf-mejoras{margin:0;padding-left:1.3rem}.inf-ia li,.inf-mejoras li{margin:0 0 .6rem}.inf-mejoras p{margin:0}.inf-nota{color:#5e584d}.inf-firma{margin-top:1.2rem;font-weight:650}.inf-cierre{margin-top:1.5rem;padding-top:1rem;border-top:1px solid #b9b1a2}.inf-mal{padding-left:1.2rem;color:#a1271b}.inf-aviso{margin-top:.8rem;font-weight:650}.inf-aviso:empty{display:none}
@media(max-width:480px){.inf-datos div{grid-template-columns:1fr}.inf-datos dd{text-align:left}}
@media print{@page{size:A4;margin:14mm}.fs-tool-body{padding:0!important}.inf-hoja{margin:0;padding:0;border:0;font-size:11pt;line-height:1.35}.inf h1{font-size:20pt}.inf h2{font-size:13pt;margin:10pt 0 4pt}.inf-datos div{padding:3pt 0}.inf-hoja.borrador>:not(.inf-sello){display:none}}`;
