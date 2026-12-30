/* EX11 · «Deja tu dedicatoria» en el libro de una celebración (30/12/2026, dormido con CELEBRACIONES_TEST). Ver docs/CELEBRACIONES.md
   Una hoja del propio libro: se escribe, se firma con el dedo si se quiere, y se manda al local. Nadie la ve hasta que el local la acepta.
   Los trazos y el deshacer son los de «Dedicatorias a pulso» (labs/dedicatorias), y se guardan como los de la invitación. */
import {h} from './celebraciones-api.mjs';
import {draft,point} from './labs/dedicatorias/engine.mjs';
export const EN={'Deja tu dedicatoria':'Leave your message','Tu dedicatoria':'Your message','Escribe aquí, como en un libro de verdad.':'Write here, as in a real book.','Tu nombre':'Your name','Firma con el dedo, si quieres':'Sign with your finger, if you like','Tu firma':'Your signature','Borrar la firma':'Clear the signature','Deshacer trazo':'Undo stroke',
  'Quiero que salga en el libro, con mi nombre. Lo verá quien tenga el enlace y el código.':'I want it in the book, with my name. Anyone with the link and the code will see it.','Dejarla en el libro':'Leave it in the book','Ahora no':'Not now','Escribe tu dedicatoria.':'Write your message.','Escribe tu nombre.':'Write your name.','Marca la casilla para dejarla.':'Tick the box to leave it.',
  'Enviando…':'Sending…','No se ha podido enviar. Lo que has escrito sigue aquí: prueba otra vez.':'It could not be sent. What you wrote is still here: try again.','Ya hay muchas dedicatorias esperando. Díselo al restaurante.':'There are already many messages waiting. Tell the restaurant.','Este libro ya no admite dedicatorias.':'This book no longer takes messages.',
  'Gracias. Ya la tiene el restaurante.':'Thank you. The restaurant has it now.','Saldrá en el libro cuando la acepte. Si cambias de idea, díselo a ellos.':'It will appear in the book once they accept it. If you change your mind, tell them.','Volver al libro':'Back to the book','La firma ya no admite más trazos.':'The signature cannot take more strokes.'};
