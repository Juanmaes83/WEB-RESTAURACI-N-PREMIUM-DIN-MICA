/* El Libro de tu Celebración · lote D (28/12/2026). Un álbum de tapa de tela con las fotos y dedicatorias de una fiesta.
     LibroCelebracion.create(caja,{book,brand,photo,base,onPage}) → {ready,next,prev,go,state,close,destroy}
       book: {title,date,place,house,photos:{id:{alt}},pages:[{photos:[id,id],caption}],dedications:[{text,author,firma?}]}
       photo(id) → Promise<url|null>. Null: esa foto ya no está, y la página lo dice.
   · Libro en 3D propio (WebGL2, sin bibliotecas): la hoja se dobla, la sombra cae sobre la página de debajo y la hoja sigue al dedo.
   · Pantalla ancha: dos páginas. Estrecha: una página cada vez, y la cámara pasa de una a otra.
   · Teclado, botones y texto completo para lectores de pantalla. Con «reducir movimiento» cambia de página sin animación.
   · Sin WebGL2, o si se pierde la tarjeta gráfica, el libro se ve plano y se sigue pudiendo leer entero.
   · Quieto no gasta: solo dibuja mientras algo se mueve.
   Una dedicatoria larga sigue en la página siguiente: nunca se corta. Ver docs/CELEBRACIONES.md */
