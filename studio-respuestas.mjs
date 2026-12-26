/* Studio · M12 «Probar respuestas» (Atención 24/7 acotada, 26/12/2026, dormido).
   El dueño escribe una pregunta de cliente y ve qué se respondería con su carta PUBLICADA y de dónde sale el dato.
   Alérgenos, quejas, pagos y reservas concretas se derivan siempre a una persona. Es solo una prueba interna:
   no hay ningún canal conectado y no se envía nada a nadie. Sin IA generativa: reglas sobre los datos publicados.
   Interruptor de servidor: /api/kitchen `respuestas-status` (solo el dueño) con ATENCION_RESPUESTAS_TEST=1, nunca en
   Producción. Sin respuesta clara, no se pinta nada. Ver docs/M12-RESPUESTAS-PUBLICADAS.md. */

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const call=async({projectId,token,fetchImpl},body)=>{
  const response=await fetchImpl('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',
    Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,...body})});
  let json=null;try{json=await response.json()}catch{}
  return {ok:response.ok,status:response.status,json};
};
export async function enabled({projectId,token,fetchImpl=fetch}){
  try{
    const r=await call({projectId,token,fetchImpl},{action:'respuestas-status'});
    return r.ok&&r.json?.enabled===true;
  }catch{return false}
}
const REASONS={allergen:'Alérgenos',complaint:'Queja o petición de una persona',payment:'Pagos',booking:'Reserva concreta',
  missing:'Dato no publicado',empty:'Pregunta vacía','too-long':'Pregunta demasiado larga'};
const EXAMPLES=['¿A qué hora abrís el sábado?','¿Dónde estáis?','¿Cuánto cuesta el arroz?','¿Tenéis terraza?',
  '¿La tarta lleva gluten?','Quiero poner una queja'];
export const MAX=300;
/* estilos propios del panel, una sola vez y acotados a .rs-respuestas (no se toca CSS compartido) */
const CSS=`.rs-respuestas [data-respuestas-form]{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.rs-respuestas [data-respuestas-form] label{flex-basis:100%;font-size:.85em;opacity:.8}
.rs-respuestas #rs-respuestas-q{flex:1 1 220px;min-width:0;padding:10px 12px;font:inherit;border:1px solid currentColor;border-radius:10px;background:transparent;color:inherit}
.rs-respuestas .rs-respuestas__chip{font:inherit;font-size:.85em;margin:3px 4px 3px 0;padding:4px 10px;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;cursor:pointer;opacity:.85}
.rs-respuestas [data-respuestas-result]{border-left:3px solid currentColor;padding:2px 0 2px 12px;margin:10px 0}
.rs-respuestas [data-respuestas-result]:empty{display:none}
.rs-respuestas [data-respuestas-sources]{margin:4px 0 0;padding-left:18px;font-size:.85em}
.rs-respuestas [data-respuestas-kind="derive"] strong{color:#9a3412}
.rs-respuestas [data-respuestas-kind="answer"] strong{color:#166534}`;
const style=()=>{if(document.getElementById('rs-respuestas-css'))return;
  const s=document.createElement('style');s.id='rs-respuestas-css';s.textContent=CSS;document.head.append(s)};

export async function mount(panel,{projectId,token,fetchImpl=fetch}={}){
  if(!panel||panel.querySelector('[data-respuestas]')||!/^[0-9a-f-]{36}$/i.test(String(projectId||''))||typeof token!=='function')return;
  if(panel.dataset.respuestasChecking)return;
  panel.dataset.respuestasChecking='1';
  const on=await enabled({projectId,token,fetchImpl});
  delete panel.dataset.respuestasChecking;
  if(!on||panel.querySelector('[data-respuestas]'))return;
  style();
  const input=h('input',{type:'text',id:'rs-respuestas-q',maxlength:String(MAX),autocomplete:'off',
    placeholder:'Escribe una pregunta de cliente'});
  const button=h('button',{class:'rs-bill__cta',type:'submit'},'Probar');
  const status=h('p',{role:'status','data-respuestas-status':''});
  const result=h('div',{'data-respuestas-result':'','aria-live':'polite'});
  const show=a=>{
    const derive=a.kind!=='answer';
    result.replaceChildren(
      h('p',{class:'rs-bill__note','data-respuestas-kind':a.kind},
        h('strong',{},derive?'Se deriva a una persona':'Respuesta con datos publicados'),
        derive&&REASONS[a.reason]?' · '+REASONS[a.reason]:''),
      h('p',{'data-respuestas-text':''},a.text),
      a.sources?.length?h('p',{class:'rs-bill__note'},'Fuente:'):h('p',{class:'rs-bill__note'},'Fuente: ninguna (no se inventa nada).'),
      a.sources?.length?h('ul',{'data-respuestas-sources':''},a.sources.map(s=>h('li',{},s))):null);
  };
  const ask=async question=>{
    question=String(question||'').trim();
    result.replaceChildren();
    if(!question){status.textContent='Escribe una pregunta.';return}
    button.disabled=true;status.textContent='Buscando en tu carta publicada…';
    try{
      const r=await call({projectId,token,fetchImpl},{action:'respuestas-probar',question:question.slice(0,MAX)});
      if(r.ok&&r.json?.answer){status.textContent='';show(r.json.answer);return}
      status.textContent=r.json?.reason==='unpublished'?'Publica tu carta para probar las respuestas.':'No se pudo probar. Comprueba la sesión de dueño.';
    }catch{status.textContent='No se pudo probar. Comprueba la conexión.'}
    finally{button.disabled=false}
  };
  const form=h('form',{'data-respuestas-form':'',onsubmit:e=>{e.preventDefault();ask(input.value)}},
    h('label',{for:'rs-respuestas-q'},'Pregunta'),input,button);
  const chips=h('p',{class:'rs-bill__note'},'Ejemplos: ',
    EXAMPLES.map(t=>h('button',{type:'button',class:'rs-respuestas__chip',onclick:()=>{input.value=t;ask(t)}},t)));
  panel.append(h('section',{class:'rs-bill rs-respuestas','data-respuestas':'1','aria-labelledby':'rs-respuestas-title'},
    h('header',{class:'rs-bill__head'},h('h4',{id:'rs-respuestas-title'},'Probar respuestas · Atención 24/7 (ensayo)')),
    h('p',{class:'rs-bill__lead'},'Escribe lo que preguntaría un cliente y mira qué se respondería solo con tu carta y tu web publicadas, y de dónde sale cada dato.'),
    form,chips,status,result,
    h('p',{class:'rs-bill__note'},'Prueba interna: no hay ningún canal conectado y no se envía nada a nadie. Alérgenos, quejas, pagos y reservas concretas siempre pasan a una persona del equipo.')));
}