/* la firma como dibujo, recortada a lo que ocupa */
export function rubrica(firma,label){
  if(!/^\d{1,3},\d{1,3}(?:[ |]\d{1,3},\d{1,3})*$/.test(firma||''))return null;const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),l=firma.split('|').map(k=>k.split(' ').map(p=>p.split(',').map(Number))),x=l.flat().map(p=>p[0]),y=l.flat().map(p=>p[1]),a=Math.min(...x)-8,b=Math.min(...y)-8;
  s.setAttribute('viewBox',`${a} ${b} ${Math.max(...x)+8-a} ${Math.max(...y)+8-b}`);s.setAttribute('preserveAspectRatio','xMaxYMid meet');s.setAttribute('class','ld-rub');s.setAttribute('role','img');s.setAttribute('aria-label',label);
  for(const k of l){const p=document.createElementNS(N,'path');p.setAttribute('d','M'+k.map(q=>q.join(' ')).join('L')+(k.length<2?'h.1':''));s.append(p)}return s;
}
/* send({text,author,firma,consent}) → respuesta del servidor. Al cerrar, el foco vuelve a `back` */
export function dedicar({I,send,back,brand}){
  const t=I.t,D={text:'',author:'',ok:false},d=draft();let busy=false,sent=false,say='';
  const dlg=h('dialog',{class:'ld','aria-labelledby':'ld-t'});if(brand)dlg.style.setProperty('--marca',brand);
  const tell=k=>{say=k;const p=dlg.querySelector('[data-ld-dice]');if(p)p.textContent=k?t(k):''};
  const txt=()=>d.strokes.map(s=>s.map(p=>p.join(',')).join(' ')).join('|');
  function pad(){
    const c=h('canvas',{class:'ld-pad','data-ld-firma':'',width:'900',height:'300',role:'img','aria-label':t('Tu firma')}),g=c.getContext('2d',{willReadFrequently:true});let s=null;/* sin tarjeta gráfica, y vaciado dándole otra vez su tamaño: con clearRect, el Chromium de Playwright 1.55 a veces dejaba en pantalla el trazo ya deshecho (30/12) */
    const dib=()=>{c.width=900;g.lineWidth=7;g.lineCap=g.lineJoin='round';g.strokeStyle='#2a2a4a';for(const k of d.strokes){g.beginPath();k.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));if(k.length<2)g.lineTo(k[0][0]+.1,k[0][1]);g.stroke()}};
    const at=e=>{const [x,y]=point(e.clientX,e.clientY,c.getBoundingClientRect());return [Math.round(x*900),Math.round(y*300)]};
    c.onpointerdown=e=>{if(!e.isPrimary||busy)return;c.setPointerCapture(e.pointerId);s=[at(e)];d.strokes.push(s);dib()};
    c.onpointermove=e=>{if(!s)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=at(q),u=s.at(-1);if(Math.hypot(p[0]-u[0],p[1]-u[1])<9)continue;if(txt().length>3580){tell('La firma ya no admite más trazos.');s=null;return dib()}s.push(p)}dib()};
    c.onpointerup=c.onpointercancel=()=>{if(!s)return;s=null;if(txt().length>3600)d.undo();dib()};dib();
    const b=(k,f)=>h('button',{type:'button',class:'ld-b',onclick:()=>{f();tell('');dib()}},t(k));
    return h('div',{class:'ld-firma'},h('p',{},t('Firma con el dedo, si quieres')),c,h('div',{class:'ld-r'},b('Deshacer trazo',()=>d.undo()),b('Borrar la firma',()=>d.clear())));
  }
  async function go(){
    if(busy)return;const text=D.text.trim(),author=D.author.trim();
    for(const [bad,k,q] of [[!text,'Escribe tu dedicatoria.','textarea'],[!author,'Escribe tu nombre.','[name=autor]'],[!D.ok,'Marca la casilla para dejarla.','[type=checkbox]']])if(bad){tell(k);return dlg.querySelector(q).focus()}
    busy=true;tell('Enviando…');const b=dlg.querySelector('[data-ld-enviar]');b.setAttribute('aria-disabled','true');
    const r=await send({text,author,firma:txt(),consent:true}).catch(()=>null);busy=false;b.removeAttribute('aria-disabled');
    if(!r?.ok)return tell({many:'Ya hay muchas dedicatorias esperando. Díselo al restaurante.',off:'Este libro ya no admite dedicatorias.',pass:'Este libro ya no admite dedicatorias.'}[r?.reason]||'No se ha podido enviar. Lo que has escrito sigue aquí: prueba otra vez.');
    sent=true;say='';draw();dlg.querySelector('[data-ld-volver]').focus();
  }
  function draw(){
    if(sent)return dlg.replaceChildren(h('div',{class:'ld-hoja ld-fin'},h('h2',{id:'ld-t',role:'status'},t('Gracias. Ya la tiene el restaurante.')),h('blockquote',{},D.text.trim(),rubrica(txt(),t('Tu firma')),h('footer',{},'— '+D.author.trim())),h('p',{},t('Saldrá en el libro cuando la acepte. Si cambias de idea, díselo a ellos.')),h('button',{type:'button',class:'ld-si','data-ld-volver':'',onclick:()=>dlg.close()},t('Volver al libro'))));
    const c=h('input',{type:'checkbox',onchange:e=>{D.ok=e.target.checked}});c.checked=D.ok;
    dlg.replaceChildren(h('form',{class:'ld-hoja',novalidate:true,onsubmit:e=>{e.preventDefault();go()}},h('h2',{id:'ld-t'},t('Deja tu dedicatoria')),
      h('textarea',{name:'texto',rows:'5',maxlength:'600','aria-label':t('Tu dedicatoria'),placeholder:t('Escribe aquí, como en un libro de verdad.'),oninput:e=>{D.text=e.target.value;tell('')}},D.text),
      h('label',{class:'ld-n'},h('span',{},t('Tu nombre')),h('input',{type:'text',name:'autor',maxlength:'60',autocomplete:'name',value:D.author,oninput:e=>{D.author=e.target.value;tell('')}})),pad(),
      h('label',{class:'ld-c'},c,h('span',{},t('Quiero que salga en el libro, con mi nombre. Lo verá quien tenga el enlace y el código.'))),
      h('p',{class:'ld-dice',role:'status','data-ld-dice':''},say?t(say):''),
      h('div',{class:'ld-r'},h('button',{type:'submit',class:'ld-si','data-ld-enviar':''},t('Dejarla en el libro')),h('button',{type:'button',class:'ld-b','data-ld-no':'',onclick:()=>dlg.close()},t('Ahora no')))));
  }
  const off=I.onChange(draw);dlg.addEventListener('close',()=>{off?.();dlg.remove();d.clear();if(back?.isConnected)back.focus()});
  draw();document.body.append(dlg);dlg.showModal();dlg.querySelector('textarea').focus();return dlg;
}
