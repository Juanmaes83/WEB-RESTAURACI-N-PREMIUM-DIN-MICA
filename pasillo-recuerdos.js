/* El pasillo de los recuerdos (28/12/2026, dormido con PASILLO_TEST). Los recuerdos de Class 23, colgados en un pasillo en curva.
   RestaurantPasillo.render(recuerdos,{open,color,por}) → {node,state,go,near,back,list,order,destroy}
     recuerdo: {id,title,meta,text,type,date,src,kind,poster,more,sample} · open(recuerdo,botón) abre su historia
   · WebGL2 propio, sin bibliotecas. La luz de cada cuadro está calculada en Blender (tools/pasillo.blender.py) y guardada en las texturas.
   · Se camina arrastrando, con las flechas o con los botones. La rueda solo camina si ya has tocado el pasillo, y al llegar al final suelta la página.
   · Solo se cargan las fotos que se pueden ver desde donde estás. Un vídeo solo suena si se pide, y solo se descarga al tenerlo delante.
   · La lista enseña los mismos recuerdos. Sin WebGL2, o si se pierde la tarjeta gráfica, se ve la lista.
   · Quieto no dibuja. Con «reducir movimiento» se pasa de un cuadro a otro sin recorrido. Ver docs/PASILLO-DE-LOS-RECUERDOS.md */
(function(root){
  'use strict';
  if(root.RestaurantPasillo)return;
  const doc=root.document,I=root.RestaurantIdiomas,Q=root.RestaurantPasilloSalas,D='assets/biblioteca/pasillo/',t=(s,v)=>I.t(s,v);
  const G=/*medidas*/{"ro":9.0,"ri":6.2,"n":28,"alto":3.0,"cy":1.62,"lado":1.0,"perfil":[[0.022,0],[0.022,0.12],[0.016,0.135],[0,0.14],[0,0.78],[0.012,0.785],[0.035,0.8],[0.035,0.825],[0.02,0.835],[0,0.84],[0,2.78],[0.02,2.8],[0.05,2.88],[0.06,2.9],[0.1,2.96],[0.1,3.0]],"marco":[[0,0.014],[0,0.049],[0.006,0.056],[0.03,0.059],[0.046,0.05],[0.05,0.038],[0.057,0.038],[0.059,0.03]],"lampara":[0.36,0.021,0.22,2.3],"luz":{"ext":1.0084,"int":1.0951,"ext0":0.0871,"int0":0.1011,"techo":0.3738,"suelo":0.1348,"cuadro":2.8297}}/*fin*/;
  const A=Math.PI*2/G.n,H=G.alto,MAXV=.80,LATERAL=.36;
  /* los colores de pared, en luz (lineal). «marca» toma el del local y lo oscurece lo justo para que la luz se lea */
  const PAREDES=Object.freeze({verde:[.034,.072,.051],vino:[.150,.026,.030],azul:[.026,.056,.115],carbon:[.052,.049,.046],hueso:[.46,.40,.31]});
  I.add({'El pasillo de los recuerdos':'Hall of memories','Pasillo. Arrastra o usa las flechas para caminar. Intro se acerca al cuadro; Escape vuelve.':'Hall. Drag or use the arrow keys to walk. Enter moves closer to the picture; Escape steps back.',
    'Anterior':'Previous','Siguiente':'Next','Acercarse':'Step closer','Volver al pasillo':'Back to the hall','Abrir la historia':'Open the story','Ver en lista':'View as a list','Ver el pasillo':'View the hall','Con sonido':'Sound on','Sin sonido':'Sound off','Ver el vídeo':'Play the video','Parar el vídeo':'Stop the video',
    'Orden':'Order','Como en casa':'As the house set it','Por tema':'By theme','Por año':'By year','Sala':'Room','Sin año':'Undated','Noches y fiestas':'Nights and parties','Hitos de la casa':'House milestones','Recuerdos':'Memories','Prensa':'Press','Lo que nos escribieron':'What people wrote','Recuerdo':'Memory',
    '{a} de {n}':'{a} of {n}','{s} · {n}':'{s} · {n}','Imagen orientativa':'Illustrative image','Esta foto no ha llegado':'This photo did not load','Aquí el pasillo se ve en lista. No falta ningún recuerdo.':'Here the hall is shown as a list. No memory is missing.','El vídeo no ha llegado.':'The video did not load.'});
  const TEMA={event:'Noches y fiestas',milestone:'Hitos de la casa',memory:'Recuerdos',press:'Prensa',testimonial:'Lo que nos escribieron'},ORDEN={casa:'Como en casa',tema:'Por tema',anio:'Por año'};
  const h=(q,a={},...k)=>{const n=doc.createElement(q);for(const x in a)if(a[x]!=null&&a[x]!==false)x==='class'?n.className=a[x]:n.setAttribute(x,a[x]===true?'':a[x]);n.append(...k.filter(x=>x!=null&&x!==false));return n};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),salaName=(id,por)=>id==='sin'?t('Sin año'):por==='tema'?t(TEMA[id]):id;

  /* ── matemáticas justas ── */
  const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
  const persp=(fy,as,n,f)=>{const s=1/Math.tan(fy/2);return new Float32Array([s/as,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
  const mirar=(e,d)=>{const n=Math.hypot(...d),z=d.map(v=>-v/n),xl=Math.hypot(z[0],z[1])||1,x=[-z[1]/xl,z[0]/xl,0],y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],p=(a)=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,p(x),p(y),p(z),1])};
  const pol=(r,a,z)=>[r*Math.sin(a),r*Math.cos(a),z];

  /* ── las piezas del pasillo, con las medidas del render ── */
  function piezas(){
    const V={},rejilla=(name,filas,cols,f)=>{const v=[],ix=[];for(let j=0;j<=filas;j++)for(let i=0;i<=cols;i++)v.push(...f(i/cols,j));for(let j=0;j<filas;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i;ix.push(a,a+1,a+cols+2,a,a+cols+2,a+cols+1)}V[name]={v,ix}};
    const P=G.perfil,L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const S=L.at(-1);
    for(const [n,R,g] of [['ext',G.ro,-1],['int',G.ri,1]])rejilla(n,P.length-1,12,(u,j)=>[...pol(R+g*P[j][0],(u-.5)*A,P[j][1]),u,1-L[j]/S]);
    for(const [n,z] of [['suelo',0],['techo',H]])rejilla(n,12,4,(u,j)=>[...pol(mix(G.ri,G.ro,u),(j/12-.5)*A,z),u,1-j/12]);
    /* el cuadro y lo que cuelga de él, en (derecha, arriba, hacia fuera de la pared) */
    const v=[],ix=[],M=G.marco,l=G.lado/2,C=[[-1,-1],[1,-1],[1,1],[-1,1]];M.forEach(([e,z])=>C.forEach(([x,y])=>{const c=Math.max(e,.018);v.push(x*(l-e),y*(l-e),z,(x*(l-c)/l+1)/2,1-(y*(l-c)/l+1)/2)}));
    for(let j=0;j<M.length-1;j++)for(let i=0;i<4;i++){const a=j*4+i,b=j*4+(i+1)%4;ix.push(a,b,b+4,a,b+4,a+4)}const q=(M.length-1)*4;ix.push(q,q+1,q+2,q,q+2,q+3);V.cuadro={v,ix};
    V.hoja={v:[-.5,-.5,0,0,1,.5,-.5,0,1,1,.5,.5,0,1,0,-.5,.5,0,0,0],ix:[0,1,2,0,2,3]};
    /* la lámpara: tubo, tapas y brazo. Aquí el hueco de la textura lleva la normal, para el brillo del latón */
    const b=[],bi=[],[W,r,sal,z]=G.lampara,zc=z-G.cy,N=18;const tubo=(pts,rr)=>{const s=b.length/6;pts.forEach((p,k)=>{const q0=pts[Math.max(0,k-1)],q1=pts[Math.min(pts.length-1,k+1)],d=[0,1,2].map(i=>q1[i]-q0[i]),m=Math.hypot(...d),e=d.map(x=>x/m),a1=Math.abs(e[0])>.9?[0,1,0]:[1,0,0],c=[e[1]*a1[2]-e[2]*a1[1],e[2]*a1[0]-e[0]*a1[2],e[0]*a1[1]-e[1]*a1[0]],cm=Math.hypot(...c).valueOf(),n1=c.map(x=>x/cm),n2=[e[1]*n1[2]-e[2]*n1[1],e[2]*n1[0]-e[0]*n1[2],e[0]*n1[1]-e[1]*n1[0]];
      for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,n=[0,1,2].map(j=>n1[j]*Math.cos(a)+n2[j]*Math.sin(a));b.push(...[0,1,2].map(j=>p[j]+n[j]*rr*(p[3]??1)),...n)}});for(let k=0;k<pts.length-1;k++)for(let i=0;i<N;i++){const o=s+k*(N+1)+i;bi.push(o,o+1,o+N+2,o,o+N+2,o+N+1)}};
    tubo([[-W/2-.001,zc,sal,0],[-W/2,zc,sal,.92],[-W/2+.004,zc,sal],[W/2-.004,zc,sal],[W/2,zc,sal,.92],[W/2+.001,zc,sal,0]],r);tubo([[0,zc-.10,0],[0,zc-.095,.03],[0,zc-.07,.055],[0,zc-.01,.075],[0,zc+.022,.10],[0,zc+.028,.13],[0,zc+.012,sal]],.007);tubo([[0,zc-.10,0,0],[0,zc-.10,.001],[0,zc-.10,.008],[0,zc-.10,.009,0]],.024);V.lampara={v:b,ix:bi,n:6};
    return V;
  }
  const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 q;uniform mat4 M;uniform vec4 giro;/* coseno, seno, espejo, modo */uniform vec3 base,der,fuera;uniform vec4 caja;/* x y ancho alto */uniform float saca;out vec2 u;out vec3 w,nm;out vec2 loc;
