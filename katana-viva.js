/* Katana Viva (28/12/2026) · un motor y dos superficies: la portada «El Corte del Samurái» y la carta «Carta Ninja».
   Dos pieles, las dos fotográficas: «Corte Silencioso» (samurai) y «Neón Ramen» (ninja). Nada dibujado.

   · La carta la lee CartaPop.model (carta-pop.js): nombres, precios, descripciones y alérgenos tal y como están escritos.
   · Portada: reposo → corte → fuego o vapor → plato firma. Se reproduce sola una vez; se puede cortar con el dedo, saltar y repetir.
     No atrapa el scroll y los botones funcionan desde el primer instante. Solo se corta lo que está escrito en el plato firma.
   · Carta: lista HTML real. El nombre se parte, sale el plato y al cerrar vuelve a ser texto. Precio y alérgenos no se tapan nunca.
   · Respeto: se cortan ingredientes y luz, nunca personas; sin sangre, sin kanji, sin rasgos caricaturizados y sin procesos inventados.
   · Suena solo si el local lo activa, el cliente lo enciende y toca algo.
   DORMIDO: la web pública solo lo monta si `modules.katana.enabled` y katana-status encendido (KATANA_TEST=1, nunca en Producción).
   Ver docs/KATANA-VIVA.md */
(function(root){
  'use strict';
  if(root.KatanaViva)return;
  const doc=root.document,B='assets/biblioteca/',K=B+'katana-viva/';
  const SKINS={
    samurai:{name:'Corte Silencioso',text:'Barra de madera, luz baja y un solo corte lento. Sushi de autor, omakase y hotel.',cuts:1,hero:6800,open:1700,close:700,scene:K+'barra-omakase-noche.webp',person:K+'barra-omakase-maestro.webp',swatch:['#0e0b08','#d8b583','#f3ebdf']},
    ninja:{name:'Neón Ramen',text:'Noche, lluvia y neón. Tres cortes rápidos. Ramen, izakaya joven y comida de calle.',cuts:3,hero:4600,open:1050,close:480,scene:K+'puesto-neon-lluvia.webp',person:K+'puesto-neon-cocinero.webp',swatch:['#0a0712','#ff5fd2','#62eaf2']}};
  const LOCALS={sushi:{name:'Sushi',rx:/nigiri|sashimi|sushi|maki/},ramen:{name:'Ramen',rx:/ramen|udon|soba/},izakaya:{name:'Izakaya o fusión',rx:/gyoza|wok|yakisoba|pad thai|tempura|bao/}};
  const WEAPONS={sin:{name:'Sin armas: cuchillo de cocina, palillos y vapor'},metafora:{name:'Katana como metáfora: solo la línea de luz'},completo:{name:'Completo: katana y estrella'}};
  /* gesto con el que se descubre cada plato: por su nombre y, si no dice nada, por su categoría */
  const GESTURES=[['wok',/\bwok|saltead|yakisoba|pad thai|teppan|arroz frito|kung pao|teriyaki|bibimbap/],['ramen',/ramen|udon|\bsoba\b|\bpho\b|noodle|fideo|laksa|sopa|miso/],
    ['vapor',/gyoza|dim ?sum|dumpling|siu mai|har gow|\bbao\b|edamame|al vapor/],['postre',/mochi|postre|helado|tarta|cheesecake|dorayaki|matcha|dulce|dessert/],['sushi',/sushi|nigiri|maki|sashimi|tataki|tartar|gunkan|temaki|usuzukuri|carpaccio|ceviche|poke/]];
  /* plato sin foto propia: foto orientativa de la biblioteca solo si es ese mismo plato; si no, solo texto */
  const PHOTOS=[[/nigiri.*atun/,'sushi/nigiri-atun'],[/nigiri.*salmon/,'sushi/nigiri-salmon'],[/uramaki|california/,'sushi/uramaki-california'],[/maki.*pepino|kappa/,'sushi/maki-pepino'],[/sashimi/,'sushi/sashimi'],[/gunkan|ikura/,'sushi/gunkan-ikura'],
    [/ramen/,'asiatico/ramen-tonkotsu'],[/gyoza/,'asiatico-compartir/gyozas'],[/edamame/,'asiatico-compartir/edamame'],[/siu mai/,'asiatico-compartir/siu-mai'],[/har gow/,'asiatico-compartir/har-gow'],[/mochi/,'asiatico/mochi'],[/tempura/,'asiatico/tempura-langostinos'],
    [/pad thai/,'internacional/pad-thai'],[/arroz frito/,'asiatico-compartir/arroz-frito'],[/poke/,'asiatico/poke-salmon'],[/kung pao/,'asiatico-compartir/pollo-kung-pao'],[/teriyaki/,'internacional/pollo-teriyaki']];
  /* lo que se corta en la portada: solo si el plato firma lo lleva escrito */
  const PIECES=[{id:'salmon',rx:/salmon/,src:K+'lomo-salmon-crudo.webp',r:605/847,size:.74},{id:'chashu',rx:/chashu|panceta|cerdo|pork/,src:K+'chashu-entero.webp',r:475/866,size:.72},{id:'cebolleta',rx:/cebollet|cebollin|cebolla tierna|spring onion|scallion/,src:K+'cebolletas-manojo.webp',r:700/1138,size:.8}];
  const NOODLES='assets/carta-pop/plato-ramen.webp',STICKS='assets/uncover/nami/palillos.webp',SOUNDS={corte:B+'sonidos/corte-katana-suave.mp3',vapor:B+'sonidos/vapor-ramen.mp3',sello:B+'sonidos/sello-estrella.mp3'};
  const STR={
    es:{menu:'Carta',reserve:'Reservar mesa',see:'Ver carta',skip:'Saltar',again:'Repetir el corte',hint:'Desliza para cortar',hintKey:'Cortar',beats:['Corte','Fuego','Vapor','Plato'],generic:'Imagen orientativa: no es la foto de este plato',allergens:'Alérgenos',askAll:'pregunta en sala antes de pedir',ask:'Consultar',house:'De la casa',sold:'Agotado',on:'Sonido encendido',off:'Sonido apagado',calm:'Sin movimiento',cats:'Categorías',firma:'Plato firma'},
    en:{menu:'Menu',reserve:'Book a table',see:'See the menu',skip:'Skip',again:'Cut again',hint:'Swipe to cut',hintKey:'Cut',beats:['Cut','Fire','Steam','Dish'],generic:'Reference image: not a photo of this dish',allergens:'Allergens',askAll:'please ask our staff before ordering',ask:'Ask us',house:'House special',sold:'Sold out',on:'Sound on',off:'Sound off',calm:'No motion',cats:'Categories',firma:'Signature dish'}};
  const txt=v=>String(v??'').replace(/\s+/g,' ').trim(),plain=s=>txt(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const oneOf=(v,o,d)=>Object.hasOwn(o,v||'')?v:d;
  function settings(raw){
    const s=raw&&typeof raw==='object'?raw:{},skin=oneOf(s.skin,SKINS,'samurai'),lvl=s.intensity!=null&&s.intensity!==''&&[0,1,2].includes(+s.intensity)?+s.intensity:1;
    let armas=oneOf(s.armas,WEAPONS,'metafora');
    /* «completo» y la intensidad alta son solo de la piel de neón: la otra es calma por definición */
    if(skin==='samurai'&&armas==='completo')armas='metafora';
    return {enabled:s.enabled===true,surface:['ambas','hero','carta'].includes(s.surface)?s.surface:'ambas',skin,local:oneOf(s.local,LOCALS,'sushi'),intensity:skin==='samurai'?Math.min(1,lvl):lvl,armas,personaje:s.personaje!==false,sonido:s.sonido===true,
      firma:txt(s.firma),golpes:[0,1,2].map(i=>txt(Array.isArray(s.golpes)?s.golpes[i]:'').slice(0,28)),calm:s.calm===true};
  }
  function gestureOf(name,cat){const n=plain(name),c=plain(cat);return (GESTURES.find(([,rx])=>rx.test(n))||GESTURES.find(([,rx])=>rx.test(c))||['corte'])[0]}
  function model(project,raw,lang='es'){
    const st=settings(raw??project?.modules?.katana),M=root.CartaPop.model(project,{enabled:true,firma:st.firma},lang),L=lang==='en'?'en':'es';
    for(const c of M.cats)for(const d of c.dishes){
      d.gesture=gestureOf(d.name,c.name);
      if(d.kind==='orientativa'){const p=PHOTOS.find(([rx])=>rx.test(plain(d.name)));d.image=p?B+p[1]+'.webp':''}
    }
    const pic=M.flat.filter(d=>d.image),rx=LOCALS[st.local].rx;
    const firma=M.flat.find(d=>d.id===st.firma)||pic.find(d=>rx.test(plain(d.name)))||pic[0]||M.flat[0]||null;
    const words=firma?plain(firma.name+' '+firma.desc):'',pieces=PIECES.filter(p=>p.rx.test(words)).slice(0,2);
    const S=STR[L],heat=firma&&firma.gesture==='wok'?S.beats[1]:S.beats[2],beats=[S.beats[0],heat,S.beats[3]].map((t,i)=>st.golpes[i]||t);
    /* nivel «sin armas»: la foto del maestro lleva una katana envainada; se usa la barra sola */
    const person=st.personaje&&!(st.armas==='sin'&&st.skin==='samurai');
    return {brand:M.brand,cats:M.cats,flat:M.flat,firma,pieces,beats,person,scene:SKINS[st.skin][person?'person':'scene'],settings:st,lang:L,
      report:{total:M.flat.length,own:M.report.own,missing:M.flat.filter(d=>d.kind==='orientativa'&&d.image).map(d=>d.name),onlyText:M.flat.filter(d=>!d.image).map(d=>d.name),library:M.report.library,noAllergens:M.report.noAllergens,noPrice:M.report.noPrice,cuts:pieces.map(p=>p.id),auto:!M.flat.some(d=>d.id===st.firma)}};
  }

  /* ───────── utilidades ───────── */
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(p,a,b)=>clamp((p-a)/(b-a)),out=t=>1-Math.pow(1-t,3),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,bump=t=>Math.sin(Math.PI*clamp(t));
  const pct=v=>(v*100).toFixed(2)+'%';
  const pic=(src,cls)=>{const i=el('img',cls);i.src=src;i.alt='';i.decoding='async';i.draggable=false;return i};
  /* banda en diagonal de una caja: de y0 a y1 (0…1) con una pendiente k */
  const band=(y0,y1,k)=>`polygon(0 ${pct(y0+k)},100% ${pct(y0-k)},100% ${pct(y1-k)},0 ${pct(y1+k)})`;
  /* ¿la foto trae fondo? un recorte flota; una foto con fondo va enmarcada */
  function framed(i){try{const c=doc.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,8,8);const a=x.getImageData(0,0,8,8).data;return [3,31,227,255].filter(k=>a[k]>200).length>=3}catch{return true}}
  const watch=(i,box)=>{const f=()=>{box.dataset.framed=framed(i)?'1':'0'};if(i.complete&&i.naturalWidth)f();else i.addEventListener('load',f,{once:true})};
  /* sonido: apagado hasta que el cliente lo enciende; los archivos se piden entonces */
  function sound(st,emitTo){
    let on=false;const got={};
    return {get on(){return on},toggle(){on=!on;return on},play(n){if(!st.sonido||!on)return;const a=got[n]??=new Audio(SOUNDS[n]);a.volume=.45;a.currentTime=0;a.play().catch(()=>{});emitTo('sound',{name:n})}};
  }
  const emit=(type,detail={})=>doc.dispatchEvent(new CustomEvent('restaurant:katana',{detail:{type,...detail}}));
  function shell(host,cls,M,extra){
    const st=M.settings,mq=root.matchMedia('(prefers-reduced-motion: reduce)'),ac=new AbortController();
    const R=el('div','kv '+cls);R.dataset.skin=st.skin;R.dataset.armas=st.armas;R.dataset.intensity=st.intensity;R.lang=M.lang;R.style.setProperty('--kv-off',(extra.offset||0)+'px');
    const calm=()=>st.calm||mq.matches,on=(n,e,f,o)=>n.addEventListener(e,f,{signal:ac.signal,...o});
    const mark=()=>{R.dataset.calm=calm()?'1':'0'};mark();on(mq,'change',mark);host.replaceChildren(R);
    return {R,st,calm,on,ac};
  }
  /* un reloj por instancia: lleva `v` de a → b y llama a paint */
  function clock(paint){
    let raf=0,v=0,done=null;
    const stop=()=>{root.cancelAnimationFrame(raf);const d=done;done=null;d?.()};
    return {get v(){return v},set(x){stop();v=x;paint(v)},stop,run(b,ms){stop();const a=v,t0=performance.now();if(ms<=0||a===b){v=b;paint(v);return Promise.resolve()}
      return new Promise(r=>{done=r;const step=now=>{const t=clamp((now-t0)/ms);v=a+(b-a)*t;paint(v);if(t<1)raf=root.requestAnimationFrame(step);else{done=null;r()}};raf=root.requestAnimationFrame(step)})}};
  }
  function fit(n,max,min,width){let s=max;n.style.fontSize=s+'px';for(let i=0;i<8&&n.scrollWidth>width+1&&s>min;i++){s=Math.max(min,s*width/n.scrollWidth*.985);n.style.fontSize=s+'px'}}

  /* ───────── portada: El Corte del Samurái ───────── */
  function mountHero(host,project,raw,extra={}){
    const M=model(project,raw,extra.lang),S=STR[M.lang],{R,st,calm,on,ac}=shell(host,'kv-hero',M,extra),SK=SKINS[st.skin],d=M.firma,snd=sound(st,emit);
    R.setAttribute('role','region');R.setAttribute('aria-label',M.brand);
    const art=el('div','kv-art');art.setAttribute('aria-hidden','true');
    const bg=pic(M.scene,'kv-bg'),far=pic(M.scene,'kv-bg kv-far');bg.fetchPriority='high';
    const flame=[0,1].map(i=>pic(K+'llama-real.webp','kv-luz kv-llama')),steam=[0,1].map(i=>pic(K+'vapor-real.webp','kv-luz kv-vapor'));
    const plate=el('div','kv-plato');let plateImg=null;if(d?.image){plateImg=pic(d.image);plate.append(plateImg);watch(plateImg,plate)}
    const N=SK.cuts+1,k=.07,pieces=M.pieces.map((p,i)=>{const box=el('div','kv-pieza');box.dataset.pieza=p.id;box.style.aspectRatio=p.r;const parts=[...Array(N)].map((_,j)=>{const s=el('i');s.style.backgroundImage=`url("${p.src}")`;s.style.clipPath=band(j?j/N:-.2,j===N-1?1.2:(j+1)/N,k);box.append(s);return s});return {p,box,parts,i}});
    const line=el('div','kv-luz-corte'),lines=[...Array(SK.cuts)].map(()=>{const l=el('i');line.append(l);return l});
    const blade=st.armas==='completo'?pic(K+'katana-acero.webp','kv-hoja'):st.armas==='sin'?pic(K+'cuchillo-yanagiba.webp','kv-hoja kv-cuchillo'):null;
    art.append(bg,far,...flame,plate,...pieces.map(x=>x.box),...steam,line);if(blade)art.append(blade);
    const copy=el('div','kv-copy'),h1=el(extra.heading||'h1','kv-marca');h1.append(...M.brand.split(' ').flatMap((w,i)=>[i?' ':'',el('span','',w)]));
    const acts=el('div','kv-acciones');
    const reserve=el('a','kv-boton','');reserve.href=extra.reserveHref||'#reservar';reserve.textContent=S.reserve;reserve.dataset.kv='reserve';
    const see=el('a','kv-boton kv-boton-2',S.see);see.href=extra.menuHref||'#signature';see.dataset.kv='menu';acts.append(reserve,see);
    on(reserve,'click',e=>{emit('cta',{id:'reserve'});if(extra.onReserve){e.preventDefault();extra.onReserve()}});on(see,'click',e=>{emit('cta',{id:'menu'});if(extra.onMenu){e.preventDefault();extra.onMenu()}});
    copy.append(h1,acts);
    const foot=el('div','kv-pie'),dish=el('div','kv-firma');
    if(d){dish.append(el('p','kv-firma-t',S.firma));const row=el('p','kv-firma-n');row.append(el('strong','',d.name),' ',el('span','',d.price));dish.append(row);if(d.kind!=='local'&&d.image)dish.append(el('small','',S.generic))}
    const ol=el('ol','kv-golpes'),beats=M.beats.map(t=>{const li=el('li','',t);ol.append(li);return li});
    const tools=el('div','kv-mandos'),go=el('button','kv-mando',S.skip);go.type='button';go.dataset.kv='play';tools.append(go);
    let sb=null;if(st.sonido){sb=el('button','kv-mando',S.off);sb.type='button';sb.dataset.kv='sound';sb.setAttribute('aria-pressed','false');on(sb,'click',()=>{const v=snd.toggle();sb.textContent=v?S.on:S.off;sb.setAttribute('aria-pressed',v?'true':'false')});tools.append(sb)}
    const hint=el('p','kv-pista',S.hint);hint.setAttribute('aria-hidden','true');
    foot.append(dish,ol,tools);R.append(art,copy,hint,foot);

    let g=null;
    const measure=()=>{const W=R.clientWidth,H=R.clientHeight,wide=W>=820;g={W,H,wide,cx:wide?W*.655:W*.5,cy:wide?H*.47:H*.44,s:wide?Math.min(H*.66,W*.4):Math.min(W*.86,H*.42)};
      fit(h1,wide?Math.min(150,W*.105):Math.min(76,W*.19),30,copy.clientWidth);
      /* en móvil el plato ocupa el hueco que dejan el nombre y el texto, sin pisarlos */
      if(!wide){dish.style.transform='none';const o=R.getBoundingClientRect().top,a=h1.getBoundingClientRect().bottom-o,b=dish.getBoundingClientRect().top-o;if(b-a>120){g.s=Math.min(W*.86,b-a-4);g.cy=(a+b)/2}}
      art.style.setProperty('--kv-s',g.s+'px')};
    /* p: 0 reposo · .22–.34 corte · .34–.5 se separan · .44–.72 fuego o vapor · .55–.86 plato · 1 final */
    function paint(p){
      if(!g)return;const {W,H,cx,cy,s,wide}=g,amp=[.6,1,1.35][st.intensity],slow=st.skin==='samurai';
      const focus=seg(p,.06,.26);far.style.opacity=focus;bg.style.transform=`scale(${1+.045*io(seg(p,0,1))})`;far.style.transform=`scale(${1.06+.045*io(seg(p,0,1))})`;
      const n=pieces.length;
      pieces.forEach(({p:q,box,parts,i})=>{
        const h=s*q.size*(n>1?.86:1),w=h*q.r,come=io(seg(p,.02,.2)),x=cx+(n>1?(i-.5)*s*.52:0),rx=wide?W*.5+(i-(n-1)/2)*s*.3:W*.2+i*W*.2,ry=wide?H*.6:H*.52;
        const gone=seg(p,.54,.72),X=mix(rx,x,come),Y=mix(ry,cy,come),z=mix(wide?.42:.38,1,come);
        box.style.width=w+'px';box.style.opacity=gone>=1?0:1;box.style.visibility=gone>=1?'hidden':'visible';
        box.style.transform=`translate(${X-w/2}px,${Y-h/2}px) scale(${z}) rotate(${mix(-6,i?5:-3,come)}deg)`;
        parts.forEach((e,j)=>{const t0=slow?.31:.25+j*.022,u=out(seg(p,t0,t0+.2)),v=(j-(N-1)/2)/Math.max(1,(N-1)/2),drop=io(gone),live=u*(1-drop);
          e.style.transform=`translate(${v*live*9*amp}%,${v*live*(slow?11:15)*amp+0}%) translate(${(cx-X)*drop}px,${(cy-Y)*drop}px) rotate(${v*live*(slow?3:7)*amp}deg) scale(${1-.62*drop})`;e.style.opacity=1-seg(p,.65,.72)});
      });
      /* la línea de luz: nace en una punta, cruza y se apaga */
      const L=Math.hypot(W,H)*1.15;line.style.transform=`translate(${cx-L/2}px,${cy}px) rotate(-13deg)`;line.style.width=L+'px';
      lines.forEach((e,j)=>{const a=slow?.22:.21+j*.035,b=a+(slow?.12:.05),o=seg(p,a,b),f=seg(p,b,b+(slow?.16:.08));e.style.transform=`translateY(${(j-(SK.cuts-1)/2)*s*.17}px) scaleX(${io(o)})`;e.style.opacity=o>0?(1-f)*.95:0});
      if(blade){const o=io(seg(p,slow?.2:.2,slow?.36:.32)),bw=(st.armas==='completo'?1.15:.8)*Math.max(s*1.5,wide?W*.5:W*.95),x=mix(-bw*1.15,W+bw*.25,o),dx=x+bw/2-cx;blade.style.width=bw+'px';blade.style.opacity=o>0&&o<1?1:0;
        blade.style.transform=`translate(${x}px,${cy-dx*Math.tan(13*Math.PI/180)-bw*.05}px) rotate(-13deg)`}
      const wok=d?.gesture==='wok',cold=d?.gesture==='sushi'||d?.gesture==='postre';
      flame.forEach((e,i)=>{const o=wok?bump(seg(p,.44+i*.04,.74+i*.03)):0;e.style.opacity=o*.95;e.style.width=s*(1.05-i*.25)+'px';e.style.transform=`translate(${cx-s*(.62-i*.36)}px,${cy+s*.5-s*1.35*(.55+.45*o)}px) scale(${i?-1:1},${.55+.45*o})`});
      const land=out(seg(p,.55,.86));plate.style.width=plate.style.height=s+'px';plate.style.opacity=seg(p,.55,.63);plate.style.visibility=p>.55?'visible':'hidden';
      plate.style.transform=`translate(${cx-s/2}px,${cy-s/2+(1-land)*s*.12}px) scale(${mix(slow?1.12:1.3,1,land)}) rotate(${(1-land)*(slow?-4:-14)*amp}deg)`;
      steam.forEach((e,i)=>{const rise=seg(p,.4+i*.06,1),peak=cold?bump(seg(p,.42+i*.04,.8))*.3:Math.min(seg(p,.42+i*.05,.62),1-.55*seg(p,.8,1))*.8,w=s*(i?.85:1.1);e.style.width=w+'px';e.style.opacity=peak;e.style.transform=`translate(${cx-w/2+(i?s*.16:-s*.1)}px,${cy-s*(.75+.22*rise)}px) scaleX(${i?-1:1})`});
      const end=seg(p,.8,.94);dish.style.opacity=end;dish.style.transform=`translateY(${(1-out(end))*14}px)`;
      [[.2,.42],[.42,.62],[.62,2]].forEach(([a,b],i)=>beats[i].dataset.on=p>=a&&p<b?'1':'0');
      hint.style.opacity=1-seg(p,.02,.12);R.style.setProperty('--kv-corte',io(seg(p,.24,.7)));R.dataset.p=p.toFixed(3);
    }
    const C=clock(paint);let played=false,busy=false,touched=false;
    const label=()=>{go.textContent=busy?S.skip:C.v>0?S.again:S.hintKey;R.dataset.state=busy?'playing':C.v>=1?'done':'rest'};
    async function play(from=0,byHand=false){if(calm()){C.set(1);busy=false;played=true;label();return}
      played=true;busy=true;C.set(from);label();if(byHand)snd.play('corte');emit('hero-play',{hand:byHand});await C.run(1,SK.hero*(1-from));if(C.v>=1){busy=false;label();emit('hero-done')}}
    function skip(){C.set(1);busy=false;played=true;label();emit('hero-skip')}
    on(go,'click',()=>{touched=true;busy?skip():play(0,true)});
    /* cortar con el dedo o el ratón; en vertical la página se desplaza como siempre (touch-action: pan-y) */
    let drag=null;
    on(art,'pointerdown',e=>{if(e.button||calm())return;drag={x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
    on(root,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.on){if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.2)return;drag.on=true;touched=true;busy=false;C.set(.2)}C.set(.2+.12*clamp(Math.abs(dx)/(g.W*.45)))});
    const drop=e=>{if(!drag)return;const was=drag.on;drag=null;if(!was)return;if(e.type==='pointerup'&&C.v>.24)play(C.v,true);else{C.run(0,300).then(()=>label())}};
    on(root,'pointerup',drop);on(root,'pointercancel',drop);
    measure();paint(0);label();
    let rz=0;on(root,'resize',()=>{root.cancelAnimationFrame(rz);rz=root.requestAnimationFrame(()=>{measure();paint(C.v)})});
    if(doc.fonts){doc.fonts.load(st.skin==='ninja'?'40px "Dela Gothic One"':'500 40px "Shippori Mincho"').then(()=>{if(!ac.signal.aborted){measure();paint(C.v)}}).catch(()=>{})}
    on(doc.fonts||new EventTarget(),'loadingdone',()=>{measure();paint(C.v)});
    /* sola, una vez, cuando se ve y las fotos están */
    let timer=0,seen=false;const ready=Promise.all([bg,plateImg,...M.pieces.map(p=>{const i=new Image();i.src=p.src;return i})].filter(Boolean).map(i=>i.decode?.().catch(()=>{})));
    const begin=()=>{if(played||touched||ac.signal.aborted||!seen)return;if(calm()){play();return}clearTimeout(timer);timer=setTimeout(()=>{if(!played&&!touched&&seen&&!ac.signal.aborted)play()},extra.wait??1300)};
    const eye=new IntersectionObserver(([e])=>{seen=e.isIntersecting&&e.intersectionRatio>.45;R.dataset.seen=e.isIntersecting?'1':'0';if(seen)ready.then(begin)},{threshold:[0,.5]});eye.observe(R);
    if(calm()){played=true;C.set(1);label()}
    ready.then(()=>{R.dataset.ready='1'});
    return {root:R,model:M,play:()=>play(0,true),skip,at:p=>{played=touched=true;busy=false;clearTimeout(timer);C.set(p);label()},state:()=>({p:C.v,state:R.dataset.state,calm:calm()}),destroy(){clearTimeout(timer);ac.abort();eye.disconnect();C.stop();R.remove()}};
  }

  /* ───────── carta: Carta Ninja ───────── */
  function mountCarta(host,project,raw,extra={}){
    const M=model(project,raw,extra.lang),S=STR[M.lang],{R,st,calm,on,ac}=shell(host,'kv-carta',M,extra),SK=SKINS[st.skin],snd=sound(st,emit),actions=extra.actions||(()=>[]);
    const head=el('header','kv-cab');head.append(el(extra.heading||'h2','kv-titulo',S.menu));
    if(st.sonido){const sb=el('button','kv-mando',S.off);sb.type='button';sb.dataset.kv='sound';sb.setAttribute('aria-pressed','false');on(sb,'click',()=>{const v=snd.toggle();sb.textContent=v?S.on:S.off;sb.setAttribute('aria-pressed',v?'true':'false')});head.append(sb)}
    const nav=el('nav','kv-cats');nav.setAttribute('aria-label',S.cats);R.append(head,nav);
    const star=st.skin==='ninja'&&st.armas==='completo',rows=new Map(),lists=new Map(),tabs=new Map();let cat='',open=null;
    for(const c of M.cats){
      const b=el('button','kv-cat',c.name);b.type='button';b.dataset.cat=c.id;const m=star?pic(K+'estrella-acero.webp','kv-estrella'):el('i','kv-sello');m.setAttribute?.('aria-hidden','true');b.append(m);tabs.set(c.id,b);nav.append(b);
      const ul=el('ul','kv-lista');ul.dataset.cat=c.id;ul.setAttribute('aria-label',c.name);ul.hidden=true;lists.set(c.id,ul);R.append(ul);
      for(const d of c.dishes){
        const li=el('li','kv-fila'),id='kv-'+root.CartaPop.slug(d.id),btn=el('button','kv-nombre');li.dataset.dish=d.id;li.dataset.gesture=d.gesture;btn.type='button';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',id);
        const nm=el('span','kv-nom',d.name);nm.dataset.t=d.name;btn.append(nm,el('i','kv-corte'),el('span','kv-precio',d.price));
        const stage=el('div','kv-escena');stage.id=id;stage.hidden=true;
        const info=el('div','kv-datos');if(d.desc)info.append(el('p','',d.desc));info.append(el('p','kv-alergenos',`${S.allergens}: ${d.allergens||S.askAll}`));
        const tag=[d.id===st.firma&&S.house,d.sold&&S.sold].filter(Boolean).join(' · ');if(tag)info.append(el('p','kv-marca-plato',tag));
        li.append(btn,stage,info);ul.append(li);const r={d,li,btn,stage,nm,built:null};rows.set(d.id,r);r.clock=clock(p=>paint(r,p));
        on(btn,'click',()=>open===r?shut():reveal(r));
      }
      on(b,'click',()=>{if(cat!==c.id)snd.play('sello');select(c.id)});
    }
    on(nav,'keydown',e=>{const t=[...tabs.values()],i=t.indexOf(doc.activeElement),n={ArrowRight:1,ArrowLeft:-1}[e.key];if(i<0||!n)return;e.preventDefault();t[(i+n+t.length)%t.length].focus()});
    /* en el documento: Safari no da el foco al botón que se pulsa */
    on(doc,'keydown',e=>{if(e.key==='Escape'&&open&&!e.defaultPrevented){e.preventDefault();const b=open.btn;shut();b.focus({preventScroll:true})}});
    function select(id,{quiet=false}={}){
      if(id===cat)return;if(open)shut(true);cat=id;
      for(const [k,b] of tabs){const a=k===id;b.setAttribute('aria-pressed',a?'true':'false');lists.get(k).hidden=!a;if(a&&!quiet&&!calm()){b.dataset.hit='0';void b.offsetWidth;b.dataset.hit='1'}}
      /* solo se mueve la fila de categorías, nunca la página */
      const b=tabs.get(id),l=b.offsetLeft-nav.offsetLeft;if(l<nav.scrollLeft||l+b.offsetWidth>nav.scrollLeft+nav.clientWidth)nav.scrollLeft=l-24;emit('category',{category:id});
    }
    /* la escena de un plato se monta al pulsarlo: hasta entonces no se pide ninguna foto */
    function build(r){
      if(r.built)return r.built;const d=r.d,box=el('div','kv-cuadro'),x={box};box.setAttribute('aria-hidden','true');
      const back=pic(SK.scene,'kv-fondo');box.append(back);
      if(d.gesture==='wok'){x.flame=[0,1].map(()=>{const f=pic(K+'llama-real.webp','kv-luz');box.append(f);return f})}
      const src=d.gesture==='ramen'&&d.kind==='orientativa'&&/ramen/.test(plain(d.name))?NOODLES:d.image;x.noodles=src===NOODLES;
      x.dish=el('div','kv-comida');x.half=[0,1].map(()=>{const h=el('i'),im=pic(src);h.append(im);x.dish.append(h);return h});watch(x.half[0].firstChild,x.dish);box.append(x.dish);
      if(d.gesture==='ramen'){x.sticks=pic(STICKS,'kv-palillos');box.append(x.sticks)}
      if(['ramen','vapor','wok'].includes(d.gesture)){x.steam=[0,1].map(()=>{const f=pic(K+'vapor-real.webp','kv-luz');box.append(f);return f})}
      x.line=el('i','kv-filo');box.append(x.line);r.stage.append(box);
      if(d.kind!=='local')r.stage.append(el('p','kv-nota',S.generic));
      const acts=actions(d);if(acts.length){const a=el('div','kv-acciones');for(const q of acts){const b=el('button','kv-boton'+(a.childElementCount?' kv-boton-2':''),q.label);b.type='button';b.dataset.kv=q.id;b.addEventListener('click',()=>{emit('cta',{id:q.id,dish:d.id});q.run(d,b)});a.append(b)}r.stage.append(a)}
      x.ready=Promise.all(x.half.map(h=>h.firstChild.decode?.().catch(()=>{})));return r.built=x;
    }
    function paint(r,p){
      const x=r.built,{li,stage,d}=r,amp=[.6,1,1.4][st.intensity],slow=st.skin==='samurai';
      /* el nombre: se parte, deja pasar la luz y se vuelve a cerrar entero */
      li.style.setProperty('--c',(bump(seg(p,0,.5))*(slow?9:15)*amp).toFixed(2)+'px');li.dataset.cut=p>0&&p<.5?'1':'0';li.style.setProperty('--f',io(seg(p,.02,.24)).toFixed(3));li.style.setProperty('--fo',(1-seg(p,.28,.5)).toFixed(3));
      if(!x)return;const W=r.w,H=r.h,s=Math.min(H*(d.gesture==='wok'?.86:.94),W*.86),q=seg(p,.22,1),e=out(q),cx=W/2,cy=H/2,t=d.gesture;
      stage.style.height=(r.full*io(seg(p,.1,.52))).toFixed(1)+'px';stage.style.opacity=seg(p,.12,.3);
      let gap=0,ang=-14,y=0,rot=0,z=1,sy=1;
      if(t==='sushi'||t==='corte'){gap=(1-e)*(slow?.3:.4)*amp;rot=(1-e)*(slow?-2:-7)}
      else if(t==='postre'){ang=82;gap=(1-io(q))*.16;z=mix(1.06,1,io(q))}
      else if(t==='ramen'){y=(1-e)*.16;sy=mix(.25,1,io(seg(q,.25,.85)))}
      else if(t==='wok'){y=-bump(seg(q,.2,.75))*.13*amp;rot=bump(seg(q,.2,.75))*(slow?3:8)*amp}
      else if(t==='vapor')z=mix(.94,1,e);
      x.dish.style.width=x.dish.style.height=s+'px';x.dish.style.transform=`translate(${cx-s/2}px,${cy-s/2+y*H}px) rotate(${rot}deg) scale(${z})`;x.dish.style.opacity=seg(p,.2,.42);
      const a=ang*Math.PI/180,nx=-Math.sin(a),ny=Math.cos(a),lx=Math.cos(a),ly=Math.sin(a);
      x.half.forEach((h,i)=>{const v=i?1:-1;
        if(x.noodles){h.style.clipPath=i?'inset(50% 0 0 0)':'inset(0 0 49.6% 0)';h.style.transformOrigin='50% 50%';h.style.transform=i?'none':`scaleY(${sy})`;return}
        const full=gap<.002;h.style.visibility=full&&i?'hidden':'visible';
        h.style.clipPath=full?'none':t==='postre'?(i?'polygon(57% 0,100% 0,100% 100%,43% 100%)':'polygon(0 0,57% 0,43% 100%,0 100%)'):(i?band(.5,1.4,.125):band(-.4,.5,.125));
        h.style.transform=`translate(${(v*(nx*gap*.5+(t==='postre'?0:lx*gap*.35))*s).toFixed(1)}px,${(v*(ny*gap*.5+(t==='postre'?0:ly*gap*.35))*s).toFixed(1)}px)`});
      x.line.style.transform=`translate(-10%,${cy}px) rotate(${ang}deg) scaleX(${io(seg(p,.14,.4))})`;x.line.style.opacity=(1-seg(p,.4,.62))*(p>.1?1:0);
      if(x.sticks){const dip=seg(q,.05,.4),lift=io(seg(q,.45,.95)),w=s*.62;x.sticks.style.width=w+'px';x.sticks.style.opacity=seg(q,.02,.2);x.sticks.style.transform=`translate(${cx+s*.03+(1-out(dip))*s*.4}px,${cy-s*(x.noodles?.92:.66)-(1-out(dip))*s*.3+(x.noodles?(1-lift)*s*.34:-lift*s*.1)}px)`}
      if(x.flame)x.flame.forEach((f,i)=>{const o=bump(seg(q,.02+i*.07,.62+i*.1));f.style.opacity=o;f.style.width=s*(1-.2*i)+'px';f.style.transform=`translate(${cx-s*(i?.15:.85)}px,${H-s*1.25*(.5+.5*o)}px) scale(${i?-1:1},${.5+.5*o})`});
      if(x.steam)x.steam.forEach((f,i)=>{const w=s*1.05,v=i?1:-1;
        if(t==='vapor'){const o=io(seg(q,.3,1));f.style.width=w*1.25+'px';f.style.opacity=(.72-.5*o)*seg(q,0,.12);f.style.transform=`translate(${cx-w*.625+v*o*s*.62}px,${cy-s*.8}px) scaleX(${v})`}
        else{const o=Math.min(seg(q,.15+i*.12,.6),1)*(t==='wok'?.45:.62);f.style.width=w+'px';f.style.opacity=o;f.style.transform=`translate(${cx-w/2+v*s*.14}px,${cy-s*(.72+.18*q)}px) scaleX(${v})`}});
    }
    function size(r){const w=r.li.clientWidth;r.w=w;r.h=Math.round(w>=720?Math.min(root.innerHeight*.56,470):Math.min(w*.92,root.innerHeight*.5));r.built.box.style.height=r.h+'px';const h=r.stage.style.height;r.stage.style.height='auto';r.full=r.stage.scrollHeight;r.stage.style.height=h}
    async function reveal(r,{focus=true}={}){
      if(open===r)return;if(open)shut();open=r;r.btn.setAttribute('aria-expanded','true');r.li.dataset.open='1';emit('dish',{dish:r.d.id,gesture:r.d.gesture});
      if(!r.d.image){/* sin foto fiable: el corte y el texto, sin inventar una imagen */
        if(calm())return;snd.play('corte');await r.clock.run(1,SK.open*.6);if(open===r)r.clock.set(0);return}
      build(r);r.stage.hidden=false;size(r);snd.play(r.d.gesture==='ramen'||r.d.gesture==='vapor'?'vapor':'corte');
      if(calm()){r.clock.set(1);r.stage.style.height='auto'}
      else{if(r.clock.v===0)r.clock.set(.001);await Promise.race([r.built.ready,new Promise(f=>setTimeout(f,900))]);if(open!==r)return;await r.clock.run(1,SK.open*(r.d.gesture==='postre'?1.5:1)*(1-r.clock.v));if(open!==r)return;r.stage.style.height='auto'}
      r.li.dataset.done='1';emit('open',{dish:r.d.id});
      const b=r.li.getBoundingClientRect(),off=(extra.offset||0)+8;if(focus&&(b.top<off||b.bottom>root.innerHeight))root.scrollBy({top:b.height>root.innerHeight-off||b.top<off?b.top-off:b.bottom-root.innerHeight+8,behavior:calm()?'instant':'smooth'});
    }
    async function shut(now=false){
      const r=open;if(!r)return;open=null;r.btn.setAttribute('aria-expanded','false');delete r.li.dataset.open;delete r.li.dataset.done;
      if(r.built){r.stage.style.height=r.stage.offsetHeight+'px';if(now||calm())r.clock.set(0);else await r.clock.run(0,SK.close);if(open!==r)r.stage.hidden=true}else r.clock.set(0);
      emit('close',{dish:r.d.id});
    }
    on(root,'resize',()=>{if(open?.built){size(open);paint(open,open.clock.v);if(open.clock.v>=1)open.stage.style.height='auto'}});
    if(M.cats.length)select(M.cats[0].id,{quiet:true});R.dataset.ready='1';
    return {root:R,model:M,select,openDish:id=>{const r=rows.get(id);if(!r)return;select(r.d.cat);return reveal(r)},close:()=>shut(),
      at:(id,p)=>{const r=rows.get(id);select(r.d.cat);if(open&&open!==r)shut(true);open=r;build(r);r.stage.hidden=false;r.btn.setAttribute('aria-expanded','true');size(r);return r.built.ready.then(()=>r.clock.set(p))},
      state:()=>({cat,dish:open?.d.id||null,p:open?.clock.v??0,calm:calm()}),destroy(){ac.abort();rows.forEach(r=>r.clock.stop());R.remove()}};
  }

  /* ───────── interruptor, estilos y web pública ───────── */
  const NIL='00000000-0000-4000-8000-000000000000';let statusPromise=null,stylePromise=null;
  const isLocal=()=>root.location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname);
  const ask=()=>fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:root.RestaurantLocal?.id()||NIL,action:'katana-status'})}).then(async r=>{const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true}).catch(()=>false);
  /* en localhost la web pública no pregunta (pruebas estáticas sin /api): apagado. Error o duda → apagado. */
  const serverOn=(force=false)=>!force&&isLocal()?Promise.resolve(false):statusPromise??=ask();
  const sheet=(href,wait)=>new Promise(r=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.dataset.katana='1';if(wait)l.onload=l.onerror=()=>r();else r();doc.head.append(l)});
  /* la hoja propia va antes que las letras: WebKit no aplica una hasta tener la anterior */
  const styles=()=>stylePromise??=(sheet('katana-viva.css',true).then(async()=>{for(let i=0;i<40&&!doc.querySelector('link[href="katana-viva.css"]')?.sheet;i++)await new Promise(r=>setTimeout(r,25));sheet('https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Shippori+Mincho:wght@500;600&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap')}));
  let menuPromise=null;const withMenu=()=>root.CartaPop?Promise.resolve():menuPromise??=new Promise((r,x)=>{const n=doc.createElement('script');n.src='carta-pop.js';n.onload=()=>r();n.onerror=()=>{menuPromise=null;n.remove();x(new Error('carta-pop.js'))};doc.head.append(n)});
  const cfg=k=>root.RestaurantStudioConfig?.get?.(k);let H=null,CA=null,key='',busy=null,again=false;
  function restore(){
    for(const q of [H,CA]){q?.inst.destroy();q?.box.remove()}if(H){const h=doc.querySelector('main .hero');if(h&&!cfg('modules.heroPortada.hero'))h.hidden=false}if(CA){const s=doc.getElementById('signature');if(s&&cfg('modules.cartaPop.enabled')!==true)s.hidden=false}
    H=CA=null;key='';doc.documentElement.classList.remove('kv-on-hero','kv-on-carta');delete doc.documentElement.dataset.katana;
  }
  async function syncOnce(){
    const st=settings(cfg('modules.katana'));if(!st.enabled){if(key||H||CA)restore();return}
    if(!(await serverOn())){restore();doc.documentElement.dataset.katana='asleep';return}
    const project=root.RestaurantStudioConfig?.snapshot?.()||{},lang=(doc.documentElement.lang||'es').slice(0,2),want=JSON.stringify([project.modules?.katana,lang,project.brand?.name,project.dishes,project.modules?.cellar,project.modules?.order?.unavailable]);
    if(want===key||CA?.inst.state().dish)return;
    await Promise.all([styles(),withMenu()]);restore();
    const bar=doc.querySelector('.topbar'),offset=bar?bar.offsetHeight+(parseFloat(getComputedStyle(bar).top)||0):0,reserve=doc.querySelector('.topbar .reserve-open'),hero=doc.querySelector('main .hero'),old=doc.getElementById('signature'),raw=project.modules?.katana;
    if(st.surface!=='carta'&&hero){const box=el('section','kv-publica');box.id='katana-hero';hero.before(box);H={box,inst:mountHero(box,project,raw,{lang,offset,onReserve:reserve?()=>reserve.click():null,onMenu:()=>(doc.getElementById('katana-carta')||doc.getElementById('signature'))?.scrollIntoView({behavior:root.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})})};hero.hidden=true;doc.documentElement.classList.add('kv-on-hero')}
    if(st.surface!=='hero'&&old){const box=el('section','kv-publica');box.id='katana-carta';box.setAttribute('aria-label',STR[lang==='en'?'en':'es'].menu);old.before(box);
      const en=lang==='en',acts=d=>{const O=root.RestaurantOrder,a=[];if(cfg('modules.order.enabled')===true&&O?.orderable?.(d.id))a.push({id:'order',label:cfg('modules.order.labels.add')||(en?'Add to order':'Añadir al pedido'),run:(x,from)=>O.add(x.id,{from})});if(reserve)a.push({id:'reserve',label:STR[en?'en':'es'].reserve,run:()=>reserve.click()});return a};
      CA={box,inst:mountCarta(box,project,raw,{lang,offset,actions:acts})};old.hidden=true;doc.documentElement.classList.add('kv-on-carta')}
    key=want;doc.documentElement.dataset.katana='awake';root.katanaViva={hero:H?.inst||null,carta:CA?.inst||null};root.ScrollTrigger?.refresh?.();
  }
  function sync(){if(busy){again=true;return busy}busy=(async()=>{do{again=false;await syncOnce()}while(again)})().catch(e=>{console.error('[katana]',e);restore()}).finally(()=>{busy=null});return busy}
  doc.addEventListener('click',e=>{if(!CA)return;const a=e.target.closest?.('a[href="#signature"]');if(!a||a.dataset.kv)return;e.preventDefault();CA.box.scrollIntoView({behavior:root.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})},true);
  doc.addEventListener('restaurant:config-applied',()=>{sync()});
  root.KatanaViva=Object.freeze({settings,model,gestureOf,mountHero,mountCarta,styles,withMenu,serverOn,sync,restore,SKINS,LOCALS,WEAPONS,GESTURES,PHOTOS,PIECES,SOUNDS});
  if(root.RestaurantStudioConfig)sync();
})(window);