(function(root){
  'use strict';
  const I=root.RestaurantIdiomas;if(!I||root.LibroCelebracion)return;const t=I.t,doc=root.document;
  I.add({'El libro de tu celebración':'Your celebration book','Abrir el libro':'Open the book','Cerrar':'Close','Página anterior':'Previous page','Página siguiente':'Next page','Portada':'Cover',
    'Páginas {a} y {b} de {n}':'Pages {a} and {b} of {n}','Página {a} de {n}':'Page {a} of {n}','Esta foto ya no está en el libro':'This photo is no longer in the book','Dedicatorias':'Dedications','sigue…':'continued…','Gracias por celebrarlo aquí':'Thank you for celebrating here',
    'Foto':'Photo','Libro. Usa las flechas para pasar las páginas.':'Book. Use the arrow keys to turn the pages.','Dedicatoria de {n}':'Dedication from {n}','Página en blanco':'Blank page'});
  const H=1.28,U=1000,V=1280,N=48,LEAF=.0085,BOARD=.026,TAU=Math.PI*2;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const cv=(w,h)=>{const c=el('canvas');c.width=w;c.height=h;return c};
  const img=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
  const HAND='Caveat,"Segoe Print","Bradley Hand",cursive',SERIF='"Playfair Display",Georgia,serif',INK='#2a231c';

  /* ---------- las páginas, en orden ---------- */
  function lines(x,text,w){
    const out=[];for(const par of String(text||'').split(/\n/)){let l='';for(let word of par.split(/\s+/)){
      while(x.measureText(word).width>w){let k=word.length-1;while(k>1&&x.measureText(word.slice(0,k)).width>w)k--;if(l){out.push(l);l=''}out.push(word.slice(0,k));word=word.slice(k)}
      const n=l?l+' '+word:word;if(x.measureText(n).width>w){out.push(l);l=word}else l=n}out.push(l)}
    return out;
  }
  const SIGN=150,SIZE=66,STEP=80,TEXTW=770;
  function layout(book){
    const x=cv(8,8).getContext('2d');x.font=`${SIZE}px ${HAND}`;
    const f=[{k:'end'},{k:'title'}];
    for(const p of book.pages||[]){const ph=(p.photos||[]).slice(0,2);if(ph.length||p.caption)f.push({k:'photos',photos:ph,caption:p.caption||''})}
    /* cada dedicatoria empieza donde cabe; si no cabe entera, sigue en la siguiente página */
    let page=null,left=0;const fresh=()=>{page={k:'words',blocks:[]};f.push(page);left=1000};
    for(const d of book.dedications||[]){
      let ls=lines(x,d.text,TEXTW),first=true;if(!ls.join('').trim())continue;
      const mark=d.firma?SIGN:0,tall=ls.length*STEP+(d.author?92:30)+mark;if(!page||(left<tall&&page.blocks.length))fresh();
      while(ls.length){const room=Math.floor((left-(d.author?92:30)-mark)/STEP),take=ls.slice(0,Math.max(1,room)),rest=ls.slice(take.length);
        page.blocks.push({lines:take,author:rest.length?'':d.author||'',firma:rest.length?'':d.firma||'',more:rest.length>0,first,whole:first?d:null});left-=take.length*STEP+(rest.length?0:(d.author?92:30)+mark)+58;ls=rest;first=false;if(rest.length)fresh()}
    }
    f.push({k:'thanks'});if(f.length%2===0)f.push({k:'blank'});f.push({k:'end'});return f;
  }

  /* ---------- pintar una página ---------- */
  function painter({book,brand,mat,shots}){
    const paper=x=>{x.fillStyle='#fbf7ed';x.fillRect(0,0,U,V);if(mat.paper){x.globalCompositeOperation='multiply';for(let i=0;i<U;i+=640)for(let j=0;j<V;j+=640)x.drawImage(mat.paper,i,j,640,640);x.globalCompositeOperation='source-over'}};
    const cloth=(x,color)=>{x.fillStyle=color;x.fillRect(0,0,U,V);if(mat.cloth){x.globalCompositeOperation='multiply';for(let i=0;i<U;i+=420)for(let j=0;j<V;j+=420)x.drawImage(mat.cloth,i,j,420,420);x.globalCompositeOperation='lighter';x.globalAlpha=.34;for(let i=0;i<U;i+=420)for(let j=0;j<V;j+=420)x.drawImage(tinted(color),i,j,420,420);x.globalAlpha=1;x.globalCompositeOperation='source-over'}};
    let dye={};const tinted=c=>{if(dye[c])return dye[c];const k=cv(420,420),x=k.getContext('2d');x.drawImage(mat.cloth,0,0,420,420);x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,420,420);return dye[c]=k};
    const fitText=(x,s,w,size,min,font,weight='')=>{for(;size>min;size-=2){x.font=`${weight} ${size}px ${font}`.trim();if(x.measureText(s).width<=w)break}x.font=`${weight} ${size}px ${font}`.trim();return size};
    const block=(x,s,w,size,min,font,rows,weight='')=>{let ls;for(;;size-=3){x.font=`${weight} ${size}px ${font}`.trim();ls=lines(x,s,w);if(ls.length<=rows&&ls.every(l=>x.measureText(l).width<=w)||size<=min)break}return {ls,size}};
    const foil=(x,y0,y1,dark)=>{const g=x.createLinearGradient(160,y0,840,y1);(dark?[[0,'#6b4a16'],[.35,'#8a6322'],[.55,'#5a3d10'],[1,'#7a551b']]:[[0,'#d9b36a'],[.3,'#f7e3ae'],[.5,'#c79a4b'],[.72,'#f3dba0'],[1,'#c08f3f']]).forEach(([k,c])=>g.addColorStop(k,c));return g};
    function cover(x){
      cloth(x,brand);const dark=lum(brand)>.34,ink=foil(x,300,980,dark);x.textAlign='center';
      /* las letras se hunden un poco en la tela */
      const press=fn=>{x.save();x.fillStyle=x.strokeStyle='rgba(0,0,0,.42)';x.translate(-1.6,-2);fn();x.restore();x.save();x.fillStyle=x.strokeStyle='rgba(255,255,255,.16)';x.translate(1.6,2);fn();x.restore();x.fillStyle=x.strokeStyle=ink;fn()};
      press(()=>{x.lineWidth=3;x.strokeRect(88,88,U-176,V-176);x.lineWidth=1.4;x.strokeRect(104,104,U-208,V-208)});
      const b=block(x,book.title||t('El libro de tu celebración'),640,112,46,SERIF,4),h=b.size*1.16,y=V*.45-(b.ls.length-1)*h/2;
      press(()=>{x.font=`${b.size}px ${SERIF}`;b.ls.forEach((l,i)=>x.fillText(l,U/2,y+i*h))});
      const sub=[book.date,book.place].filter(Boolean).join(' · ');if(sub){fitText(x,sub,640,42,24,SERIF);const f=x.font,yy=y+(b.ls.length-1)*h+112;press(()=>{x.font=f;x.fillText(sub,U/2,yy)})}
      if(book.house){fitText(x,book.house,560,36,22,SERIF);const f=x.font;press(()=>{x.font=f;x.fillText(book.house,U/2,V-168)})}
    }
    function mount(x,im,bx,by,bw,bh,turn,gone){
      const r=im?im.naturalWidth/im.naturalHeight:1.4,s=Math.min(bw/r,bh),w=s*r,h=s;x.save();x.translate(bx+bw/2,by+bh/2);x.rotate(turn);
      x.shadowColor='rgba(40,26,12,.42)';x.shadowBlur=20;x.shadowOffsetY=7;x.fillStyle='#fffdf8';x.fillRect(-w/2-14,-h/2-14,w+28,h+28);x.shadowColor='transparent';
      if(im)x.drawImage(im,-w/2,-h/2,w,h);else{x.fillStyle='#e9e1cf';x.fillRect(-w/2,-h/2,w,h);x.fillStyle='#5d5344';x.textAlign='center';x.font=`38px ${SERIF}`;lines(x,gone,w-80).forEach((l,i,a)=>x.fillText(l,0,(i-(a.length-1)/2)*50+12))}
      /* esquineras de papel, como en un álbum */
      for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){x.save();x.scale(sx,sy);x.translate(-w/2-20,-h/2-20);x.shadowColor='rgba(40,26,12,.35)';x.shadowBlur=5;x.shadowOffsetY=2;x.fillStyle='#ded2b8';x.beginPath();x.moveTo(0,0);x.lineTo(74,0);x.lineTo(0,74);x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(90,70,40,.28)';x.lineWidth=1.4;x.beginPath();x.moveTo(66,4);x.lineTo(4,66);x.stroke();x.restore()}
      x.restore();return {w,h};
    }
    /* la firma hecha con el dedo, tal cual, arrimada a la derecha */
    const sign=(x,s,R,Y,w,h)=>{const l=s.split('|').map(k=>k.split(' ').map(p=>p.split(',').map(Number))),a=l.flat(),X=a.map(p=>p[0]),Z=a.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Z),W=Math.max(...X)-x0||1,H2=Math.max(...Z)-y0||1,k=Math.min(w/W,(h-20)/H2,1.2);x.save();x.translate(R-W*k,Y+(h-H2*k)/2);x.strokeStyle='#2a2a4a';x.lineWidth=5;x.lineCap=x.lineJoin='round';for(const q of l){x.beginPath();q.forEach((p,i)=>x[i?'lineTo':'moveTo']((p[0]-x0)*k,(p[1]-y0)*k));if(q.length<2)x.lineTo((q[0][0]-x0)*k+.1,(q[0][1]-y0)*k);x.stroke()}x.restore()};
    const hand=(x,s,y,w=780,size=62)=>{const b=block(x,s,w,size,40,HAND,3);x.fillStyle=INK;x.textAlign='center';b.ls.forEach((l,i)=>x.fillText(l,U/2,y+i*b.size*1.12))};
    return {
      cover(){const c=cv(U,V);cover(c.getContext('2d'));return c},
      face(f,i){
        const c=cv(U,V),x=c.getContext('2d');
        if(f.k==='end'){const dim='#'+rgb(brand).map(v=>Math.round(v*.62+34).toString(16).padStart(2,'0')).join('');x.fillStyle=dim;x.fillRect(0,0,U,V);if(mat.paper){x.globalCompositeOperation='multiply';for(let a=0;a<U;a+=640)for(let b=0;b<V;b+=640)x.drawImage(mat.paper,a,b,640,640)}return c}
        paper(x);
        if(f.k==='title'){x.fillStyle=INK;x.textAlign='center';const b=block(x,book.title||t('El libro de tu celebración'),760,92,42,SERIF,4),h=b.size*1.2,y=V*.42-(b.ls.length-1)*h/2;b.ls.forEach((l,k)=>x.fillText(l,U/2,y+k*h));const yy=y+(b.ls.length-1)*h;x.strokeStyle='#9c7b3f';x.lineWidth=2;x.beginPath();x.moveTo(U/2-70,yy+58);x.lineTo(U/2+70,yy+58);x.stroke();const s=[book.date,book.place].filter(Boolean).join(' · ');if(s){fitText(x,s,760,44,26,SERIF);x.fillText(s,U/2,yy+132)}if(book.house){fitText(x,book.house,700,36,24,SERIF);x.fillStyle='#5d5344';x.fillText(book.house,U/2,V-130)}}
        if(f.k==='photos'){
          const side=i%2?1:-1,p=f.photos,gone=t('Esta foto ya no está en el libro'),cap=f.caption?1:0;
          if(p.length===2){mount(x,shots.get(p[0]),110,92,780,cap?470:520,.012*side,gone);mount(x,shots.get(p[1]),110,cap?620:668,780,cap?470:520,-.014*side,gone)}
          else if(p.length)mount(x,shots.get(p[0]),105,100,790,cap?930:1080,.008*side,gone);
          if(cap)hand(x,f.caption,p.length?1168:V/2);
        }
        if(f.k==='words'){
          let y=170;x.textAlign='left';
          for(const b of f.blocks){x.fillStyle=INK;x.font=`${SIZE}px ${HAND}`;b.lines.forEach((l,k)=>x.fillText(l,116+(k%3)*2,y+k*STEP));y+=b.lines.length*STEP;
            if(b.firma){sign(x,b.firma,U-116,y-36,340,SIGN);y+=SIGN}
            if(b.author){x.textAlign='right';x.fillStyle='#5a4320';fitText(x,'— '+b.author,TEXTW,58,34,HAND);x.fillText('— '+b.author,U-116,y+12);x.textAlign='left';y+=92}else y+=30;
            if(b.more){x.textAlign='right';x.font=`italic 32px ${SERIF}`;x.fillStyle='#6b5f4e';x.fillText(t('sigue…'),U-116,V-78);x.textAlign='left'}y+=58}
        }
        if(f.k==='thanks'){hand(x,t('Gracias por celebrarlo aquí'),V*.46,760,78);if(book.house){x.fillStyle='#5d5344';x.textAlign='center';fitText(x,book.house,700,40,24,SERIF);x.fillText(book.house,U/2,V*.46+130)}}
        if(f.k!=='blank'&&f.k!=='title'){x.fillStyle='#7a6d5a';x.font=`28px ${SERIF}`;x.textAlign=i%2?'right':'left';x.fillText(String(i),i%2?U-60:60,V-48)}
        return c;
      },
      free(){for(const c of Object.values(dye))c.width=0;dye={}}
    };
  }
  /* lo mismo, en palabras: para lectores de pantalla y para comprobarlo */
  function words(f,book,shots){
    if(f.k==='title')return [book.title,book.date,book.place,book.house].filter(Boolean).join('. ');
    if(f.k==='photos')return [...f.photos.map(id=>shots?.has(id)&&!shots.get(id)?t('Esta foto ya no está en el libro'):`${t('Foto')}: ${book.photos?.[id]?.alt||''}`.replace(/: $/,'')),f.caption].filter(Boolean).join('. ');
    if(f.k==='words')return f.blocks.map(b=>[b.lines.join(' '),b.author&&'— '+b.author].filter(Boolean).join(' ')).join('. ');
    if(f.k==='thanks')return [t('Gracias por celebrarlo aquí'),book.house].filter(Boolean).join('. ');
    return '';
  }

  /* ---------- 3D ---------- */
  const VS=`#version 300 es
layout(location=0) in vec2 a;uniform mat4 M,L;uniform vec4 P[${N+1}];uniform vec3 Y;uniform float skirt,base,sgn;out vec2 uv;out vec3 n,w;out vec4 l;
void main(){int i=int(a.x*${N}.+.5);vec4 p=P[i];float y=mix(Y.x,Y.y,a.y);vec3 q=vec3(p.x,y,p.y);n=vec3(p.z,0.,p.w)*sgn;uv=vec2(a.x,1.-a.y);
 if(skirt>0.5&&skirt<1.5){q=vec3(p.x,Y.z,mix(base,p.y,a.y));n=vec3(0.,sign(Y.z),0.);uv=vec2(a.x,q.z);}
 if(skirt>1.5){vec4 e=P[${N}];q=vec3(e.x,mix(Y.x,Y.y,a.x),mix(base,e.y,a.y));n=vec3(sgn,0.,0.);uv=vec2(a.x,q.z);}
 w=q;l=L*vec4(q,1.);gl_Position=M*vec4(q,1.);}`;
  const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec2 uv;in vec3 n,w;in vec4 l;out vec4 o;uniform sampler2D A,B;uniform sampler2DShadow S;uniform vec3 eye,sun,tint;uniform float kind,flip,shine,soft;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float shade(vec3 nn){vec3 q=l.xyz/l.w*.5+.5;float s=0.,b=.0016+.004*(1.-max(dot(nn,sun),0.));for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++)s+=texture(S,vec3(q.xy+vec2(i,j)*soft*.7,q.z-b));return s/49.;}
