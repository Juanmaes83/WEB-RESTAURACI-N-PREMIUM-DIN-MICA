/* F3 · La caja que se abre y los envases para llevar (lote F, 28/12/2026, dormida con CAJA_TEST). La monta order-tracking.mjs en «Tu pedido»
   y el panel «Envases» del Studio la usa como vista previa. create({brand:{name,accent,logo},pack,house,site,I}) → {node,set(pedido),state,destroy}
   El motor es el estado del pedido: cada estado tiene su tramo y la caja espera ahí. No hay temporizador que la abra.
   El cartón llega en blanco: aquí se tiñe con el color del local y se le imprimen logotipo, textos y QR siguiendo su perspectiva. Ver docs/LA-CAJA-QUE-SE-ABRE.md */
import {plan,shot,CERRADA,LLENO,FUERA} from './commerce/caja.mjs';
import {TYPES,normalize,choose,colors,mix} from './commerce/envases.mjs';
import {menuUrl} from './commerce/sala.mjs';
import {EN} from './caja-en.mjs';
const DIR='./assets/biblioteca/envases/',W=960,H=720,RED='#b3261e';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a))if(v!=null&&v!==false)n.setAttribute(k,v===true?'':v);n.append(...kids.filter(k=>k!=null));return n};
const script=(src,key)=>new Promise((ok,no)=>{if(window[key])return ok(window[key]);const s=document.createElement('script');s.src='./'+src;s.onload=()=>ok(window[key]);s.onerror=no;document.head.append(s)});
export const idiomas=()=>script('dos-idiomas.js','RestaurantIdiomas').then(I=>{style();I.add(EN);return I});
const CSS=`.cv-idioma .idiomas{margin:0 0 18px}.cv-idioma .idiomas button{border-color:#8d8678;color:#f4efe6;background:transparent}.cv-idioma .idiomas button[aria-pressed=true]{background:#f4efe6;color:#080807}
.cj{margin:1.1rem 0 0}.cj-mesa{position:relative;aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#24130a}.cj-mesa canvas{display:block;width:100%;height:100%}.cj p{margin:.7rem 0 0}.cj .note{margin-top:.2rem}`;
const style=()=>{if(document.getElementById('cj-css'))return;const s=h('style',{id:'cj-css'});s.textContent=CSS;document.head.append(s)};
const canvas=(w,k)=>h('canvas',{width:w,height:k}),cl=x=>Math.max(0,Math.min(1,x)),ez=t=>t*t*(3-2*t);
let letter=null;const json={};
/* pega un dibujo en cuatro esquinas [x,y ×4: arriba-izq, arriba-der, abajo-der, abajo-izq], con su perspectiva */
/* El dibujo es mucho más grande que su sitio en la foto. Reducirlo de golpe al deformarlo se come los trazos finos de las letras:
   antes se reduce a mitades, con suavizado, hasta el doble de lo que va a ocupar. Se guarda, que el sitio cambia poco entre fotogramas */
