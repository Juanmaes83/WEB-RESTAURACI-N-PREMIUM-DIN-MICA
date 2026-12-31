/* La puerta del libro: código, pase y corte. El código no se guarda ni viaja en la dirección. Las fotos solo viven en la memoria de esta página */
import {awake,ejemplo,pickApi,h} from './celebraciones-api.mjs';
import {vuelta} from './web-evento-vuelta.mjs';
import {EN as DEDICAR,dedicar} from './libro-dedicatoria.mjs';
const I=window.RestaurantIdiomas,t=I.t,$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
I.add({'Ensayo · datos ficticios':'Rehearsal · made-up data','No disponible.':'Not available.','El libro de tu celebración':'Your celebration book','Te lo ha preparado el restaurante. Escribe el código que te dieron con el enlace.':'The restaurant made it for you. Type the code they gave you with the link.','Código':'Code','Abrir':'Open','Abriendo…':'Opening…',
  'Código de este ensayo: {c}':'Code for this rehearsal: {c}','Ese código no abre este libro. Revísalo o pídeselo al restaurante.':'That code does not open this book. Check it or ask the restaurant.','Demasiados intentos. Prueba otra vez dentro de {n} min.':'Too many attempts. Try again in {n} min.','El restaurante ha cerrado este libro. Si quieres verlo, habla con ellos.':'The restaurant has closed this book. If you want to see it, talk to them.',
  'Este libro ya ha caducado. El restaurante puede volver a abrirlo.':'This book has expired. The restaurant can open it again.','No hay conexión con el servidor. Prueba otra vez.':'Cannot reach the server. Try again.','El restaurante ha cerrado el libro mientras lo leías.':'The restaurant closed the book while you were reading it.','Tu visita ha caducado. Escribe el código para seguir.':'Your visit has expired. Type the code to continue.','Escribe el código.':'Type the code.'});
