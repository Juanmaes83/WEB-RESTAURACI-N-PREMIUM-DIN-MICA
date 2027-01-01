/* F63 · Vista desde la mesa (1/1/2027, dormida con VISTA_MESA_TEST). Lo que verá el cliente sentado: la foto que el local ha hecho desde esa silla, a pantalla completa; se gira la cabeza
   arrastrando, con los botones o con las flechas, y se cambia de mesa. Solo fotos del local: no inventa ninguna vista. Ver docs/VISTA-DESDE-LA-MESA.md
   RestaurantVistaMesa.abre({mesas:[{id,nombre,zona,plazas,pie,nota,rasgos,aviso,foto(noche)→url|Promise}],id,noche,hayNoche,desde,reserva(mesa)}) → {ir,cierra,state} */
(function(root){
  'use strict';
  if(root.RestaurantVistaMesa)return;
  const doc=root.document,I=root.RestaurantIdiomas,t=I.t,MQ=root.matchMedia('(prefers-reduced-motion: reduce)');
  I.add({'Vista desde {x}':'View from {x}','Girar a la izquierda':'Look left','Girar a la derecha':'Look right','Cerrar':'Close','Reservar esta mesa':'Book this table','Arrastra para mirar alrededor':'Drag to look around','Elige dónde te sientas':'Choose where you sit','De noche':'At night','La foto de esta mesa no ha llegado. Prueba con otra.':'The photo of this table did not load. Try another one.','Estás en {x}.':'You are at {x}.','Siéntate y mira':'Sit down and look','Sentarse en {x}':'Sit at {x}'});
  const h=(q,a={},...k)=>{const n=doc.createElement(q);for(const [c,v] of Object.entries(a)){if(v==null||v===false)continue;if(c.startsWith('on'))n.addEventListener(c.slice(2),v);else n.setAttribute(c,v===true?'':v)}n.append(...k.flat().filter(x=>x!=null&&x!==false&&x!==''));return n};
  const carga=u=>new Promise((ok,no)=>{if(!u)return no(new Error('sin foto'));const m=new root.Image();m.onload=()=>(m.decode?.()||Promise.resolve()).then(()=>ok(m),()=>ok(m));m.onerror=()=>no(new Error(u));m.src=u});
  let viva=null;
  function abre({mesas,id='',noche=false,hayNoche=false,desde=null,reserva=null}){
    viva?.cierra();if(!mesas?.length)return null;
    const S={i:Math.max(0,mesas.findIndex(m=>m.id===id)),noche,x:0,y:0,error:false,ocupada:false};let vez=0,cara=null,tx=0,ty=0,cuadro=0,dedo=null,luego=null;
    const giro=h('div',{class:'vm-giro'}),voz=h('p',{class:'vm-voz',role:'status'}),pista=h('p',{class:'vm-pista','aria-hidden':'true'},t('Arrastra para mirar alrededor'));
    const izq=h('button',{type:'button',class:'vm-b vm-izq','aria-label':t('Girar a la izquierda'),onclick:()=>mira(-.5,0)},'‹'),der=h('button',{type:'button',class:'vm-b vm-der','aria-label':t('Girar a la derecha'),onclick:()=>mira(.5,0)},'›');
    const escena=h('div',{class:'vm-escena'},giro,pista,izq,der),nombre=h('h2',{class:'vm-nombre',id:'vm-nombre',tabindex:'-1'}),zona=h('p',{class:'vm-zona'}),pie=h('p',{class:'vm-pie'}),aviso=h('p',{class:'vm-aviso'});
    const cerrar=h('button',{type:'button',class:'vm-b vm-x','aria-label':t('Cerrar'),onclick:()=>cierra()},'×'),luz=hayNoche?h('button',{type:'button',class:'vm-luz',role:'switch','aria-checked':String(noche),onclick:()=>{S.noche=!S.noche;luz.setAttribute('aria-checked',String(S.noche));ir(S.i,{foco:false,misma:true});minis()}},t('De noche')):null;
    const ok=reserva?h('button',{type:'button',class:'vm-ok',onclick:()=>{const m=mesas[S.i];luego=()=>reserva(m,desde);D.close()}},t('Reservar esta mesa')):null,tira=h('ul',{class:'vm-tira','aria-label':t('Elige dónde te sientas')});
    const D=h('dialog',{class:'vm','aria-labelledby':'vm-nombre'},escena,h('div',{class:'vm-abajo'},h('div',{class:'vm-papel'},zona,nombre,pie,aviso,ok),mesas.length>1&&h('div',{class:'vm-otras'},h('p',{},t('Elige dónde te sientas')),tira)),h('div',{class:'vm-arriba'},luz,cerrar),voz);
    /* la cabeza gira: la foto es más ancha que la pantalla, y va detrás del dedo con un poco de peso */
    const tope=()=>{if(!cara)return [0,0];return [Math.max(0,(cara.offsetWidth-escena.clientWidth)/2),Math.max(0,(cara.offsetHeight-escena.clientHeight)/2)]};
    const coloca=()=>{const [a,b]=tope();giro.style.transform=`translate(${-S.x*a}px,${-S.y*b}px)`;izq.disabled=tx<=-.999||!a;der.disabled=tx>=.999||!a};
    const paso=()=>{cuadro=0;const q=MQ.matches?1:.16;S.x+=(tx-S.x)*q;S.y+=(ty-S.y)*q;if(Math.abs(tx-S.x)+Math.abs(ty-S.y)<.002){S.x=tx;S.y=ty}else cuadro=root.requestAnimationFrame(paso);coloca()};
    const c=v=>Math.max(-1,Math.min(1,v)),mira=(x,y)=>{const f=doc.activeElement;tx=c(tx+x);ty=c(ty+y);pista.classList.add('ya');if(!cuadro)cuadro=root.requestAnimationFrame(paso);coloca();if(f?.disabled)(f===izq?der:izq).focus({preventScroll:true})};
    const talla=()=>{if(!cara?.naturalWidth)return;const W=escena.clientWidth,H=escena.clientHeight,r=cara.naturalWidth/cara.naturalHeight,w=Math.max(W*1.3,H*1.06*r);cara.style.width=w+'px';cara.style.height=w/r+'px';coloca()};
    escena.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;dedo={id:e.pointerId,x:e.clientX,y:e.clientY};escena.setPointerCapture?.(e.pointerId);escena.classList.add('coge')});
    escena.addEventListener('pointermove',e=>{if(dedo?.id!==e.pointerId)return;const [a,b]=tope();mira(a?(dedo.x-e.clientX)/a:0,b?(dedo.y-e.clientY)/b:0);dedo.x=e.clientX;dedo.y=e.clientY});
    for(const k of ['pointerup','pointercancel'])escena.addEventListener(k,()=>{dedo=null;escena.classList.remove('coge')});
    D.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[e.key];if(k){e.preventDefault();mira(...k)}});
    async function ir(i,{foco=true,misma=false}={}){
      const mio=++vez,m=mesas[i];S.i=i;S.ocupada=true;S.error=false;D.setAttribute('aria-busy','true');textos();
      const n=await Promise.resolve(m.foto(S.noche)).then(carga).catch(()=>null);if(mio!==vez||!D.isConnected)return;S.ocupada=false;D.setAttribute('aria-busy','false');
      const vieja=cara;if(!misma){tx=ty=S.x=S.y=0}
      if(n){n.className='vm-foto'+(vieja?'':' sienta');n.alt=m.pie||t('Vista desde {x}',{x:m.nombre});n.draggable=false;cara=n;giro.append(n);talla();if(vieja&&!MQ.matches&&n.animate){await n.animate([{opacity:0},{opacity:1}],{duration:420}).finished.catch(()=>{})}}else{cara=null;S.error=true;coloca()}
      for(const x of [...giro.children])if(x!==cara)x.remove();if(mio!==vez)return;
      voz.textContent=S.error?t('La foto de esta mesa no ha llegado. Prueba con otra.'):misma?'':t('Estás en {x}.',{x:m.nombre});voz.classList.toggle('mal',S.error);if(foco&&!D.contains(doc.activeElement))nombre.focus({preventScroll:true});
    }
    function textos(){const m=mesas[S.i];nombre.textContent=m.nombre;zona.textContent=[m.zona,m.plazas].filter(Boolean).join(' · ');pie.textContent=[(m.nota||m.pie||'').replace(/\.$/,''),...(m.rasgos||[])].filter(Boolean).join(' · ');pie.hidden=!pie.textContent;aviso.textContent=m.aviso||'';aviso.hidden=!m.aviso;for(const [k,b] of [...tira.querySelectorAll('button')].entries()){b.setAttribute('aria-pressed',String(k===S.i));if(k===S.i)tira.scrollTo?.({left:b.offsetLeft-tira.clientWidth/2+b.offsetWidth/2,behavior:MQ.matches?'instant':'smooth'})}}
    const minis=()=>mesas.forEach((m,k)=>Promise.resolve(m.foto(S.noche)).then(u=>{const g=tira.children[k]?.querySelector('img');if(g&&u)g.src=u}).catch(()=>{}));
    tira.append(...mesas.map((m,k)=>h('li',{},h('button',{type:'button','data-mesa':m.id,'aria-label':t('Sentarse en {x}',{x:m.nombre}),onclick:()=>ir(k,{foco:false})},h('img',{alt:'',draggable:'false',decoding:'async',onerror:e=>{if(!/^data:/.test(e.target.src))e.target.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}}),h('span',{},m.nombre)))));
    const cierra=()=>{if(D.open)D.close()},ro=new root.ResizeObserver(()=>{root.cancelAnimationFrame(ro.f);ro.f=root.requestAnimationFrame(talla)});
    /* Safari no da el foco a un botón al pulsarlo con el ratón: se lo damos, o al llegar al borde se pierde el sitio */
    D.addEventListener('click',e=>e.target.closest?.('button')?.focus({preventScroll:true}),true);
    D.addEventListener('close',()=>{vez++;ro.disconnect();root.cancelAnimationFrame(cuadro);D.remove();doc.documentElement.classList.remove('vm-abierta');if(viva===yo)viva=null;if(desde?.isConnected)desde.focus({preventScroll:true});luego?.()});
    doc.body.append(D);doc.documentElement.classList.add('vm-abierta');D.showModal();nombre.focus({preventScroll:true});ro.observe(escena);minis();ir(S.i);
    const yo={ir:k=>ir(mesas.findIndex(m=>m.id===k)),cierra,state:()=>({mesa:mesas[S.i].id,x:tx,y:ty,noche:S.noche,error:S.error,ocupada:S.ocupada})};viva=yo;return yo;
  }
  root.RestaurantVistaMesa=Object.freeze({abre,cierra:()=>viva?.cierra(),state:()=>viva?.state()||null});
})(window);