const small=new WeakMap();
function shrink(art,q){
  const side=(i,j)=>Math.hypot((q[i*2]-q[j*2])*W,(q[i*2+1]-q[j*2+1])*H),need=1.25*Math.max(side(0,1)/art.width,side(3,2)/art.width,side(0,3)/art.height,side(1,2)/art.height);let l=small.get(art);if(!l)small.set(art,l=[art]);
  let k=0;while(k<4&&need<.5**(k+1)){k++;if(!l[k]){const b=l[k-1],c=canvas(Math.max(2,Math.round(b.width/2)),Math.max(2,Math.round(b.height/2))),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);l[k]=c}}
  return l[k];
}
export function warp(g,full,q,n=18){
  const art=shrink(full,q);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const [x0,y0,x1,y1,x2,y2,x3,y3]=q.map((v,i)=>v*(i%2?H:W)),dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,a=(sx*dy2-dx2*sy)/D,b=(dx1*sy-sx*dy1)/D;
  const P=(u,v)=>{const w=a*u+b*v+1;return [((x1-x0+a*x1)*u+(x3-x0+b*x3)*v+x0)/w,((y1-y0+a*y1)*u+(y3-y0+b*y3)*v+y0)/w]},aw=art.width/n,ah=art.height/n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=P(i/n,j/n),r=P((i+1)/n,j/n),s=P(i/n,(j+1)/n),t=P((i+1)/n,(j+1)/n),o=1.5;
    /* media de los lados opuestos: el trozo encaja con los vecinos, y se solapa un pelo para que no haya costuras */
    const ux=(r[0]-p[0]+t[0]-s[0])/2/aw,uy=(r[1]-p[1]+t[1]-s[1])/2/aw,vx=(s[0]-p[0]+t[0]-r[0])/2/ah,vy=(s[1]-p[1]+t[1]-r[1])/2/ah,cx=(p[0]+r[0]+s[0]+t[0])/4,cy=(p[1]+r[1]+s[1]+t[1])/4;
    const lx=Math.max(0,i*aw-o),ly=Math.max(0,j*ah-o),lw=Math.min(art.width,(i+1)*aw+o)-lx,lh=Math.min(art.height,(j+1)*ah+o)-ly;
    g.setTransform(ux,uy,vx,vy,cx,cy);g.drawImage(art,lx,ly,lw,lh,lx-(i+.5)*aw,ly-(j+.5)*ah,lw,lh)}
  g.setTransform(1,0,0,1,0,0);
}
export function create({brand={},pack,house=null,site=null,I,onframe}){
  style();const t=I.t,calm=matchMedia('(prefers-reduced-motion: reduce)');let K=normalize(pack);
  const cv=canvas(W,H),x=cv.getContext('2d'),say=h('p',{'data-caja-dice':''}),note=h('p',{class:'note'}),node=h('section',{class:'cj','data-caja':'',hidden:true},h('div',{class:'cj-mesa'},cv),say,note);cv.setAttribute('aria-hidden','true');
  const tinte=canvas(W,H),aux=canvas(W,H),dibujo=canvas(W,H),antes=canvas(W,H),foto=canvas(W,H);let O=null,P=null,at=0,raf=0,last=0,slow=0,dead=false,type=null,pics={},zones=null,arts={},seen=null,fade=1,stamp=0,open=0,birth=0,logo=null,QR=null,shown='';
  letter??=new Promise(ok=>document.head.append(Object.assign(h('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..700&display=swap'}),{onload:ok,onerror:ok}))).then(()=>document.fonts?.load('600 60px "Playfair Display"','Añ0')).catch(()=>{});
  const again=()=>{arts={};seen=null;wake()};letter.then(again);script('vendor/qrcode-generator.js','qrcode').then(q=>{QR=q;again()}).catch(()=>{});
  const one=(k,src)=>pics[k]||=Object.assign(new Image(),{decoding:'async',src,onload:()=>{seen=null;wake()},onerror(){this.bad=true;wake()}}),has=p=>p.complete&&p.naturalWidth>0,done=p=>has(p)||p.bad;
  const two=f=>String(f).padStart(2,'0'),mesa=()=>one('mesa',DIR+'mesa.webp'),box=f=>one('b'+f,`${DIR}_fotogramas/${type}/${two(f)}.webp`),mask=f=>one('m'+f,`${DIR}_fotogramas/${type}/${two(f)}m.webp`),ask=f=>{box(f);mask(f)},ok=f=>done(mesa())&&done(box(f))&&done(mask(f));
  /* se pide con permiso de lectura, que hace falta para el logotipo a un solo color; si el otro servidor no lo da, se pide normal */
  function useLogo(){if(!brand.logo||logo)return;const ask=cors=>{const i=new Image();if(cors)i.crossOrigin='anonymous';i.onload=again;i.onerror=()=>{if(logo!==i)return;if(cors){ask(false);return}i.bad=true;again()};logo=i;i.src=brand.logo};ask(true)}
  function retype(){const n=choose(K,O?.lines,house);if(n===type)return;const was=type;type=n;pics={mesa:pics.mesa};if(!pics.mesa)delete pics.mesa;zones=json[n]||null;arts={};seen=null;node.dataset.envase=n;json[n]||fetch(`${DIR}_fotogramas/${n}/zonas.json`).then(r=>r.json()).then(j=>{json[n]=j;if(type===n)zones=j;again()}).catch(()=>{});if(was)melt()}
  /* ── lo que se imprime ── */
  const serif='"Playfair Display",Georgia,serif',sans='system-ui,-apple-system,"Segoe UI",sans-serif';
  const fit=(g,s,max,size,font,min=18,w=600)=>{do g.font=`${w} ${size}px ${font}`;while(g.measureText(s).width>max&&(size-=2)>min);while(s.length>2&&g.measureText(s).width>max)s=s.slice(0,-2).trimEnd()+'…';return s};
  const house_=()=>K.name||brand.name||'';
  /* un logotipo a un solo color: lo claro se vacía, como en un sello; si todo es del mismo tono, se queda entero */
  function carve(q,w,k){
    let d;try{d=q.getImageData(0,0,w,k)}catch{return}
    const p=d.data,l=i=>.3*p[i]+.59*p[i+1]+.11*p[i+2];let a=255,b=0;for(let i=0;i<p.length;i+=4)if(p[i+3]>200){const v=l(i);if(v<a)a=v;if(v>b)b=v}
    if(b-a<70)return;for(let i=0;i<p.length;i+=4)if(p[i+3])p[i+3]*=1-.92*Math.max(0,Math.min(1,((l(i)-a)/(b-a)-.45)/.35));q.putImageData(d,0,0);
  }
  /* logotipo o, si no hay, el nombre escrito. Devuelve lo que ha ocupado hacia abajo */
  function sign(g,cx,y,w,k,ink){
    if(K.logo!=='no'&&logo&&has(logo)){
      const z=Math.min(w/logo.naturalWidth,k/logo.naturalHeight),lw=logo.naturalWidth*z,lh=logo.naturalHeight*z,lx=cx-lw/2,ly=y+(k-lh)/2;
      if(K.logo==='placa'){const m=k*.1;g.fillStyle='#fffdf8';g.beginPath();g.roundRect?.(lx-m,ly-m,lw+2*m,lh+2*m,k*.09);g.fill()}
      if(K.logo==='tinta'){const c=canvas(Math.max(1,Math.round(lw)),Math.max(1,Math.round(lh))),q=c.getContext('2d');q.drawImage(logo,0,0,c.width,c.height);carve(q,c.width,c.height);q.globalCompositeOperation='source-in';q.fillStyle=ink;q.fillRect(0,0,c.width,c.height);g.drawImage(c,lx,ly)}else g.drawImage(logo,lx,ly,lw,lh);
      return true}
    const s=house_()||t('Tu pedido');g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';/* un nombre largo va en dos líneas parejas: más grande y entero */
    const A=Math.round(k*.62),wide=(x,z)=>{g.font=`600 ${z}px ${serif}`;return g.measureText(x).width},one=Math.min(A,A*w/wide(s,A)),p=s.split(' ');let L=[s];
    if(one<k*.4&&p.length>1){let best=1/0;for(let i=1;i<p.length;i++){const a=p.slice(0,i).join(' '),b=p.slice(i).join(' '),m=Math.max(wide(a,A),wide(b,A));if(m<best){best=m;L=[a,b]}}}
    if(L.length<2)g.fillText(fit(g,s,w,A,serif,20),cx,y+k*.52);
    else{const z=Math.max(16,Math.floor(Math.min(k*.46,...L.map(l=>A*w/wide(l,A)))));L.forEach((l,i)=>{const e=fit(g,l,w,z,serif,16);g.fillText(e,cx,y+k*.52+(i-.5)*z*1.08)})}
    return false;
  }
  function code(g,X,Y,S,paper,ink){
    if(K.qr==='no'||!QR)return false;const url=K.qr==='web'?K.qrUrl:site?menuUrl(site.origin,site.id):null;if(!url)return false;
    /* nivel L: menos cuadros y más grandes, que es lo que deja leerlo en una foto pequeña */ const c=QR(0,'L');c.addData(url);c.make();const n=c.getModuleCount(),m=S/(n+8);g.fillStyle='#fff';g.fillRect(X,Y,S,S);g.fillStyle='#14100d';for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(c.isDark(j,i))g.fillRect(X+(i+4)*m,Y+(j+4)*m,m+.4,m+.4);return true;
  }
  function art(z){
    const q=zones?.[z==='I'?LLENO:z==='F'?LLENO:CERRADA]?.[z];if(!q)return null;const listo=O?.status==='ready',key=z+(z!=='T'?listo:'');if(arts[key])return arts[key];
    const len=(a,b)=>Math.hypot((q[a]-q[b])*W,(q[a+1]-q[b+1])*H),C=colors(type,K,brand.accent),w=1000,k=Math.round(w*RATIO[type][z]),c=canvas(w,k),g=c.getContext('2d');arts[key]=c;
    if(z==='F'){
      const tall=k>600;
      if(tall){
        /* el cubo y la bolsa llevan el QR en el frente, que es la cara grande: marca, pedido, QR y datos, de arriba abajo */
        const Q=Math.min(w*.7,k*.52);if(code(g,(w-Q)/2,k*.41,Q)){
          sign(g,w/2,k*.04,w*.84,k*.19,C.accOut);g.fillStyle=C.onOut;g.textAlign='center';g.textBaseline='middle';const b=listo&&type==='bolsa'?t('¡Listo!'):K.tagline;if(b){fit(g,b,w*.84,listo&&type==='bolsa'?84:46,listo&&type==='bolsa'?serif:sans,26,500);g.fillText(b,w/2,k*.275)}
          if(O?.ref){const s=t('Pedido')+' '+O.ref;fit(g,s,w*.84,50,'ui-monospace,Consolas,monospace',26);g.fillText(s,w/2,k*.368)}const f=[K.web,K.social,K.phone].filter(Boolean).slice(0,2).join(' · ');if(f){fit(g,f,w*.88,38,sans,18,500);g.fillText(f,w/2,k*.965)}return c}
        sign(g,w/2,k*.12,w*.84,k*.24,C.accOut);g.fillStyle=C.onOut;g.textAlign='center';if(K.tagline){const s=fit(g,K.tagline,w*.84,46,sans,26,500);g.fillText(s,w/2,k*.44)}
        const big=listo&&type==='bolsa'?t('¡Listo!'):null;if(big){fit(g,big,w*.8,150,serif);g.fillText(big,w/2,k*.63)}else{g.globalAlpha=.75;fit(g,t('Pedido'),w,44,sans,20,500);g.fillText(t('Pedido'),w/2,k*.57);g.globalAlpha=1}if(O?.ref){const s=fit(g,O.ref,w*.8,big?60:86,'ui-monospace,Consolas,monospace',34);g.fillText(s,w/2,k*(big?.78:.67))}
        const f=[K.web,K.social,K.phone].filter(Boolean).slice(0,2);g.textBaseline='middle';f.forEach((s,i)=>g.fillText(fit(g,s,w*.86,38,sans,22,500),w/2,k*(.88+i*.06)));return c}
      const wide=k<260,ref=O?.ref;sign(g,ref?w*.37:w/2,k*.12,ref?w*.68:w*.9,k*.76,C.accOut);
      if(ref){g.strokeStyle=C.onOut;g.globalAlpha=.4;g.lineWidth=3;g.beginPath();g.moveTo(w*.75,k*.16);g.lineTo(w*.75,k*.84);g.stroke();g.globalAlpha=1;g.fillStyle=C.onOut;g.textAlign='center';g.textBaseline='middle';fit(g,t('Pedido'),w*.22,Math.min(44,k*.2),sans,16,500);g.fillText(t('Pedido'),w*.875,k*.32);const s=fit(g,ref,w*.23,Math.min(74,k*.34),'ui-monospace,Consolas,monospace',18);g.fillText(s,w*.875,k*.64)}
    }else if(z==='T'){
      /* en las cajas pequeñas el QR ocupa casi todo el alto, y la marca va a su lado: más pequeño no se lee */
      if(type==='hamburguesa'||type==='sushi'){const Q=k*.86;if(code(g,w-Q-k*.07,k*.07,Q)){const L=w-Q-k*.07,x=L/2,f=[K.tagline,K.web,K.social,K.phone].filter(Boolean);sign(g,x,k*(f.length?.12:.3),L*.84,k*.4,C.accOut);g.fillStyle=C.onOut;g.textAlign='center';g.textBaseline='middle';f.forEach((s,i)=>g.fillText(fit(g,s,L*.84,i||!K.tagline?36:44,sans,18,500),x,k*(.62+i*.09)));return c}}
      const Q=Math.min(k*.48,w*.44),q=type!=='wok'&&type!=='bolsa'&&code(g,w-Q-k*.05,k*.95-Q,Q),pic=sign(g,w/2,k*(q?.09:.14),w*.8,k*(q?.29:.34),C.accOut);g.fillStyle=C.onOut;g.textAlign='center';g.textBaseline='middle';
      if(K.tagline){g.textAlign=q?'left':'center';g.fillText(fit(g,K.tagline,q?w-Q-k*.05-90:w*.8,50,sans,24,500),q?50:w/2,k*(q?.6:.55))}const f=[K.web,K.social,K.phone].filter(Boolean);g.textAlign=q?'left':'center';f.forEach((s,i)=>g.fillText(fit(g,s,q?w-Q-k*.05-90:w*.86,36,sans,20,500),q?50:w/2,k*.96-(f.length-1-i)*k*.085-k*.04));
    }else{
      const C2=C.onIns;g.textAlign='center';g.textBaseline='middle';
      /* «¡Listo!» solo cuando lo está: antes, por dentro va la marca */
      if(!listo){sign(g,w/2,k*.2,w*.78,k*.36,C.accIns);if(K.tagline){g.fillStyle=C2;g.textAlign='center';g.fillText(fit(g,K.tagline,w*.8,56,sans,26,500),w/2,k*.72)}return c}
      sign(g,w/2,k*.06,w*.6,k*.24,C.accIns);g.fillStyle=C2;g.textAlign='center';
      const a=t('¡Listo!');fit(g,a,w*.86,Math.round(k*.36),serif,60);g.fillText(a,w/2,k*.56);g.globalAlpha=.85;g.fillText(fit(g,O?.mode==='delivery'?t('Sale hacia tu casa'):t('Que aproveche'),w*.8,50,sans,26,500),w/2,k*.82);g.globalAlpha=1;
    }
    return c;
  }
  /* un fotograma entero en `foto`: mesa, envase y su cartón teñido e impreso */
  function compose(f,away){
    const g=foto.getContext('2d'),M=mesa(),B=box(f),m=mask(f),z=zones?.[f],C=colors(type,K,brand.accent);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#24130a';g.fillRect(0,0,W,H);if(has(M))g.drawImage(M,0,0,W,H);
    if(away>=1||!has(B))return;const dx=away*away*W*1.05,dy=away*away*36;g.drawImage(B,dx,dy,W,H);
    if(!has(m))return;const mw=m.naturalWidth,mh=m.naturalHeight/3,cut=(c,i)=>{const q=c.getContext('2d');q.globalCompositeOperation='destination-in';q.drawImage(m,0,i*mh,mw,mh,0,0,W,H);q.globalCompositeOperation='source-over'};
    const a=tinte.getContext('2d'),b=aux.getContext('2d'),d=dibujo.getContext('2d');a.globalCompositeOperation=b.globalCompositeOperation='source-over';a.fillStyle=C.out;a.fillRect(0,0,W,H);cut(tinte,0);b.fillStyle=C.ins;b.fillRect(0,0,W,H);cut(aux,1);a.drawImage(aux,0,0);
    if(z){d.clearRect(0,0,W,H);let any=false;for(const k of ['F','T','I'])if(z[k]){const p=art(k);if(p){warp(d,p,z[k]);any=true}}if(any){cut(dibujo,2);a.drawImage(dibujo,0,0)}}
    g.globalCompositeOperation='multiply';g.drawImage(tinte,dx,dy);g.globalCompositeOperation='source-over';
  }
  /* el vapor: solo con la caja abierta y en lo que se sirve caliente. No es información */
  function steam(now){
    const k=open*TYPES[type].steam;if(k<=.02||calm.matches)return;x.save();x.globalCompositeOperation='screen';
    for(let i=0;i<9;i++){const p=((now/5200+i*.137)%1),a=Math.sin(p*Math.PI)*.085*k,px=W*(.40+.028*i-.07+.02*Math.sin(now/900+i*2)),py=H*(.62-p*.5),r=44+p*110,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(255,246,232,${a})`);g.addColorStop(1,'rgba(255,246,232,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}x.restore();
  }
  function light(){if(open<=0)return;const g=x.createRadialGradient(W*.47,H*.55,20,W*.47,H*.55,W*.5);g.addColorStop(0,`rgba(255,196,120,${.17*open})`);g.addColorStop(1,'rgba(255,196,120,0)');x.save();x.globalCompositeOperation='screen';x.fillStyle=g;x.fillRect(0,0,W,H);x.restore()}
  /* cancelado: se apagan las luces, la caja queda cerrada y cae el sello */
  function seal(){
    const k=cl(stamp/.55),d=ez(k);x.save();x.globalCompositeOperation='saturation';x.fillStyle=`rgba(128,128,128,${.82*d})`;x.fillRect(0,0,W,H);x.globalCompositeOperation='multiply';x.fillStyle=`rgba(96,92,96,${.62*d})`;x.fillRect(0,0,W,H);x.restore();
    const s=cl((stamp-.45)/.28);if(!s)return;const z=zones?.[CERRADA],q=z?.T||z?.F;if(!q)return;const cx=(q[0]+q[2]+q[4]+q[6])/4*W,cy=(q[1]+q[3]+q[5]+q[7])/4*H+(z?.T?0:-20),e=1-(1-s)**3,shake=s>=1?Math.sin((stamp-.73)*70)*Math.max(0,1-(stamp-.73)*5)*5:0,z1=1+(1-e)*1.5,w=430,k2=118;
    x.save();x.translate(cx+shake,cy);x.rotate(-.13);x.scale(z1,z1);x.globalAlpha=e;x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=16;x.shadowOffsetY=7;x.fillStyle=RED;x.fillRect(-w/2,-k2/2,w,k2);x.shadowColor='transparent';x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=4;x.strokeRect(-w/2+9,-k2/2+9,w-18,k2-18);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const T=t('Cancelado').toUpperCase();let z2=66;do x.font=`700 ${z2}px ${sans}`;while(x.measureText(T).width>w-50&&(z2-=2)>20);x.fillText(T,0,4);x.restore();
  }
  function melt(){if(!shown||calm.matches){fade=1;return}antes.getContext('2d').drawImage(cv,0,0);fade=0}
  function paint(now){
    const u=shot(at),wob=P&&!P.cut&&P.open&&at>=P.to&&birth?2.6*Math.exp(-(now-birth)/210)*Math.abs(Math.sin((now-birth)/115)):0,f=Math.round(u.f+(calm.matches?0:wob)),k=f+'|'+u.away.toFixed(3)+'|'+type;
    if(k!==seen){compose(f,u.away);seen=k}
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(foto,0,0);light();steam(now);if(P?.cut)seal();if(fade<1){x.globalAlpha=1-ez(fade);x.drawImage(antes,0,0);x.globalAlpha=1}
    shown=k;node.dataset.fotograma=f;onframe?.(f);
  }
  function step(now){
    raf=0;if(dead||!P||!O)return;const gap=(now-(last||now-16))/1000,dt=Math.min(gap,.5);last=now;slow=gap>.25?slow+1:0;const still=calm.matches||slow>2;
    if(P.cut){
      /* primero se cierra la tapa, fotograma a fotograma; con ella cerrada, se apaga la luz y cae el sello */
      if(!zones||!ok(CERRADA)){ask(CERRADA);last=0;return}
      if(still)at=CERRADA;else if(at!==CERRADA){const s=Math.sign(CERRADA-at),next=s*Math.min(s*CERRADA,s*(at+s*dt*30)),n=Math.round(shot(next).f);if(ok(n))at=next;else{ask(n);last=0;return}}
      else stamp+=dt;
      if(still)stamp=2}
    else if(at<P.to){
      if(still){at=P.to}else{
        /* tiempo real, sin saltarse fotogramas que aún no han llegado; al abrirse, la tapa sale con fuerza y frena */
        const o=at>=44&&at<68?34*(1-.8*((at-44)/24)**1.7):at>=68&&at<92?26:16,next=Math.min(P.to,at+dt*o*P.speed),n=Math.round(shot(next).f);
        if(ok(n))at=next;else{for(let i=0;i<10;i++)ask(Math.round(shot(Math.min(P.to,next+i)).f));last=0;return}
      }
      if(at>=P.to)birth=now;
    }
    if(!ok(Math.round(shot(at).f))){ask(Math.round(shot(at).f));last=0;return}
    const want=P.open&&at>=50?1:0;open=still?want:open+(want-open)*Math.min(1,dt*2.6);if(fade<1)fade=still?1:Math.min(1,fade+dt/.45);
    paint(now);const rest=at>=P.to&&fade>=1&&(!P.cut||at===CERRADA&&stamp>1.1)&&(P.cut||!birth||now-birth>1100);if(rest)node.dataset.quieto='1';
    /* parado del todo, no gasta batería; con vapor, sigue a 20 por segundo mientras se ve */
    if(!rest||want&&open<.98)wake();else if(want&&TYPES[type].steam&&!still)setTimeout(wake,50);else last=slow=0;
  }
  /* la página se repinta cada vez que pregunta por el pedido y el lienzo sale y entra un instante: el reloj solo se pone a cero si ha estado fuera de verdad */
  let near=true,gone=0;const eye=new IntersectionObserver(es=>{near=es.at(-1).isIntersecting;const n=performance.now();if(near){if(gone&&n-gone>1000)last=0;gone=0;wake()}else gone||=n});eye.observe(cv);
  function wake(){if(!raf&&!dead&&P&&!document.hidden&&(near||node.dataset.quieto!=='1'))raf=requestAnimationFrame(step)}
  const SAY={received:'El restaurante ha recibido tu pedido.',accepted:'El restaurante ha aceptado tu pedido.',preparing:'Lo están preparando. La caja se abrirá cuando el restaurante avise de que está listo.',out_for_delivery:'Va de camino.',delivered:'Entregado. Que aproveche.',picked_up:'Recogido. Que aproveche.',cancelled:'El pedido se ha cancelado. La caja se queda cerrada.'};
  function words(){say.textContent=t(O.status==='ready'?(O.mode==='delivery'?'Está listo para salir hacia tu casa.':'Está listo. Ya puedes pasar a por él.'):SAY[O.status]||'');note.textContent=t('El envase es una imagen de ambiente. Lo que has pedido está en la lista.')}
  function set(o){
    if(dead)return;const prev=O?.ref===o.ref?O.status:null,first=!O||O.ref!==o.ref||O.status!==o.status;O=o;useLogo();const p=plan(prev,o.status,at);if(!p){P=null;node.hidden=true;return}
    retype();if(first)arts={},seen=null;node.hidden=false;words();node.dataset.estado=o.status;if(prev===o.status&&P)return;
    if(p.jump&&!p.quiet)melt();P=p;at=p.from;birth=0;stamp=p.quiet?2:0;/* si el pedido va más deprisa que la caja, la caja acelera: como mucho unos 3 s hasta abrirse */P.speed=p.cut?1:Math.max(1,(p.to-p.from)/16/3.2);node.dataset.quieto='0';last=0;if(p.cut)node.dataset.corte='1';else delete node.dataset.corte;
    mesa();for(let i=0;i<=Math.min(12,p.to-p.from);i++)ask(Math.round(shot(p.from+i).f));if(p.cut)for(let i=Math.min(p.from,CERRADA);i<=Math.max(p.from,CERRADA);i++)ask(Math.round(shot(i).f));wake();
  }
  /* Studio: cambia el envase en vivo */
  function dress(next,b){K=normalize(next);if(b){if(b.logo!==brand.logo)logo=null;brand=b;useLogo()}if(O)retype();again()}
  const off=I.onChange(()=>{if(O){words();again()}}),vis=()=>{last=0;wake()};document.addEventListener('visibilitychange',vis);calm.addEventListener?.('change',wake);
  return {node,set,dress,state:()=>({type,status:O?.status,at:Math.round(at),frame:Math.round(shot(at).f),to:P?.to??null,cut:!!P?.cut,open,stamp,loaded:Object.values(pics).filter(p=>p?.complete).length}),destroy(){dead=true;cancelAnimationFrame(raf);eye.disconnect();off();document.removeEventListener('visibilitychange',vis);node.remove()}};
}
/* alto/ancho de cada zona, tal como están en tools/envases.blender.py */
const box=(f,t)=>({F:f[1]/f[0],T:t[1]/t[0],I:t[1]/t[0]});
export const RATIO={restaurante:box([1.9,.62],[2.5,1.5]),pizza:box([2.6,.25],[2.5,2]),hamburguesa:box([1.7,.52],[2.2,1.35]),sushi:box([2.3,.36],[2.6,1.4]),india:box([2,.56],[2.5,1.6]),pasteleria:box([1.9,.66],[2.3,1.5]),wok:{F:1.25,T:.95/1.15,I:.95/1.15},bolsa:{F:1,T:1,I:1}};
