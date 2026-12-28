/* La hamburguesa al scroll (28/12/2026). Al llegar, los ingredientes caen uno a uno; al bajar entra la salsa, se abre en capas con su nombre, se cierra,
   el queso se funde y la hamburguesa vuela a su peana, junto al resto de la carta. Al subir, todo al revés.
   · Cada ingrediente es una imagen propia (tools/hamburguesa.blender.py). Qué capas salen lo dice la ficha del plato: hamburguesa-capas.js.
   · O con los tres clips del local: pelicula-clips.js. Si no se pueden leer, sus fotos fijas. Nunca hay una pantalla en blanco: debajo está siempre la foto.
   RestaurantHamburguesa.render({dish,otros,textos,capas,doble,clips,accion,abre,acento}) → {node,state,ir,destroy}. Ver docs/LA-HAMBURGUESA-AL-SCROLL.md */
(function(root){
  'use strict';
  if(root.RestaurantHamburguesa)return;
  const doc=root.document,I=root.RestaurantIdiomas,H=root.RestaurantHamburguesaCapas,P=root.RestaurantPelicula,t=(s,v)=>I.t(s,v),BASE='assets/biblioteca/hamburguesa/';
  const M=/*medidas*/{"elev":9.5,"piezas":{"bote":[-1.867,14.62,5.403,11.594],"carne-frio":[-5.971,5.85,11.826,3.919],"carne-montado":[-5.971,5.85,11.826,3.919],"carne-suelto":[-5.971,5.85,11.826,3.919],"cebolla-g12":[-5.241,7.376,10.543,4.298],"cebolla-g16":[-5.241,7.655,10.543,4.854],"cebolla-g4":[-5.256,6.82,10.574,3.154],"cebolla-g8":[-5.241,7.098,10.558,3.726],"cebolla-montado":[-5.241,6.522,10.551,2.539],"cebolla-suelto":[-5.241,6.522,10.551,2.539],"chorro":[-0.313,7.937,0.626,6.18],"lechuga-g12":[-6.972,4.377,13.712,6.385],"lechuga-g16":[-6.957,4.764,13.697,7.188],"lechuga-g4":[-6.957,3.712,13.697,4.854],"lechuga-g8":[-6.972,4.022,13.712,5.581],"lechuga-montado":[-6.957,3.38,13.681,4.058],"lechuga-suelto":[-6.957,3.392,13.681,4.07],"mesa-0":[-36.73,16.708,73.461,25.033],"mesa-1":[-36.73,16.708,73.461,25.033],"pan-abajo-montado":[-5.623,2.893,11.165,4.128],"pan-abajo-suelto":[-5.623,2.893,11.165,4.128],"pan-arriba-montado":[-5.577,10.116,11.467,5.032],"pan-arriba-suelto":[-5.577,10.116,11.467,5.032],"peana":[-7.432,1.722,14.852,5.171],"pepinillo-g12":[-4.792,7.129,9.894,3.556],"pepinillo-g16":[-4.792,7.33,9.894,4.097],"pepinillo-g4":[-4.792,6.712,9.909,2.535],"pepinillo-g8":[-4.792,6.928,9.894,3.045],"pepinillo-montado":[-4.788,6.487,9.89,1.983],"pepinillo-suelto":[-4.788,6.487,9.89,1.983],"queso-f0":[-6.864,6.174,13.646,2.98],"queso-f1":[-6.817,6.128,13.53,3.119],"queso-f2":[-6.736,6.093,13.322,3.258],"queso-f3":[-6.643,6.058,13.113,3.362],"queso-f4":[-6.539,6.058,12.928,3.478],"queso-f5":[-6.435,6.058,12.719,3.583],"queso-f6":[-6.33,6.047,12.545,3.641],"queso-f7":[-6.261,6.047,12.417,3.699],"queso-f8":[-6.214,6.047,12.325,3.745],"queso-f9":[-6.18,6.047,12.267,3.768],"queso-g12":[-6.864,7.253,13.65,5.488],"queso-g16":[-6.848,7.624,13.635,6.307],"queso-g4":[-6.864,6.541,13.65,3.849],"queso-g8":[-6.864,6.882,13.65,4.669],"queso-suelto":[-6.864,6.174,13.646,2.98],"salsa-f0":[-1.368,2.302,2.713,0.974],"salsa-f1":[-2.562,2.638,5.09,1.554],"salsa-f2":[-3.78,2.893,7.513,2.052],"salsa-f3":[-4.742,3.044,9.449,2.423],"salsa-g12":[-5.442,4.145,10.852,4.839],"salsa-g16":[-5.442,4.47,10.837,5.488],"salsa-g4":[-5.442,3.496,10.852,3.478],"salsa-g8":[-5.442,3.836,10.837,4.174],"salsa-montado":[-5.438,3.16,10.829,2.748],"salsa-suelto":[-5.438,3.16,10.829,2.748],"tomate-g12":[-5.766,5.135,11.161,5.179],"tomate-g16":[-5.751,5.413,11.146,5.751],"tomate-g4":[-5.766,4.532,11.177,3.927],"tomate-g8":[-5.766,4.826,11.177,4.56],"tomate-montado":[-5.751,4.215,11.154,3.27],"tomate-suelto":[-5.751,4.215,11.154,3.27]}}/*fin*/;
  I.add({'Pan':'Bun','Salsa':'Sauce','Lechuga':'Lettuce','Tomate':'Tomato','Carne':'Beef','Queso':'Cheese','Cebolla':'Onion','Pepinillo':'Pickle','Recién montada':'Freshly built','Baja despacio: se abre por dentro.':'Scroll slowly: it opens up.','Primero, la salsa':'First, the sauce','Una vuelta sobre el pan, justo antes de montarla.':'One turn over the bun, just before it is built.',
    'Lo que lleva':'What is inside','También lleva {x}.':'It also has {x}.','Alérgenos: {x}.':'Allergens: {x}.','Y el queso, al final':'And the cheese, last','Se funde encima de la carne, con el calor que le queda.':'It melts over the beef, with the heat it still has.','Lista':'Ready','En su sitio, con el resto de la carta.':'In its place, with the rest of the menu.','Saltar la película':'Skip the film','Ver la carta':'See the menu','Hamburguesa {n}, montada':'{n} burger, built','El resto de la carta':'The rest of the menu'});
  const h=(q,a={},...k)=>{const n=doc.createElement(q);for(const x in a)if(a[x]!=null&&a[x]!==false)x==='class'?n.className=a[x]:n.setAttribute(x,a[x]===true?'':a[x]);n.append(...k.filter(x=>x!=null&&x!==false));return n};
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,x)=>a+(b-a)*x,io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ss=x=>x*x*(3-2*x),tr=(x,a,b)=>cl((x-a)/(b-a)),COS=Math.cos(9.5*Math.PI/180),sen=g=>Math.sin((9.5+g)*Math.PI/180),ANCHA=12.6;
  const dinero=p=>typeof p==='number'?I.number(p,2)+' €':String(p||'').trim();
  function render(o={}){
    const dish=o.dish||{},pl=H.plan(dish,{capas:o.capas,doble:o.doble}),G=H.guion(pl),n=pl.capas.length,clips=[0,1,2].map(i=>o.clips?.[i]||{}),filma=clips.some(c=>c.src||c.foto),nombre=String(dish.name||'').trim();
    const chica=()=>Math.min(root.innerWidth*Math.min(root.devicePixelRatio||1,2),1e4)<900,tam=chica()?'m/':'g/',X=k=>BASE+tam+k+'.webp',T=o.textos||{},dice=(k,def)=>String(T[k]||'').trim()||t(def);
    /* ── la página de verdad: textos, capas y carta en HTML. El lienzo es un adorno que va detrás ── */
    const canvas=h('canvas',{class:'hb-lienzo','aria-hidden':'true'}),foto=h('img',{class:'hb-foto',decoding:'async',src:filma?clips.find(c=>c.foto)?.foto||null:BASE+'montada.webp'}),svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','hb-lineas');svg.setAttribute('aria-hidden','true');
    const acto=(id,q)=>h('div',{class:'hb-acto','data-acto':id},h(q,{class:'hb-titulo'}),h('p',{class:'hb-texto'})),A={quieta:acto('quieta','h2'),salsa:pl.salsa&&acto('salsa','h3'),lee:acto('lee','h3'),funde:pl.queso&&acto('funde','h3'),fila:acto('fila','h3')};
    const ir=h('a',{class:'hb-accion',href:o.accion?.href||'#signature'}),salta=h('button',{type:'button',class:'hb-salta'});A.quieta.append(ir);
    const marcas=pl.capas.map((c,i)=>c.etiqueta?{c,i,li:h('li',{class:'hb-capa','data-capa':c.clave},h('strong'),c.nota?h('span',{},c.nota):null),li2:svg.appendChild(doc.createElementNS('http://www.w3.org/2000/svg','path'))}:null),lista=h('ol',{class:'hb-capas',reversed:true},...marcas.filter(Boolean).reverse().map(m=>m.li));A.lee.append(lista);
    marcas.filter(Boolean).forEach((m,k)=>{m.lado=k%2?1:-1;m.li.dataset.lado=m.lado<0?'izq':'der'});
    const hueco=h('div',{class:'hb-hueco'}),pie=h('p',{class:'hb-pie'}),otros=(o.otros||[]).filter(d=>d&&d.name).slice(0,4),tarjeta=d=>{const b=h('button',{type:'button',class:'hb-plato'},d.image?h('img',{loading:'lazy',src:d.image,alt:'',decoding:'async'}):h('span',{class:'hb-sinfoto'}),h('strong',{},d.name),dinero(d.price)?h('span',{},dinero(d.price)):null);b.onclick=()=>o.abre?.(d,b);return h('li',{},b)};
    const medio=Math.ceil(otros.length/2),fila=h('ul',{class:'hb-fila'},...otros.slice(0,medio).map(tarjeta),h('li',{class:'hb-suya'},hueco,pie),...otros.slice(medio).map(tarjeta));A.fila.append(fila);
    const scene=h('div',{class:'hb-escena'},foto,canvas,svg,...Object.values(A).filter(Boolean),salta),node=h('section',{class:'hb',id:o.id||'hamburguesa'},scene);if(o.acento)node.style.setProperty('--hb-acento',o.acento);
    function habla(){
      const pon=(k,a,b)=>{const x=A[k];if(!x)return;x.querySelector('.hb-titulo').textContent=a;x.querySelector('.hb-texto').textContent=b};
      pon('quieta',nombre&&!String(T.titulo||'').trim()?nombre:dice('titulo','Recién montada'),dice('intro','Baja despacio: se abre por dentro.'));pon('salsa',dice('salsaTitulo','Primero, la salsa'),dice('salsa','Una vuelta sobre el pan, justo antes de montarla.'));
      const al=[dish.allergens].flat().map(x=>String(x?.label||x||'').trim()).filter(Boolean);pon('lee',dice('capasTitulo','Lo que lleva'),[String(T.capas||'').trim(),pl.fuera.length&&t('También lleva {x}.',{x:pl.fuera.join(', ')}),al.length&&t('Alérgenos: {x}.',{x:al.join(', ')})].filter(Boolean).join(' '));
      pon('funde',dice('quesoTitulo','Y el queso, al final'),dice('queso','Se funde encima de la carne, con el calor que le queda.'));pon('fila',dice('filaTitulo','Lista'),dice('fila','En su sitio, con el resto de la carta.'));
      for(const m of marcas)if(m)m.li.firstChild.textContent=(m.c.propio?m.c.nombre:t(m.c.nombre))+(pl.capas.filter(c=>c.id===m.c.id).length>1&&m.c.id==='carne'?' × 2':'');
      ir.textContent=o.accion?.texto||t('Ver la carta');salta.textContent=t('Saltar la película');foto.alt=t('Hamburguesa {n}, montada',{n:nombre}).replace(/\s+/g,' ');fila.setAttribute('aria-label',t('El resto de la carta'));pie.replaceChildren(h('strong',{},nombre||t('Lista')),dinero(dish.price)?h('span',{},dinero(dish.price)):'');
    }
    /* ── las imágenes: primero lo que se ve al llegar; el resto, después ── */
    const im={},falla=new Set();let listo=false,muerto=false,nace=0,film=null,pedidas=0;
    const pide=k=>im[k]!==undefined?Promise.resolve():(im[k]=null,pedidas++,new Promise(ok=>{const i=new root.Image();i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{im[k]=i;film?.ya();ok()});i.onerror=()=>{falla.add(k);ok()};i.src=X(k)}));
    const ids=[...new Set(pl.capas.map(c=>c.id))],K1=['mesa-0','mesa-1',...ids.filter(x=>x!=='salsa').flatMap(x=>x==='queso'?['queso-suelto','queso-f0']:[x+'-suelto',x+'-montado']),...(pl.queso?['carne-frio']:[])].filter(k=>k!=='carne-frio'||ids.includes('carne')),K2=[...(pl.salsa?['salsa-f0','salsa-f1','salsa-f2','salsa-f3','salsa-suelto','salsa-montado','bote','chorro']:[]),...ids.filter(x=>H.CAPAS[x]&&['salsa','lechuga','tomate','queso','cebolla','pepinillo'].includes(x)).flatMap(x=>[4,8,12,16].map(g=>x+'-g'+g)),...(pl.queso?Array.from({length:9},(_,i)=>'queso-f'+(i+1)):[]),'peana'];
    async function carga(){
      if(filma)return rueda();await Promise.all(K1.map(pide));if(muerto)return;if(!im['pan-abajo-suelto']||!im['pan-arriba-suelto']){node.dataset.modo='foto';foto.hidden=false;return}
      listo=true;node.dataset.listo='1';film.ya();for(let i=0;i<K2.length;i+=6)await Promise.all(K2.slice(i,i+6).map(pide));node.dataset.entera='1';film.ya();
    }
    /* ── con los clips del local ── */
    const tomas=[0,1,2].map(i=>({...(clips[i]||{}),img:null,clip:null}));
    async function rueda(){
      node.dataset.modo='clips';const pon=(k,src)=>new Promise(ok=>{if(!src)return ok();const i=new root.Image();i.onload=()=>{tomas[k].img=i;film?.ya();ok()};i.onerror=ok;i.src=src});
      const fotos=Promise.all(tomas.map((x,k)=>pon(k,x.foto))).then(()=>{if(!muerto&&tomas.some(x=>x.img)){listo=true;node.dataset.listo='1';film.ya()}});
      for(const x of tomas)if(x.src&&!muerto)try{const c=await root.RestaurantPeliculaClips.abre(x.src,{ancho:chica()?854:1600});if(muerto)return c.cierra();x.clip=c;c.avisa(()=>{if(!listo){listo=true;node.dataset.listo='1'}film?.ya()})}catch(e){node.dataset.fijas='1';x.error=e.message}
      await fotos;node.dataset.entera='1';film?.ya();
    }
    /* ── el dibujo ── */
    const ctx=canvas.getContext('2d');let cam={s:20,x:0,y:0},ahora={};
    /* pieza: en su sitio de la hamburguesa montada (cm), subida dy, girada g; ky la aplasta para casar dos inclinaciones */
    function pieza(k,dy=0,{x=0,g=0,a=1,ky=1,cz=null,s2=1}={}){
      const i=im[k],m=M.piezas?.[k];if(!i||!m||a<=.003)return false;const s=cam.s,cy=cz==null?m[1]-m[3]/2:cz*COS;ctx.save();ctx.globalAlpha*=a;ctx.translate(cam.x+x*s,cam.y-(dy*COS+cy)*s);if(g)ctx.rotate(g);if(ky!==1||s2!==1)ctx.scale(s2,ky*s2);ctx.drawImage(i,m[0]*s,-(m[1]-cy)*s,m[2]*s,m[3]*s);ctx.restore();return true;
    }
    function planaInclinada(c,dy,g,op){
      const u=g/4,i=Math.min(3,Math.floor(u)),f=u-i,cz=H.CAPAS[c.id][2]+c.alto*.5,na=i===0?c.id+'-suelto':`${c.id}-g${i*4}`,nb=`${c.id}-g${(i+1)*4}`;
      if(!pieza(na,dy,{...op,cz,ky:sen(g)/sen(i*4)}))return pieza(c.id+'-suelto',dy,{...op,cz,ky:sen(g)/sen(0)});if(f>.01)pieza(nb,dy,{...op,cz,ky:sen(g)/sen((i+1)*4),a:(op.a??1)*ss(f)});return true;
    }
    function capa(c,q,m,junta){
      const dy=c.dz+q.y,op={x:q.x||0,g:q.g2||0,a:q.a??1};
      if(c.id==='salsa'){const v=m.salsa;if(v<=0)return;if(v<1){const u=v*4.99-1;if(u<0)return pieza('salsa-f0',dy,{...op,cz:1.9,s2:.35+.65*(u+1),a:cl((u+1)*3)});const i=Math.floor(u),nk=i>=3?'salsa-suelto':'salsa-f'+(i+1);pieza(i>=4?'salsa-suelto':'salsa-f'+i,dy,op);if(i<4)pieza(nk,dy,{...op,a:ss(u-i)});return}}
      if(q.g>.02)return planaInclinada(c,dy,q.g,op);
      if(c.id==='queso'){const u=junta>.5?m.funde*9:0,i=Math.min(8,Math.floor(u)),f=u-i;pieza('queso-suelto',dy,op);if(junta>0){const hay=im['queso-f'+i];pieza(hay?'queso-f'+i:'queso-f0',dy,{...op,a:op.a*junta});if(f>.01)pieza('queso-f'+(i+1),dy,{...op,a:op.a*junta*ss(f)})}return}
      pieza(c.id+'-suelto',dy,op);if(junta>0){if(c.id==='carne'&&pl.queso){pieza('carne-frio',dy,{...op,a:op.a*junta});pieza('carne-montado',dy,{...op,a:op.a*junta*m.funde})}else pieza(c.id+'-montado',dy,{...op,a:op.a*junta*(c.id==='carne'?.6:1)})}
    }
    /* dónde está la cámara en cada acto: x, y en la pantalla y centímetros a píxeles */
    /* abierta y en vertical, ocupa justo el sitio que queda entre el título y los alérgenos */
    let sitio=null;const libre=(W,Hh)=>{const t=A.lee.querySelector('.hb-texto'),k=W+'|'+Hh+'|'+t.textContent;if(sitio?.k!==k){const a=A.lee.querySelector('.hb-titulo');sitio={k,a:a.offsetTop+a.offsetHeight+Hh*.02,b:(t.textContent?t.offsetTop:Hh-70)-Hh*.02}}return sitio};
    function encuadre(m,p,W,Hh){
      const an=W/Hh>1.05,s0=Math.min(Hh*(an?.60:.44)/pl.alto,W*(an?.38:.80)/ANCHA),L=an?null:libre(W,Hh),aA=H.abierta(pl)*COS+1.6,sA=Math.min(an?Hh*.80/H.abierta(pl):(L.b-L.a)/aA,W*(an?.30:.50)/ANCHA),sS=Math.min(s0*.86,Hh*(an?.80:.58)/15.5),x0=an?.66:.5,en=(r,q=p)=>r?tr(q,r[0],r[1]):0;
      const casa={x:W*x0,y:Hh*(an?.80:.84),s:s0},bote={x:W*(an?.62:.5),y:Hh*(an?.88:.88),s:sS},abre={x:W*.5,y:an?Hh*.92:(L.a+L.b+aA*sA)/2-.8*sA,s:sA},fun={x:W*(an?.36:.5),y:Hh*(an?.84:.86),s:Math.min(s0*(an?1.16:1.06),W*.84/ANCHA)};
      const va=(a,b,q)=>({x:mix(a.x,b.x,q),y:mix(a.y,b.y,q),s:a.s*Math.pow(b.s/a.s,q)});let c=casa;if(G.salsa)c=va(c,bote,io(tr(en(G.salsa),0,.34)));c=va(c,abre,io(en(G.abre)));/* primero se cierra y después se acerca: si no, el pan de arriba se sale */c=va(c,fun,io(tr(en(G.cierra),.38,1)));
      if(m.vuela>0){const r=hueco.getBoundingClientRect(),q=scene.getBoundingClientRect(),d={x:r.left-q.left+r.width/2,y:r.bottom-q.top-r.width*.10,s:Math.min(r.width*.86/ANCHA,r.height*.80/pl.alto)};c=va(c,d,m.vuela);c.y-=Math.sin(m.vuela*Math.PI)*Hh*.07}return c;
    }
    function cubre(i,W,Hh,r){const iw=i.width||i.naturalWidth,ih=i.height||i.naturalHeight,k=Math.max(r.w/iw,r.h/ih);ctx.save();ctx.beginPath();ctx.roundRect?ctx.roundRect(r.x,r.y,r.w,r.h,r.r):ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();ctx.drawImage(i,r.x+(r.w-iw*k)/2,r.y+(r.h-ih*k)/2,iw*k,ih*k);ctx.restore()}
    function pintaClips(m,p,W,Hh,te){
      const a=G.salsa?.[0]??G.abre[0],b=G.abre[1],c=G.cierra[0],d=(G.funde||G.cierra)[1];let k=0,q=cl(te/Math.max(.1,tomas[0].clip?.dura||1));if(p>=c){k=2;q=tr(p,c,d)}else if(p>a){k=1;q=tr(p,a,b)}
      let x=tomas[k];if(!x.clip&&!x.img){const otra=[tomas[k-1],tomas[k+1],...tomas].find(y=>y&&(y.clip||y.img));if(!otra)return false;x=otra;q=otra===tomas[k-1]?1:0}
      let i=null;if(x.clip){x.clip.pide(q);i=x.clip.imagen()}i??=x.img??tomas.map(y=>y.clip?.imagen()||y.img).find(Boolean);if(!i)return false;let r={x:0,y:0,w:W,h:Hh,r:0};
      if(m.vuela>0){const u=hueco.getBoundingClientRect(),s=scene.getBoundingClientRect(),v=m.vuela;r={x:mix(0,u.left-s.left,v),y:mix(0,u.top-s.top,v),w:mix(W,u.width,v),h:mix(Hh,u.height,v),r:8*v}}cubre(i,W,Hh,r);return k===0&&q<1&&!!tomas[0].clip;
    }
    function pinta(p,{dt,W,H:Hh,dpr,calm}){
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);const m=H.momento(pl,G,p);ahora=m;letras(m,p,W,Hh,calm);if(!listo)return false;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingQuality='high';const D=filma?(tomas[0].clip?.dura||.1):H.dura(pl);if(nace<D)nace=calm?D:Math.min(D,nace+dt*(p>.004?3.5:1));
      if(filma){const mas=pintaClips(m,p,W,Hh,nace);foto.hidden=true;return mas}
      cam=encuadre(m,p,W,Hh);const E=nace<D?H.entrada(pl,nace):null,fondo=1-ss(cl(m.abierta*1.25))-ss(cl(m.vuela*1.6)),cae=E?E.filter((e,i)=>nace>.12+i*.25+.46).length/n:1;foto.hidden=true;
      const y0=cam;if(fondo>.004){pieza('mesa-0',0,{a:cl(fondo)});pieza('mesa-1',0,{a:cl(fondo)*cae*(1-ss(cl((m.capas[1]?.y||0)/8))*.75)})}
      if(m.vuela>.55)pieza('peana',0,{a:ss(tr(m.vuela,.55,.95))});if(m.vuela>0){ctx.save();const g=Math.sin(m.vuela*Math.PI)*-.05;ctx.translate(y0.x,y0.y);ctx.rotate(g);ctx.translate(-y0.x,-y0.y)}
      pl.capas.forEach((c,i)=>{const q={...m.capas[i]};if(E){if(!E[i].ve)return;q.y+=E[i].y;q.x=E[i].x;q.g2=E[i].g}if(!q.ve)return;
        /* la sombra de las vecinas solo está cuando las vecinas están. La salsa no da sombra a nadie */const y=k=>m.capas[k]?m.capas[k].y+(E?(E[k].ve?E[k].y:99):0):null,de=d=>pl.capas[i+d]?.id==='salsa'?i+2*d:i+d,ar=y(de(1)),ab=y(de(-1)),yo=y(i),j=Math.min(ar==null?1:1-cl((ar-yo-.1)*1.6),ab==null?1:1-cl((yo-ab-.1)*1.6));capa(c,q,m,j);
        if(c.id==='salsa'||(i===0&&!pl.salsa)){if(m.bote&&m.bote.y<21){const b=m.bote,up=1.1;if(b.aprieta>.02&&im.chorro){ctx.save();ctx.beginPath();const yb=cam.y-1.95*COS*cam.s,ya=cam.y-(3.25+up+b.y)*COS*cam.s;ctx.rect(0,ya,W,Math.max(0,(yb-ya)*Math.min(1,b.aprieta*1.5)));ctx.clip();pieza('chorro',0,{x:b.x,a:1});ctx.restore()}pieza('bote',b.y+up,{x:b.x})}}});
      if(m.vuela>0)ctx.restore();return nace<D;
    }
    /* ── los textos y las líneas, a la vez que el dibujo ── */
    const ver=(e,v,dy=0)=>{if(!e)return;const a=v<.01?0:v>.99?1:+v.toFixed(3);if(e._a===a&&e._d===dy)return;e._a=a;e._d=dy;e.style.opacity=a;e.style.transform=dy?`translate3d(0,${dy.toFixed(1)}px,0)`:'';e.toggleAttribute('data-ve',a>.4)};
    function letras(m,p,W,Hh,calm){
      const pasa=(r,a=.18,b=.18)=>r?Math.min(ss(tr(p,r[0],r[0]+(r[1]-r[0])*a)),1-ss(tr(p,r[1]-(r[1]-r[0])*b,r[1]))):0,d=v=>calm?0:(1-v)*18;let v=1-ss(tr(p,G.quieta[1]*.55,G.quieta[1]*1.25));ver(A.quieta,v,-d(v));v=pasa(G.salsa,.22,.12);ver(A.salsa,v,d(v));
      v=Math.min(ss(tr(p,mix(G.abre[0],G.abre[1],.55),G.abre[1])),1-ss(tr(p,G.cierra[0],mix(G.cierra[0],G.cierra[1],.25))));ver(A.lee,v,0);v=G.funde?Math.min(ss(tr(p,G.funde[0]-.02,G.funde[0]+.03)),1-ss(tr(p,G.vuela[0],G.vuela[0]+.03))):0;ver(A.funde,v,d(v));v=ss(tr(m.vuela,.45,.95));ver(A.fila,v,d(v));salta.toggleAttribute('data-fin',p>.8);
      const an=W/Hh>1.05,c=encuadre({...m,vuela:0},p,W,Hh),N=marcas.filter(Boolean).length;let k=0;
      for(const q of marcas){if(!q)continue;const a=m.etiquetas[q.i],l=q.li,on=a>.01;if(q._on!==on||on){q._on=on;const cy=filma?mix(+(o.clips.arriba??.2),+(o.clips.abajo??.84),1-(N<2?.5:k/(N-1)))*Hh:c.y-(q.c.dz+m.capas[q.i].y+H.CAPAS[q.c.id][2]+(q.c.id==='pan-arriba'?2:q.c.alto/2))*COS*c.s,mitad=filma?W*(an?.17:.22):c.s*(q.c.id==='pan-arriba'?5.6:q.c.id==='carne'?5.6:5.9),x1=c.x*(filma?0:1)+(filma?W/2:0)+q.lado*mitad,x2=q.lado<0?(an?W*.27:W*.235):(an?W*.73:W*.765);
        l.style.opacity=a.toFixed(3);l.style.top=cy.toFixed(1)+'px';l.style[q.lado<0?'right':'left']=(q.lado<0?W-x2:x2)+(an?14:6)*1+'px';q.li2.setAttribute('d',`M${x1.toFixed(1)} ${cy.toFixed(1)}L${x2.toFixed(1)} ${cy.toFixed(1)}`);const L=Math.abs(x2-x1);q.li2.style.strokeDasharray=L;q.li2.style.strokeDashoffset=L*(1-a);q.li2.style.opacity=on?1:0}k++}
    }
    film=P.crea({node,scene,canvas,largo:G.largo*.62+1,pinta,quieta:p=>H.parada(G,p)});
    salta.onclick=()=>film.ir(1);const off=I.onChange(()=>{habla();film.ya()});habla();
    /* las imágenes solo se bajan al acercarse */
    const io2=new root.IntersectionObserver(l=>{if(!l.at(-1).isIntersecting)return;io2.disconnect();carga()},{rootMargin:'60%'});io2.observe(node);
    return {node,ir:film.ir,repite(){nace=0;film.ya()},state:()=>({...film.state(),acto:ahora.id,capas:pl.capas.map(c=>c.clave),nombres:marcas.filter(Boolean).map(m=>m.li.firstChild.textContent),fuera:pl.fuera,listo,entera:node.dataset.entera==='1',entrada:nace,dura:filma?0:H.dura(pl),pedidas,falla:[...falla],modo:node.dataset.modo||'capas',guion:G,clips:tomas.map(x=>x.clip?.estado()||x.error||null),momento:ahora}),
      destroy(){if(muerto)return;muerto=true;off();io2.disconnect();film.destroy();tomas.forEach(x=>x.clip?.cierra());for(const k in im)im[k]=null;canvas.width=canvas.height=0;node.remove()}};
  }
  root.RestaurantHamburguesa=Object.freeze({render});
})(window);
