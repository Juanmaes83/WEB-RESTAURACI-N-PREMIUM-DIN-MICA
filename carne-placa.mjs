/* F2 · la placa del carné: esmalte del color del local con letras de latón, canto de latón y grosor de verdad.
   create(caja,{base,accent}) → {ready,draw(front,back),shine(on),flip(),set(ang),state,destroy}. Una sola malla y una luz; refleja el comedor (foto propia).
   Quieta no dibuja. El brillo que recorre el latón solo sale si shine(true). Sin WebGL, ready da false y la página enseña la versión plana. */
export const W=1400,H=883;
const RATIO=W/H,HX=1,HY=1/RATIO,R=.085,T=.026;
const VS=`attribute vec3 p,n;attribute vec2 u;attribute float f;uniform mat4 M,P;varying vec3 vn,vp;varying vec2 vu;varying float vf;varying vec3 vt;void main(){vec4 w=M*vec4(p,1.);vp=w.xyz;vn=mat3(M)*n;vt=mat3(M)*vec3(1.,0.,0.);vu=u;vf=f;gl_Position=P*w;}`;
const FS=`precision highp float;varying vec3 vn,vp,vt;varying vec2 vu;varying float vf;uniform sampler2D A,B,E;uniform vec3 ink,eye;uniform vec2 px;uniform float glow,sweep,aged;
float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec4 m(vec2 q){return vf>.5?texture2D(B,q):texture2D(A,q);}
vec3 env(vec3 r,float b){vec2 q=vec2(.5+r.x*.42,.40-r.y*.40);vec3 c=texture2D(E,q,b).rgb;c*=c;return c*1.7+vec3(1.9,1.55,1.1)*smoothstep(.35,.95,r.y*.75-r.x*.45+.25)*.55;}
void main(){vec3 N=normalize(vn),V=normalize(eye-vp),X=normalize(vt)*(vf>.75?-1.:1.),Y=cross(N,X),L=normalize(vec3(-1.5,2.2,2.6)-vp);float edge=step(.25,vf)*step(vf,.75);vec4 k=edge>.5?vec4(1.,0.,0.,1.):m(vu);
 float br=k.r;if(edge<.5){vec2 g=vec2(m(vu+vec2(px.x*1.6,0.)).r-m(vu-vec2(px.x*1.6,0.)).r,m(vu+vec2(0.,px.y*1.6)).r-m(vu-vec2(0.,px.y*1.6)).r);vec2 d=vec2(m(vu+vec2(px.x*3.,0.)).g-m(vu-vec2(px.x*3.,0.)).g,m(vu+vec2(0.,px.y*3.)).g-m(vu-vec2(0.,px.y*3.)).g);N=normalize(N-X*(g.x*.34-d.x*1.1)+Y*(g.y*.34-d.y*1.1));}
 vec2 q=edge>.5?vp.xy*2.:vu*vec2(1.585,1.);float st=ns(q*vec2(6.,420.))*.6+ns(q*vec2(14.,900.))*.4-.5;
 vec3 Nb=normalize(N+Y*st*.34+X*(ns(q*70.)-.5)*.03),r=reflect(-V,Nb);float f=pow(1.-max(dot(N,V),0.),5.);
 vec3 gold=mix(vec3(.95,.72,.38),vec3(.74,.55,.31),aged*.7);vec3 Hh=normalize(L+V);float th=dot(Nb,Hh);vec3 brass=gold*(env(r,2.6)*.95+env(reflect(-V,normalize(N+Y*st*.7)),4.5)*.5+.15)+gold*pow(max(th,0.),mix(90.,26.,aged))*mix(1.5,.55,aged);
 float w=ns(q*5.)*.5+ns(q*19.)*.3;brass*=.86+.22*w-aged*.16*ns(q*34.);
 vec3 Ne=normalize(N+X*(ns(q*9.)-.5)*.006+Y*(ns(q*9.+7.)-.5)*.006),re=reflect(-V,Ne);float df=max(dot(N,L),0.);vec3 en=ink*(.35+.75*df)*(.94+.12*ns(q*240.))+(env(re,3.6)*.7+env(re,5.)*.3)*(.040+.75*f)+vec3(1.,.93,.82)*pow(max(dot(Ne,Hh),0.),240.)*.9;
 en*=1.-.78*k.g;
 float s=vu.x*1.1+(1.-vu.y)*.45,bd=exp(-pow((s-sweep)*7.5,2.))*glow*step(edge,.5);brass+=vec3(1.,.80,.46)*bd*1.25;en+=vec3(1.,.86,.62)*bd*.075;brass*=1.+glow*.10;
 vec3 c=mix(en,brass,smoothstep(.25,.75,br));c=c/(1.+c*.42);c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);}`;
