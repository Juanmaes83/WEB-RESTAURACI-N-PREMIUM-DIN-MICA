/* Lote E · la tabla que gira: ocho platos de la carta en una tabla de roble. Se empuja con el dedo o con el botón y el tenedor señala uno.
   Es una idea para pedir, no un sorteo: no hay premios. */
import {h,photo,plate} from './sala-api.mjs';
const A='assets/biblioteca/';
export async function play(box,{dishes,t,nameOf,calm,say,closed}){
  const n=Math.min(8,dishes.length),pick=[...dishes].sort(()=>Math.random()-.5).slice(0,n);let a=0,v=0,raf=0,last=0,drag=null,dead=false,win=null,spun=false;
  const disc=h('canvas',{class:'jt-tabla','aria-hidden':'true'}),fork=h('canvas',{class:'jt-tenedor','aria-hidden':'true',width:'80',height:'640'}),lay=h('div',{class:'jt-mesa'},h('div',{class:'jt-sombra'}),disc,fork),go=h('button',{type:'button',class:'je-b je-lleno',onclick:()=>spin((Math.random()<.5?-1:1)*(7+Math.random()*5))}),res=h('p',{class:'jt-sale'});
  box.classList.add('jt');box.append(lay,res,h('div',{class:'je-fila'},go));
  const [wood,cut,...pics]=await Promise.all([photo(A+'momentos-volver/tabla-roble.webp'),photo(A+'momentos-horas-grupos/cenital-cubiertos.webp'),...pick.map(d=>photo(d.image).catch(()=>null))]);if(closed())return {stop(){}};
  const D=1100,g=disc.getContext('2d');disc.width=disc.height=D;g.save();g.beginPath();g.arc(D/2,D/2,D/2-2,0,7);g.clip();g.drawImage(wood.img,262,262,1086,1086,0,0,D,D);g.restore();
  pics.forEach((p,i)=>{if(!p)return;const s=D*(n>6?.292:.33),r=D*.335,q=i/n*Math.PI*2;g.save();g.translate(D/2+Math.sin(q)*r,D/2-Math.cos(q)*r);g.rotate(q);g.drawImage(plate(p,420),-s/2,-s/2,s,s);g.restore()});
  fork.getContext('2d').drawImage(cut.img,0,60,80,580,0,0,80,580);
  const step=360/n,index=()=>((Math.round(-a/step)%n)+n)%n,paint=()=>{disc.style.transform=`rotate(${a}deg)`};
  const words=()=>{go.textContent=t(spun?'Girar otra vez':'Girar la tabla');lay.setAttribute('role','img');lay.setAttribute('aria-label',t('Tabla con {n} platos: {l}',{n,l:pick.map(nameOf).join(', ')}));res.replaceChildren(...(win?[h('b',{},nameOf(win)),' ',win.price||'',h('small',{},t('Una idea para empezar. Pídelo cuando te sientes.'))]:[h('small',{},t('Empuja la tabla con el dedo o pulsa el botón.'))]))};
  function settle(){const to=Math.round(a/step)*step,from=a,t0=performance.now();win=null;const end=()=>{a=to;paint();win=pick[index()];spun=true;go.disabled=false;lay.dataset.gira='0';words();say(t('Señala: {p}.',{p:nameOf(win)}))};if(calm||Math.abs(to-from)<.05)return end();const f=now=>{if(dead)return;const k=Math.min(1,(now-t0)/420),e=1-(1-k)**3;a=from+(to-from)*e;paint();if(k<1)raf=requestAnimationFrame(f);else end()};raf=requestAnimationFrame(f)}
  function spin(w){if(drag)return;cancelAnimationFrame(raf);go.disabled=true;win=null;words();lay.dataset.gira='1';if(calm){a=Math.round(Math.random()*n)*step;settle();return}v=w*60;last=0;const f=now=>{if(dead)return;const dt=Math.min(.04,last?(now-last)/1000:.016);last=now;a+=v*dt;v*=Math.exp(-dt*.95);v-=Math.sign(v)*Math.min(Math.abs(v),14*dt);paint();if(Math.abs(v)>9)raf=requestAnimationFrame(f);else settle()};raf=requestAnimationFrame(f)}
  const ang=e=>{const r=lay.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
  disc.addEventListener('pointerdown',e=>{if(calm)return;cancelAnimationFrame(raf);disc.setPointerCapture(e.pointerId);drag={p:ang(e),t:e.timeStamp,w:0}});
  disc.addEventListener('pointermove',e=>{if(!drag)return;let d=ang(e)-drag.p;if(d>180)d-=360;if(d<-180)d+=360;const dt=Math.max(1,e.timeStamp-drag.t);a+=d;drag={p:ang(e),t:e.timeStamp,w:drag.w*.6+d/dt*1000*.4};paint()});
  const up=()=>{if(!drag)return;const w=drag.w;drag=null;if(Math.abs(w)>60)spin(Math.max(-14,Math.min(14,w/60)));else settle()};disc.addEventListener('pointerup',up);disc.addEventListener('pointercancel',up);
  words();return {words,stop(){dead=true;cancelAnimationFrame(raf)},state:()=>({win:win?.id||null,a,index:index(),at:pick[index()].id,n,spinning:lay.dataset.gira==='1'})};
}