void main(){vec3 nn=normalize(n),c;bool f=gl_FrontFacing;vec2 t=uv;
 if(kind<.5){t.x=flip>.5?1.-uv.x:uv.x;c=lin(texture(A,t).rgb);}
 else if(kind<1.5){if(!f){nn=-nn;t.x=1.-uv.x;c=lin(texture(B,t).rgb);}else c=lin(texture(A,t).rgb);}
 else if(kind<2.5){float k=.5+.5*sin(uv.y*2600.+sin(uv.x*40.)*.6);c=lin(vec3(.93,.885,.79))*(.62+.38*k);}
 else if(kind<3.5){c=lin(tint)*.42;}
 else {vec2 m=abs(fract(w.xy*vec2(.2,.3)+vec2(.37,.6))*2.-1.);c=lin(texture(A,m*.94+.03).rgb)*.62;}
 vec3 v=normalize(eye-w);float d=max(dot(nn,sun),0.),s=shade(nn);vec3 amb=mix(vec3(.30,.24,.19),vec3(.44,.40,.36),nn.z*.5+.5);
 vec3 h=normalize(sun+v);float sp=pow(max(dot(nn,h),0.),kind>3.5?38.:26.)*shine;
 vec3 col=c*(amb+vec3(1.16,1.06,.93)*d*s)+vec3(1.,.9,.74)*sp*s;
 /* luz que pasa por el papel de la hoja que se levanta */
 if(kind>.5&&kind<1.5&&shine<.05)col+=c*vec3(.30,.22,.13)*max(-dot(nn,sun),0.);
 float vg=smoothstep(2.9,.5,length((w.xy-vec2(eye.x,0.))*vec2(.75,.95)));col*=mix(.34,1.,vg);
 col=col/(1.+col*.18);o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}`;
  const DS=`#version 300 es
