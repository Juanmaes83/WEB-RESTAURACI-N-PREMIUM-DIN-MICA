/* El archivo de etiquetas (29/12/2026) · la carta de vinos como un cajón de fichero: se pasan las etiquetas, se busca y se ordena. Sirve igual con 6 vinos que con 300.
   Motor puro: recibe los vinos ya preparados y no sabe de dónde salen (archivo-etiquetas-web.js). El cajón es un render propio; las fichas son HTML, así que se leen,
   se traducen y se buscan. La cámara del render mira 38° hacia abajo y las fichas van paralelas a la imagen: por eso son rectángulos rectos.
   render({vinos,titulo,orden,quieto,pedido,estanteria,plato}) → {node,state,ir,busca,ordena,destroy} · Ver docs/ARCHIVO-DE-ETIQUETAS.md */
(function(root){
  'use strict';
  if(root.RestaurantArchivoEtiquetas)return;
  const doc=root.document,I=root.RestaurantIdiomas,t=I.t,D='assets/biblioteca/archivo-etiquetas/',ORDENES=['tipo','zona','precio'];
  I.add({'Toda la bodega':'The whole cellar','{n} vinos':'{n} wines','1 vino':'1 wine','Buscar un vino, una bodega, una zona o una uva':'Search for a wine, a winery, a region or a grape','Borrar la búsqueda':'Clear search','Ordenar':'Sort','Por tipo':'By type','Por zona':'By region','Por precio':'By price','Etiquetas':'Labels','{x}, {a} de {n}':'{x}, {a} of {n}','Etiqueta anterior':'Previous label','Etiqueta siguiente':'Next label',
    'Ninguna etiqueta con «{x}».':'No labels for “{x}”.','Ver como lista':'View as a list','Cerrar la lista':'Close the list','Sin zona':'No region','Sin precio':'No price','Hasta {a} €':'Up to €{a}','De {a} a {b} €':'€{a} to €{b}','Más de {a} €':'Over €{a}','Copa':'Glass','Botella':'Bottle','Consultar':'Ask us','Añadir':'Add','Añadir {s} de {x} al pedido':'Add a {s} of {x} to the order','copa':'glass','botella':'bottle','Va con':'Goes with','Agotado':'Sold out','Verla en la estantería':'See it on the shelf','Añadido: {x}':'Added: {x}','Etiqueta de {x}':'Label of {x}',
    'Tintos':'Reds','Blancos':'Whites','Rosados':'Rosés','Espumosos':'Sparkling','Generosos':'Fortified','Dulces':'Sweet','Cervezas':'Beers'});
  /* dónde cae cada cosa en el render, en tanto por uno (medidas.json); el alto de la imagen es 0,75 del ancho */
  const G={cajon:[.33768,.66232],suelo:.81836,frente:[.33792,.65944,.6625,.81722],rotulo:[.43334,.70544,.56592,.73843],cerca:[.7724,.21494],lejos:[.4476,.18344],alto:1.2432},DETRAS=10,FONDO=.62,SUBE=.024;
  const el=(q,c,x)=>{const n=doc.createElement(q);if(c)n.className=c;if(x!=null)n.textContent=x;return n},boton=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',f);return b};
  const fold=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim(),lerp=(a,b,k)=>a+(b-a)*k,tope=(v,a,b)=>Math.min(b,Math.max(a,v));
  const euros=s=>{const m=String(s??'').replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').match(/\d+(?:[.,]\d{1,2})?/);return m?Number(m[0].replace(',','.')):null};
  const azar=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return ((h>>>0)%2000)/1000-1};
  const reduce=root.matchMedia('(prefers-reduced-motion: reduce)');
  const TRAMOS=[[0,20],[20,35],[35,60],[60,Infinity]];
  function grupos(vinos,orden){
    const g=new Map(),mete=(k,n,v)=>{if(!g.has(k))g.set(k,{k,n,vinos:[]});g.get(k).vinos.push(v)},nombre=(a,b)=>a.nombre.localeCompare(b.nombre,'es',{numeric:true});let o;
    if(orden==='zona'){for(const v of vinos)mete(fold(v.zona),v.zona||t('Sin zona'),v);o=[...g.values()].sort((a,b)=>!a.k-!b.k||a.n.localeCompare(b.n,'es'))}
    else if(orden==='precio'){const p=v=>euros(v.botella)??euros(v.copa);for(const v of vinos){const e=p(v),i=e==null?9:TRAMOS.findIndex(([a,b])=>e>=a&&e<b);mete(i,i===9?t('Sin precio'):i===0?t('Hasta {a} €',{a:20}):i===3?t('Más de {a} €',{a:60}):t('De {a} a {b} €',{a:TRAMOS[i][0],b:TRAMOS[i][1]}),v)}
      o=[...g.values()].sort((a,b)=>a.k-b.k);for(const x of o)x.vinos.sort((a,b)=>(p(a)??0)-(p(b)??0)||nombre(a,b));return o}
    else{for(const v of vinos)mete(v.tipo,t(v.tipoNombre||v.tipo),v);o=[...g.values()]}
    for(const x of o)x.vinos.sort(nombre);return o;
  }
  let serie=0;
  function render({vinos=[],titulo='',orden='tipo',quieto=false,pedido=null,estanteria=null,plato=null}={}){
    const id='arc'+(++serie),R={},S={orden:ORDENES.includes(orden)?orden:'tipo',q:'',lista:false},frio=()=>quieto||reduce.matches;
    const node=el('section','arc');node.setAttribute('aria-labelledby',id+'-t');
    const fondo=el('div','arc-fondo'),im=el('img');im.alt='';im.decoding='async';im.draggable=false;im.src=D+'mesa.webp';fondo.append(im);
    const cab=el('header','arc-cab');R.t=el('h2','arc-titulo',titulo||t('Toda la bodega'));R.t.id=id+'-t';R.n=el('p','arc-cuenta');R.n.setAttribute('role','status');cab.append(R.t,R.n);
    const man=el('div','arc-mandos'),lb=el('label','arc-busca'),li=el('span','',t('Buscar un vino, una bodega, una zona o una uva'));R.q=el('input');R.q.type='search';R.q.autocomplete='off';R.q.enterKeyHint='search';lb.append(li,R.q);
    const go=el('div','arc-orden');go.setAttribute('role','group');go.setAttribute('aria-label',t('Ordenar'));for(const [k,x] of [['tipo','Por tipo'],['zona','Por zona'],['precio','Por precio']]){const b=boton('',t(x),()=>ordena(k));b.dataset.orden=k;go.append(b)}man.append(lb,go);
    const mesa=el('div','arc-mesa');mesa.setAttribute('aria-hidden','true');const fichas=el('div','arc-fichas'),fr=el('img','arc-frente');fr.alt='';fr.draggable=false;fr.src=D+'frente.webp';R.rot=el('span','arc-rotulo');mesa.append(fichas,fr,R.rot);
    const paso=el('div','arc-paso');R.a=boton('arc-flecha','',()=>mueve(-1));R.b=boton('arc-flecha is-b','',()=>mueve(1));R.a.setAttribute('aria-label',t('Etiqueta anterior'));R.b.setAttribute('aria-label',t('Etiqueta siguiente'));R.r=el('input');R.r.type='range';R.r.min=0;R.r.step=1;R.r.setAttribute('aria-label',t('Etiquetas'));paso.append(R.a,R.r,R.b);
    const fi=el('div','arc-ficha');fi.setAttribute('aria-live','polite');R.f=fi;
    R.ver=boton('arc-ver',t('Ver como lista'),()=>{S.lista=!S.lista;lista()});R.ver.setAttribute('aria-expanded','false');R.ver.setAttribute('aria-controls',id+'-l');R.l=el('div','arc-lista');R.l.id=id+'-l';R.l.hidden=true;
    const pie=el('div','arc-pie');pie.append(R.ver,R.l);node.append(fondo,cab,man,mesa,paso,fi,pie);
    let G0=[],items=[],W=[],pos=[],act=0,p=0,meta=0,raf=0,antes=0,geo=null,vivo=true;const nodos=new Map();
    const texto=v=>v._f??=fold([v.nombre,v.bodega,v.zona,v.uva,v.anada,v.tipoNombre,v.notas,...(v.platos||[]).map(x=>x.nombre)].join(' '));
    function reparte(guarda){
      const palabras=fold(S.q).split(/\s+/).filter(Boolean),L=vinos.filter(v=>palabras.every(w=>texto(v).includes(w)));G0=grupos(L,S.orden);items=[];W=[];pos=[];
      G0.forEach((g,i)=>{items.push({sep:true,g,i,key:'s:'+S.orden+g.k});for(const v of g.vinos){pos.push(items.length);W.push(v);items.push({v,g,key:'v:'+v.id})}});
      for(const n of nodos.values())n.remove();nodos.clear();act=Math.max(0,guarda?W.findIndex(v=>v.id===guarda):0);meta=pos[act]??0;p=meta;
      R.n.textContent=W.length||!S.q?W.length===1?t('1 vino'):t('{n} vinos',{n:I.number(W.length)}):t('Ninguna etiqueta con «{x}».',{x:S.q});R.r.max=Math.max(0,W.length-1);node.classList.toggle('is-vacio',!W.length);go.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.orden===S.orden)));
      dice();pinta();if(S.lista)lista();
    }
    function ficha(it){
      const n=el('div',it.sep?'arc-sep':'arc-carta');n.dataset.k=it.key;const g=azar(it.key);n.style.setProperty('--gira',(g*.55).toFixed(2)+'deg');n.style.setProperty('--corre',(azar('x'+it.key)*.9).toFixed(2)+'%');
      if(it.sep){n.style.setProperty('--sitio',it.i%3);const s=el('span','arc-lengua',it.g.n);n.append(s)}
      else{const v=it.v;n.style.setProperty('--papel',v.color||'#efe7d6');n.style.setProperty('--tinta',v.tinta||'#17130f');
        if(v.foto){n.classList.add('is-foto');const i=el('img');i.alt='';i.draggable=false;i.decoding='async';Promise.resolve(typeof v.foto==='function'?v.foto():v.foto).then(u=>{if(u)i.src=u},()=>{});n.append(el('b','arc-alto',v.nombre),i)}
        else{const c=el('span','arc-datos'),a=el('span'),b=el('span');a.append(el('b','',v.nombre));if(v.bodega)a.append(el('i','',v.bodega));if(v.zona)b.append(el('small','',v.zona));if(v.anada)b.append(el('em','',v.anada));c.append(a,b);n.append(c)}}
      n.addEventListener('click',()=>{if(arrastre)return;const k=it.sep?W.indexOf(it.g.vinos[0]):W.indexOf(it.v);va(k)});return n;
    }
    function pinta(){
      if(!geo)return;const {w,h}=geo,a=Math.floor(p-1),b=Math.min(items.length-1,Math.ceil(p+DETRAS));
      for(const [k,n] of nodos){const i=n._i;if(i<a||i>b){n.remove();nodos.delete(k)}}
      for(let i=Math.max(0,a);i<=b;i++){const it=items[i];let n=nodos.get(it.key);if(!n){n=ficha(it);n._i=i;nodos.set(it.key,n);fichas.append(n)}
        const d=i-p,k=(1-(1-Math.min(1,Math.max(0,d)/DETRAS))**1.5)*FONDO,an=lerp(G.cerca[1],G.lejos[1],k)*w,base=lerp(G.cerca[0],G.lejos[0],k)*h,baja=d<0?Math.min(1,-d):0,sube=(1-Math.min(1,Math.abs(d)))*SUBE*h;
        n.style.zIndex=1000-i+a;n.style.width=G.cerca[1]*w+'px';n.style.height=G.cerca[1]*w*G.alto+'px';n.style.transform=`translate(${(.5*w-geo.x).toFixed(1)}px,${(base-geo.y-sube+baja*.40*h).toFixed(1)}px) translate(calc(-50% + var(--corre)),-100%) scale(${(an/(G.cerca[1]*w)).toFixed(4)}) rotate(${baja?`calc(var(--gira) + ${(baja*3).toFixed(1)}deg)`:'var(--gira)'})`;
        n.style.setProperty('--sombra',Math.min(.5,k*.8).toFixed(3));n.style.opacity=d>DETRAS-1?Math.max(0,DETRAS-d).toFixed(2):'1'}
    }
    function anda(now){raf=0;if(!vivo)return;const dt=Math.min(.05,(now-antes)/1000||.016);antes=now;p+=(meta-p)*(1-Math.exp(-dt*11));if(Math.abs(meta-p)<.002)p=meta;pinta();if(p!==meta)raf=root.requestAnimationFrame(anda)}
    const corre=()=>{if(frio()){p=meta;pinta();return}if(Math.abs(meta-p)>DETRAS+2)p=meta-Math.sign(meta-p)*(DETRAS+2);if(!raf){antes=root.performance.now();raf=root.requestAnimationFrame(anda)}};
    function va(k){if(!W.length)return;k=tope(k,0,W.length-1);meta=pos[k];if(k!==act){act=k;dice()}corre()}
    const mueve=d=>va(act+d);
    function dice(){
      const v=W[act];R.r.value=act;R.r.disabled=W.length<2;R.a.disabled=!v||act===0;R.b.disabled=!v||act===W.length-1;paso.hidden=!v;R.rot.textContent=v?G0.find(g=>g.vinos.includes(v))?.n||'':'';
      if(!v){const b=boton('arc-btn',t('Borrar la búsqueda'),()=>{R.q.value='';busca('');R.q.focus()});fi.replaceChildren(...(S.q?[b]:[]));R.r.removeAttribute('aria-valuetext');return}
      R.r.setAttribute('aria-valuetext',t('{x}, {a} de {n}',{x:v.nombre,a:act+1,n:W.length}));const o=[el('h3','arc-nombre',v.nombre)],l=[v.bodega,v.zona,v.anada].filter(Boolean).join(' · ');if(l)o.push(el('p','arc-linea',l));if(v.uva)o.push(el('p','arc-linea',v.uva));if(v.agotado)o.push(el('p','arc-agotado',t('Agotado')));if(v.notas)o.push(el('p','arc-notas',v.notas));
      const dl=el('dl','arc-precios');for(const [k,x] of [['copa','Copa'],['botella','Botella']]){if(!v[k])continue;const r=el('div'),dd=el('dd','',v[k]);r.append(el('dt','',t(x)),dd);if(!v.agotado&&v.sin?.includes(k))r.append(el('span','arc-agotado',t('Agotado')));else if(!v.agotado&&pedido?.puede?.(v,k)){const b=boton('arc-btn',t('Añadir'),()=>{if(pedido.pon(v,k,b))R.n.textContent=t('Añadido: {x}',{x:v.nombre})});b.dataset.pide=k;b.setAttribute('aria-label',t('Añadir {s} de {x} al pedido',{s:t(k),x:v.nombre}));r.append(b)}dl.append(r)}
      if(!dl.children.length){const r=el('div');r.append(el('dt','',t('Botella')),el('dd','',t('Consultar')));dl.append(r)}o.push(dl);
      if(v.platos?.length){const q=el('p','arc-va');q.append(t('Va con')+' ');v.platos.forEach((x,i)=>{if(i)q.append(', ');q.append(plato?boton('arc-plato',x.nombre,()=>plato(x.id)):x.nombre)});o.push(q)}
      if(estanteria)o.push(boton('arc-btn is-linea',t('Verla en la estantería'),()=>estanteria(v.id)));fi.replaceChildren(...o);
    }
    function lista(){
      R.l.hidden=!S.lista;R.ver.setAttribute('aria-expanded',String(S.lista));R.ver.textContent=t(S.lista?'Cerrar la lista':'Ver como lista');if(!S.lista){R.l.replaceChildren();return}
      R.l.replaceChildren(...G0.map(g=>{const b=el('div','arc-grupo'),u=el('ul');b.append(el('h3','',g.n));for(const v of g.vinos){const x=el('li'),c=boton('','',()=>{va(W.indexOf(v));mesa.scrollIntoView({behavior:frio()?'auto':'smooth',block:'center'})}),s=el('span');s.append(el('b','',v.nombre),el('small','',[v.bodega,v.zona,v.anada].filter(Boolean).join(' · ')));c.append(s,el('span','arc-euros',v.agotado?t('Agotado'):v.botella||v.copa||t('Consultar')));x.append(c);u.append(x)}b.append(u);return b}));
    }
    function busca(q){S.q=String(q||'').trim().slice(0,60);reparte(W[act]?.id)}
    function ordena(k){if(!ORDENES.includes(k)||k===S.orden)return;S.orden=k;reparte(W[act]?.id)}
    let reloj=0;R.q.addEventListener('input',()=>{root.clearTimeout(reloj);reloj=root.setTimeout(()=>busca(R.q.value),140)});R.r.addEventListener('input',()=>va(Number(R.r.value)));
    /* arrastrar de lado pasa fichas; hacia arriba y abajo, la página se mueve como siempre */
    let arrastre=false,de=null;mesa.addEventListener('pointerdown',e=>{if(e.button||!W.length)return;de={x:e.clientX,p,id:e.pointerId};arrastre=false});
    const sigue=e=>{if(!de||e.pointerId!==de.id)return;const dx=e.clientX-de.x;if(!arrastre&&Math.abs(dx)<8)return;if(!arrastre){arrastre=true;mesa.setPointerCapture?.(e.pointerId)}const paso=Math.max(26,geo.w*.03);let k=0;const q=tope(de.p-dx/paso,0,items.length-1);for(let i=0;i<pos.length;i++)if(Math.abs(pos[i]-q)<Math.abs(pos[k]-q))k=i;va(k)},suelta=()=>{de=null;root.setTimeout(()=>{arrastre=false},0)};
    mesa.addEventListener('pointermove',sigue);mesa.addEventListener('pointerup',suelta);mesa.addEventListener('pointercancel',suelta);
    function mide(){
      const m=mesa.getBoundingClientRect(),n=node.getBoundingClientRect();if(!m.width||!m.height)return;
      /* el cajón, tan grande como quepa: a lo ancho y a lo alto, contando las fichas que asoman por detrás */
      const w=Math.min(m.width/.336,m.height/.468,620/.3246),h=w*.75,x=.5*w-m.width/2,y=G.suelo*h+Math.min(18,m.height*.03)-m.height;geo={w,h,x,y};
      Object.assign(im.style,{width:w+'px',height:h+'px',left:m.left-n.left-x+'px',top:m.top-n.top-y+'px'});const f=G.frente;Object.assign(fr.style,{left:f[0]*w-x+'px',top:f[1]*h-y+'px',width:(f[2]-f[0])*w+'px',height:(f[3]-f[1])*h+'px'});const r=G.rotulo;Object.assign(R.rot.style,{left:r[0]*w-x+'px',top:r[1]*h-y+'px',width:(r[2]-r[0])*w+'px',height:(r[3]-r[1])*h+'px',fontSize:Math.max(9,(r[3]-r[1])*h*.62)+'px'});
      fichas.style.clipPath=`inset(-60vh -20vw ${m.height-(.79*h-y)}px -20vw)`;node.style.setProperty('--arc-carta',G.cerca[1]*w+'px');pinta();
    }
    const ro=new root.ResizeObserver(mide);ro.observe(mesa);ro.observe(node);reparte();
    return {node,ir:x=>{const k=W.findIndex(v=>v.id===x);if(k>=0)va(k);return k>=0},busca:q=>{R.q.value=q;busca(q)},ordena,mueve,mide,refresca:dice,destroy(){vivo=false;ro.disconnect();root.cancelAnimationFrame(raf);root.clearTimeout(reloj);node.remove()},
      state:()=>({vino:W[act]?.id||'',n:W.length,total:vinos.length,orden:S.orden,q:S.q,quieta:p===meta,lista:S.lista,grupos:G0.map(g=>[g.n,g.vinos.length]),enPantalla:nodos.size,frio:frio()})};
  }
  root.RestaurantArchivoEtiquetas=Object.freeze({render,ORDENES,grupos,euros});
})(window);