/* contorno del rectángulo redondeado y malla: cara, bisel, canto, bisel, reverso */
function mesh(){
  const pts=[],K=14;for(const [cx,cy,a0] of [[HX-R,HY-R,0],[-HX+R,HY-R,1],[-HX+R,-HY+R,2],[HX-R,-HY+R,3]])for(let i=0;i<=K;i++){const a=(a0+i/K)*Math.PI/2;pts.push([cx,cy,Math.cos(a),Math.sin(a)])}
  const v=[],id=[],B=.009,add=(x,y,z,nx,ny,nz,f)=>{const back=f>.75;v.push(x,y,z,nx,ny,nz,back?.5-x/2/HX:.5+x/2/HX,.5-y/2/HY,f);return v.length/9-1};
  for(const s of [1,-1]){const f=s>0?0:1,c=add(0,0,s*T,0,0,s,f),o=pts.map(([cx,cy,nx,ny])=>add(cx+nx*(R-B),cy+ny*(R-B),s*T,0,0,s,f));o.forEach((a,i)=>{const b=o[(i+1)%o.length];id.push(...(s>0?[c,a,b]:[c,b,a]))})}
  const rings=[[R-B,T,0,1],[R-B*.3,T-B*.3,.71,.71],[R,T-B,1,0],[R,-T+B,1,0],[R-B*.3,-T+B*.3,.71,-.71],[R-B,-T,0,-1]].map(([r,z,k,nz])=>pts.map(([cx,cy,nx,ny])=>add(cx+nx*r,cy+ny*r,z,nx*k,ny*k,nz,.5)));
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<pts.length;i++){const n=(i+1)%pts.length,a=rings[j][i],b=rings[j][n],c=rings[j+1][i],d=rings[j+1][n];id.push(a,c,b,b,c,d)}
  return {v:new Float32Array(v),i:new Uint16Array(id)};
}
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
/* el esmalte es el color del local, bajado hasta que el latón se lea encima */
export function enamel(hex){const c=lin(/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#5a1020'),l=.2126*c[0]+.7152*c[1]+.0722*c[2],k=Math.min(1,.028/Math.max(.001,l));return c.map(v=>Math.max(.004,v*k))}
export function create(host,{base='./',accent}={}){
  const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true}),calm=matchMedia('(prefers-reduced-motion: reduce)');c.setAttribute('aria-hidden','true');
  let dead=false,raf=0,last=0,slow=0,on=false,sweep=-.6,runs=0,front=1;const a={x:0,y:0,vx:0,vy:0,gx:.10,gy:-.16},hover={x:0,y:0};
  if(!gl)return {ready:Promise.resolve(false),draw(){},shine(){},flip(){front=-front},set(){},state:()=>({back:front<0,shine:on}),destroy(){}};
  host.append(c);const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const G=mesh(),vb=gl.createBuffer(),ib=gl.createBuffer(),U=k=>gl.getUniformLocation(pr,k);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,G.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,G.i,gl.STATIC_DRAW);
  for(const [k,n,o] of [['p',3,0],['n',3,3],['u',2,6],['f',1,8]]){const l=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o*4)}
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);const an=gl.getExtension('EXT_texture_filter_anisotropic');
  const pot=im=>{const k=document.createElement('canvas');k.width=1024;k.height=512;k.getContext('2d').drawImage(im,0,0,1024,512);return k};
  const tx=[0,1,2].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));gl.uniform1i(U('ABE'[i]),i);return t});
  const load=(i,src)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(an&&i<2)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);wake()};
  gl.uniform3fv(U('ink'),enamel(accent));gl.uniform3f(U('eye'),0,0,4.6);gl.uniform2f(U('px'),1/1400,1/1024);
  const sq=cv=>{const k=document.createElement('canvas');k.width=2048;k.height=1024;const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,2048,1024);return k};
  function frame(now){
    raf=0;if(dead||gl.isContextLost())return;const b=host.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*d),h=Math.round(b.height*d);if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    /* a tiempo real aunque el equipo dibuje pocas veces por segundo */
    const gap=(now-(last||now-16))/1000;let left=Math.min(.6,gap),busy=false;const step=left;slow=gap>.2?slow+1:0;if(slow>2)runs=0;last=now;const gy=(front<0?Math.PI:0)+a.gy+hover.y,gx=a.gx+hover.x;
    if((calm.matches||slow>2)&&!drag){a.x=gx;a.y=gy;a.vx=a.vy=0}else if(!drag)for(;left>0;left-=.012){const t=Math.min(.012,left);a.vy+=((gy-a.y)*46-a.vy*10.5)*t;a.vx+=((gx-a.x)*46-a.vx*10.5)*t;a.y+=a.vy*t;a.x+=a.vx*t}
    if(Math.abs(gy-a.y)+Math.abs(gx-a.x)+Math.abs(a.vx)+Math.abs(a.vy)>.002&&!drag)busy=true;
    /* el brillo recorre el latón tres veces y se para */
    if(on&&!calm.matches&&runs>0){sweep+=step*.85;if(sweep>2.1){runs--;sweep=-.6}busy=true}else sweep=on&&calm.matches?.62:-.6;
    const cx=Math.cos(a.x),sx=Math.sin(a.x),cy=Math.cos(a.y),sy=Math.sin(a.y),M=mul(new Float32Array([1,0,0,0, 0,cx,sx,0, 0,-sx,cx,0, 0,0,0,1]),new Float32Array([cy,0,-sy,0, 0,1,0,0, sy,0,cy,0, 0,0,0,1]));
    const z=4.6,view=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,-z-.95*Math.abs(sy),1]),asp=w/h,fy=z/Math.max(1.16/asp,HY*1.36),P=new Float32Array([fy/asp,0,0,0,0,fy,0,0,0,0,-1.222,-1,0,0,-2.222,0]);
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U('M'),false,M);gl.uniformMatrix4fv(U('P'),false,mul(P,view));gl.uniform1f(U('glow'),on?1:0);gl.uniform1f(U('aged'),on?0:1);gl.uniform1f(U('sweep'),sweep);
    gl.drawElements(gl.TRIANGLES,G.i.length,gl.UNSIGNED_SHORT,0);host.style.setProperty('--sx',(-Math.sin(a.y)*10).toFixed(1)+'px');host.style.setProperty('--sw',Math.max(.12,Math.abs(cy)).toFixed(3));host.dataset.quieto=busy?'0':'1';if(busy)wake();else last=slow=0;
  }
  const wake=()=>{if(!raf&&!dead){host.dataset.quieto='0';raf=requestAnimationFrame(frame)}};
  /* girar con el dedo o el ratón; al soltar cae en la cara más cercana. El dedo en vertical sigue moviendo la página */
  let drag=null;const down=e=>{if(e.button)return;drag={x:e.clientX,y:a.y,t:e.timeStamp,far:0};hover.x=hover.y=0;try{c.setPointerCapture(e.pointerId)}catch{}};
  const move=e=>{if(drag){const w=host.clientWidth||1,dx=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.abs(dx));a.y=drag.y+dx/w*3.4;a.vy=0;wake()}else if(e.pointerType==='mouse'){const r=host.getBoundingClientRect();hover.y=((e.clientX-r.left)/r.width-.5)*.42;hover.x=((e.clientY-r.top)/r.height-.5)*.30;wake()}};
  const up=e=>{if(!drag)return;const far=drag.far;drag=null;if(far<6){api.flip();return}const k=Math.round(a.y/Math.PI);a.y-=2*Math.PI*Math.round((a.y-(Math.abs(k)%2?Math.PI:0))/2/Math.PI);const was=front;front=Math.abs(k)%2?-1:1;if(front<0&&a.y<0)a.y+=2*Math.PI;if(front!==was)api.onflip?.(front<0);wake()};
  const out=()=>{hover.x=hover.y=0;wake()},ev=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['pointerleave',out]];for(const [k,f] of ev)c.addEventListener(k,f);
  const ro=new ResizeObserver(()=>wake());ro.observe(host);
  const ready=new Promise(ok=>{const i=new Image();i.onload=()=>{if(!dead)load(2,pot(i));ok(true)};i.onerror=()=>ok(true);i.src=base+'assets/momentos/sala-ancha.webp'});
  const api={ready,onflip:null,draw(f,b){load(0,sq(f));load(1,sq(b))},shine(v){if(on===v)return;on=v;runs=v?3:0;sweep=-.6;wake()},flip(){front=-front;api.onflip?.(front<0);wake()},
    state:()=>({back:front<0,shine:on,still:host.dataset.quieto==='1',angle:a.y,runs}),
    destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();for(const [k,f] of ev)c.removeEventListener(k,f);for(const t of tx)gl.deleteTexture(t);gl.getExtension('WEBGL_lose_context')?.loseContext();c.width=c.height=0;c.remove()}};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!dead)api.onlost?.()});
  return api;
}
