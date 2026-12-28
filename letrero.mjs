/* Lote E · el letrero de la casa: letras con cuerpo, encendidas por dentro, sobre una pared de revoco. La luz se calcula sobre la propia pared.
   Se dibuja dos veces (apagado y encendido) y luego solo se cruzan: en reposo no gasta nada. */
const FACE='"Playfair Display",Georgia,serif',rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let wall=null;const load=()=>wall??=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{wall=null;ok(null)};i.src='./assets/biblioteca/sala/pared.webp'});
/* un color de marca oscuro no da luz: se sube hasta que alumbra, sin cambiar de tono */
export function glow(hex){let [r,g,b]=rgb(/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#e08a3c');const top=Math.max(r,g,b,1),k=235/top;[r,g,b]=[r,g,b].map(v=>Math.min(255,v*k+18));return [r,g,b].map(Math.round)}
export function createSign(box,{calm=false}={}){
  const cs=[0,1].map(i=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.className='pl-letras';c.dataset.luz=i;box.append(c);return c});let round=0,O={};
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  function lines(g,name,w){ /* en una línea si cabe grande; si no, en dos parecidas */
    const f=(ls,max)=>{let p=max;for(const l of ls){g.font=`700 100px ${FACE}`;p=Math.min(p,w/(g.measureText(l).width/100))}return p};const ws=name.split(' ');let best=[[name],f([name],O.h*.3)];
    for(let i=1;i<ws.length;i++){const two=[ws.slice(0,i).join(' '),ws.slice(i).join(' ')],p=f(two,O.h*.25);if(p>best[1]*1.12)best=[two,p]}return best;
  }
  async function draw(){
    const my=++round,r=Math.min(devicePixelRatio||1,1.5),w=box.clientWidth,h=box.clientHeight;if(!w||!h||!O.name)return;const pic=await load();await Promise.allSettled([document.fonts?.load?.(`700 40px ${FACE}`)]);if(my!==round)return;
    O.h=Math.min(h,w*.8);const L=glow(O.accent),lit=`rgb(${L})`,W=Math.round(w*r),H=Math.round(h*r),g0=cv(8,8).getContext('2d'),[ls,px]=lines(g0,O.name,w*.8),ph=O.phrase?Math.min(O.h*.075,w*.8/(()=>{g0.font=`600 100px ${FACE}`;return g0.measureText(O.phrase).width/100})()):0;
    const step=px*1.1,tall=ls.length*step+(ph?ph*2.1:0),y0=h/2-tall/2+step*.78,put=(g,dx=0,dy=0)=>{g.font=`700 ${px}px ${FACE}`;ls.forEach((l,i)=>g.fillText(l,w/2+dx,y0+i*step+dy));if(ph){g.font=`600 ${ph}px ${FACE}`;g.fillText(O.phrase,w/2+dx*.45,y0+(ls.length-1)*step+ph*2.2+dy*.45)}};
    const text=(c)=>{const g=c.getContext('2d');g.scale(r,r);g.textAlign='center';return g};
    for(const on of [0,1]){
      const c=cs[on];c.width=W;c.height=H;const g=text(c);if(pic){const k=Math.max(w/pic.width,h/pic.height);g.drawImage(pic,(w-pic.width*k)/2,(h-pic.height*k)/2,pic.width*k,pic.height*k)}else{g.fillStyle='#8d8a84';g.fillRect(0,0,w,h)}
      /* la luz que llega a la pared: ambiente, lámpara de arriba y, encendido, el halo de las letras */
      const m=cv(W,H),q=text(m);q.fillStyle=on?'#37302a':'#3a3530';q.fillRect(0,0,w,h);const a=q.createRadialGradient(w/2,-h*.3,0,w/2,-h*.3,h*1.5);a.addColorStop(0,'rgba(255,226,186,.34)');a.addColorStop(1,'rgba(255,226,186,0)');q.fillStyle=a;q.fillRect(0,0,w,h);
      if(on){q.globalCompositeOperation='lighter';q.shadowOffsetX=W*2;for(const [b,al] of [[px*2.6,.62],[px*1.1,.66],[px*.3,.7]]){q.shadowColor=`rgba(${L},${al})`;q.shadowBlur=b*r;q.fillStyle='#000';put(q,-W*2/r)}q.shadowColor='transparent'}
      g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.drawImage(m,0,0);g.restore();
      const v=g.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,Math.max(w,h)*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,w,h);
      /* sombra pegada a la pared, canto de color y cara */
      const d=px*.052;g.save();g.shadowColor=on?'rgba(0,0,0,.35)':'rgba(0,0,0,.75)';g.shadowBlur=px*.09*r;g.shadowOffsetX=px*.03*r;g.shadowOffsetY=px*.1*r;g.fillStyle='#1a1512';put(g,0,d);g.restore();
      const side=L.map(v=>Math.round(v*(on?.62:.26))),n=Math.max(4,Math.round(d*r));for(let i=n;i>0;i--){const k=.55+.45*(1-i/n);g.fillStyle=`rgb(${side.map(v=>Math.round(v*k))})`;put(g,d*.35*i/n,d*i/n)}
      const f=g.createLinearGradient(0,y0-px*.8,0,y0+tall-step*.7);if(on){f.addColorStop(0,'#fffaf0');f.addColorStop(1,'#fff0d6')}else{f.addColorStop(0,'#a59d90');f.addColorStop(1,'#7f776b')}g.fillStyle=f;if(on){g.shadowColor=lit;g.shadowBlur=px*.08*r}put(g);g.shadowBlur=0;
    }
    box.dataset.dibujado='1';
  }
  const watch=new ResizeObserver(()=>draw());watch.observe(box);
  return {set(o){if(o.name===O.name&&o.phrase===O.phrase&&o.accent===O.accent)return;O={...O,...o};draw()},light(on){box.dataset.on=on?(calm?'fijo':'1'):'0'},stop(){round++;watch.disconnect()}};
}
