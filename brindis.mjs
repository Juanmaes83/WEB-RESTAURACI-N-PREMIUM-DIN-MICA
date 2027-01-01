/* B65 · el brindis a la vez, en la tele de la fiesta y en los móviles que tienen la web abierta. Una copa que se llena mientras baja la cuenta, y «¡Salud!» en todos a la vez.
   La hora la pone la base; aquí solo se pone en hora el reloj con el servidor y se pinta. Las reglas están en commerce/brindis.mjs */
import {diferencia,paso,reloj,SALUD} from './commerce/brindis.mjs';
const I=window.RestaurantIdiomas,t=I.t,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,LLENA='./assets/biblioteca/bebidas-champagne/flauta.webp',VACIA='./assets/biblioteca/celebraciones/flauta-vacia.webp';
I.add({'Brindis en {r}':'Toast in {r}','Coged la copa':'Get your glass','Brindamos todos a la vez':'We all toast at the same time','¡Salud!':'Cheers!','Cerrar el brindis':'Close the toast','Ten la copa a mano.':'Keep your glass at hand.'});
const el=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;n.append(...kids.filter(Boolean));return n},foto=s=>{const i=el('img');i.src=s;i.alt='';return i};
const copa=()=>el('span','br-copa',foto(VACIA),el('span','br-cava',foto(LLENA)),el('span','br-vaso',el('span','br-espuma')));
/* lo de la copa, pedido antes: al llegar la hora ya está en el móvil */
const estilo=new Promise(ok=>{const l=el('link');l.rel='stylesheet';l.href='./brindis.css';l.onload=l.onerror=ok;document.head.append(l);for(const s of [LLENA,VACIA,'./assets/biblioteca/celebraciones/brindis-'+(innerWidth>innerHeight?'ancho':'alto')+'.webp'])new Image().src=s});
/* o: {donde: el nodo que se tapa o delante del que se avisa, tele, hora: pregunta la hora al servidor, titulo(), marca()} */
export function brindis({donde,tele=false,hora,titulo,marca}){
  let at=null,off=0,error=null,estado='',cerrado=null,cada=0,justo=0,cero=null,dicho='';
  const ya=()=>Date.now()+off,entera=tele?12e4:2e4;
  const num=el('p','br-num'),lema=el('p','br-lema'),de=el('p','br-de'),di=el('p','br-lee'),burbujas=el('span','br-burbujas'),cierra=el('button','br-cierra');di.setAttribute('role','status');num.setAttribute('aria-hidden','true');burbujas.setAttribute('aria-hidden','true');
  for(let i=0;i<22;i++){const b=el('i');b.style.cssText=`--x:${(i*37+11)%100};--r:${i%5};--d:${(i*53%100)/25}s`;burbujas.append(b)}
  const copas=el('div','br-copas',copa(),copa());copas.setAttribute('aria-hidden','true');cierra.type='button';
  const caja=el(tele?'section':'dialog','br'+(tele?' br-tele':''),burbujas,copas,el('div','br-dice',lema,num,de),tele?null:cierra),franja=el('div','br-franja',el('b'),el('span'));franja.hidden=true;
  const fuera=()=>{if(!tele&&caja.open)caja.close();caja.remove()};
  cierra.onclick=()=>{cerrado=at;pinta()};if(!tele)caja.addEventListener('cancel',e=>{e.preventDefault();cerrado=at;pinta()});
  document.body.append(di);if(!tele)donde.before(franja);
  const escribe=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
  const dice=x=>{if(x!==dicho){dicho=x;di.textContent=x}};
  function pinta(){
    const now=ya(),q=at-now;let e=paso(at,now,entera);
    /* quien lo cierra o está escribiendo se queda con la franja: no se le tapa lo que hace */
    const grande=(e==='copa'||e==='salud')&&cerrado!==at&&(caja.isConnected||tele||!escribe());
    if(!e){if(estado){estado='';clearInterval(cada);cada=0;fuera();franja.hidden=true;dice('')}return}
    if(grande&&!caja.isConnected){(tele?donde:document.body).append(caja);if(!tele){caja.showModal();cierra.focus()}}else if(!grande&&caja.isConnected)fuera();
    const c=marca?.()||'#5b2230';for(const n of [caja,franja])n.style.setProperty('--marca',c);
    const s=Math.ceil(q/1e3),en=reloj(q),salud=e==='salud';
    caja.dataset.paso=salud?'salud':q<=1e4?'diez':'copa';if(tele)caja.setAttribute('aria-hidden','true');else caja.setAttribute('aria-label',t('Brindamos todos a la vez'));
    const pon=(n,x)=>{if(n.textContent!==x)n.textContent=x};
    pon(num,salud?t('¡Salud!'):q<=1e4?String(s):en);pon(lema,salud?'':t('Coged la copa'));pon(de,salud?titulo():t('Brindamos todos a la vez'));pon(cierra,t('Cerrar el brindis'));
    /* la copa se llena en los últimos veinte segundos; con menos movimiento, a saltos de un segundo */
    const p=salud?1:Math.min(1,Math.max(0,1-(calm?s*1e3:q)/2e4));caja.style.setProperty('--n',(56-44*p).toFixed(2)+'%');
    franja.hidden=tele||grande||salud&&cerrado===at;pon(franja.firstChild,salud?t('¡Salud!'):t('Brindis en {r}',{r:en}));pon(franja.lastChild,salud?'':t('Ten la copa a mano.'));
    dice(salud?t('¡Salud!'):s<=10?t('Brindis en {r}',{r:'0:10'}):s<=60?t('Brindis en {r}',{r:'1:00'}):t('Brindis en {r}',{r:reloj(Math.ceil(q/6e4)*6e4)}));
    if(salud&&cero!==at){cero=at;brinda.cero=Date.now();brinda.tarde=now-at;if(!calm&&!tele)try{navigator.vibrate?.([90,60,180])}catch{}}
    /* el instante exacto, sin esperar a la siguiente vuelta */
    clearTimeout(justo);if(!salud&&q<400)justo=setTimeout(pinta,Math.max(0,q));
    if(e!==estado){estado=e;clearInterval(cada);cada=setInterval(pinta,e==='copa'?calm?200:60:200)}
  }
  async function enHora(){const m=[];for(let i=0;i<5;i++){const salio=Date.now();try{m.push({salio,at:await hora(),volvio:Date.now()})}catch{}}const d=diferencia(m);if(d){off=d.off;error=d.error}pinta()}
  const vuelve=()=>{if(!document.hidden&&estado)enHora()};document.addEventListener('visibilitychange',vuelve);I.onChange(()=>{if(estado)pinta()});
  /* x: la hora del brindis, o null si no hay o se ha cancelado. ahora: la hora del servidor según la última respuesta, para empezar sin esperar a ponerse en hora */
  const brinda={async pon(x,ahora){x??=null;if(x===at)return;const nuevo=x!=null;at=x;if(nuevo&&error==null&&ahora)off=ahora-Date.now();if(!nuevo){/* lo que ya se está brindando no se corta */if(estado)pinta();return}await estilo;pinta();await enHora()},
    estado:()=>({at,estado,off,error,falta:at==null?null:at-ya()}),activo:()=>!!estado,cero:null,tarde:null,SALUD};
  return brinda;
}
