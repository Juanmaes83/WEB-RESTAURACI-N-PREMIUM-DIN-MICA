/* La casa abierta (29/12/2026) · el local visto desde arriba, sin techo. Se pulsa una sala y la cámara baja hasta ella; desde allí se reserva esa sala.
   Pinta lo que le den: con recorridos en vídeo (la casa de ejemplo) o solo con las fotos del local (se acerca al punto y funde con la foto de la sala).
   RestaurantCasaAbierta.render({casa,salas,textos,quieto,reserva,grupos,visita,ejemplo,barras}) → {node,ir,casa,state,destroy}
     casa:  {ancho,alto,vista(estado)→url, mandos:[{id,on,si,no}], camino(de,a,estado)→[url…]|null}      · estado: {noche,…mandos}
     barras: ()→[px que tapa la web por arriba, por abajo]
     salas: [{id,nombre,texto,aforo,x,y (0-1),zona:[[x,y]…]|null, foto(estado)→url, reservable,grupos,visita}]
   Sin movimiento, con ahorro de datos o si un vídeo no llega, funde. Siempre hay lista, teclado y salida. Ver docs/LA-CASA-ABIERTA.md */
(function(root){
  'use strict';
  if(root.RestaurantCasaAbierta)return;
  const doc=root.document,I=root.RestaurantIdiomas,t=I.t,NS='http://www.w3.org/2000/svg';
  I.add({'Pasa y mira':'Come in and look','Pulsa una sala para entrar.':'Tap a room to step inside.','El local, visto desde arriba':'The restaurant, seen from above','Salas del local':'Rooms','Ver la casa entera':'See the whole place','Sala anterior':'Previous room','Sala siguiente':'Next room','Reservar en {x}':'Book {x}','Reservar mesa':'Book a table','Siéntate y mira':'Sit down and look','Menús para grupos':'Group menus','Seguir la visita aquí':'Continue the visit here',
    'Hasta {n} personas':'Up to {n} people','{n} sitios':'{n} seats','Las salas, una a una':'The rooms, one by one','Entrar':'Step in','Entrar en {x}':'Step into {x}','De noche':'At night','De día':'By day','Estás en {x}.':'You are in {x}.','Estás viendo la casa entera.':'You are seeing the whole place.','La foto de esta sala no ha llegado. El resto funciona.':'The photo of this room did not load. Everything else works.','Local de ejemplo: no es un restaurante real.':'Example place: not a real restaurant.','Arrastra para mirar a los lados.':'Drag to look around.'});
  const el=(q,c,x)=>{const n=doc.createElement(q);if(c)n.className=c;if(x!=null)n.textContent=x;return n},boton=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',f);return b};
  const espera=ms=>new Promise(r=>root.setTimeout(r,ms)),MQ=root.matchMedia('(prefers-reduced-motion: reduce)');
  function render({casa,salas,textos={},quieto=false,reserva,grupos,visita,sienta,ejemplo=false,barras=()=>[0,0]}){
    const node=el('section','cas'),N=salas.length,S={i:-1,noche:false,ocupada:false,viaje:'',error:false};for(const m of casa.mandos||[])S[m.id]=m.on!==false;
    let vez=0,vivo=true,video=null;const calma=()=>quieto||MQ.matches,ahorro=()=>!!root.navigator.connection?.saveData,listo=new Map();
    const id='cas-'+Math.random().toString(36).slice(2,7),titulo=el('h2','cas-titulo',textos.titulo||t('Pasa y mira'));titulo.id=id;node.setAttribute('aria-labelledby',id);
    const cab=el('header','cas-cab');cab.append(titulo,el('p','',textos.texto||t('Pulsa una sala para entrar.')));
    /* escenario: un lienzo con la proporción de la imagen; en el móvil es más ancho que la pantalla y se arrastra */
    const marco=el('div','cas-marco'),lienzo=el('div','cas-lienzo'),dentro=el('div','cas-dentro');marco.append(lienzo);lienzo.append(dentro);lienzo.style.aspectRatio=`${casa.ancho}/${casa.alto}`;node.style.setProperty('--cas-forma',casa.ancho/casa.alto);
    const capa=c=>{const m=el('img','cas-capa '+c);m.alt='';m.decoding='async';m.draggable=false;m.width=casa.ancho;m.height=casa.alto;return m};let base=capa('cas-base'),foto=null;dentro.append(base);
    base.alt=textos.alt||t('El local, visto desde arriba');
    const luz=doc.createElementNS(NS,'svg');luz.setAttribute('class','cas-luz');luz.setAttribute('viewBox','0 0 1000 1000');luz.setAttribute('preserveAspectRatio','none');luz.setAttribute('aria-hidden','true');const foco=doc.createElementNS(NS,'path');foco.setAttribute('fill-rule','evenodd');luz.append(foco);dentro.append(luz);
    const pines=el('div','cas-pines');pines.setAttribute('role','group');pines.setAttribute('aria-label',t('Salas del local'));lienzo.append(pines);
    const ilumina=k=>{const z=k>=0&&salas[k].zona;luz.classList.toggle('is-on',!!z&&S.i<0);if(z)foco.setAttribute('d','M0 0H1000V1000H0Z M'+z.map(p=>p.map(v=>Math.round(v*1000)).join(' ')).join('L')+'Z')};
    const pin=salas.map((s,k)=>{const b=boton('cas-pin',s.nombre,()=>ir(k));b.style.left=s.x*100+'%';b.style.top=s.y*100+'%';b.dataset.sala=s.id;for(const e of ['pointerenter','focus'])b.addEventListener(e,()=>{ilumina(k);prepara(-1,k)});for(const e of ['pointerleave','blur'])b.addEventListener(e,()=>ilumina(-1));pines.append(b);return b});
    const voz=el('p','cas-voz');voz.setAttribute('role','status');
    /* debajo: los mandos de la casa o la ficha de la sala */
    const pie=el('div','cas-pie'),mandos=el('div','cas-mandos'),ficha=el('div','cas-ficha');ficha.hidden=true;
    const inter=(k,x)=>{const b=boton('cas-mando',x,()=>{S[k]=!S[k];pon()});b.setAttribute('role','switch');b.dataset.mando=k;return b},IN=[...(casa.noche?[inter('noche',t('De noche'))]:[]),...(casa.mandos||[]).map(m=>inter(m.id,m.nombre))];mandos.append(...IN);
    const nombre=el('h3','cas-nombre');nombre.tabIndex=-1;const dice=el('p','cas-dice'),aforo=el('p','cas-aforo'),acc=el('div','cas-acciones'),paso=el('div','cas-paso');
    const antes=boton('cas-ir','←',()=>ir((S.i-1+N)%N)),luego=boton('cas-ir','→',()=>ir((S.i+1)%N)),fuera=boton('cas-fuera',t('Ver la casa entera'),()=>volver());antes.setAttribute('aria-label',t('Sala anterior'));luego.setAttribute('aria-label',t('Sala siguiente'));paso.append(antes,luego,fuera);
    const datos=el('div','cas-datos');datos.append(nombre,dice,aforo);ficha.append(datos,acc,paso);pie.append(mandos,ficha);
    /* la lista: lo mismo, sin imágenes ni movimiento */
    const lista=el('div','cas-lista'),ul=el('ul');const h=el('h3','',t('Las salas, una a una'));lista.append(h,ul);
    const cuantos=s=>s.aforo?t(s.grupos?'Hasta {n} personas':'{n} sitios',{n:s.aforo}):'';
    for(const [k,s] of salas.entries()){const li=el('li'),x=el('div');x.append(el('strong','',s.nombre));if(s.texto)x.append(el('span','',s.texto));if(cuantos(s))x.append(el('small','',cuantos(s)));const a=el('div','cas-li-acc'),e=boton('cas-enlace',t('Entrar'),()=>{marco.scrollIntoView({block:'nearest',behavior:calma()?'instant':'smooth'});ir(k)});e.setAttribute('aria-label',t('Entrar en {x}',{x:s.nombre}));a.append(e);if(s.reservable&&reserva){const r=boton('cas-enlace',t('Reservar mesa'),()=>reserva(s,r));r.setAttribute('aria-label',t('Reservar en {x}',{x:s.nombre}));a.append(r)}li.append(x,a);ul.append(li)}
    if(ejemplo){const n=el('p','cas-ejemplo',t('Local de ejemplo: no es un restaurante real.'));marco.append(n)}
    node.append(cab,marco,voz,pie,lista);

    const carga=u=>listo.get(u)||listo.set(u,new Promise((ok,ko)=>{const m=new root.Image();m.onload=()=>(m.decode?.()||Promise.resolve()).then(()=>ok(u),()=>ok(u));m.onerror=()=>{listo.delete(u);ko(new Error(u))};m.src=u})).get(u);
    /* un vídeo por viaje. Si no está listo en 2,5 s, falla o el equipo no lo lee, se funde */
    function clip(us){const v=el('video','cas-capa cas-video');v.muted=true;v.playsInline=true;v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.dataset.de=us[0];for(const u of us){const q=el('source');q.src=u;q.type=/\.webm(\?|$)/.test(u)?'video/webm':'video/mp4';v.append(q)}
      v.lista=new Promise(ok=>{v.addEventListener('canplaythrough',()=>ok(true),{once:true});v.lastElementChild.addEventListener('error',()=>ok(false),{once:true});v.addEventListener('error',()=>ok(false),{once:true})});return v}
    let previo=null;const camino=(de,a)=>calma()||ahorro()?null:casa.camino?.(de<0?null:salas[de].id,a<0?null:salas[a].id,S)||null;
    function prepara(de,a){const s=salas[a];if(s)Promise.resolve(s.foto(S)).then(u=>u&&carga(u)).catch(()=>{});const us=camino(de,a);if(us&&previo?.dataset.de!==us[0]&&!S.ocupada){previo=clip(us);previo.load()}}
    const anima=(n,k,o)=>n.animate?n.animate(k,{fill:'both',easing:'cubic-bezier(.35,0,.2,1)',...o}).finished.catch(()=>{}):Promise.resolve();
    const centra=(x,suave)=>{const m=lienzo.offsetWidth-marco.clientWidth;if(m>1)marco.scrollTo({left:Math.max(0,Math.min(m,x*lienzo.offsetWidth-marco.clientWidth/2)),behavior:suave&&!calma()?'smooth':'instant'})};
    async function rueda(us,mio){
      const v=previo?.dataset.de===us[0]?previo:clip(us);previo=null;v.load?.();if(!await Promise.race([v.lista,espera(2500).then(()=>false)])||mio!==vez)return false;
      dentro.append(v);video=v;S.viaje='vídeo';try{await v.play()}catch{v.remove();return false}
      await new Promise(r=>{const f=()=>r();v.addEventListener('ended',f,{once:true});v.addEventListener('error',f,{once:true});root.setTimeout(f,(v.duration||3)*1000+1500);v.corta=f});return true;
    }
    async function hasta(k,{foco:F=true}={}){
      if(!vivo||k===S.i&&!S.ocupada)return;const mio=++vez,de=S.i,ultimo=salas[de]||salas[k];video?.corta?.();
      ilumina(-1);S.ocupada=true;S.error=false;S.viaje='fundido';node.dataset.en=k<0?'casa':salas[k].id;const us=camino(de,k);
      /* los recorridos se calcularon con el toldo abierto y el horno encendido: se entra así */
      if(k>=0)for(const m of casa.mandos||[])S[m.id]=m.on!==false;
      S.i=k;pinta();
      const url=await Promise.resolve(k<0?casa.vista(S):salas[k].foto(S)).then(u=>u?carga(u):Promise.reject(new Error('sin foto'))).catch(()=>{S.error=true;return ''});if(mio!==vez)return;
      const rodado=url&&us?await rueda(us,mio):false;if(mio!==vez)return;
      const n=k<0?base:capa('cas-foto'),vieja=foto,dur=calma()?0:rodado?160:520;
      if(k<0){if(url)base.src=url;base.style.opacity='';foto=null;if(!rodado&&vieja&&dur){await anima(vieja,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.06)'}],{duration:dur});if(mio!==vez){return}}vieja?.remove()}
      else{
        if(url){n.src=url;n.alt='';dentro.insertBefore(n,video&&video.isConnected?video:null);foto=n;
          if(rodado){centra(.5,true)}
          else if(dur){const o=`${ultimo.x*100}% ${ultimo.y*100}%`;if(de<0){base.style.transformOrigin=o;anima(base,[{transform:'none'},{transform:'scale(2.4)'}],{duration:760}).then(()=>base.getAnimations?.().forEach(a=>a.cancel()));n.style.opacity=0;await espera(300);if(mio!==vez){n.remove();return}}await anima(n,[{opacity:0},{opacity:1}],{duration:dur});n.style.opacity=''}}
        vieja&&vieja!==n&&vieja.remove();centra(.5,!rodado);
      }
      if(video){const v=video;video=null;await anima(v,[{opacity:1},{opacity:0}],{duration:dur});v.remove()}
      if(mio!==vez)return;
      /* si se ha pulsado deprisa quedan imágenes de los viajes cortados */
      for(const x of dentro.querySelectorAll('.cas-foto,.cas-video'))if(x!==foto)x.remove();
      S.ocupada=false;pinta();
      voz.textContent=S.error?t('La foto de esta sala no ha llegado. El resto funciona.'):k<0?t('Estás viendo la casa entera.'):t('Estás en {x}.',{x:salas[k].nombre});
      if(F){(k<0?pin[de]:nombre)?.focus({preventScroll:true});if(k<0&&salas[de])centra(salas[de].x,true)}
      /* en el móvil, la imagen y los botones de la sala tienen que verse a la vez */
      if(k>=0&&F&&root.innerWidth<900){const [ar,ab]=barras(),m=marco.getBoundingClientRect().top;if(m<ar||(acc.firstChild?acc:paso).getBoundingClientRect().bottom>root.innerHeight-ab-8)root.scrollBy({top:m-ar,behavior:calma()?'instant':'smooth'})}
      if(k>=0)prepara(k,(k+1)%N);
    }
    const ir=(k,o)=>hasta(k,o),volver=o=>hasta(-1,o);
    function pinta(){
      const s=salas[S.i];node.classList.toggle('is-sala',!!s);node.classList.toggle('is-noche',S.noche);node.setAttribute('aria-busy',S.ocupada?'true':'false');pines.hidden=!!s;pines.inert=!!s;ficha.hidden=!s;
      for(const b of IN){const k=b.dataset.mando;b.setAttribute('aria-checked',S[k]?'true':'false');b.hidden=!!s&&k!=='noche'}
      if(!s)return;nombre.textContent=s.nombre;dice.textContent=s.texto||'';dice.hidden=!s.texto;aforo.textContent=cuantos(s);aforo.hidden=!cuantos(s);
      const a=[];if(s.reservable&&reserva){const b=boton('cas-btn is-fuerte',t('Reservar en {x}',{x:s.enFrase||s.nombre}),()=>reserva(s,b));a.push(b)}if(sienta&&s.mesas?.()){const b=boton('cas-btn',t('Siéntate y mira'),()=>sienta(s,b,S.noche));a.push(b)}if(s.grupos&&grupos){const b=boton('cas-btn',t('Menús para grupos'),()=>grupos(s,b));a.push(b)}if(s.visita&&visita){const b=boton('cas-btn',t('Seguir la visita aquí'),()=>visita(s,b));a.push(b)}
      if(acc.dataset.de!==s.id+I.lang()){acc.dataset.de=s.id+I.lang();acc.replaceChildren(...a)}
    }
    /* cambia la luz, el toldo o el horno: la vista nueva funde sobre la de antes */
    async function pon(){
      pinta();if(S.ocupada)return;const mio=vez,s=salas[S.i],pide=JSON.stringify(S),u=await Promise.resolve(s?s.foto(S):casa.vista(S)).then(carga).catch(()=>'');if(!u||mio!==vez||pide!==JSON.stringify(S))return;
      const n=capa(s?'cas-foto':'cas-base'),v=s?foto:base;n.src=u;n.alt=v?.alt||'';(v||base).after(n);if(s)foto=n;else base=n;if(!calma())await anima(n,[{opacity:0},{opacity:1}],{duration:420});v?.remove();
      if(s)Promise.resolve(casa.vista(S)).then(carga).then(x=>{base.src=x}).catch(()=>{});
    }
    node.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||S.i<0||/^(input|select|textarea)$/i.test(e.target.tagName))return;const r=doc.documentElement.dir==='rtl'?-1:1;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();volver()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();ir((S.i+(e.key==='ArrowRight'?r:-r)+N)%N)}});
    pinta();Promise.resolve(casa.vista(S)).then(carga).then(u=>{if(vivo){base.src=u;node.dataset.lista='1'}}).catch(()=>{S.error=true;node.dataset.lista='0'});
    const talla=()=>{if(S.i<0&&!S.centrada&&marco.clientWidth){S.centrada=true;centra(textos.centro??.5)}};const ro=root.ResizeObserver?new root.ResizeObserver(talla):null;ro?.observe(marco);
    return {node,ir:(k,o)=>ir(typeof k==='string'?salas.findIndex(s=>s.id===k):k,o),casa:volver,manda:(k,v)=>{S[k]=!!v;return pon()},state:()=>({...S,sala:salas[S.i]?.id||'',salas:salas.map(s=>s.id)}),destroy(){vivo=false;vez++;ro?.disconnect();video?.corta?.();node.remove()}};
  }
  root.RestaurantCasaAbierta=Object.freeze({render});
})(window);