precision mediump float;void main(){}`;
  const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  function look(e,c,up){const z=norm(sub(e,c)),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
  const persp=(f,a,n,r)=>{const k=1/Math.tan(f/2);return new Float32Array([k/a,0,0,0,0,k,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
  const ortho=(s,t2,n,f)=>new Float32Array([1/s,0,0,0,0,1/t2,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1]);
  /* perfil de una hoja quieta: sube desde el lomo y se tumba */
  const dz=(s,h)=>(h+.034)*11*Math.exp(-11*s)-.034;
  function rest(h,z0,side){const p=new Float32Array((N+1)*4);let x=0,z=z0;for(let i=0;i<=N;i++){const s=i/N,a=Math.atan(dz(s,h));if(i){const m=Math.atan(dz((i-.5)/N,h));x+=Math.cos(m)/N;z+=Math.sin(m)/N}p.set([x*side,z,-Math.sin(a)*side,Math.cos(a)],i*4)}return p}
  function turning(hr,hl,z0,k){const p=new Float32Array((N+1)*4);let x=0,z=z0;const lead=.62,at=s=>{const u=ease(clamp(k*(1+lead)-lead*(1-s),0,1));return mix(Math.atan(dz(s,hr)),Math.PI-Math.atan(dz(s,hl)),u)};
    for(let i=0;i<=N;i++){const a=at(i/N);if(i){const m=at((i-.5)/N);x+=Math.cos(m)/N;z+=Math.sin(m)/N}p.set([x,z,-Math.sin(a),Math.cos(a)],i*4)}return p}
  function plank(x0,z0,a,w,off=0){const p=new Float32Array((N+1)*4),c=Math.cos(a),s=Math.sin(a);for(let i=0;i<=N;i++){const d=i/N*w;p.set([x0+c*d-s*off,z0+s*d+c*off,-s,c],i*4)}return p}

  function create(host,opts={}){
    const book=opts.book||{},brand=/^#[0-9a-f]{6}$/i.test(opts.brand||'')?opts.brand:'#5b2230',base=opts.base||'./',calm=root.matchMedia('(prefers-reduced-motion: reduce)'),ac=new AbortController(),sig={signal:ac.signal};
    const box=el('div','lc3'),view=el('div','lc3-vista'),canvas=el('canvas'),bar=el('div','lc3-barra'),prevB=el('button','lc3-b'),nextB=el('button','lc3-b'),mainB=el('button','lc3-b lc3-main'),count=el('p','lc3-n'),said=el('div','lc3-sr');
    for(const b of [prevB,nextB,mainB])b.type='button';prevB.dataset.lc='antes';nextB.dataset.lc='despues';mainB.dataset.lc='abrir';prevB.append(el('span','','‹'));nextB.append(el('span','','›'));for(const b of [prevB,nextB])b.firstChild.setAttribute('aria-hidden','true');
    canvas.setAttribute('aria-hidden','true');view.tabIndex=0;view.setAttribute('role','group');said.setAttribute('aria-live','polite');view.append(canvas);bar.append(prevB,mainB,count,nextB);box.append(view,bar,said);host.replaceChildren(box);
    const shots=new Map(),mat={};let faces=[],paint=null,gl=null,g=null,dead=false,lost=false;
    /* open: 0 cerrado, 1 abierto · pos: hojas pasadas · side: -1 izquierda, 1 derecha (solo en estrecho) */
    const S={open:0,openTo:0,pos:0,posTo:0,side:1,sideAt:1,drag:null,cam:null},leaves=()=>(faces.length-2)/2;
    let W=0,HH=0,dpr=1,raf=0,last=0,narrow=false;

    /* --- navegación --- */
    const atEnd=()=>S.posTo>=leaves()&&(!narrow||S.side>0),atStart=()=>S.posTo<=0&&(!narrow||S.side>0);
    function next(){if(!faces.length)return;if(!S.openTo){S.openTo=1;S.side=1;return sync()}if(narrow&&S.side<0)S.side=1;else if(S.posTo<leaves()){S.posTo++;S.side=narrow&&S.posTo<leaves()?-1:1;if(narrow&&S.posTo===leaves())S.side=-1}else return;sync()}
    function prev(){if(!faces.length||!S.openTo)return;if(atStart()){S.openTo=0;return sync()}if(narrow&&S.side>0&&S.posTo>0)S.side=-1;else if(S.posTo>0){S.posTo--;S.side=1}sync()}
    function close(){S.openTo=0;S.posTo=0;S.side=1;sync()}
    function go(i){S.openTo=1;S.posTo=clamp(Math.floor(i/2),0,leaves());S.side=i%2?1:-1;if(!narrow)S.side=1;sync()}
    const shownFaces=()=>{const l=S.posTo*2,r=l+1;return narrow?[S.side<0?l:r]:[l,r]};
    function sync(quiet){
      view.setAttribute('aria-label',t('Libro. Usa las flechas para pasar las páginas.'));prevB.setAttribute('aria-label',t('Página anterior'));nextB.setAttribute('aria-label',t('Página siguiente'));
      const open=S.openTo>0,n=faces.length-2,vis=shownFaces().filter(i=>i>0&&i<=n);mainB.textContent=t(open?'Cerrar':'Abrir el libro');mainB.dataset.lc=open?'cerrar':'abrir';mainB.classList.toggle('lc3-main',!open);prevB.hidden=nextB.hidden=count.hidden=!open;
      /* el botón que se apaga no se lleva el foco */
      const off=atEnd()||(narrow&&S.posTo===leaves());for(const [b,v] of [[nextB,off],[prevB,false]]){b.setAttribute('aria-disabled',v?'true':'false')}
      count.textContent=!open?t('Portada'):vis.length===2?t('Páginas {a} y {b} de {n}',{a:vis[0],b:vis[1],n}):t('Página {a} de {n}',{a:vis[0]||n,n});
      if(!quiet){said.replaceChildren(...(open?vis.map(i=>el('p','',words(faces[i],book,shots)||t('Página en blanco'))):[el('p','',[t('Portada'),book.title,book.date,book.place].filter(Boolean).join('. '))]));opts.onPage?.(open?vis:[0])}
      box.dataset.abierto=open?'1':'0';if(calm.matches){S.open=S.openTo;S.pos=S.posTo;S.sideAt=S.side}wake();
    }

    /* --- GPU --- */
    function boot(){
      if(opts.webgl===false)return null;const G=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!G)return null;
      const sh=(k,s)=>{const o=G.createShader(k);G.shaderSource(o,s);G.compileShader(o);if(!G.getShaderParameter(o,G.COMPILE_STATUS))throw new Error(G.getShaderInfoLog(o)||'shader');return o},pr=(a,b)=>{const p=G.createProgram();G.attachShader(p,sh(G.VERTEX_SHADER,a));G.attachShader(p,sh(G.FRAGMENT_SHADER,b));G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw new Error(G.getProgramInfoLog(p)||'link');const u={};for(const k of ['M','L','P','Y','skirt','base','sgn','A','B','S','eye','sun','tint','kind','flip','shine','soft'])u[k]=G.getUniformLocation(p,k);return {p,u}};
      const o={gl:G,main:pr(VS,FS),depth:pr(VS,DS),tex:new Map()};
      const v=[],ix=[];for(let j=0;j<=1;j++)for(let i=0;i<=N;i++)v.push(i/N,j);for(let i=0;i<N;i++){const a=i,b=i+1,c=i+N+1,d=c+1;ix.push(a,b,d,a,d,c)}
      o.vao=G.createVertexArray();G.bindVertexArray(o.vao);G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,new Float32Array(v),G.STATIC_DRAW);G.enableVertexAttribArray(0);G.vertexAttribPointer(0,2,G.FLOAT,false,0,0);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),G.STATIC_DRAW);o.count=ix.length;
      o.map=G.createTexture();G.bindTexture(G.TEXTURE_2D,o.map);G.texStorage2D(G.TEXTURE_2D,1,G.DEPTH_COMPONENT24,1536,1536);for(const [k,q] of [[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE],[G.TEXTURE_COMPARE_FUNC,G.LEQUAL]])G.texParameteri(G.TEXTURE_2D,k,q);
      o.fb=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,o.fb);G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,o.map,0);G.drawBuffers([G.NONE]);G.bindFramebuffer(G.FRAMEBUFFER,null);
      o.aniso=G.getExtension('EXT_texture_filter_anisotropic');return o;
    }
    function upload(key,src,wrap){
      const G=g.gl,x=G.createTexture();G.bindTexture(G.TEXTURE_2D,x);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,src);G.generateMipmap(G.TEXTURE_2D);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,wrap?G.REPEAT:G.CLAMP_TO_EDGE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,wrap?G.REPEAT:G.CLAMP_TO_EDGE);if(g.aniso)G.texParameterf(G.TEXTURE_2D,g.aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);g.tex.set(key,x);return x;
    }
    const face=i=>{const k='f'+i;if(g.tex.has(k))return g.tex.get(k);const c=paint.face(faces[i],i),x=upload(k,c);c.width=0;return x};
    const special=(k,make)=>g.tex.get(k)||(()=>{const c=make(),x=upload(k,c,k==='table');if(c.width!==undefined&&c.getContext)c.width=0;return x})();
    /* solo se guardan las páginas de alrededor */
    function trim(){const at=Math.round(S.pos)*2;for(const [k,x] of g.tex)if(k[0]==='f'&&Math.abs(+k.slice(1)-at)>5){g.gl.deleteTexture(x);g.tex.delete(k)}}

    function camera(){
      const a=W/HH,o=ease(clamp(S.open,0,1)),wantW=narrow?mix(1.26,1.1,o):mix(1.32,2.24,o),x=mix(.507,narrow?.5*S.sideAt:0,o),fov=.5,tilt=narrow?.17:.3;
      const byW=wantW/2/Math.tan(fov/2)/a,byH=(H*(narrow?1.06:1.17)*Math.cos(tilt)+.1)/2/Math.tan(fov/2),d=Math.max(byW,byH);
      const eye=[x*(narrow?1:.96),-Math.sin(tilt)*d,Math.cos(tilt)*d],c=[x,-.012,0];return {eye,M:mul(persp(fov,a,.2,12),look(eye,c,[0,1,0])),d,x,fov,tilt};
    }
    const sun=norm([-.62,.55,.92]),LM=mul(ortho(1.75,1.5,.1,6),look(sun.map(v=>v*3),[0,0,0],[0,1,0]));
    function list(){
      const L=leaves(),pos=clamp(S.pos,0,L),i=Math.min(Math.floor(pos+1e-6),L),k=pos-i,turn=k>1e-4,hr=(L-i-(turn?1:0))*LEAF,hl=i*LEAF,phi=ease(clamp(S.open,0,1))*Math.PI,all=[],B=BOARD,ho=H/2+.022,w=1.026;
      const add=o=>all.push(o);
      /* mesa, tapa de atrás, tapa de delante */
      add({table:1});
      const slab=(P0,P1,texA,texB,s)=>{add({P:P0,Y:[-ho,ho],kind:1,A:texA,B:texB,shine:.03,sgn:s});add({P:P1,Y:[-ho,ho],kind:1,A:texA,B:texB,shine:.03,sgn:s});return 0};
      const cover=()=>special('cover',()=>paint.cover()),lining=()=>face(0),back=()=>face(faces.length-1);
      add({P:plank(-.01,B,0,w),Y:[-ho,ho],kind:0,A:back(),shine:.02,sgn:1});add({P:plank(-.01,B,0,w),kind:3,skirt:1,Y:[-ho,ho,-ho],base:0,sgn:1});add({P:plank(-.01,B,0,w),kind:3,skirt:1,Y:[-ho,ho,ho],base:0,sgn:1});add({P:plank(-.01,B,0,w),kind:3,skirt:2,Y:[-ho,ho,0],base:0,sgn:1});
      const top=B+L*LEAF+.012,zp=mix(top,0,ease(clamp(S.open*1.15,0,1))),out=plank(-.004,zp,phi,w,B),inn=plank(-.004,zp,phi,w,0);
      if(S.open<.999){add({P:out,Y:[-ho,ho],kind:1,A:cover(),B:cover(),shine:.05,sgn:1});add({P:inn,Y:[-ho,ho],kind:1,A:lining(),B:lining(),shine:.02,sgn:1});
        add({edges:[out,inn],ho})}
      else{const pl=plank(.004,B,Math.PI,w);for(let q=0;q<=N;q++){pl[q*4+2]=0;pl[q*4+3]=1}add({P:pl,Y:[-ho,ho],kind:0,flip:1,A:lining(),shine:.02,sgn:1});for(const y of [-ho,ho])add({P:pl,kind:3,skirt:1,Y:[-ho,ho,y],base:0,sgn:1});add({P:pl,kind:3,skirt:2,Y:[-ho,ho,0],base:0,sgn:-1})}
      const pile=(h,side,tex)=>{const P=rest(h,B+.001,side);add({P,Y:[-H/2,H/2],kind:0,flip:side<0?1:0,A:tex,shine:.012,sgn:1});for(const y of [-H/2,H/2])add({P,kind:2,skirt:1,Y:[-H/2,H/2,y],base:B,sgn:1});add({P,kind:2,skirt:2,Y:[-H/2,H/2,0],base:B,sgn:side})};
      const under=(i+(turn?1:0));if(under<L)pile(hr,1,face(under*2+1));if(i>0)pile(hl,-1,face(i*2));
      if(turn)add({P:turning(hr,hl,B+.004,k),Y:[-H/2,H/2],kind:1,A:face(i*2+1),B:face(i*2+2),shine:.012,sgn:1});
      return all;
    }
    const EDGE=new Float32Array((N+1)*4);
    function pass(prog,items,main){
      const G=g.gl,u=prog.u;G.useProgram(prog.p);
      const one=o=>{G.uniform4fv(u.P,o.P);G.uniform3f(u.Y,o.Y[0],o.Y[1],o.Y[2]||0);G.uniform1f(u.skirt,o.skirt||0);G.uniform1f(u.base,o.base||0);G.uniform1f(u.sgn,o.sgn||1);if(main){G.uniform1f(u.kind,o.kind);G.uniform1f(u.flip,o.flip||0);G.uniform1f(u.shine,o.shine||0);if(o.A){G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,o.A)}if(o.B){G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,o.B)}}G.drawElements(G.TRIANGLES,g.count,G.UNSIGNED_SHORT,0)};
      for(const o of items){
        if(o.table){if(main)one({P:plank(-6,0,0,12),Y:[-6,6],kind:4,A:special('table',()=>mat.table||cv(4,4)),shine:.10});continue}
        /* cantos de la tapa mientras gira: los tres lados, entre la cara de fuera y la de dentro */
        if(o.edges){const [a,b]=o.edges;for(const s of [0,1]){const y=s?o.ho:-o.ho,e=EDGE;for(let i=0;i<=N;i++)e.set([a[i*4],a[i*4+1],0,1],i*4);
            /* tira fina a lo largo del canto */
            one({P:e,Y:[y-.0005,y+.0005],kind:3,sgn:1});}
          const e=N*4;const lip=new Float32Array((N+1)*4);for(let i=0;i<=N;i++){const k=i/N;lip.set([mix(a[e],b[e],k),mix(a[e+1],b[e+1],k),Math.cos(Math.atan2(a[7],-a[6])-Math.PI/2),0],i*4)}one({P:lip,Y:[-o.ho,o.ho],kind:3,sgn:1});continue}
        one(o);
      }
    }
    function draw3d(){
      const G=g.gl,items=list(),cam=camera();S.cam=cam;G.bindVertexArray(g.vao);G.enable(G.DEPTH_TEST);G.disable(G.CULL_FACE);
      G.bindFramebuffer(G.FRAMEBUFFER,g.fb);G.viewport(0,0,1536,1536);G.clear(G.DEPTH_BUFFER_BIT);G.useProgram(g.depth.p);G.uniformMatrix4fv(g.depth.u.M,false,LM);G.uniformMatrix4fv(g.depth.u.L,false,LM);G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(1.5,3);pass(g.depth,items,false);G.disable(G.POLYGON_OFFSET_FILL);
      G.bindFramebuffer(G.FRAMEBUFFER,null);G.viewport(0,0,canvas.width,canvas.height);G.clearColor(.06,.04,.03,1);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);const u=g.main.u;G.useProgram(g.main.p);G.uniformMatrix4fv(u.M,false,cam.M);G.uniformMatrix4fv(u.L,false,LM);G.uniform1i(u.A,0);G.uniform1i(u.B,1);G.uniform1i(u.S,2);G.uniform3fv(u.eye,cam.eye);G.uniform3fv(u.sun,sun);G.uniform3fv(u.tint,rgb(brand).map(v=>v/255));G.uniform1f(u.soft,.0032);G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,g.map);G.activeTexture(G.TEXTURE0);
      pass(g.main,items,true);trim();
    }
    /* sin tarjeta gráfica: las mismas páginas, planas */
    let flatC=null,flat2d=null;
    function drawFlat(){
      if(!flatC){flatC=el('canvas');flatC.setAttribute('aria-hidden','true');canvas.replaceWith(flatC);flat2d=flatC.getContext('2d')}if(flatC.width!==Math.round(W*dpr)||flatC.height!==Math.round(HH*dpr)){flatC.width=Math.round(W*dpr);flatC.height=Math.round(HH*dpr)}
      const x=flat2d;x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#2b1c12';x.fillRect(0,0,W,HH);const one=!S.openTo||narrow,h=Math.min(HH*.92,(W*.94/(one?1:2))*H),w=h/H,y=(HH-h)/2,put=(c,l)=>{x.drawImage(c,l,y,w,h);c.width=0};
      if(!S.openTo)return put(paint.cover(),(W-w)/2);const [a,b]=shownFaces();if(one)return put(paint.face(faces[a],a),(W-w)/2);put(paint.face(faces[a],a),W/2-w);put(paint.face(faces[b],b),W/2);const gr=x.createLinearGradient(W/2-w*.12,0,W/2+w*.12,0);gr.addColorStop(0,'rgba(30,18,8,0)');gr.addColorStop(.5,'rgba(30,18,8,.34)');gr.addColorStop(1,'rgba(30,18,8,0)');x.fillStyle=gr;x.fillRect(W/2-w*.12,y,w*.24,h);
    }
    function size(){const r=view.getBoundingClientRect();W=r.width;HH=r.height;if(!W||!HH)return false;dpr=Math.min(2,root.devicePixelRatio||1);const was=narrow;narrow=W<720;if(was!==narrow){S.side=1;S.sideAt=1;if(faces.length)sync(true)}const cw=Math.round(W*dpr),ch=Math.round(HH*dpr);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}return true}
    function frame(now){
      raf=0;if(dead||!faces.length)return;/* en un equipo lento salta más por imagen: tarda lo mismo, no va a cámara lenta */const dt=Math.min(.25,(now-(last||now))/1000);last=now;if(!size())return;
      const chase=(a,b,v)=>{const d=b-a;return Math.abs(d)<=v*dt?b:a+Math.sign(d)*v*dt};
      if(S.drag?.live){S.pos=S.drag.pos}
      else{
        /* al cerrar, primero vuelven las hojas; al abrir, primero la tapa */
        const far=Math.abs(S.posTo-S.pos),fast=Math.max(1/.95,far/1.1);if(S.openTo||S.pos>0){if(S.open>=1||S.pos>0)S.pos=chase(S.pos,S.posTo,fast)}
        if(S.openTo>S.open||S.pos<=.001)S.open=chase(S.open,S.openTo,1/1.25);
      }
      S.sideAt+=(S.side-S.sideAt)*(1-Math.exp(-dt*6.5));if(Math.abs(S.side-S.sideAt)<.002)S.sideAt=S.side;
      if(g&&!lost)draw3d();else drawFlat();
      const busy=S.drag?.live||S.open!==S.openTo||S.pos!==S.posTo||S.sideAt!==S.side;box.dataset.quieto=busy?'0':'1';if(busy)raf=root.requestAnimationFrame(frame);else last=0;
    }
    /* la hoja a velocidad humana: lenta al empezar y al caer */
    const wake=()=>{if(!raf&&!dead){box.dataset.quieto='0';raf=root.requestAnimationFrame(frame)}};

    /* --- dedo y ratón --- */
    const world=e=>{const r=view.getBoundingClientRect(),c=S.cam;if(!c)return 0;const nx=((e.clientX-r.left)/r.width*2-1)*Math.tan(c.fov/2)*(W/HH)*c.d;return nx+c.x};
    view.addEventListener('pointerdown',e=>{if(e.button||!faces.length)return;S.drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,w0:world(e),t:e.timeStamp,live:false,x:e.clientX,v:0};},sig);
    view.addEventListener('pointermove',e=>{
      const d=S.drag;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
      if(!d.live){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.2||!S.openTo||S.open<1||S.pos!==S.posTo||calm.matches||!g)return;
        const fwd=dx<0;if(narrow&&(fwd?S.side<0:S.side>0&&S.pos>0)){d.pan=fwd?1:-1;d.live=false;d.done=true;S.side=fwd?1:-1;sync();S.drag=null;d.swiped=true;S.swiped=e.timeStamp;return}
        if(fwd?S.pos>=leaves():S.pos<=0)return;d.live=true;d.fwd=fwd;d.from=S.pos;try{view.setPointerCapture(e.pointerId)}catch{}box.dataset.arrastra='1'}
      d.v=mix(d.v,(e.clientX-d.x)/Math.max(1,e.timeStamp-d.t),.5);d.x=e.clientX;d.t=e.timeStamp;
      let k;if(narrow)k=clamp(Math.abs(dx)/(W*.8),0,1)*(Math.sign(dx)===(d.fwd?-1:1)?1:0);else{const at=clamp(world(e),-1,1),w=Math.acos(at)/Math.PI,w0=Math.acos(clamp(d.w0,-1,1))/Math.PI;k=d.fwd?clamp((w-w0)/(1-w0),0,1):clamp((w0-w)/w0,0,1)}
      d.k=k;d.pos=clamp(d.from+(d.fwd?k:-k),0,leaves());wake();
    },sig);
    const up=e=>{
      const d=S.drag;if(!d||d.id!==e.pointerId)return;S.drag=null;box.dataset.arrastra='0';
      if(d.live){const flick=d.fwd?d.v<-.35:d.v>.35,yes=d.k>.42||flick;S.posTo=d.from+(yes?(d.fwd?1:-1):0);if(yes&&narrow)S.side=d.fwd?-1:1;d.live=false;S.swiped=e.timeStamp;return sync(!yes)}
      if(e.type==='pointercancel'||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>8||e.timeStamp-(S.swiped||-1e4)<60)return;
      if(!S.openTo)return next();const r=view.getBoundingClientRect();(e.clientX-r.left)/r.width>(narrow?.36:.5)?next():prev();
    };
    view.addEventListener('pointerup',up,sig);view.addEventListener('pointercancel',up,sig);
    /* Safari no enfoca un botón al pulsarlo: sin esto las flechas dejarían de pasar páginas */
    bar.addEventListener('click',()=>{if(!box.contains(root.document.activeElement))view.focus({preventScroll:true})},sig);
    box.addEventListener('keydown',e=>{const k=e.key;if(e.target!==view&&/^(Enter| |Home|End|PageUp|PageDown)$/.test(k))return;if(k==='ArrowRight'||k==='PageDown')next();else if(k==='ArrowLeft'||k==='PageUp')prev();else if((k==='Enter'||k===' ')&&!S.openTo)next();else if(k==='Home'&&S.openTo)go(1);else if(k==='End'&&S.openTo)go(faces.length-2);else return;e.preventDefault()},sig);
    nextB.addEventListener('click',()=>next(),sig);prevB.addEventListener('click',()=>{const had=doc.activeElement===prevB;prev();if(!S.openTo&&had)mainB.focus()},sig);mainB.addEventListener('click',()=>S.openTo?close():next(),sig);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;box.dataset.plano='1';wake()},sig);
    const ro=new ResizeObserver(()=>{last=0;wake()});ro.observe(view);
    const offLang=I.onChange(()=>{if(!faces.length)return;const was=S.posTo;faces=layout(book);S.posTo=S.pos=clamp(was,0,leaves());if(g)for(const [k,x] of g.tex)if(k!=='table'){g.gl.deleteTexture(x);g.tex.delete(k)}sync()});

    const ready=(async()=>{
      const ids=[...new Set((book.pages||[]).flatMap(p=>p.photos||[]))];
      const fonts=doc.fonts?Promise.race([Promise.all([doc.fonts.load(`66px Caveat`,'Aá'),doc.fonts.load('92px "Playfair Display"','Aá')]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]):null;
      const [cloth,paper,table]=await Promise.all([img(base+'assets/biblioteca/celebraciones/tela.webp'),img(base+'assets/biblioteca/celebraciones/hoja.webp'),img(base+'assets/momentos/mesa.webp'),fonts,...ids.map(async id=>shots.set(id,await img(await Promise.resolve(opts.photo?.(id)).catch(()=>null))))]);
      if(dead)return;Object.assign(mat,{cloth,paper,table});faces=layout(book);paint=painter({book,brand,mat,shots});
      try{g=boot()}catch(e){console.error('[libro]',e);g=null}box.dataset.plano=g?'0':'1';size();sync(true);said.replaceChildren(el('p','',[t('Portada'),book.title,book.date,book.place].filter(Boolean).join('. ')));box.dataset.listo='1';
    })();
    return {ready,next,prev,go,close,
      state:()=>({open:S.open,openTo:S.openTo,pos:S.pos,posTo:S.posTo,leaves:leaves(),faces:faces.length,narrow,side:S.side,textures:g?g.tex.size:0,gpu:!!g&&!lost,busy:!!raf,missing:[...shots].filter(([,v])=>!v).map(([k])=>k)}),
      lose(){g?.gl.getExtension('WEBGL_lose_context')?.loseContext()},
      destroy(){dead=true;ac.abort();ro.disconnect();offLang();root.cancelAnimationFrame(raf);paint?.free();if(g&&!lost){for(const x of g.tex.values())g.gl.deleteTexture(x);g.gl.getExtension('WEBGL_lose_context')?.loseContext()}g=null;shots.clear();host.replaceChildren()}};
  }
  root.LibroCelebracion=Object.freeze({create,layout,words});
})(window);
