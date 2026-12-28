/* Taller de Animaciones · motor de óleo propio (28/12/2026, lote C). WebGL2, sin bibliotecas. Ver docs/TALLER-DE-ANIMACIONES.md.
   Convierte una imagen en unas 14.000 pinceladas que siguen el contorno de lo que hay en ella, con relieve, luz y brillo de pintura
   fresca. El resultado depende solo del avance (0 a 1): la vista previa y el archivo de vídeo pintan exactamente lo mismo.
   La mecánica (dirección por tensor de estructura, tres capas de trazos, altura y luz) se estudió en wet-paint-flow, licencia MIT,
   «Copyright (c) 2026 Simon and contributors». Aquí está escrita de nuevo; no se copió código. */
(function(root){
  'use strict';
  const AREA=312*460,FLOATS=14,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  /* cuántos trazos por capa, su largo, su ancho y el desenfoque de la foto de donde toman el color */
  const LAYERS=[{n:900,len:25,w:11.5,blur:4},{n:3400,len:14,w:6,blur:2},{n:10500,len:7.4,w:3.15,blur:0}];
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  /* generador fijo: la misma imagen da siempre el mismo cuadro */
  const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};

  function blur(src,W,H,r){
    const tmp=new Float32Array(W*H),out=new Float32Array(W*H),n=2*r+1;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let k=-r;k<=r;k++)s+=src[y*W+clamp(x+k,0,W-1)];tmp[y*W+x]=s/n}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let k=-r;k<=r;k++)s+=tmp[clamp(y+k,0,H-1)*W+x];out[y*W+x]=s/n}
    return out;
  }

  /* source: lienzo con lo que hay que pintar (puede tener transparencia: ahí no se pinta).
     order(x,y,capa,azar): avance en el que nace la pincelada, con x e y de 0 a 1 */
  function strokes(source,order,seed){
    const k=Math.sqrt(AREA/(source.width*source.height)),W=Math.round(source.width*k),H=Math.round(source.height*k),c=canvas(W,H),g=c.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingQuality='high';g.drawImage(source,0,0,W,H);
    const px=g.getImageData(0,0,W,H).data;c.width=1;const N=W*H,A=new Float32Array(N),ch=[0,1,2].map(()=>new Float32Array(N)),lum=new Float32Array(N);
    for(let i=0;i<N;i++){A[i]=px[i*4+3]/255;for(let j=0;j<3;j++)ch[j][i]=px[i*4+j]/255*A[i];lum[i]=ch[0][i]*.299+ch[1][i]*.587+ch[2][i]*.114+(1-A[i])*.5}
    /* tensor de estructura: hacia dónde va el dibujo en cada punto; en lo liso, un giro amplio alrededor del centro */
    const xx=new Float32Array(N),yy=new Float32Array(N),xy=new Float32Array(N);
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,a=lum[i+1]-lum[i-1],b=lum[i+W]-lum[i-W];xx[i]=a*a;yy[i]=b*b;xy[i]=a*b}
    const X=blur(xx,W,H,2),Y=blur(yy,W,H,2),Z=blur(xy,W,H,2),dir=new Float32Array(N),busy=new Float32Array(N);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,q=2*(Math.atan2(y-H*.46,x-W*.5)+.35),e=.0009;busy[i]=Math.sqrt(X[i]+Y[i]);dir[i]=.5*Math.atan2(2*Z[i]+e*Math.sin(q),X[i]-Y[i]+e*Math.cos(q))+Math.PI/2}
    const soft=LAYERS.map(L=>{if(!L.blur)return [...ch,A];return [...ch,A].map(p=>blur(p,W,H,L.blur))});
    const rnd=dice(seed),list=[];
    LAYERS.forEach((L,l)=>{
      const cell=Math.sqrt(N/L.n),cols=Math.ceil(W/cell),rows=Math.ceil(H/cell),S=soft[l],at=i=>{const a=Math.max(S[3][i],.02);return [S[0][i]/a,S[1][i]/a,S[2][i]/a]};
      for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){
        const sx=(q+rnd())*cell,sy=(r+rnd())*cell,lucky=rnd(),j1=rnd(),j2=rnd(),j3=rnd(),x0=sx|0,y0=sy|0;if(x0<1||y0<1||x0>=W-1||y0>=H-1)continue;
        const i0=y0*W+x0;if(A[i0]<.45)continue;
        /* el detalle fino solo va donde hay algo que detallar */
        if(l===2&&lucky>.16+busy[i0]*9)continue;
        const col=at(i0),run=sign=>{let x=sx,y=sy,a=dir[i0]+(sign<0?Math.PI:0);const path=[[x,y]];for(let s=0;s<L.len/2;s++){const nx=x+Math.cos(a),ny=y+Math.sin(a),i=(ny|0)*W+(nx|0);if(nx<0||ny<0||nx>=W||ny>=H||A[i]<.3)break;const n=at(i);if(Math.abs(n[0]-col[0])+Math.abs(n[1]-col[1])+Math.abs(n[2]-col[2])>.31)break;x=nx;y=ny;path.push([x,y]);let b=dir[i];if(Math.cos(b-a)<0)b+=Math.PI;a=b}return path};
        const back=run(-1),fore=run(1),path=[...back.slice(1).reverse(),...fore],p0=path[0],p1=path.at(-1),pm=path[path.length>>1];
        let ax=p0[0],ay=p0[1],bx=p1[0],by=p1[1];if(path.length<4){const d=dir[i0],h=L.w*.45;ax=sx-Math.cos(d)*h;ay=sy-Math.sin(d)*h;bx=sx+Math.cos(d)*h;by=sy+Math.sin(d)*h}
        const cx=2*pm[0]-(ax+bx)/2,cy=2*pm[1]-(ay+by)/2,lift=1+(j1-.5)*(l===2?.10:.16),warm=(j2-.5)*.03;
        list.push([ax/W,ay/H,cx/W,cy/H,bx/W,by/H,L.w*(.8+.45*j3)/W,clamp(order(sx/W,sy/H,l,j1)),clamp(col[0]*lift+warm),clamp(col[1]*lift),clamp(col[2]*lift-warm),lucky*97.3,.34+.2*l,l]);
      }
    });
    list.sort((a,b)=>a[7]-b[7]||a[13]-b[13]);
    return {data:new Float32Array(list.flat()),births:Float32Array.from(list,s=>s[7]),n:list.length,ratio:W/H};
  }

  const STROKE_VS=`#version 300 es
layout(location=0) in vec4 ab;layout(location=1) in vec4 cw;layout(location=2) in vec4 pig;layout(location=3) in vec2 more;
uniform float now,ratio,life;out vec2 uv;out vec3 tone;out float rough,thick,born;
void main(){
  float u=float(gl_VertexID/2)/8.,side=float(gl_VertexID%2)*2.-1.,grow=1.-pow(1.-clamp((now-cw.w)/life,0.,1.),2.),t=u*grow;
  vec2 s=vec2(1.,1./ratio),a=ab.xy*s,c=ab.zw*s,b=cw.xy*s,p=mix(mix(a,c,t),mix(c,b,t),t),d=mix(c-a,b-c,t);
  d=length(d)<1e-6?vec2(1.,0.):normalize(d);
  /* el pelo asoma medio ancho por cada punta: así el trazo corto no sale cuadrado */
  p+=d*cw.z*.5*(u*2.-1.);p+=vec2(-d.y,d.x)*side*cw.z*.5;
  gl_Position=grow<=0.?vec4(2.,2.,0.,1.):vec4(p.x*2.-1.,1.-p.y*ratio*2.,0.,1.);
  uv=vec2(u,side);tone=pig.rgb;rough=pig.a;thick=more.x;born=cw.w;
}`,STROKE_FS=`#version 300 es
precision highp float;in vec2 uv;in vec3 tone;in float rough,thick,born;layout(location=0) out vec4 color;layout(location=1) out vec4 body;
float h1(float n){return fract(sin(n)*43758.5453);}float hair(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){
  float v=uv.y,u=uv.x,b=hair(v*5.5+rough)*.62+hair(v*13.+rough*3.1)*.38;
  float ends=smoothstep(0.,.10+.10*b,u)*(1.-smoothstep(.80+.16*b,1.,u+.10*v*v)),edge=1.-smoothstep(.80,1.,abs(v)+.10*(b-.5));
  float a=ends*edge;if(a<.02)discard;
  /* la pintura se acumula en los bordes y deja surcos donde pasa cada pelo */
  float ridge=smoothstep(.45,.85,abs(v))*.34,h=clamp(thick*(.52+.62*b)+ridge*.5+.16*smoothstep(.6,.95,u),0.,1.);
  vec3 c=tone*(.90+.20*b);
  color=vec4(c*a,a);body=vec4(h*a,born*a,0.,a);
}`,FULL_VS=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,LIGHT_FS=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D paint,body;uniform vec2 size;uniform float now,thread;uniform vec4 ground;out vec4 frag;
float cloth(vec2 p){p/=thread;float a=sin(p.x*3.14159),b=sin(p.y*3.14159),k=mod(floor(p.x)+floor(p.y),2.);return mix(abs(b),abs(a),k);}
float tall(vec2 q){vec4 m=texture(body,q);return m.r+cloth(q*size)*mix(.16,.05,m.a)*ground.a;}
void main(){
  vec2 e=1./size;vec4 c=texture(paint,uv),m=texture(body,uv);
  float dx=tall(uv+vec2(e.x,0.))-tall(uv-vec2(e.x,0.)),dy=tall(uv+vec2(0.,e.y))-tall(uv-vec2(0.,e.y));
  vec3 n=normalize(vec3(-dx*1.7,-dy*1.7,1.)),L=normalize(vec3(-.55,.62,.85)),Hv=normalize(L+vec3(0.,0.,1.));
  float lit=dot(n,L)/L.z,wet=m.a>.01?exp(-max(0.,now-m.g/m.a)*9.):0.,shine=pow(max(dot(n,Hv),0.),mix(38.,64.,wet))*mix(.05,.24,wet)*c.a;
  vec3 col=c.rgb+ground.rgb*ground.a*(1.-c.a);float a=max(c.a,ground.a);
  col=col*mix(1.,lit,.62)+shine*a;frag=vec4(clamp(col,0.,1.)*1.,a);
}`;

  function program(gl,vs,fs){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);gl.deleteShader(o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));return p}

  /* paint(avance) devuelve un lienzo con el cuadro en ese momento. Sin WebGL2, o si el navegador lo pierde, devuelve la foto */
  function create(source,{width=source.width,height=source.height,order=(x,y,l,r)=>[0,.28,.58][l]+(y*.8+r*.2)*.36,ground=null,seed=7,life=.035,onState}={}){
    const out=canvas(width,height),plain=canvas(width,height),W=out.width,H=out.height;{const g=plain.getContext('2d');if(ground){g.fillStyle=`rgb(${ground.map(v=>v*255|0)})`;g.fillRect(0,0,W,H)}g.imageSmoothingQuality='high';g.drawImage(source,0,0,W,H)}
    const gl=out.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    if(!gl)return {gpu:false,losses:0,strokes:0,paint:()=>plain,dispose(){plain.width=1}};
    const S=strokes(source,order,seed);let G=null,dead=false,last=-1,baked=0,losses=0;
    function build(){
      const brush=program(gl,STROKE_VS,STROKE_FS),light=program(gl,FULL_VS,LIGHT_FS),vao=gl.createVertexArray(),none=gl.createVertexArray(),buf=gl.createBuffer();
      gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,S.data,gl.STATIC_DRAW);
      /* ax ay cx cy · bx by ancho nace · r g b azar · grosor capa */
      [[4,0],[4,16],[4,32],[2,48]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,FLOATS*4,o);gl.vertexAttribDivisor(i,1)});gl.bindVertexArray(null);
      const target=()=>{const f=gl.createFramebuffer(),tex=[0,1].map(i=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,W,H);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);return t});gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);return {f,tex}};
      const u=(p,...names)=>Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]));
      G={brush,light,vao,none,buf,dry:target(),live:target(),ub:u(brush,'now','ratio','life'),ul:u(light,'paint','body','size','now','thread','ground')};baked=0;last=-1;wipe(G.dry);
    }
    function wipe(t){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
    function lay(t,from,to,now){
      if(to<=from)return;gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,W,H);gl.useProgram(G.brush);gl.uniform1f(G.ub.now,now);gl.uniform1f(G.ub.ratio,S.ratio);gl.uniform1f(G.ub.life,life);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(G.vao);gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);
      /* se dibuja solo el tramo pedido: los punteros empiezan en su primera pincelada */
      [[4,0],[4,16],[4,32],[2,48]].forEach(([n,o],i)=>gl.vertexAttribPointer(i,n,gl.FLOAT,false,FLOATS*4,from*FLOATS*4+o));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,18,to-from);gl.bindVertexArray(null);gl.disable(gl.BLEND);
    }
    const copy=(a,b)=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,a.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,b.f);for(const i of [0,1]){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.drawBuffers(i?[gl.NONE,gl.COLOR_ATTACHMENT1]:[gl.COLOR_ATTACHMENT0,gl.NONE]);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST)}gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])};
    const until=v=>{let a=0,b=S.n;while(a<b){const m=a+b>>1;if(S.births[m]<=v)a=m+1;else b=m}return a};
    function paint(p){
      if(dead)return plain;if(gl.isContextLost()||!G)return plain;p=clamp(p)*(1+life);if(p===last)return out;
      /* lo ya terminado queda guardado; en cada fotograma solo se repasa lo que aún crece. Hacia atrás se vuelve a empezar */
      const done=until(p-life),born=until(p);if(done<baked){wipe(G.dry);baked=0}lay(G.dry,baked,done,9);baked=done;
      copy(G.dry,G.live);lay(G.live,done,born,p);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(G.light);gl.bindVertexArray(G.none);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,G.live.tex[0]);gl.uniform1i(G.ul.paint,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,G.live.tex[1]);gl.uniform1i(G.ul.body,1);
      gl.uniform2f(G.ul.size,W,H);gl.uniform1f(G.ul.now,p);gl.uniform1f(G.ul.thread,Math.max(1.6,Math.sqrt(W*H)/300));gl.uniform4f(G.ul.ground,...(ground||[0,0,0]),ground?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
      if(gl.isContextLost())return plain;last=p;return out;
    }
    out.addEventListener('webglcontextlost',e=>{if(dead)return;e.preventDefault();G=null;losses++;onState?.()});out.addEventListener('webglcontextrestored',()=>{if(!dead)try{build()}catch{G=null}onState?.()});
    try{build()}catch(e){console.warn('Taller: sin óleo, se enseña la foto',e);G=null}
    return {get gpu(){return !!G&&!gl.isContextLost()},get losses(){return losses},strokes:S.n,paint,lose:()=>gl.getExtension('WEBGL_lose_context'),
      dispose(){if(dead)return;dead=true;if(G&&!gl.isContextLost()){gl.deleteBuffer(G.buf);gl.deleteProgram(G.brush);gl.deleteProgram(G.light);for(const t of [G.dry,G.live]){gl.deleteFramebuffer(t.f);t.tex.forEach(x=>gl.deleteTexture(x))}}G=null;gl.getExtension('WEBGL_lose_context')?.loseContext();out.width=out.height=plain.width=1}};
  }
  root.TallerOleo=Object.freeze({create,dice,canvas});
})(window);
