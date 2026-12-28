/* Taller de Animaciones (28/12/2026, lote C): «Plato al óleo» y «La cuadrilla del muro». Ver docs/TALLER-DE-ANIMACIONES.md.
   Es el único módulo donde se permite el dibujo (regla de Juan). Junto al dibujo de un plato sale siempre su foto real, el precio
   y los alérgenos; si no se conocen, se dice «pregunta al local», nunca que no hay.
   create() prepara una escena; paint(x,segundos) la dibuja. Depende solo del segundo: vista previa y archivo son iguales. */
(function(root){
  'use strict';
  const I=root.RestaurantIdiomas,V=root.VideoPlatos,Oleo=root.TallerOleo;if(!I||!V||!Oleo)return;
  const DIR='assets/biblioteca/taller-animaciones/',canvas=Oleo.canvas,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
  const seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=t=>t*t*(3-2*t),out=t=>1-(1-t)**3,back=t=>1+2.2*(t-1)**3+1.2*(t-1)**2;
  const FRAMES={nogal:'Nogal',oro:'Oro',negro:'Negro'},SECONDS=[10,15,30],TEXT_LINES=5;
  I.add({'Nogal':'Walnut','Oro':'Gold','Negro':'Black','Alérgenos':'Allergens','Pregunta al local':'Ask the restaurant','Imagen orientativa':'Illustrative image','Sin la foto no se puede pintar el plato':'The dish cannot be painted without its photo'});

  /* ───────── lo que se dice del plato ───────── */
  /* los 14 de declaración obligatoria, con las formas en que los escribe la carta; lo que no se reconozca se deja como está */
  const ALLERGENS={gluten:'gluten',trigo:'wheat',crustaceos:'crustaceans',crustaceo:'crustaceans',marisco:'shellfish',huevos:'eggs',huevo:'egg',pescado:'fish',pescados:'fish',cacahuetes:'peanuts',cacahuete:'peanuts',soja:'soya',lacteos:'milk',lacteo:'milk',leche:'milk','frutos secos':'tree nuts','frutos-secos':'tree nuts','frutos de cascara':'tree nuts',apio:'celery',mostaza:'mustard',sesamo:'sesame',sulfitos:'sulphites',altramuces:'lupin',moluscos:'molluscs'};
  const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const SAID=Object.fromEntries([['gluten','gluten'],['wheat','trigo'],['crustaceans','crustáceos'],['shellfish','marisco'],['egg','huevo'],['eggs','huevo'],['fish','pescado'],['peanut','cacahuetes'],['peanuts','cacahuetes'],['soy','soja'],['soya','soja'],['milk','lácteos'],['dairy','lácteos'],['nuts','frutos secos'],['tree nuts','frutos secos'],['celery','apio'],['mustard','mostaza'],['sesame','sésamo'],['sulphites','sulfitos'],['sulfites','sulfitos'],['lupin','altramuces'],['molluscs','moluscos'],['mollusks','moluscos']]);
  function allergens(value,lang){
    const parts=(Array.isArray(value)?value:V.txt(value).split(/[·,;/]|\s+y\s+/)).map(v=>V.txt(typeof v==='string'?v:v?.name)).filter(Boolean);if(!parts.length)return '';
    const said=parts.map(p=>lang==='en'?(Object.hasOwn(ALLERGENS,plain(p))?ALLERGENS[plain(p)]:p):p==='frutos-secos'?'frutos secos':Object.hasOwn(SAID,plain(p))?SAID[plain(p)]:p).join(', ');return said[0].toUpperCase()+said.slice(1);
  }

  /* ───────── imágenes ───────── */
  const image=async src=>{const im=new Image();if(/^https?:/.test(src)&&new URL(src).origin!==location.origin)im.crossOrigin='anonymous';im.src=src;await im.decode();return im};
  const art=n=>image(DIR+n+'.webp');
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,lumi=c=>lin(c[0])*.2126+lin(c[1])*.7152+lin(c[2])*.0722;
  const contrast=(a,b)=>{const x=lumi(a),y=lumi(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},css=(c,a=1)=>`rgba(${c.map(v=>Math.round(v))},${a})`;
  /* el muro va del color de la marca; si es casi blanco o casi negro no parece pintura, y se usa el verde de la casa */
  function paintOf(accent){const c=/^#[0-9a-f]{6}$/i.test(accent||'')?rgb(accent):null,l=c&&lumi(c),base=c&&l>.012&&l<.62?c:[31,92,80],light=[255,246,228],dark=[34,26,20];return {base,ink:contrast(base,light)>=contrast(base,dark)?light:dark}}
  function dye(img,color,w=img.width,h=img.height){const c=canvas(w,h),x=c.getContext('2d');x.drawImage(img,0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle=css(color.map(v=>Math.min(255,v*1.34)));x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0,w,h);return c}

  /* ───────── letras ───────── */
  const SIGN='"Barlow Condensed","Arial Narrow",sans-serif',CARD='Georgia,"Times New Roman",serif',UI='"Instrument Sans",system-ui,sans-serif';
  function wrap(x,text,max){const l=[];let s='';for(const w of text.split(' ')){const n=s?s+' '+w:w;if(s&&x.measureText(n).width>max){l.push(s);s=w}else s=n}if(s)l.push(s);return l}
  function fit(x,text,font,size,max,rows,min){for(let s=size;;s*=.94){x.font=font.replace('$',s.toFixed(1));const l=wrap(x,text,max);if(l.length<=rows&&l.every(v=>x.measureText(v).width<=max)||s<=min){if(l.length>rows){l.length=rows;while(l[rows-1].length>1&&x.measureText(l[rows-1]+'…').width>max)l[rows-1]=l[rows-1].slice(0,-1);l[rows-1]+='…'}return {s,l}}}}

  /* ───────── la cartela: foto real, nombre, precio y alérgenos ───────── */
  function label(S,w,h){
    const c=canvas(w*S.k,h*S.k),x=c.getContext('2d'),d=S.dish,p=S.photo,pad=Math.min(w,h)*.075;x.scale(S.k,S.k);x.fillStyle='#fbf8f1';x.fillRect(0,0,w,h);x.strokeStyle='rgba(60,45,30,.18)';x.lineWidth=1.5;x.strokeRect(.75,.75,w-1.5,h-1.5);
    const wide=w>h*1.3,box=wide?{x:pad,y:pad,w:Math.min(h-pad*2,w*.40),h:h-pad*2}:{x:pad,y:pad,w:w-pad*2,h:h*.44};
    x.fillStyle='#ece5d8';x.fillRect(box.x,box.y,box.w,box.h);x.save();x.beginPath();x.rect(box.x,box.y,box.w,box.h);x.clip();
    const q=(S.cut?Math.min:Math.max)(box.w/p.width,box.h/p.height)*(S.cut?.96:1);x.imageSmoothingQuality='high';x.drawImage(p,box.x+(box.w-p.width*q)/2,box.y+(box.h-p.height*q)/2,p.width*q,p.height*q);x.restore();
    const L=wide?box.x+box.w+pad*1.1:pad,W=w-L-pad,note=d.own?'':I.t('Imagen orientativa',null,S.lang),known=allergens(d.allergens,S.lang),al=I.t('Alérgenos',null,S.lang)+': '+(known||I.t('Pregunta al local',null,S.lang));
    let u=Math.min(w*(wide?.066:.098),h*(wide?.125:.082));
    /* todo entra siempre: si no cabe, baja el cuerpo de todo a la vez */
    for(;;u*=.95){
      const n=fit(x,d.name,`400 $px ${CARD}`,u*1.25,W,3,u*.6),a=(x.font=`500 ${u*.62}px ${UI}`,wrap(x,al,W)),room=(wide?h-pad*2:h-box.y-box.h-pad*1.6),tall=n.s*1.12*n.l.length+(d.price?u*1.35:0)+a.length*u*.8+(note?u*.75:0)+u*.35;
      if(tall>room&&u>9)continue;
      let y=wide?pad+(room-tall)/2:box.y+box.h+pad*.7;x.fillStyle='#211c17';x.textBaseline='alphabetic';x.font=`400 ${n.s}px ${CARD}`;for(const l of n.l){y+=n.s*1.12;x.fillText(l,L,y-n.s*.16)}
      if(d.price){y+=u*1.35;x.font=`700 ${u*1.02}px ${UI}`;x.fillText(d.price,L,y-u*.3)}
      y+=u*.35;x.font=`500 ${u*.62}px ${UI}`;for(const l of a){y+=u*.8;x.fillText(l,L,y-u*.18)}
      if(note){y+=u*.75;x.fillStyle='#6a6056';x.fillText(note,L,y-u*.14)}break;
    }
    return {c,w,h,text:[d.name,d.price,al,note].filter(Boolean)};
  }
  function drawLabel(x,S,t,at,tilt=0){
    const L=S.label,a=out(seg(t,at,at+.35));if(!L||a<=0)return;const r=S.L.card,z=mix(1.14,1,back(seg(t,at,at+.5)));
    x.save();x.globalAlpha=a;x.translate(r.x+r.w/2,r.y+r.h/2);x.rotate(tilt*(2-a));x.scale(z,z);x.shadowColor='rgba(50,34,20,.42)';x.shadowBlur=26*S.k;x.shadowOffsetX=8*S.k;x.shadowOffsetY=13*S.k;x.drawImage(L.c,-r.w/2,-r.h/2,r.w,r.h);x.restore();
  }

  /* la foto, tal como la ve el pintor: el plato recortado va sobre su mesa; una foto con fondo se encuadra */
  function scenePhoto(S,w,h){
    const c=canvas(w,h),x=c.getContext('2d'),p=S.photo,q=x.createRadialGradient(w*.3,h*.2,w*.04,w*.5,h*.5,Math.hypot(w,h)*.62);q.addColorStop(0,'#c49a66');q.addColorStop(.5,'#80583a');q.addColorStop(1,'#3b2618');x.fillStyle=q;x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';
    if(S.cut){const k=Math.min(w*.93/p.width,h*.86/p.height);x.shadowColor='rgba(20,10,4,.75)';x.shadowBlur=w*.055;x.shadowOffsetX=w*.03;x.shadowOffsetY=w*.036;x.drawImage(p,(w-p.width*k)/2,(h-p.height*k)/2,p.width*k,p.height*k)}
    else{const k=Math.max(w/p.width,h/p.height);x.drawImage(p,(w-p.width*k)/2,(h-p.height*k)/2,p.width*k,p.height*k)}
    return c;
  }
  const light=(x,S,cx,cy)=>{const g=x.createRadialGradient(cx,cy,S.W*.12,cx,cy,Math.hypot(S.W,S.H)*.72);g.addColorStop(0,'rgba(255,240,212,.10)');g.addColorStop(.45,'rgba(80,50,26,.10)');g.addColorStop(1,'rgba(38,22,12,.62)');x.fillStyle=g;x.fillRect(0,0,S.W,S.H)};

  /* ───────── 1 · Plato al óleo ───────── */
  /* hueco: donde va el lienzo; card: donde va la cartela. En vertical se deja libre lo que tapan los botones de las redes */
  const OIL={vertical:{hole:[540,690,640],card:[160,1212,760,340]},retrato:{hole:[540,448,492],card:[210,872,660,300]},cuadrado:{hole:[352,520,456],card:[704,280,320,480]},horizontal:{hole:[640,532,640],card:[1190,330,470,440]}};
  async function oil(S,o){
    const L=OIL[S.format],[cx,cy,w]=L.hole,h=w*1.25,[wall,frame]=await Promise.all([art('pared-cal'),art('marco-'+(FRAMES[o.frame]?o.frame:'nogal'))]);
    S.L={card:{x:L.card[0],y:L.card[1],w:L.card[2],h:L.card[3]}};S.label=label(S,L.card[2],L.card[3]);
    /* el lienzo se prepara algo mayor que el hueco: el borde queda debajo del marco */
    const z=1.32,pw=Math.min(1100,w*S.k*z),src=scenePhoto(S,pw,pw*1.25);
    S.oil=Oleo.create(src,{onState:o.onState,ground:[.82,.73,.58],order:(x,y,l,r)=>[0,.27,.56][l]+(.82*Math.hypot(x-.5,y-.5)/.707+.18*r)*[.32,.36,.42][l]});src.width=1;
    /* la sombra del marco llega al borde de su imagen: se apaga antes, para que no se vea el corte */
    const border=canvas(frame.width,frame.height),b=border.getContext('2d');S.trash.push(border);b.drawImage(frame,0,0);b.globalCompositeOperation='destination-in';
    for(const [x0,y0,x1,y1,a,z1] of [[0,0,1088,0,.09,.905],[0,0,0,1258,.08,.92]]){const g=b.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(a,'#000');g.addColorStop(z1,'#000');g.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=g;b.fillRect(0,0,1088,1258)}
    const A=S.seconds-3.2,end=A-1.5;S.marks={work:.05,done:end,label:A-.55};
    S.paint=(x,t)=>{
      /* empieza pegada al lienzo y se retira hasta enseñar el cuadro en la pared */
      const c=1-ease(seg(t,end*.62,A-.35)),near=mix(1,Math.max(S.W/(w*.94),S.H/(h*.94))*.98,c)*(1+.012*seg(t,A,S.seconds)),fx=mix(S.W/2,cx,c),fy=mix(S.H/2,cy,c),drift=c*Math.sin(t*.35)*10;
      x.save();x.translate(S.W/2,S.H/2);x.scale(near,near);x.translate(-fx-drift/near,-fy);
      const s=Math.max(S.W,S.H)*1.08;x.drawImage(wall,(S.W-s)/2,(S.H-s)/2,s,s);light(x,S,cx,cy-h*.35);
      /* arranca ya con unas pinceladas: el primer fotograma es la portada en las redes */const p=S.oil.paint(.11+.89*(ease(seg(t,S.marks.work,end))*.25+.75*seg(t,S.marks.work,end))),ow=w*1.03,oh=h*1.03;x.drawImage(p,cx-ow/2,cy-oh/2,ow,oh);
      /* sombra del marco sobre el lienzo */
      const g=x.createLinearGradient(0,cy-h/2,0,cy-h/2+h*.07);g.addColorStop(0,'rgba(20,10,4,.5)');g.addColorStop(1,'rgba(20,10,4,0)');x.fillStyle=g;x.fillRect(cx-w/2,cy-h/2,w,h*.07);const g2=x.createLinearGradient(cx-w/2,0,cx-w/2+w*.05,0);g2.addColorStop(0,'rgba(20,10,4,.38)');g2.addColorStop(1,'rgba(20,10,4,0)');x.fillStyle=g2;x.fillRect(cx-w/2,cy-h/2,w*.05,h);
      const f=w/680;x.drawImage(border,cx-544*f,cy-629*f,1088*f,1258*f);
      drawLabel(x,S,t,S.marks.label);x.restore();
    };
  }

  /* ───────── 2 · La cuadrilla del muro ───────── */
  /* u: píxeles por unidad de la figura (mide 3,6); wall: el mural; floor: donde el muro toca el suelo; end: dónde acaba el cocinero */
  const CREW={
    vertical:{u:150,wall:[80,210,920,900],floor:1650,end:285,card:[520,1206,480,440]},
    retrato:{u:116,wall:[70,64,940,716],floor:1240,end:215,card:[430,846,590,352]},
    cuadrado:{u:92,wall:[64,48,952,560],floor:1000,end:180,card:[360,664,660,300]},
    horizontal:{u:96,wall:[120,48,1680,570],floor:1000,end:420,card:[760,668,700,300]}};
  /* la figura en su celda de 640 × 600: 133,3 px por unidad; dónde agarra la vara con los brazos bajos y altos (medido en las imágenes) */
  const CELL=640/4.8,GRIP=[[429,247],[426.5,195.5]],BASE=538,END=12.6;
  const passes=[[0,.30,4],[.30,.64,5],[.64,1,6]];
  const T={walk:[0,1.7],turn:[1.7,2.05],roll:[2.15,4.7],swap:[4.7,5.6],dish:[5.6,9.7],sign:[9.7,11.3],line:[11.3,12],face:[12,12.45],card:12.1};
  /* el delantal, de la marca: solo cambia lo que en la figura es verde */
  function apron(g,w,h,to){const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){if(p[i+3]<8)continue;const r=p[i],v=p[i+1],b=p[i+2],k=clamp((v-Math.max(r*1.06,b*1.01))/12);if(k<=0)continue;const s=(r*.3+v*.59+b*.11)/110;for(let j=0;j<3;j++)p[i+j]=mix(p[i+j],Math.min(255,to[j]*s*1.05+10*s),k)}g.putImageData(d,0,0)}

  async function crew(S,o){
    const L=CREW[S.format],{u}=L,[mx,my,mw,mh]=L.wall,paint=paintOf(S.accent),k=S.k,kind=S.kind;
    const [wall,floor,sheet0,sheet1,vara,mango,sleeve,iron,hair,handle]=await Promise.all(['pared-ladrillo','suelo','pintor-hoja-0','pintor-hoja-1','vara','mango','rodillo-funda','rodillo-hierro','brocha-pelo','brocha-mango'].map(art));
    if(kind==='dish'){S.L={card:{x:L.card[0],y:L.card[1],w:L.card[2],h:L.card[3]}};S.label=label(S,L.card[2],L.card[3])}else S.L={};
    /* las 49 poses se recortan una vez, a la medida en que se van a ver, y se sueltan las dos hojas grandes */
    const cw=Math.round(4.8*u*k),chh=Math.round(4.5*u*k),cells=[];
    for(let n=0;n<49;n++){const a=n<28?sheet0:sheet1,q=n<28?n:n-28,c=canvas(cw,chh),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(a,q%6*640,Math.floor(q/6)*600,640,600,0,0,cw,chh);apron(g,cw,chh,paint.base);g.globalCompositeOperation='destination-in';{const f=g.createLinearGradient(0,0,cw,0);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(.16,'#000');f.addColorStop(.80,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(0,0,cw,chh)}cells.push(c);if(n%8===7)await new Promise(r=>setTimeout(r))}
    const B=Math.max(S.W,L.floor)*1.01,bx=(S.W-B)/2;

    /* lo que hay que pintar, colocado dentro del mural */
    const pad=mh*.05,wide=mw>mh*1.35,lines=[];let dish=null;
    const m=canvas(4,4).getContext('2d'),row=(text,x0,y0,s,w,align='center',thin)=>{const f=`${thin?600:700} ${s}px ${SIGN}`;m.font=f;const real=Math.min(m.measureText(text).width,w);lines.push({text,f,s,w:real,max:w,x:align==='center'?x0+(w-real)/2:x0,y:y0})};
    if(kind==='dish'){
      const size=wide?mh-pad*2:Math.min(mh*.655,mw-pad*2);dish=wide?{x:mx+pad*1.6,y:my+pad,s:size}:{x:mx+(mw-size)/2,y:my+pad*.7,s:size};
      const X=wide?dish.x+size+pad*1.4:mx+pad,W=wide?mx+mw-pad*1.6-X:mw-pad*2,Y=wide?my+pad:dish.y+size+pad*.2,H=wide?mh-pad*2.6:my+mh-pad*1.7-Y,f=fit(m,S.dish.name.toUpperCase(),`700 $px ${SIGN}`,wide?mh*.30:mh*.145,W,wide?4:2,18*S.W/1080),lh=f.s*1.1,y0=Y+(H-lh*f.l.length)/2;
      f.l.forEach((t,i)=>row(t,X,y0+lh*(i+.5),f.s,W,wide?'left':'center'));
    }else{
      const list=(kind==='name'?[S.brand,S.text]:S.text.split('\n')).map(V.txt).filter(Boolean).slice(0,TEXT_LINES),W=mw-pad*3,H=mh-pad*3.4;let sizes;
      for(let s=mh*(kind==='name'?.42:.24);;s*=.95){sizes=list.map((t,i)=>{const big=i===0;let q=big?s:s*(kind==='name'?.36:.62);m.font=`700 ${q}px ${SIGN}`;const real=m.measureText(t.toUpperCase()).width;return real>W?q*W/real:q});if(sizes.reduce((a,b)=>a+b*1.12,0)<=H||s<14)break}
      let y=my+pad*1.3+(H-sizes.reduce((a,b)=>a+b*1.12,0))/2;list.forEach((t,i)=>{row(t.toUpperCase(),mx+pad*1.5,y+sizes[i]*.56,sizes[i],W,'center',i>0);y+=sizes[i]*1.12});
    }
    const last=lines.at(-1),lineY=Math.min(last.y+last.s*.5+pad*.55,my+mh-pad*.7),lineL=Math.min(...lines.map(l=>l.x)),lineR=Math.max(...lines.map(l=>l.x+l.w));

    /* el óleo del plato, sin fondo: se pinta sobre el color del muro. Una foto con fondo se pinta en redondo, como un medallón */
    if(dish){
      const n=Math.min(1000,dish.s*k*(k<1?1.2:1)),src=canvas(n,n),g=src.getContext('2d'),p=S.photo;g.imageSmoothingQuality='high';
      if(S.cut){const q=n*.985/Math.max(p.width,p.height);g.drawImage(p,(n-p.width*q)/2,(n-p.height*q)/2,p.width*q,p.height*q)}
      else{g.beginPath();g.arc(n/2,n/2,n*.485,0,7);g.fillStyle=css(paint.ink);g.fill();g.beginPath();g.arc(n/2,n/2,n*.46,0,7);g.clip();const q=n*.92/Math.min(p.width,p.height);g.drawImage(p,(n-p.width*q)/2,(n-p.height*q)/2,p.width*q,p.height*q)}
      S.oil=Oleo.create(src,{onState:o.onState,order:born,life:.02});const tiny=canvas(24,24),tg=tiny.getContext('2d',{willReadFrequently:true});tg.drawImage(src,0,0,24,24);S.trash.push(src,tiny);S.tones=tg.getImageData(0,0,24,24).data;
      /* la sombra que deja el plato en el muro pintado */
      const sh=canvas(dish.s*k*1.2,dish.s*k*1.2),q=sh.getContext('2d');q.filter=`blur(${dish.s*k*.018}px)`;q.globalAlpha=.42;q.drawImage(src,sh.width/12+sh.width*.018,sh.height/12+sh.height*.026,sh.width/1.2,sh.height/1.2);q.filter='none';q.globalAlpha=1;q.globalCompositeOperation='source-in';q.fillStyle='#120b06';q.fillRect(0,0,sh.width,sh.height);S.under=sh;S.trash.push(sh);
    }

    /* el color del muro, con los bordes de rodillo y las vetas de cada pasada */
    const rnd=Oleo.dice(31),rw=1.16*u,cols=Math.ceil((mw-rw*.2)/(rw*.84)),step=(mw-rw)/(cols-1),coat=canvas(mw*k,mh*k),cx=coat.getContext('2d');cx.scale(k,k);
    for(let i=0;i<cols;i++){const x0=i*step,tone=(rnd()-.5)*.07;cx.fillStyle=css(paint.base.map(v=>v*(1+tone)));cx.beginPath();cx.moveTo(x0+rnd()*4,4+rnd()*9);for(let j=0;j<=10;j++)cx.lineTo(x0+rw*j/10,2+rnd()*11);for(let j=0;j<=24;j++)cx.lineTo(x0+rw-rnd()*3.4,12+(mh-24)*j/24);for(let j=10;j>=0;j--)cx.lineTo(x0+rw*j/10,mh-2-rnd()*13);for(let j=24;j>=0;j--)cx.lineTo(x0+rnd()*3.4,12+(mh-24)*j/24);cx.fill();
      for(let j=0;j<16;j++){cx.fillStyle=`rgba(${rnd()<.5?'255,255,255':'0,0,0'},${.015+rnd()*.035})`;cx.fillRect(x0+rnd()*rw,8+rnd()*20,1+rnd()*5,mh-20-rnd()*30)}}
    /* las letras, con la brocha algo seca */
    const words=canvas(mw*k,mh*k),wx=words.getContext('2d');wx.scale(k,k);wx.translate(-mx,-my);wx.fillStyle=css(paint.ink);wx.textBaseline='middle';for(const l of lines){wx.font=l.f;wx.fillText(l.text,l.x,l.y,l.max)}
    wx.lineCap='round';wx.lineWidth=Math.max(5,pad*.24);wx.strokeStyle=css(paint.ink);const under=canvas(mw*k,mh*k),ux=under.getContext('2d');ux.scale(k,k);ux.translate(-mx,-my);ux.lineCap='round';ux.lineWidth=wx.lineWidth;ux.strokeStyle=css(paint.ink);ux.beginPath();ux.moveTo(lineL,lineY+2);ux.quadraticCurveTo((lineL+lineR)/2,lineY-pad*.28,lineR,lineY);ux.stroke();
    for(const g of [wx,ux]){g.globalCompositeOperation='destination-out';for(let i=0;i<520;i++){g.fillStyle=`rgba(0,0,0,${.05+rnd()*.16})`;g.fillRect(mx+rnd()*mw,my+rnd()*mh,20+rnd()*90,.8+rnd()*1.6)}}
    /* el relieve del ladrillo vuelve a verse encima de la pintura */
    const rel=canvas(mw*k,mh*k),rx=rel.getContext('2d',{willReadFrequently:true});rx.drawImage(wall,-(mx-bx)*k,-my*k,B*k,B*k);{const d=rx.getImageData(0,0,rel.width,rel.height),p=d.data;for(let i=0;i<p.length;i+=4){const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/236,a=l<1?(1-l)*1.15:0;p[i]=20;p[i+1]=12;p[i+2]=6;p[i+3]=clamp(a,0,.8)*255}rx.putImageData(d,0,0)}
    const mural=canvas(mw*k,mh*k),q=mural.getContext('2d');S.trash.push(coat,words,under,rel,mural,...cells);

    /* ── el recorrido de la mano: qué herramienta lleva y dónde toca en cada momento ── */
    /* cada pincelada del plato nace cuando la brocha pasa por su altura y por su sitio */
    function born(x,y,l){const [a,b,n]=passes[l],r=Math.min(n-1,Math.floor(y*n)),f=(r+(r%2?1-x:x))/n;return a+(b-a)*f*.985}
    function brushAt(p){const l=p<passes[0][1]?0:p<passes[1][1]?1:2,[a,b,n]=passes[l],f=clamp((p-a)/(b-a))*n,r=Math.min(n-1,Math.floor(f)),q=clamp(f-r),x=r%2?1-q:q,turn=seg(q,.86,1)*.5+(r?.5*(1-seg(q,0,.14)):0)*-1;return [clamp(x,.03,.97),clamp((r+.5+(q>.5?turn:turn))/n,.03,.97)]}
    /* entre renglón y renglón, el tiempo de volver andando */const gap=i=>lines[i+1]?60+.55*Math.abs(lines[i].x+lines[i].w-lines[i+1].x):0,total=lines.reduce((a,l,i)=>a+l.w+gap(i),0);let acc=0;lines.forEach((l,i)=>{l.a=acc/total;acc+=l.w;l.b=acc/total;acc+=gap(i)});
    const span=kind==='dish'?T.sign:[T.swap[1],T.sign[1]];
    function hand(t){
      if(t<T.roll[0])return {tool:'roller',x:mx+rw/2,y:my+mh-u*.2,out:ease(seg(t,T.turn[1]-.12,T.roll[0]+.02))};
      if(t<T.roll[1]){const f=seg(t,...T.roll)*cols,i=Math.min(cols-1,Math.floor(f)),v=clamp(f-i),e=ease(clamp((v-.06)/.88)),up=i%2===0;const shift=i&&v<.12?1-v/.12:0;return {tool:'roller',x:mx+rw/2+(i-shift*.5)*step,y:my+u*.16+(mh-u*.32)*(up?1-e:e),out:1,col:i,v:e,up}}
      if(t<T.swap[1]){const h=seg(t,...T.swap),first=kind==='dish'?[dish.x+dish.s*.03,dish.y+dish.s*.125]:[lines[0].x,lines[0].y],x0=mx+rw/2+(cols-1)*step;/* recoge la vara, vuelve andando y la saca ya con la brocha */const y0=my+(cols%2?u*.16:mh-u*.16),g=ease(seg(h,.12,.95));return {tool:h<.5?'roller':'brush',x:mix(x0,first[0],g),y:mix(y0,first[1],g),out:h<.5?1-ease(seg(h,0,.3)):ease(seg(h,.7,1))}}
      if(kind==='dish'&&t<T.dish[1]){const [x,y]=brushAt(seg(t,...T.dish));return {tool:'brush',x:dish.x+x*dish.s,y:dish.y+y*dish.s,out:1,on:[x,y]}}
      if(t<span[1]){const p=seg(t,...span);let i=lines.findIndex(l=>p<=l.b);if(i<0)i=lines.length-1;const l=lines[i],q=clamp((p-l.a)/(l.b-l.a)),prev=lines[i-1];if(p<l.a&&prev){const g=ease((p-prev.b)/(l.a-prev.b));return {tool:'brush',x:mix(prev.x+prev.w,l.x,g),y:mix(prev.y,l.y,g),out:1}}return {tool:'brush',x:l.x+l.w*q,y:l.y+Math.sin(q*l.text.length*2.6)*l.s*.26,out:1}}
      if(t<T.line[1]){const p=ease(seg(t,...T.line));return {tool:'brush',x:mix(lineR,lineL,p),y:lineY,out:1}}
      return {tool:'brush',x:lineL,y:lineY,out:1-seg(t,T.line[1],T.line[1]+.12)};
    }
    /* el cocinero va detrás de su mano, con peso: se calcula una vez, de principio a fin, y luego solo se consulta */
    const N=Math.ceil(END*120)+1,pos=new Float32Array(N),lift=new Uint8Array(N),gx=(GRIP[0][0]-320)/CELL*u,stand=clamp(hand(T.roll[0]).x-gx+.5*u,1.35*u,S.W-1.9*u);let X=stand,vel=0,high=0;
    for(let i=0;i<N;i++){
      const t=i/120;if(t>=T.turn[1]&&t<T.line[1]){
        const h=hand(Math.min(t+.10,T.line[1])),reach=L.floor-2.21*u-h.y,lean=clamp(reach*.42,.5*u,1.5*u);let goal=X;const off=h.x-(X+gx);if(Math.abs(off)>lean)goal=h.x-gx-Math.sign(off)*lean;if(t>T.line[0])goal=mix(goal,L.end,seg(t,T.line[0]+.1,T.line[1]-.15));goal=clamp(goal,1.25*u,S.W-1.75*u);
        const acc=(goal-X)*95-vel*17;vel+=acc/120;X+=vel/120;const top=h.y<my+mh*.45;high=high?(h.y<my+mh*.58?1:0):top?1:0}
      if(t>=T.line[1]-.12){X=mix(X,L.end,.08)}pos[i]=X;lift[i]=high;
    }
    for(let i=0;i<N;i++)if(i/120>T.line[1])pos[i]=mix(pos[Math.floor(T.line[1]*120)],L.end,ease(seg(i/120,T.line[1],T.line[1]+.25)));
    const at=t=>Math.min(N-1,Math.max(0,Math.round(t*120)));

    /* rodillo y brocha se tiñen con lo que están pintando */
    const dyed=new Map(),tint=(img,name,c)=>{const key=name+c.map(v=>v>>4);let r=dyed.get(key);if(!r){if(dyed.size>40){for(const c of dyed.values())c.width=1;dyed.clear()}dyed.set(key,r=dye(img,c.map(v=>(v>>4)*16+8),180,180))}return r};
    function toneAt(h){if(!h.on)return paint.ink;const i=(clamp(h.on[1]*24|0,0,23)*24+clamp(h.on[0]*24|0,0,23))*4,p=S.tones;return p[i+3]<120?[236,230,218]:[p[i],p[i+1],p[i+2]]}

    function wallPaint(x,t,h){
      if(t<=T.roll[0])return;q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,mural.width,mural.height);
      if(t<T.roll[1]){const i=h.col??0;q.save();q.scale(k,k);q.beginPath();if(i)q.rect(-2,0,(i-1)*step+rw+2,mh);const y=h.y-my,x0=i*step;h.up?q.rect(x0,y,rw,mh-y):q.rect(x0,0,rw,y);q.clip();q.drawImage(coat,0,0,mw,mh);q.restore()}else q.drawImage(coat,0,0);
      q.save();q.scale(k,k);q.translate(-mx,-my);
      if(dish&&t>T.dish[0]){const p=seg(t,...T.dish);q.globalAlpha=ease(seg(p,.12,.62));const e=dish.s*.1;q.drawImage(S.under,dish.x-e,dish.y-e,dish.s+e*2,dish.s+e*2);q.globalAlpha=S.oil.gpu?1:ease(p);q.drawImage(S.oil.paint(p),dish.x,dish.y,dish.s,dish.s);q.globalAlpha=1}
      if(t>span[0]){const p=seg(t,...span);q.save();q.beginPath();for(const l of lines){const v=clamp((p-l.a)/(l.b-l.a));if(v<=0)continue;const X=l.x-l.s*.2+(l.w+l.s*(v>=1?.4:.2))*v;q.moveTo(l.x-l.s*.2,l.y-l.s*.55);for(let j=0;j<=8;j++)q.lineTo(X+(v<1?Math.sin(j*2.7+l.y)*l.s*.05:0),l.y-l.s*.55+l.s*1.1*j/8);q.lineTo(l.x-l.s*.2,l.y+l.s*.55);q.closePath()}q.clip();q.drawImage(words,mx,my,mw,mh);q.restore()}
      if(t>T.line[0]){const X=mix(lineR+20,lineL-20,ease(seg(t,...T.line)));q.save();q.beginPath();q.rect(X,my,mx+mw-X,mh);q.clip();q.drawImage(under,mx,my,mw,mh);q.restore()}
      q.restore();q.globalCompositeOperation='source-atop';q.drawImage(rel,0,0);x.drawImage(mural,mx,my,mw,mh);
    }
    function pole(x,t,h,X,g){
      if(h.out<=.02)return;const G=[X+(g[0]-320)/CELL*u,L.floor-(BASE-g[1])/CELL*u],dx=h.x-G[0],dy=h.y-G[1],far=Math.hypot(dx,dy),a=Math.atan2(dx,-dy),z=.0044*u,tip=(h.tool==='roller'?266:286)*z,reach=mix(.35*u,far-tip,h.out),grip=Math.min(1.02*u,Math.max(.4*u,reach));
      x.save();x.translate(G[0],G[1]);x.rotate(a);x.shadowColor='rgba(58,38,22,.38)';x.shadowBlur=.10*u*k;x.shadowOffsetX=.20*u*k;x.shadowOffsetY=.09*u*k;
      if(reach>grip)x.drawImage(vara,17,0,24,384,-.052*u,-reach-.06*u,.104*u,reach-grip+.2*u);
      const s=360*z,put=i=>x.drawImage(i,-180*z,-reach-345*z,s,s);if(h.tool==='roller'){put(tint(sleeve,'r',paint.base));x.shadowColor='transparent';put(iron)}else{put(tint(hair,'b',toneAt(h)));x.shadowColor='transparent';put(handle)}
      x.shadowColor='rgba(58,38,22,.3)';x.drawImage(mango,20,18,56,521,-.10*u,-grip,.2*u,grip+1.02*u);x.restore();return a;
    }
    const figure=(x,n,X)=>x.drawImage(cells[n],X-2.4*u,L.floor-BASE/CELL*u,4.8*u,4.5*u);
    S.where=t=>{const T0=clock(t),h=hand(T0),X=pos[at(T0)],g=GRIP[lift[at(T0)]];return {T:T0,x:h.x,y:h.y,tool:h.tool,out:h.out,X,angle:Math.atan2(h.x-(X+(g[0]-320)/CELL*u),-(h.y-(L.floor-(BASE-g[1])/CELL*u)))*180/Math.PI}};
    /* la obra se acelera o se frena para caber en los segundos elegidos; el final dura siempre lo bastante para leer la cartela */
    const hold=clamp(3+(S.seconds-10)*.1,3,5),act=S.seconds-hold,clock=t=>t<act?t*END/act:END+(t-act);S.marks={act,label:T.card*act/END};
    S.paint=(x,s)=>{
      const t=clock(s),h=hand(Math.min(t,END)),i=at(t),X=pos[i];
      x.save();x.drawImage(wall,bx,0,B,B);const fs=S.W/2048,bh=92*fs;x.drawImage(floor,0,0,2048,92,0,L.floor-bh,S.W,bh);x.drawImage(floor,0,92,2048,119,0,L.floor,S.W,S.H-L.floor);
      const g=x.createLinearGradient(0,L.floor,0,L.floor+30);g.addColorStop(0,'rgba(20,10,4,.45)');g.addColorStop(1,'rgba(20,10,4,0)');x.fillStyle=g;x.fillRect(0,L.floor,S.W,30);
      wallPaint(x,t,h);if(S.label)drawLabel(x,S,t,T.card,-.012);
      if(t<T.walk[1]){const go=t/T.walk[1],from=-2*u,X0=mix(from,stand,1-(1-go)**1.35),steps=(X0-from)/(1.75*u);figure(x,28+Math.floor(steps*8)%8,X0)}
      else if(t<T.turn[1])figure(x,36+Math.min(2,Math.floor(seg(t,...T.turn)*3)),X);
      else if(t<T.line[1]+.02){const l=lift[i],gp=GRIP[l],a=pole(x,t,h,X,gp)??0,n=clamp(Math.round((a*180/Math.PI+36)/12),0,6),moving=Math.abs(pos[Math.min(N-1,i+6)]-pos[Math.max(0,i-6)])>.05*u;figure(x,l*14+(moving&&Math.floor(t*7)%2?7:0)+n,X)}
      else if(t<T.face[1])figure(x,39+Math.min(3,Math.floor(seg(t,...T.face)*4)),X);
      else{const f=t-T.face[1];figure(x,f<.45?43:f<.57?44:f<.75?43:f<.92?45:f<1.35?46:f<1.75?47:(f%2.6)>2.48?46:48,L.end)}
      const v=x.createRadialGradient(S.W/2,S.H*.42,S.W*.3,S.W/2,S.H*.45,Math.hypot(S.W,S.H)*.68);v.addColorStop(0,'rgba(30,18,8,0)');v.addColorStop(1,'rgba(30,18,8,.42)');x.fillStyle=v;x.fillRect(0,0,S.W,S.H);x.restore();
    };
    S.done=()=>{for(const c of dyed.values())c.width=1;dyed.clear();cells.length=0};
  }

  /* ───────── escena ───────── */
  /* o: piece «oil»|«crew», kind «dish»|«name»|«text» (solo en el muro), dish {name,price,src,own,allergens}, text, brand, accent, frame, lang, format, seconds, scale */
  async function create(o){
    const F=V.FORMATS[o.format]||V.FORMATS.vertical,k=clamp(o.scale||1,.1,1),kind=o.piece==='crew'&&['name','text'].includes(o.kind)?o.kind:'dish';
    const S={trash:[],W:F.w,H:F.h,k,format:V.FORMATS[o.format]?o.format:'vertical',seconds:SECONDS.includes(+o.seconds)?+o.seconds:15,lang:o.lang==='en'?'en':'es',kind,brand:V.txt(o.brand),text:String(o.text||''),accent:o.accent,dish:{name:V.txt(o.dish?.name),price:V.txt(o.dish?.price),own:o.dish?.own===true,allergens:o.dish?.allergens}};
    if(kind==='dish'){if(!o.dish?.src)throw Object.assign(new Error('sin foto'),{code:'foto'});try{S.photo=await image(o.dish.src);const q=V.look(S.photo);S.cut=q.cut;S.low=Math.max(q.w,q.h)<560}catch(e){throw Object.assign(new Error('foto'),{code:'foto'})}}
    await V.letters();await Promise.all([`700 60px ${SIGN}`,`600 60px ${SIGN}`,`500 30px ${UI}`].map(f=>document.fonts?.load?.(f).catch(()=>{})));
    await (o.piece==='crew'?crew:oil)(S,o);let dead=false;
    return {W:F.w,H:F.h,duration:S.seconds,kind,marks:S.marks,where:S.where,said:S.label?.text||[],low:!!S.low,get gpu(){return S.oil?S.oil.gpu:true},get losses(){return S.oil?.losses||0},oil:S.oil,
      paint(x,t){if(dead)return;x.save();x.setTransform(x.canvas.width/F.w,0,0,x.canvas.height/F.h,0,0);x.imageSmoothingQuality='high';S.paint(x,clamp(t,0,S.seconds));x.restore()},
      dispose(){if(dead)return;dead=true;S.oil?.dispose();S.done?.();if(S.label)S.trash.push(S.label.c);for(const c of S.trash)c.width=1;S.trash.length=0}};
  }
  root.TallerAnimaciones=Object.freeze({create,allergens,paintOf,contrast,FRAMES,SECONDS,TEXT_LINES});
})(window);