void main(){vec3 a;nm=vec3(0);loc=vec2(0);if(giro.w<.5){a=vec3(p.x*giro.x+p.y*giro.y,-p.x*giro.y+p.y*giro.x,p.z);u=q.xy;}else{/* modo 3: foto o papel. Se dibuja un dedo más grande y el borde se funde: así no sale dentado ni sin suavizado de la tarjeta */vec2 g=giro.w>2.5?caja.zw+.02:caja.zw;vec2 xy=caja.xy+p.xy*g;loc=p.xy*g;a=base+der*xy.x+vec3(0,0,xy.y)+fuera*(p.z+saca);u=giro.w>2.5?vec2(.5)+vec2(1,-1)*loc/caja.zw:q.xy;if(giro.w>1.5&&giro.w<2.5)nm=der*q.x+vec3(0,0,q.y)+fuera*q.z;}w=a;a.z*=giro.z;gl_Position=M*vec4(a,1);}`;
  const PRE=`#version 300 es
precision highp float;in vec2 u;in vec3 w,nm;in vec2 loc;out vec4 o;uniform sampler2D T,T0,L;uniform vec3 pared,ojo;uniform vec4 k;/* escala, escala a oscuras, desenfoque, encendido */uniform vec2 vec;/* cuánta luz tienen los vecinos */uniform vec4 caja;uniform vec3 extra;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 peli(vec3 x){x*=1.55;return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
float borde(){vec2 m=caja.zw*.5-abs(loc);float d=min(m.x,m.y);return clamp(d/max(fwidth(d),1e-5)+.5,0.,1.);}
float llega(float s){float a=mix(1.,vec.x,smoothstep(.27,0.,s)),b=mix(1.,vec.y,smoothstep(.73,1.,s));return a*b;}
`;
  const FS={
    pared:PRE+`void main(){vec3 a=lin(texture(T,u,k.z).rgb)*k.x,b=lin(texture(T0,u,k.z).rgb)*k.y;float e=k.w>.5?llega(u.x):0.;o=vec4(peli(mix(b*2.4,a,e)*pared),1);}`,
    suelo:PRE+`void main(){float v=1.-u.y,e=k.w>.5?mix(1.,vec.x,smoothstep(.5,0.,v)*.7)*mix(1.,vec.y,smoothstep(.5,1.,v)*.7):.3*mix(1.,2.,max(vec.x*smoothstep(.5,0.,v),vec.y*smoothstep(.5,1.,v)));vec3 c=lin(texture(T,u).rgb)*k.x*e;vec3 d=normalize(ojo-w);float f=.045+.62*pow(1.-clamp(d.z,0.,1.),3.6);o=vec4(peli(c*mix(vec3(1),pared,extra.x)),extra.y>.5?1.-f*extra.z:1.);}`,
    cuadro:PRE+`void main(){o=vec4(peli(lin(texture(T,u,k.z).rgb)*k.x),1);}`,
    /* la foto: metida en su ventana del paspartú, con el canto biselado y la luz de la lámpara encima */
    foto:PRE+`void main(){vec2 m=caja.zw*.5-abs(loc);float d=min(m.x,m.y);vec2 q=vec2(.5)+(caja.xy+loc);q.y=1.-q.y;vec3 E=lin(texture(L,q,2.).rgb)*k.x/.8;vec3 luz=mix(E,vec3(dot(E,vec3(.33))),.45);luz=mix(luz,vec3(1),extra.x);float cs=m.y<m.x?(loc.y>0.?.62:1.06):(loc.x<0.?.80:.94),fd=max(fwidth(d),1e-5),bis=clamp((.0055-d)/fd+.5,0.,1.);/* el bisel se funde con la foto en un píxel: con un corte seco salía en escalera */vec2 z=(u-.5)*caja.zw/(caja.zw-.011)+.5;vec3 c=lin(texture(T,z,k.z).rgb);float s=smoothstep(0.,.030,m.y+(loc.y>0.?0.:.05)-.0055)*smoothstep(0.,.016,m.x+(loc.x<0.?0.:.05)-.0055);luz*=mix(.45,1.,s);c*=min(luz*extra.y,vec3(1.06));o=vec4(mix(pow(clamp(c,0.,1.),vec3(1./2.2)),peli(E*.8*cs),bis),borde());}`,
    papel:PRE+`void main(){vec4 c=texture(T,u,k.z);vec3 l=lin(c.rgb)*extra;o=vec4(peli(l),c.a*borde());if(o.a<.01)discard;}`,
    laton:PRE+`void main(){vec3 n=normalize(nm),v=normalize(ojo-w),x=normalize(cross(vec3(0,0,1),v)),y=cross(v,x);vec2 q=vec2(dot(n,x),dot(n,y))*.48+.5;vec3 c=lin(texture(T,vec2(q.x,1.-q.y)).rgb)*1.5+vec3(.05,.03,.012);float b=smoothstep(-.80,-.97,n.z);c=mix(c,vec3(9.,6.6,4.2),b*k.w);o=vec4(peli(c),1);}`};
  function motor(canvas,small){
    const g=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!g)return null;
    const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)&&!g.isContextLost())throw new Error('pasillo: '+g.getShaderInfoLog(x));return x},vs=sh(g.VERTEX_SHADER,VS),prog={};
    for(const n in FS){const p=g.createProgram();g.attachShader(p,vs);g.attachShader(p,sh(g.FRAGMENT_SHADER,FS[n]));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error('pasillo: '+g.getProgramInfoLog(p));const u={};for(let i=0,c=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;i<c;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}prog[n]={p,u};g.useProgram(p);g.uniform1i(u.T,0);g.uniform1i(u.T0,1);g.uniform1i(u.L,2)}
    const mesh={},P=piezas();for(const n in P){const {v,ix,n:k=5}=P[n],a=g.createVertexArray();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,k*4,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,k-3,g.FLOAT,false,k*4,12);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);mesh[n]={a,c:ix.length}}
    const an=g.getExtension('EXT_texture_filter_anisotropic'),maxA=an?Math.min(8,g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0;
    const tex=(src,{rep=false,mip=true}={})=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(src)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([28,20,14,255]));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,rep?g.REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip&&src?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);if(mip&&src){g.generateMipmap(g.TEXTURE_2D);if(maxA)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,maxA)}return x};
    return {g,prog,mesh,tex};
  }
  /* una foto, a la medida justa: ni un punto más de los que se van a ver */
  const pide=src=>new Promise((ok,no)=>{const i=new root.Image();i.crossOrigin='anonymous';i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>no(new Error('foto'));i.src=src});
  const encoge=(i,max)=>{const w=i.naturalWidth||i.width,hh=i.naturalHeight||i.height,k=Math.min(1,max/Math.max(w,hh));if(k===1)return i;const c=doc.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(hh*k));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);return c};
  const SERIF='"Playfair Display",Georgia,serif',SANS='system-ui,-apple-system,"Segoe UI",sans-serif';
  function parte(x,s,w){const o=[];let l='';for(let p of String(s).split(/\s+/)){while(x.measureText(p).width>w&&p.length>1){let k=p.length-1;while(k>1&&x.measureText(p.slice(0,k)).width>w)k--;if(l){o.push(l);l=''}o.push(p.slice(0,k));p=p.slice(k)}const n=l?l+' '+p:p;if(l&&x.measureText(n).width>w){o.push(l);l=p}else l=n}if(l)o.push(l);return o}
  function encaja(x,s,w,filas,max,min,f){let z=max,l;for(;;z-=2){x.font=f(z);l=parte(x,s,w);if(l.length<=filas||z<=min)break}if(l.length>filas){l=l.slice(0,filas);while(l[filas-1].length>1&&x.measureText(l[filas-1]+'…').width>w)l[filas-1]=l[filas-1].slice(0,-1).trimEnd();l[filas-1]+='…'}return {l,z}}
  /* un recuerdo sin foto no se inventa ninguna: cuelga su texto, impreso en papel */
  function hoja(it,nota){const c=doc.createElement('canvas');c.width=c.height=900;const x=c.getContext('2d');x.fillStyle='#efe6d3';x.fillRect(0,0,900,900);x.fillStyle='#2b2118';x.textAlign='center';x.textBaseline='middle';const s=it.text&&!nota?it.text:(it.title||t('Recuerdo')),e=encaja(x,s,700,9,72,34,z=>`600 ${z}px ${SERIF}`),al=e.z*1.32,y0=440-(e.l.length-1)*al/2;e.l.forEach((l,i)=>x.fillText(l,450,y0+i*al));x.fillStyle='#7d6a50';x.fillRect(410,Math.min(790,y0+e.l.length*al+4),80,3);if(nota){x.font=`28px ${SANS}`;x.fillText(nota,450,830)}return c}
  function cartela(it){const c=doc.createElement('canvas');c.width=576;c.height=208;const x=c.getContext('2d');x.fillStyle='#ece4d3';x.fillRect(0,0,576,208);x.fillStyle='#241b13';x.textBaseline='middle';const b=it.meta?2:3,e=encaja(x,it.title||it.meta||t('Recuerdo'),520,b,54,34,z=>`600 ${z}px ${SERIF}`),al=e.z*1.08,y=(it.meta?80:104)-(e.l.length-1)*al/2;e.l.forEach((l,i)=>x.fillText(l,28,y+i*al));if(it.meta){x.fillStyle='#6a5a45';const m=encaja(x,it.meta,520,1,32,22,z=>`${z}px ${SANS}`);x.fillText(m.l[0],28,172)}return c}
  function rotulo(s){const c=doc.createElement('canvas');c.width=1024;c.height=180;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';const e=encaja(x,s,980,1,112,52,z=>`600 ${z}px ${SERIF}`);x.fillStyle='#e3bd7e';x.fillText(e.l[0],512,96);return c}
  const aLineal=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
  function pintura(color){
    if(Array.isArray(color)||!color)return PAREDES.verde;if(PAREDES[color])return PAREDES[color];const m=/^#?([0-9a-f]{6})$/i.exec(color);if(!m)return PAREDES.verde;
    const l=aLineal([0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16))),y=.2126*l[0]+.7152*l[1]+.0722*l[2],k=y>.10?.10/y:y<.02?.02/Math.max(y,.002):1;return l.map(v=>clamp(v*k,.012,.6))
  }

  function render(items,{open,color,por='casa'}={}){
    const calm=root.matchMedia('(prefers-reduced-motion: reduce)'),total=items.length;let ord,at=0;
    const canvas=h('canvas',{'aria-hidden':'true'}),scene=h('div',{class:'pr-escena',tabindex:'0',role:'group'}),label=h('p',{class:'pr-sala','aria-hidden':'true'});
    const T1=h('h3',{class:'pr-titulo'}),T2=h('p',{class:'pr-meta'}),T3=h('p',{class:'pr-texto'}),B=(k,c='')=>h('button',{type:'button',class:'pr-b '+c,'data-pr':k}),prev=B('antes'),next=B('sigue'),near=B('cerca'),story=B('abrir','lleno'),sound=B('sonido'),mode=B('lista'),num=h('span',{class:'pr-num'});
    const selO=h('select',{'data-pr':'orden'}),selS=h('select',{'data-pr':'sala'}),lO=h('span'),lS=h('span'),wO=h('label',{class:'pr-elige'},lO,selO),wS=h('label',{class:'pr-elige'},lS,selS),card=h('div',{class:'pr-ficha','aria-live':'polite'},T1,T2,T3),nota=h('p',{class:'pr-aviso',role:'status'}),ol=h('ol',{class:'pr-lista'});
    scene.append(canvas,label);const pie=h('div',{class:'pr-pie'},h('div',{class:'pr-pasos'},prev,num,next),card,h('div',{class:'pr-fila'},near,story,sound)),node=h('section',{class:'pr','data-pr-pieza':'','data-modo':'pasillo'},h('div',{class:'pr-barra'},wO,wS,mode),nota,scene,pie,ol);
    let M=null,TX={},P=null,raf=0,last=0,dead=false,s=0,to=0,f=0,fTo=0,drag=null,need=true,seen=false,W=0,Hh=0,dpr=1,slow=0,plain=false,moved=false,frames=0,vid=null,vidOn=false,vidStop=false,jump=0,fallo='',cam=null,loads=0,starting=null;const cache=new Map(),off=[];const on=(n,e,fn,o)=>{n.addEventListener(e,fn,o);off.push(()=>n.removeEventListener(e,fn,o))};
    const it=i=>ord.orden[i].item,N=()=>ord.orden.length,sitio=i=>Q.sitio(i,A),isVid=x=>x.kind==='video',pic=x=>isVid(x)?x.poster:x.src;
    /* ── dónde está la cámara ── */
    const campo=()=>{const as=W/Math.max(1,Hh),mh=48*Math.PI/180,v=2*Math.atan(Math.tan(mh/2)/as);return [clamp(v,50*Math.PI/180,76*Math.PI/180),as]};
    const paso=i=>{const c=sitio(i),e=c.pared==='ext',as=W/Math.max(1,Hh),p=as<1;return {a:c.ang-(e?(p?.262:.232):(p?.300:.262)),r:e?(p?7.05:7.2):(p?8.05:7.95),y:1.60,gira:e?(p?.60:.46):(p?-.62:-.48),pica:-.015}};
    const delante=i=>{const c=sitio(i),e=c.pared==='ext',[v,as]=campo(),hz=2*Math.atan(Math.tan(v/2)*as),d=clamp(Math.max(.70/Math.tan(v/2),.57/Math.tan(hz/2)),.9,2.55);return {a:c.ang,r:e?G.ro-d:G.ri+d,y:G.cy-.085,gira:e?Math.PI/2:-Math.PI/2,pica:0}};
    const mezcla=(p,q,k)=>{const o={};for(const x in p)o[x]=mix(p[x],q[x],k);return o};
    function pose(){const i=clamp(Math.floor(s),0,N()-1),j=Math.min(N()-1,i+1),k=s-i;let p=mezcla(paso(i),paso(j),ease(clamp(k,0,1)));if(s<0||s>N()-1)p.a+=(s<0?s:s-N()+1)*.16;if(f>.0005){const e=ease(f);p=mezcla(p,mezcla(delante(i),delante(j),k),e)}return p}
    function ver(p){const [v,as]=campo(),e=pol(p.r,p.a,p.y),fw=[Math.cos(p.a),-Math.sin(p.a)],ou=[Math.sin(p.a),Math.cos(p.a)],c=Math.cos(p.gira),z=Math.sin(p.gira);return {e,m:mul(persp(v,as,.05,40),mirar(e,[c*fw[0]+z*ou[0],c*fw[1]+z*ou[1],p.pica]))}}
    const marco=i=>{const c=sitio(i),e=c.pared==='ext',o=[Math.sin(c.ang),Math.cos(c.ang),0],fu=e?o.map(v=>-v):o,R=e?G.ro:G.ri;return {base:pol(R,c.ang,G.cy),fuera:fu,der:[-fu[1],fu[0],0]}};
    const punto=(m,x,y,z)=>[0,1,2].map(k=>m.base[k]+m.der[k]*x+(k===2?y:0)+m.fuera[k]*z);
    function enPantalla(i,x,y){const m=marco(i),l=G.lado/2,q=[[-l,-l],[l,-l],[l,l],[-l,l]].map(([a,b])=>{const p=[...punto(m,a,b,.05),1],r=[0,1,3].map(k=>cam.m[k]*p[0]+cam.m[4+k]*p[1]+cam.m[8+k]*p[2]+cam.m[12+k]);return r[2]<=.02?null:[(r[0]/r[2]+1)/2*W,(1-r[1]/r[2])/2*Hh]});if(q.some(v=>!v))return null;const box=[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[0])),Math.max(...q.map(v=>v[1]))];if(x==null)return box;let d=false;for(let a=0,b=3;a<4;b=a++)if((q[a][1]>y)!==(q[b][1]>y)&&x<(q[b][0]-q[a][0])*(y-q[a][1])/(q[b][1]-q[a][1])+q[a][0])d=!d;return d?box:null}
    /* de los que caen bajo el dedo, el más cercano a la cámara: el otro lado de la curva no se toca a través de la pared */
    function toca(x,y){let best=-1,bd=1e9;for(const i of Q.cerca(s,N(),3,5)){if(!enPantalla(i,x,y))continue;const m=marco(i).base,d=Math.hypot(m[0]-cam.e[0],m[1]-cam.e[1]);if(d<bd&&d<5.2){bd=d;best=i}}return best}
    /* ── las fotos: entran las de cerca, salen las demás ── */
    function carga(){
      if(!M)return;const w=new Set(Q.cerca(s,N()).map(i=>it(i)));
      for(const [k,c] of cache)if(!w.has(k)){c.fuera=true;[c.t,c.l].forEach(x=>x&&M.g.deleteTexture(x));cache.delete(k)}
      for(const k of w){if(cache.has(k))continue;const c={t:null,l:M.tex(cartela(k)),as:1,estado:'pide'};cache.set(k,c);const pone=(img,est)=>{if(c.fuera||dead||!M)return;c.t=M.tex(img);c.as=(img.naturalWidth||img.width)/(img.naturalHeight||img.height);c.estado=est;c.desde=root.performance.now();need=true;wake()};
        const src=pic(k);if(!src){pone(hoja(k,isVid(k)?'▶ '+t('Ver el vídeo'):''),'texto');continue}loads++;pide(src).then(i=>pone(encoge(i,small()?768:1152),'foto'),()=>pone(hoja(k,t('Esta foto no ha llegado')),'fallo'))}
    }
    const small=()=>Math.min(root.innerWidth,root.innerHeight)<600;
    /* ── vídeo: uno como mucho, solo el que se tiene delante, y mudo ── */
    function soltar(){if(!vid)return;const v=vid;vid=null;v.el.pause();v.el.removeAttribute('src');v.el.load();if(v.t&&M)M.g.deleteTexture(v.t);sound.setAttribute('aria-pressed','false');words()}
    function video(){
      const i=Math.round(s),k=it(clamp(i,0,N()-1)),quiere=M&&seen&&!doc.hidden&&!vidStop&&isVid(k)&&k.src&&Math.abs(s-i)<.2&&(vidOn||!calm.matches&&(fTo===1||Math.abs(s-to)<.02));
      if(vid&&(vid.k!==k||!quiere))soltar();if(!quiere||vid)return;
      const el=h('video',{playsinline:true});el.muted=true;el.loop=true;el.crossOrigin='anonymous';el.preload='auto';const v=vid={k,el,t:null,ok:false};el.onerror=()=>{if(vid===v){soltar();vidStop=true;nota.textContent=t('El vídeo no ha llegado.')}};el.onloadeddata=()=>{v.ok=true;need=true;wake()};el.src=k.src;el.play().catch(()=>{});words();
    }
    /* ── dibujar ── */
    function dibuja(ahora){
      const {g,prog,mesh}=M,p=pose();cam=ver(p);frames++;
      const E=G.luz,mods=N()?Math.ceil(N()/2):0,cuantos={ext:mods,int:Math.floor(N()/2)},c0=Math.round(p.a/A),r=[];for(let k=c0-3;k<=c0+7;k++)r.push(k);const luz=(w,k)=>k>=0&&k<cuantos[w]?1:0,rgb=P;
      g.viewport(0,0,canvas.width,canvas.height);g.clearColor(.006,.004,.003,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.disable(g.BLEND);
      const usa=(n,esp)=>{const {p:pr,u}=prog[n];g.useProgram(pr);g.uniformMatrix4fv(u.M,false,cam.m);g.uniform3fv(u.ojo,cam.e);g.uniform3fv(u.pared,rgb);usa.e=esp;return u},pon=(k,x)=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,x)},va=n=>{g.bindVertexArray(mesh[n].a);g.drawElements(g.TRIANGLES,mesh[n].c,g.UNSIGNED_SHORT,0)};
      const gira=(u,a,esp)=>g.uniform4f(u.giro,Math.cos(a),Math.sin(a),esp,0);
      const cuelga=(u,m,esp,modo,x,y,w2,h2,sa)=>{g.uniform4f(u.giro,1,0,esp,modo);g.uniform3fv(u.base,m.base);g.uniform3fv(u.der,m.der);g.uniform3fv(u.fuera,m.fuera);g.uniform4f(u.caja,x,y,w2,h2);g.uniform1f(u.saca,sa)};
      const lista=Q.cerca(s,N(),4,9);
      const mundo=esp=>{
        const bl=esp<0?2.6:0;let u=usa('pared');for(const w of ['ext','int']){pon(0,TX[w]);pon(1,TX[w+'0']);for(const k of r){gira(u,k*A+(w==='int'?A/2:0),esp);const e=luz(w,k);g.uniform4f(u.k,E[w],E[w+'0'],bl,e);g.uniform2f(u.vec,luz(w,k-1),luz(w,k+1));va(w)}}
        if(esp>0){u=usa('suelo');pon(0,TX.techo);for(const k of r){gira(u,k*A,1);const e=Math.max(luz('ext',k),luz('int',k));g.uniform4f(u.k,E.techo,0,0,e);g.uniform2f(u.vec,luz('ext',k-1),luz('ext',k+1));g.uniform3f(u.extra,1,0,0);va('techo')}}
        u=usa('cuadro');pon(0,TX.cuadro);for(const i of lista){const m=marco(i);cuelga(u,m,esp,1,0,0,1,1,0);g.uniform4f(u.k,E.cuadro,0,bl,1);va('cuadro')}
        u=usa('foto');pon(2,TX.cuadro);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);for(const i of lista){const c=cache.get(it(i));if(!c?.t)continue;const v=vid&&vid.k===it(i)&&vid.t?vid:null,as=v?v.as:c.as,w2=as>=1?MAXV:MAXV*as,h2=as>=1?MAXV/as:MAXV,m=marco(i),n=calm.matches?1:clamp((ahora-c.desde)/500,0,1);pon(0,v?v.t:c.t);cuelga(u,m,esp,3,0,0,w2,h2,.0312);g.uniform4f(u.k,E.cuadro,0,bl,1);g.uniform3f(u.extra,.28+.42*(i===Math.round(s)?ease(f):0),n*.98,0);va('hoja');if(n<1)need=true}
        g.disable(g.BLEND);u=usa('laton');pon(0,TX.laton);for(const i of lista){cuelga(u,marco(i),esp,2,0,0,1,1,0);g.uniform4f(u.k,1,0,0,1);va('lampara')}
        if(esp>0){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);u=usa('papel');for(const i of lista){const c=cache.get(it(i)),m=marco(i);g.uniform4f(u.k,1,0,-.4,1);if(c?.l){pon(0,c.l);cuelga(u,m,1,3,0,.985-G.cy,LATERAL,.13,.0075);g.uniform3f(u.extra,.52,.45,.36);va('hoja')}const t0=TX.rotulos?.get(i);if(t0){pon(0,t0);cuelga(u,m,1,3,0,2.52-G.cy,.96,.96*180/1024,.02);g.uniform3f(u.extra,.62,.60,.56);va('hoja')}}g.disable(g.BLEND)}
      };
      if(!plain)mundo(-1);
      const u=usa('suelo');pon(0,TX.suelo);if(!plain){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)}for(const k of r){gira(u,k*A,1);const e=Math.max(luz('ext',k),luz('int',k));g.uniform4f(u.k,E.suelo,0,0,e);g.uniform2f(u.vec,luz('ext',k-1),luz('ext',k+1));g.uniform3f(u.extra,0,plain?0:1,1);va('suelo')}g.disable(g.BLEND);
      mundo(1);
    }
    function paso1(ms){
      raf=0;if(dead||!M)return;const gap=Math.min(.12,(ms-(last||ms-16))/1000),real=ms-(last||ms-16);last=ms;
      const d=to-s,e=fTo-f;if(calm.matches){s=to;f=fTo}else if(!drag?.lleva){s=Math.abs(d)<.0012?to:s+d*(1-Math.exp(-gap*(Math.abs(d)>3?3.2:4.6)))}else s=to;if(!calm.matches)f=Math.abs(e)<.002?fTo:f+e*(1-Math.exp(-gap*4.4));
      const mueve=s!==to||f!==fTo||!!drag?.lleva;if(mueve&&real>45&&real<400){if(++slow>14&&!plain){plain=true;talla()}}else if(real<30)slow=Math.max(0,slow-1);
      const i=clamp(Math.round(s),0,N()-1);if(i!==at){at=i;vidStop=vidOn=false;nota.textContent=fallo;words()}
      carga();video();if(vid?.ok&&vid.el.readyState>1){const {g}=M,v=vid;if(!v.t){v.t=g.createTexture();g.bindTexture(g.TEXTURE_2D,v.t);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);v.as=(v.el.videoWidth||1)/(v.el.videoHeight||1)}else g.bindTexture(g.TEXTURE_2D,v.t);try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,v.el)}catch{soltar();vidStop=true}need=true}
      need=false;dibuja(ms);node.dataset.quieto=mueve?'0':'1';if(mueve||need||vid)wake();else last=0;
    }
    const wake=()=>{if(!raf&&!dead&&M&&seen&&!doc.hidden&&node.dataset.modo==='pasillo')raf=root.requestAnimationFrame(paso1)};
    function talla(){const r=scene.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;Hh=r.height;dpr=Math.min(root.devicePixelRatio||1,plain?1:small()?2:1.75);const w=Math.round(W*dpr),hh=Math.round(Hh*dpr);if(canvas.width!==w||canvas.height!==hh){canvas.width=w;canvas.height=hh}need=true;wake()}
    /* ── encender: las texturas del pasillo se bajan solo al llegar a él ── */
    function enciende(){return starting??=(async()=>{
      let m;try{m=motor(canvas)}catch(e){console.error(e);m=null}if(!m)return alista(true);
      const noms=['ext','int','ext0','int0','suelo','techo','cuadro','laton'];let im;try{im=await Promise.all(noms.map(n=>pide(D+n+'.webp')).concat(doc.fonts?.load?.('600 40px "Playfair Display"').catch(()=>{})))}catch{return alista(true)}if(dead)return;
      M=m;noms.forEach((n,i)=>{TX[n]=M.tex(im[i])});rotula();P=pintura(color);node.dataset.listo='1';talla();wake();
    })()}
    function rotula(){if(!M)return;TX.rotulos?.forEach(x=>M.g.deleteTexture(x));TX.rotulos=new Map(ord.salas.map(z=>[z.at,M.tex(rotulo(salaName(z.id,por)))]))}
    function apaga(){root.cancelAnimationFrame(raf);raf=0;soltar();if(M){const x=M.g.getExtension('WEBGL_lose_context');cache.forEach(c=>{c.fuera=true});cache.clear();M=null;TX={};x?.loseContext()}}
    /* ── la lista: los mismos recuerdos, en el mismo orden ── */
    function alista(roto){node.dataset.modo='lista';if(roto){fallo=t('Aquí el pasillo se ve en lista. No falta ningún recuerdo.');nota.textContent=fallo;node.dataset.roto='1';mode.hidden=true;apaga()}else soltar();words()}
    function pasillo(){if(node.dataset.roto)return;node.dataset.modo='pasillo';words();talla();enciende();wake()}
    function llena(){ol.replaceChildren(...ord.orden.flatMap((o,i)=>{const k=o.item,src=pic(k),z=ord.salas.find(q=>q.at===i),im=src&&h('img',{loading:'lazy',/* antes que src: Safari empieza a bajarla en cuanto la conoce */src,alt:'',decoding:'async'});if(im)im.onerror=()=>im.remove();const b=h('button',{type:'button','data-pr-item':k.id},h('span',{class:'pr-mini'},im||false),h('span',{class:'pr-dice'},h('b',{},k.title||k.meta||t('Recuerdo')),k.meta?h('small',{},k.meta):false,k.text?h('span',{},k.text):false));b.onclick=()=>open?.(k,b);return [z&&h('li',{class:'pr-corte'},h('h3',{},salaName(z.id,por))),h('li',{},b)].filter(Boolean)}))}
    function words(){
      const k=N()?it(at):null,modo=node.dataset.modo,z=ord.salas.findLast?.(q=>q.at<=at)||[...ord.salas].reverse().find(q=>q.at<=at),v=k&&isVid(k)&&k.src;node.setAttribute('aria-label',t('El pasillo de los recuerdos'));scene.setAttribute('aria-label',t('Pasillo. Arrastra o usa las flechas para caminar. Intro se acerca al cuadro; Escape vuelve.'));
      T1.textContent=k?.title||k?.meta||t('Recuerdo');T2.textContent=[k?.title?k.meta:'',k?.sample?t('Imagen orientativa'):''].filter(Boolean).join(' · ');T3.textContent=k?.text||'';T2.hidden=!T2.textContent;T3.hidden=!T3.textContent;num.textContent=t('{a} de {n}',{a:at+1,n:N()});prev.textContent='←';next.textContent='→';prev.setAttribute('aria-label',t('Anterior'));next.setAttribute('aria-label',t('Siguiente'));prev.disabled=at===0;next.disabled=at>=N()-1;
      near.textContent=t(fTo?'Volver al pasillo':'Acercarse');story.textContent=t('Abrir la historia');sound.hidden=!v;sound.textContent=t(!vid?'Ver el vídeo':vid.el.muted?'Con sonido':'Sin sonido');mode.textContent=t(modo==='lista'?'Ver el pasillo':'Ver en lista');mode.setAttribute('aria-pressed',String(modo==='lista'));node.dataset.cerca=fTo?'1':'0';
      lO.textContent=t('Orden');lS.textContent=t('Sala');const F=Q.formas(items);wO.hidden=F.length<2;const op=(sel,l,v0)=>{const key=JSON.stringify([I.lang(),l]);if(sel.dataset.k!==key){sel.dataset.k=key;sel.replaceChildren(...l.map(([a,b])=>new root.Option(b,a)))}sel.value=v0};op(selO,F.map(x=>[x,t(ORDEN[x])]),por);wS.hidden=!ord.salas.length;if(ord.salas.length)op(selS,ord.salas.map(q=>[String(q.at),t('{s} · {n}',{s:salaName(q.id,por),n:q.count})]),String(z.at));label.textContent=z?salaName(z.id,por):'';label.hidden=!z;
    }
    const go=(i,cerca)=>{i=clamp(i,0,N()-1);if(cerca!=null)fTo=cerca?1:0;const lejos=Math.abs(i-s)>9;to=i;if(calm.matches||lejos){/* una sala lejana no se cruza corriendo: se aparece cerca y se termina andando */s=calm.matches?i:i-Math.sign(i-s)*2;if(lejos&&!calm.matches)f=0}if(!M||node.dataset.modo!=='pasillo'){s=to;f=fTo;at=i}words();wake()};
    const back=()=>{if(fTo){fTo=0;words();wake();return true}return false};
    function order(p,keep=true){const k=keep&&N()?it(at):null;por=p;ord=Q.salas(items,p);llena();rotula();const i=k?ord.orden.findIndex(o=>o.item===k):0;s=to=at=Math.max(0,i);need=true;words();wake()}
    ord=Q.salas(items,'casa');if(!Q.formas(items).includes(por))por='casa';order(por,false);
    prev.onclick=()=>go(Math.round(to)-1);next.onclick=()=>go(Math.round(to)+1);near.onclick=()=>go(at,!fTo);story.onclick=()=>open?.(it(at),story);mode.onclick=()=>node.dataset.modo==='lista'?pasillo():alista(false);selO.onchange=()=>order(selO.value);selS.onchange=()=>go(+selS.value,false);
    sound.onclick=()=>{if(!vid){vidStop=false;vidOn=true;video();words();wake();return}vid.el.muted=!vid.el.muted;sound.setAttribute('aria-pressed',String(!vid.el.muted));words()};
    on(scene,'keydown',e=>{if(e.target!==scene||e.altKey||e.ctrlKey||e.metaKey)return;const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageDown:4,PageUp:-4}[e.key];if(d)go(Math.round(to)+d);else if(e.key==='Home')go(0);else if(e.key==='End')go(N()-1);else if(e.key==='Enter'||e.key===' ')fTo?open?.(it(at),scene):go(at,true);else if(e.key==='Escape'){if(!back())return}else return;e.preventDefault()});
    /* ── el dedo: a lo ancho se camina, a lo alto se mueve la página ── */
    const xy=e=>{const r=scene.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
    on(scene,'pointerdown',e=>{if(e.button||!M)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,s:to,t:e.timeStamp,v:0,px:e.clientX,lleva:false}});
    on(scene,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(!drag.lleva){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;drag.lleva=true;drag.s=s;drag.x+=dx<0?-8:8;/* y sigue: en un equipo lento, el primer aviso puede traer el gesto entero */fTo=0;scene.setPointerCapture?.(e.pointerId);scene.dataset.lleva='1';words()}const n=drag.s-(e.clientX-drag.x)/Math.min(W*.42,330),m=N()-1;to=n<0?n*.35:n>m?m+(n-m)*.35:n;const dt=Math.max(1,e.timeStamp-drag.t);drag.v=mix(drag.v,-(e.clientX-drag.px)/Math.min(W*.42,330)/dt,.5);drag.px=e.clientX;drag.t=e.timeStamp;wake()});
    const suelta=(e,ok)=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;delete scene.dataset.lleva;if(d.lleva){const v=e.timeStamp-d.t>90?0:d.v;to=clamp(Math.round(to+clamp(v*170,-2.4,2.4)),0,N()-1);wake();return}if(!ok||!cam)return;const [x,y]=xy(e),i=toca(x,y);if(i<0){back();return}if(fTo&&i===at){open?.(it(i),scene);return}go(i,true)};
    on(scene,'pointerup',e=>suelta(e,true));on(scene,'pointercancel',e=>suelta(e,false));
    let rueda=0,rt=0;on(scene,'wheel',e=>{if(e.ctrlKey||!M||doc.activeElement!==scene)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,k=e.deltaMode===1?34:1,fin=d>0?to>=N()-1:to<=0;if(fin)return;e.preventDefault();rueda+=d*k;root.clearTimeout(rt);rt=root.setTimeout(()=>{rueda=0},180);if(Math.abs(rueda)>=60){const q=Math.sign(rueda);rueda=0;if(Math.abs(to-s)<1.6)go(Math.round(to)+q,false)}},{passive:false});
    on(canvas,'webglcontextlost',e=>{e.preventDefault();if(!dead&&M){M=null;alista(true)}});on(doc,'visibilitychange',()=>{if(doc.hidden){soltar();last=0}else{need=true;wake()}});
    const ro=new root.ResizeObserver(()=>{root.requestAnimationFrame(()=>{if(!dead)talla()})});ro.observe(scene);
    const io=new root.IntersectionObserver(l=>{const v=l.at(-1).isIntersecting;if(v&&!seen){seen=true;if(node.dataset.modo==='pasillo')enciende();need=true;wake()}else if(!v&&seen){seen=false;soltar();root.cancelAnimationFrame(raf);raf=0;last=0}},{rootMargin:'160px'});io.observe(scene);
    off.push(I.onChange(()=>{llena();rotula();cache.forEach((c,k)=>{if(M&&c.l){M.g.deleteTexture(c.l);c.l=M.tex(cartela(k))}});if(fallo)nota.textContent=fallo=t('Aquí el pasillo se ve en lista. No falta ningún recuerdo.');need=true;words();wake()}));
    words();
    return {node,go,near:()=>go(at,true),back,list:v=>v===false?pasillo():alista(false),order,
      paint:c=>{color=c;P=pintura(c);need=true;wake()},
      state:()=>({at,s,to,f,id:N()?it(at).id:null,count:N(),total,por,modo:node.dataset.modo,listo:!!M,roto:!!node.dataset.roto,quieto:!raf,frames,fotos:[...cache].map(([k,c])=>[k.id,c.estado]),pedidas:loads,video:vid?{id:vid.k.id,mudo:vid.el.muted,va:!!vid.t}:null,simple:plain,caja:cam&&N()?enPantalla(at):null}),
      ids:()=>ord.orden.map(o=>o.item.id),lose:()=>M?.g.getExtension('WEBGL_lose_context')?.loseContext(),
      destroy(){if(dead)return;off.forEach(x=>x());ro.disconnect();io.disconnect();root.clearTimeout(rt);apaga();dead=true;node.remove()}};
  }
  root.RestaurantPasillo=Object.freeze({render,PAREDES:Object.keys(PAREDES)});
})(window);
