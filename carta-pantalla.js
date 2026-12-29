/* La carta a pantalla completa (29/12/2026) · un plato por pantalla, con su clip, y se pide ahí mismo.
   · Los platos van en una lista con desplazamiento propio y parada en cada uno: con el dedo lo hace el navegador; la rueda la mide paso-a-paso.js.
     Solo se mueve cuando la carta llena la pantalla. En el primer y en el último plato la página sigue su camino.
   · El clip se ve una vez y se queda en el plato terminado. Si no llega a tiempo, si hay ahorro de datos o se pidió sin movimiento, se ve la foto.
   · Solo se bajan el clip del plato que se mira y el del siguiente.
   render({modelo,tono,acento,clip(d),opciones(d),anadir(d,o),reserva,arriba,hash}) → {node,ir,paso,refresca,state,destroy}
   El modelo es el de la Carta Viva (CartaPop.model): no inventa precios ni alérgenos. Ver docs/CARTA-A-PANTALLA-COMPLETA.md */
(function(root){
  'use strict';
  if(root.RestaurantCartaPantalla)return;
  const doc=root.document,I=root.RestaurantIdiomas,t=I.t;
  I.add({'La carta, plato a plato':'The menu, dish by dish','Familias':'Sections','Toda la carta':'Full menu','Cerrar':'Close','Plato anterior':'Previous dish','Plato siguiente':'Next dish','Plato {n} de {m}: {x}':'Dish {n} of {m}: {x}','Alérgenos':'Allergens','pregunta en sala antes de pedir':'please ask our staff before ordering','Imagen orientativa':'Reference image','Agotado':'Sold out','Quedan {n}':'{n} left',
    'Elige':'Choose','Añade algo más':'Add extras','Añade algo más ({n})':'Add extras ({n})','Cantidad':'Quantity','Uno menos':'One less','Uno más':'One more','Añadir':'Add','Añadido: {n} × {x}':'Added: {n} × {x}','Reservar mesa':'Book a table','Compartir este plato':'Share this dish','Enlace copiado':'Link copied','Ver cómo se hace':'Watch it being made','Ver otra vez':'Watch again','Pausa':'Pause','Seguir':'Resume'});
  const el=(q,c,x)=>{const n=doc.createElement(q);if(c)n.className=c;if(x!=null)n.textContent=x;return n},boton=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',f);return b};
  /* ── color: cada familia, el suyo; o el de la marca, oscuro o claro. La tinta se elige por contraste ── */
  const FAMILIAS=['#9c2317','#e6a817','#1d4a3a','#17405a','#e9dfcc','#472340'],NOCHE='#15120f',CLARO='#f2efe8',TONOS={familia:'Un color por familia',marca:'El color de tu marca',noche:'Oscuro',claro:'Claro'};
  const luz=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},contra=(a,b)=>{const x=luz(a),y=luz(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},tinta=f=>contra(f,'#fff8ec')>=contra(f,'#1b120a')?'#fff8ec':'#1b120a';
  /* un color de marca a medio camino no deja leer ni con tinta clara ni con oscura: se oscurece lo justo */
  const legible=h=>{for(let k=0;k<12&&contra(h,tinta(h))<4.6;k++)h='#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.94).toString(16).padStart(2,'0')).join('');return h};
  const fondo=(tono,acento,i)=>tono==='noche'?NOCHE:tono==='claro'?CLARO:tono==='marca'&&/^#[0-9a-f]{6}$/i.test(acento||'')?legible(acento):FAMILIAS[i%FAMILIAS.length];
  let serie=0;
  function render(o){
    const M=o.modelo,yo=++serie,platos=M.flat,N=platos.length,ac=new root.AbortController(),sig={signal:ac.signal},quieto=()=>o.quieto===true||root.matchMedia('(prefers-reduced-motion: reduce)').matches,ahorra=()=>root.navigator.connection?.saveData===true;
    const node=el('section','cpt');node.id=o.id||'carta-pantalla';node.setAttribute('aria-label',t('La carta, plato a plato'));node.style.setProperty('--cpt-arriba',(o.arriba||0)+'px');
    const barra=el('div','cpt-barra'),fam=el('div','cpt-familias'),raya=el('i','cpt-raya'),rollo=el('div','cpt-rollo'),dicho=el('p','cpt-solo-voz'),lista=el('dialog','cpt-lista');fam.setAttribute('role','tablist');fam.setAttribute('aria-label',t('Familias'));raya.setAttribute('aria-hidden','true');dicho.setAttribute('role','status');rollo.tabIndex=0;rollo.setAttribute('role','group');rollo.setAttribute('aria-label',t('La carta, plato a plato'));
    let actual=-1,destino=-1,asienta=0,alineada=false,muerto=false,movido=false,tocando=false,intentos=0;
    const S=[],tabs=[];
    /* ── el clip de un plato ── */
    function prepara(i){
      const s=S[i];if(!s)return;if(s.img&&!s.img.src&&s.d.image)s.img.src=s.d.image;
      if(!s.clip||s.video||s.roto||s.hecho||quieto()||ahorra())return;monta(s);
    }
    function monta(s){
      if(s.video||s.roto)return s.listo;const v=s.video=el('video','cpt-clip');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.preload='auto';v.disableRemotePlayback=true;
      s.listo=new Promise(ok=>{const si=()=>ok(true),no=()=>{s.roto=true;ok(false);mando(s)/* el fallo puede llegar cuando ya nadie lo espera: el botón se quita igual */};v.addEventListener('canplay',si,{once:true});v.addEventListener('error',no,{once:true});
        Promise.resolve(s.clip).then(c=>{const l=[].concat(c||[]).filter(Boolean);if(!l.length)return no();if(l.length===1)v.src=l[0];else{for(const u of l){const q=el('source');q.src=u;q.type=/\.webm(\?|$)/.test(u)?'video/webm':'video/mp4';v.append(q)}v.lastChild.addEventListener('error',no,{once:true})}v.load()},no)});
      v.addEventListener('ended',()=>{s.hecho=true;s.nodo.dataset.hecho='1';mando(s)});for(const e of ['play','playing','pause','seeked'])v.addEventListener(e,()=>mando(s));s.media.append(v);return s.listo;
    }
    function suelta(s){if(!s.video)return;const v=s.video;s.video=null;s.listo=null;v.pause();v.querySelectorAll('source').forEach(x=>x.remove());v.removeAttribute('src');v.load();v.remove();s.hecho=true;delete s.nodo.dataset.clip;mando(s)}
    function mando(s){if(!s.ver)return;const v=s.video,va=v&&!v.paused&&!v.ended;s.ver.hidden=!s.clip||s.roto;s.ver.textContent=t(va?'Pausa':v&&s.nodo.dataset.clip&&!v.ended&&v.currentTime>0?'Seguir':s.visto?'Ver otra vez':'Ver cómo se hace')}
    async function toca(s,pedido){
      const yaEsta=monta(s);if(!yaEsta){mando(s);return}
      /* si no llega en 1,2 s la foto se queda: cambiarla tarde sería un tirón. Quien lo pide con el botón, espera */
      const bien=await Promise.race([yaEsta,new Promise(r=>root.setTimeout(r,pedido?9000:1200,false))]);if(!bien&&pedido){s.roto=true;suelta(s);return}if(muerto||!s.video)return mando(s);
      if(!bien||S[actual]!==s){if(!bien&&!s.video?.readyState)s.hecho=!pedido;mando(s);return}
      try{if(pedido&&s.video.ended)s.video.currentTime=0;await s.video.play();s.visto=true;s.nodo.dataset.clip='1'}catch{s.hecho=true}mando(s);
    }
    function llega(i){
      const s=S[i];if(!s)return;s.nodo.dataset.llega='1';if(s.clip&&!s.hecho&&!quieto()&&!ahorra())toca(s);
      prepara(i);prepara(i+1);S.forEach((x,j)=>{if(x.img&&!x.img.src&&Math.abs(j-i)<=2&&x.d.image)x.img.src=x.d.image;if(j!==i)x.video?.pause();if(x.video&&Math.abs(j-i)>1)suelta(x)});
    }
    /* ── lo que se pide ── */
    function compra(s){
      const d=s.d,c=s.compra,q=o.opciones?.(d)||{},f=q.formato||(n=>I.number(n,2)+' €');const antes=s.sel||{n:1,v:'',x:[]},vs=q.variantes||[],xs=q.extras||[];
      s.sel={n:Math.max(1,Math.min(antes.n,q.quedan??99)),v:vs.some(v=>v.id===antes.v)?antes.v:vs[0]?.id||'',x:antes.x.filter(x=>xs.some(y=>y.id===x))};
      const foco=c.contains(doc.activeElement)?doc.activeElement.dataset.cpt:'',abierto=c.querySelector('details')?.open;c.replaceChildren();
      s.precio.textContent=vs.length?f(vs.find(v=>v.id===s.sel.v).price):d.price;
      if(d.sold||q.motivo==='unavailable'||q.quedan===0){c.append(el('p','cpt-agotado',t('Agotado')))}
      else if(q.pedible){
        const uno=()=>(vs.length?vs.find(v=>v.id===s.sel.v).price:q.base)+xs.filter(x=>s.sel.x.includes(x.id)).reduce((a,x)=>a+x.price,0),pon=el('button','cpt-anadir');pon.type='button';pon.dataset.cpt='anadir';const pinta=()=>{pon.replaceChildren(el('span','',o.palabra||t('Añadir')),el('span','cpt-total',f(uno()*s.sel.n)));cuenta.textContent=s.sel.n;menos.disabled=s.sel.n<=1;mas.disabled=s.sel.n>=(q.quedan??20)};
        if(vs.length){const g=el('fieldset','cpt-variantes');g.append(el('legend','',q.rotulo||t('Elige')));for(const v of vs){const l=el('label'),r=el('input');r.type='radio';r.name=`cpt${yo}-${s.i}`;r.value=v.id;r.checked=v.id===s.sel.v;r.dataset.cpt='v-'+v.id;r.addEventListener('change',()=>{s.sel.v=v.id;s.precio.textContent=f(v.price);pinta()});l.append(r,el('span','',v.label));if(vs.some(x=>x.price!==v.price))l.append(el('small','',f(v.price)));g.append(l)}c.append(g)}
        if(xs.length){const D=el('details','cpt-extras'),h=el('summary'),L=el('div','cpt-extras-lista'),di=()=>{h.textContent=s.sel.x.length?t('Añade algo más ({n})',{n:s.sel.x.length}):t('Añade algo más')};h.dataset.cpt='extras';D.open=!!abierto;di();for(const x of xs){const l=el('label'),r=el('input');r.type='checkbox';r.checked=s.sel.x.includes(x.id);r.dataset.cpt='x-'+x.id;r.addEventListener('change',()=>{s.sel.x=r.checked?[...s.sel.x,x.id]:s.sel.x.filter(k=>k!==x.id);di();pinta()});l.append(r,el('span','',x.label),el('small','',x.price?'+ '+f(x.price):''));L.append(l)}D.append(h,L);c.append(D)}
        const fila=el('div','cpt-fila'),paso=el('div','cpt-cantidad'),cuenta=el('output','',''),menos=boton('','−',()=>{s.sel.n--;pinta()}),mas=boton('','+',()=>{s.sel.n++;pinta()});paso.setAttribute('role','group');paso.setAttribute('aria-label',t('Cantidad'));menos.setAttribute('aria-label',t('Uno menos'));mas.setAttribute('aria-label',t('Uno más'));menos.dataset.cpt='menos';mas.dataset.cpt='mas';paso.append(menos,cuenta,mas);
        pon.addEventListener('click',()=>{const n=s.sel.n;if(o.anadir?.(d,{qty:n,variant:s.sel.v,extras:[...s.sel.x],from:s.img||s.nodo})!==false){dicho.textContent='';dicho.textContent=t('Añadido: {n} × {x}',{n,x:d.name});s.sel={n:1,v:s.sel.v,x:[]};compra(s);const b=c.querySelector('.cpt-anadir');if(b){b.dataset.ya='1';root.setTimeout(()=>{delete b.dataset.ya},900)}}});
        fila.append(paso,pon);c.append(fila);if(q.quedan<=5)c.append(el('p','cpt-quedan',t('Quedan {n}',{n:q.quedan})));pinta();
      }else if(o.reserva)c.append(boton('cpt-reserva',t('Reservar mesa'),o.reserva));
      if(foco)c.querySelector(`[data-cpt="${CSS.escape(foco)}"]`)?.focus({preventScroll:true});
    }
    async function comparte(s){const u=new URL(root.location.href);u.hash=ancla(s.d);const data={title:s.d.name,url:u.href};try{if(root.navigator.share&&root.matchMedia('(pointer: coarse)').matches)await root.navigator.share(data);else{await root.navigator.clipboard.writeText(u.href);s.comparte.textContent=t('Enlace copiado');dicho.textContent=t('Enlace copiado');root.setTimeout(()=>{s.comparte.textContent=t('Compartir este plato')},2200)}}catch{}}
    const ancla=d=>'plato-'+(root.CartaPop?.slug?.(d.id)||d.id);
    /* ── un plato ── */
    M.cats.forEach((c,ci)=>{
      const color=fondo(o.tono||'familia',o.acento,ci),tab=boton('',c.name,()=>ir(S.findIndex(s=>s.cat===ci)));tab.setAttribute('role','tab');tab.id=`cpt${yo}-t${ci}`;tab.setAttribute('aria-controls',`cpt${yo}-p${ci}`);tabs.push(tab);fam.append(tab);
      const panel=el('div','cpt-familia');panel.id=`cpt${yo}-p${ci}`;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);
      for(const d of c.dishes){
        const i=S.length,a=el('article','cpt-plato'),media=el('div','cpt-media'),tx=el('div','cpt-texto'),h=el('h3','',d.name),precio=el('p','cpt-precio',d.price),s={d,i,cat:ci,color,tinta:tinta(color),nodo:a,media,precio,compra:el('div','cpt-compra'),clip:o.clip?.(d)||null};
        a.dataset.id=d.id;a.style.setProperty('--cpt-fondo',color);a.style.setProperty('--cpt-tinta',s.tinta);h.id=`cpt${yo}-h${i}`;a.setAttribute('aria-labelledby',h.id);
        if(d.name.length>26)a.dataset.largo='1';
        if(d.image&&!d.textOnly){const m=s.img=el('img','cpt-foto');m.alt='';m.decoding='async';m.addEventListener('load',()=>{a.dataset.foto=recorte(m)?'recorte':'plena'});m.addEventListener('error',()=>{s.img=null;m.remove();if(!s.clip)a.dataset.foto='no'});media.append(m)}else if(!s.clip)a.dataset.foto='no';
        const al=el('p','cpt-alergenos');al.append(el('b','',t('Alérgenos')+': '),d.allergens||t('pregunta en sala antes de pedir'));
        tx.append(h);if(d.desc)tx.append(el('p','cpt-desc',d.desc));tx.append(precio,al,s.compra);
        const pie=el('div','cpt-pie');if(s.clip){s.ver=boton('cpt-ver','',()=>{const v=s.video;if(v&&!v.paused&&!v.ended)v.pause();else toca(s,true)});pie.append(s.ver)}s.comparte=boton('cpt-comparte',t('Compartir este plato'),()=>comparte(s));pie.append(s.comparte);tx.append(pie);
        if(d.kind!=='local'&&(s.img||s.clip))media.append(el('small','cpt-orientativa',t('Imagen orientativa')));
        a.append(media,tx);panel.append(a);S.push(s);compra(s);mando(s);
      }
      rollo.append(panel);
    });
    /* ¿la foto viene recortada, sin fondo? Se mira en las esquinas; una de otro sitio no deja mirar y se trata como foto entera */
    function recorte(m){try{const c=doc.createElement('canvas');c.width=c.height=12;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,12,12);const p=x.getImageData(0,0,12,12).data;return [0,11,132,143].filter(k=>p[k*4+3]<40).length>=3}catch{return false}}
    fam.append(raya);
    const cuenta=boton('cpt-cuenta','',()=>{lista.showModal();lista.querySelector('[aria-current]')?.focus()}),mandos=el('div','cpt-mandos'),sube=boton('','↑',()=>paso(-1)),baja=boton('','↓',()=>paso(1));sube.setAttribute('aria-label',t('Plato anterior'));baja.setAttribute('aria-label',t('Plato siguiente'));mandos.append(sube,baja);
    barra.append(fam,cuenta);
    const cab=el('div','cpt-lista-cab');cab.append(el('h3','',t('Toda la carta')),boton('',t('Cerrar'),()=>lista.close()));lista.append(cab);lista.setAttribute('aria-label',t('Toda la carta'));
    M.cats.forEach((c,ci)=>{const u=el('ul');for(const s of S.filter(s=>s.cat===ci)){const b=boton('','',()=>{lista.close();ir(s.i,false);s.nodo.querySelector('button,input')?.focus({preventScroll:true})});b.append(el('span','',s.d.name),el('span','',s.d.price));s.fila=b;const li=el('li');li.append(b);u.append(li)}lista.append(el('h4','',c.name),u)});
    lista.addEventListener('click',e=>{if(e.target===lista)lista.close()});
    node.append(barra,rollo,mandos,dicho,lista);
    /* ── moverse ── */
    const alto=()=>rollo.clientHeight||1;
    function ir(i,suave=true){if(!N)return;i=Math.max(0,Math.min(N-1,i));destino=i;prepara(i);rollo.scrollTo({top:S[i].nodo.offsetTop,behavior:suave&&!quieto()?'smooth':'instant'});root.clearTimeout(asienta);asienta=root.setTimeout(quietoYa,900)/* si ya estaba allí no hay aviso de movimiento: se comprueba igual */;if(!alineada&&node.isConnected)alinea(suave)}
    function paso(d){const i=(destino>=0?destino:actual)+d;if(i<0||i>=N)return false;P.marca();ir(i);return true}
    const P=root.RestaurantPasoAPaso.crea({pausa:o.pausa||1100,paso:d=>ir((destino>=0?destino:actual)+d),puede:d=>{const i=(destino>=0?destino:actual)+d;return i>=0&&i<N}});
    function pon(i){
      if(i===actual||!S[i])return;const s=S[i],prev=S[actual];actual=i;node.style.setProperty('--cpt-fondo',s.color);node.style.setProperty('--cpt-tinta',s.tinta);cuenta.textContent=`${i+1} / ${N}`;cuenta.setAttribute('aria-label',`${t('Plato {n} de {m}: {x}',{n:i+1,m:N,x:s.d.name})}. ${t('Toda la carta')}`);sube.disabled=i===0;baja.disabled=i===N-1;prev?.fila.removeAttribute('aria-current');s.fila.setAttribute('aria-current','true');
      tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===s.cat?'true':'false');b.tabIndex=k===s.cat?0:-1});marcaRaya();if(prev)movido=true;if(alineada||visible())llega(i);
    }
    function marcaRaya(){const b=tabs[S[actual]?.cat];if(!b)return;raya.style.width=b.offsetWidth+'px';raya.style.transform=`translateX(${b.offsetLeft}px)`;fam.scrollTo({left:b.offsetLeft-(fam.clientWidth-b.offsetWidth)/2,behavior:quieto()||!movido?'instant':'smooth'})}
    const visible=()=>{const r=node.getBoundingClientRect();return r.top<root.innerHeight*.5&&r.bottom>root.innerHeight*.5};
    /* parado: si el navegador lo ha dejado a medias (un dedo que se levanta despacio), se encaja el plato más cercano */
    function quietoYa(){if(tocando){asienta=root.setTimeout(quietoYa,170);return}/* si iba camino de un plato y se ha atascado (un ordenador cargado tarda en pintar), sigue hacia él; no vuelve atrás */
      const meta=destino>=0?destino:actual;if(muerto||!N||meta<0)return;if(Math.abs(rollo.scrollTop-S[meta].nodo.offsetTop)>2&&intentos++<6){ir(meta);return}intentos=0;destino=-1;if(!alineada||!movido)return;if(o.hash!==false){const h='#'+ancla(S[actual].d);if(root.location.hash!==h)root.history.replaceState(root.history.state,'',h)}dicho.textContent=t('Plato {n} de {m}: {x}',{n:actual+1,m:N,x:S[actual].d.name})}
    /* al girar el móvil el navegador recorta el desplazamiento y avisa antes de decir que ha cambiado la altura: se vuelve al plato que se miraba */
    let altura=0;function recoloca(){if(muerto||actual<0)return;const era=alineada,i=destino>=0?destino:actual;altura=alto();rollo.scrollTo({top:S[i].nodo.offsetTop,behavior:'instant'});marcaRaya();if(era)alinea(false);coloca()}
    rollo.addEventListener('scroll',()=>{if(altura&&alto()!==altura)return recoloca();const y=rollo.scrollTop,h=alto();pon(Math.max(0,Math.min(N-1,Math.round(y/h))));root.clearTimeout(asienta);asienta=root.setTimeout(quietoYa,170)},{passive:true,...sig});
    /* la lista solo se mueve cuando la carta llena la pantalla: a medias, manda la página */
    let techo=0,mira=0;const top=()=>node.getBoundingClientRect().top;
    function alinea(suave=true){root.scrollTo({top:root.scrollY+top(),behavior:suave&&!quieto()?'smooth':'instant'})}
    function coloca(){if(altura&&alto()!==altura)return recoloca();const y=top(),a=Math.abs(y)<=3;if(a!==alineada){alineada=a;node.toggleAttribute('data-alineada',a);if(a)llega(actual)}else if(!a&&visible()&&!S[actual]?.nodo.dataset.llega)llega(actual);
      const acerca=Math.abs(y)<Math.abs(techo);techo=y;root.clearTimeout(mira);if(!a&&acerca&&Math.abs(y)<root.innerHeight*.22)mira=root.setTimeout(()=>{if(!tocando&&!muerto&&!lista.open)alinea()},150)}
    root.addEventListener('touchstart',()=>{tocando=true;destino=-1},{passive:true,...sig});for(const e of ['touchend','touchcancel'])root.addEventListener(e,x=>{tocando=x.touches.length>0;coloca()},{passive:true,...sig});
    root.addEventListener('scroll',coloca,{passive:true,...sig});
    node.addEventListener('wheel',e=>{
      if(e.ctrlKey||lista.open||e.target.closest?.('.cpt-extras-lista')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
      const dy=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?alto():1);if(!dy)return;
      if(!alineada){const y=top();if(y*dy>0&&Math.abs(y)<root.innerHeight*.5){e.preventDefault();P.marca();alinea()}return}
      if(P.rueda(dy))e.preventDefault();
    },{passive:false,...sig});
    rollo.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return;const k=e.key,b=e.target.closest('button,summary,a');
      const d=k==='ArrowDown'||k==='PageDown'||k===' '&&!b&&!e.shiftKey?1:k==='ArrowUp'||k==='PageUp'||k===' '&&!b&&e.shiftKey?-1:0;
      if(d){if(e.repeat&&P.ocupado()){e.preventDefault();return}if(paso(d))e.preventDefault()}else if(k==='Home'||k==='End'){e.preventDefault();ir(k==='Home'?0:N-1)}
    },sig);
    fam.addEventListener('keydown',e=>{const i=tabs.indexOf(doc.activeElement);if(i<0)return;const j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(j==null)return;e.preventDefault();const b=tabs[(j+tabs.length)%tabs.length];b.focus({preventScroll:true});b.click()},sig);
    doc.addEventListener('visibilitychange',()=>{const v=S[actual]?.video;if(doc.hidden)v?.pause();else if(alineada&&v&&!v.ended&&S[actual].nodo.dataset.clip)v.play().catch(()=>{})},sig);
    const ro=new root.ResizeObserver(recoloca);ro.observe(rollo);
    function deLaDireccion(){const h=decodeURIComponent(root.location.hash.slice(1)),i=h?S.findIndex(s=>ancla(s.d)===h):-1;if(i<0)return false;ir(i,false);alinea(false);return true}
    if(o.hash!==false)root.addEventListener('hashchange',deLaDireccion,sig);
    if(N)pon(0);
    return {node,ir,paso,refresca:()=>S.forEach(compra),abre:()=>{if(!(o.hash!==false&&deLaDireccion()))coloca();marcaRaya()},
      state:()=>({i:actual,n:N,id:S[actual]?.d.id,alineada,destino,clips:S.filter(s=>s.video).map(s=>s.d.id),plato:S[actual]&&{clip:!!S[actual].nodo.dataset.clip,hecho:!!S[actual].hecho,roto:!!S[actual].roto,foto:S[actual].nodo.dataset.foto||'',sel:{...S[actual].sel}}}),
      destroy(){muerto=true;ac.abort();ro.disconnect();P.para();root.clearTimeout(asienta);root.clearTimeout(mira);S.forEach(suelta);if(lista.open)lista.close();node.remove()}};
  }
  root.RestaurantCartaPantalla=Object.freeze({render,TONOS,FAMILIAS,contra,tinta,fondo});
})(window);