I.add(DEDICAR);
const gate=k=>{$('gate').textContent=t(k);$('gate').hidden=false;$('cb').hidden=true};
(async()=>{
  if(!await awake(q.get('r')||ejemplo(q))){gate('No disponible.');document.documentElement.dataset.celebraciones='asleep';return}
  const api=await pickApi(q);if(!api){gate('No disponible.');document.documentElement.dataset.celebraciones='asleep';return}
  const demo=api.demo,bookId=demo?demo.DEMO_BOOK:q.get('l')||'',main=$('cb');$('gate').hidden=true;main.hidden=false;let book=null,urls=new Map(),pass='',beat=0,msg='',busy=false,vars=null;
  const wipe=()=>{clearInterval(beat);document.querySelector('dialog.ld')?.close();book?.destroy();book=null;for(const u of urls.values())URL.revokeObjectURL(u);urls.clear();pass='';delete document.documentElement.dataset.libro};
  const say=(k,v)=>{msg=k;vars=v;const p=main.querySelector('.cb-say');if(p)p.textContent=k?t(k,v):''};
  function door(keep=''){
    wipe();document.title=t('El libro de tu celebración');
    const input=h('input',{id:'codigo',name:'codigo',type:'text',autocomplete:'off',autocapitalize:'characters',spellcheck:'false',maxlength:'30',required:true,'aria-describedby':'cb-say',value:keep}),go=h('button',{type:'submit',class:'cb-main'},t(busy?'Abriendo…':'Abrir'));
    const form=h('form',{class:'cb-puerta',novalidate:true,onsubmit:async e=>{e.preventDefault();if(busy)return;const code=input.value.trim();if(!code){say('Escribe el código.');input.focus();return}
      busy=true;go.textContent=t('Abriendo…');go.setAttribute('aria-disabled','true');say('');
      let r;try{r=await api.call('libroAbrir',{book:bookId,code})}catch{r={reason:'net'}}busy=false;go.textContent=t('Abrir');go.removeAttribute('aria-disabled');
      if(!r.ok){const k={wait:'Demasiados intentos. Prueba otra vez dentro de {n} min.',closed:'El restaurante ha cerrado este libro. Si quieres verlo, habla con ellos.',expired:'Este libro ya ha caducado. El restaurante puede volver a abrirlo.',net:'No hay conexión con el servidor. Prueba otra vez.'}[r.reason]||'Ese código no abre este libro. Revísalo o pídeselo al restaurante.';say(k,{n:Math.max(1,Math.ceil((r.seconds||60)/60))});input.focus();input.select();return}
      await read(r)}},
      h('h1',{},t('El libro de tu celebración')),h('p',{},t('Te lo ha preparado el restaurante. Escribe el código que te dieron con el enlace.')),h('label',{for:'codigo'},t('Código')),h('div',{class:'cb-fila'},input,go),
      demo?h('p',{class:'cb-nota'},t('Código de este ensayo: {c}',{c:demo.DEMO_CODE})):null,h('p',{class:'cb-say',id:'cb-say',role:'status'},msg?t(msg,vars):''));
    main.replaceChildren(h('header',{class:'cb-bar'},demo?h('span',{},t('Ensayo · datos ficticios')):h('span',{}),demo?vuelta(q):null,I.picker()),form);
  }
  const cut=why=>{msg=why;vars=null;door();main.querySelector('input')?.focus()};
  async function read(r){
    pass=r.pass;const have=new Set(r.photos);let gone=null;
    const photo=async id=>{if(!have.has(id))return null;if(urls.has(id))return urls.get(id);let p;try{p=await api.call('libroFoto',{book:bookId,pass,photo:id})}catch{return null}if(p.reason==='pass'){gone='El restaurante ha cerrado el libro mientras lo leías.';return null}if(!p.ok)return null;const raw=Uint8Array.from(atob(p.data),c=>c.charCodeAt(0)),u=URL.createObjectURL(new Blob([raw],{type:p.mime}));urls.set(id,u);return u};
    const box=h('div',{class:'cb-libro-caja'});
    /* solo si el local lo ha permitido en este libro */
    const leave=r.book.guests===true?h('button',{type:'button',class:'ld-abre','data-dedicar':'',onclick:e=>dedicar({I,back:e.currentTarget,brand:r.book.brand,send:x=>api.call('libroDedicar',{book:bookId,pass,...x})})},t('Deja tu dedicatoria')):null;
    main.replaceChildren(h('header',{class:'cb-bar'},demo?h('span',{},t('Ensayo · datos ficticios')):h('span',{},r.book.house||''),demo?vuelta(q):null,leave,I.picker()),box);
    const born=performance.now();book=window.LibroCelebracion.create(box,{book:r.book,brand:r.book.brand,photo,webgl:q.get('webgl')!=='0'});window.libro=book;await book.ready;if(gone)return cut(gone);document.title=r.book.title||t('El libro de tu celebración');document.documentElement.dataset.libro='abierto';box.querySelector('.lc3-vista').focus({preventScroll:true});
    /* el pase se comprueba mientras se lee: si el local cierra el libro, se cierra también aquí. Sin red no se expulsa a nadie */
    const check=async()=>{if(!book||document.hidden)return;let c;try{c=await api.call('libroFoto',{book:bookId,pass})}catch{return}if(book&&!c.ok)cut(performance.now()-born>7.1e6?'Tu visita ha caducado. Escribe el código para seguir.':'El restaurante ha cerrado el libro mientras lo leías.')};
    beat=setInterval(check,demo?1500:30000);document.addEventListener('visibilitychange',check);
  }
  I.onChange(()=>{if(!book)door(main.querySelector('input')?.value||'');else{const s=main.querySelector('.cb-bar span');if(demo)s.textContent=t('Ensayo · datos ficticios');const b=main.querySelector('[data-dedicar]');if(b)b.textContent=t('Deja tu dedicatoria')}});
  door();document.documentElement.dataset.celebraciones='awake';
})();
