// AR15 · Ruleta y rasca. Primero responde el servidor; el movimiento solo enseña ese resultado.
import {session,get,node} from './accion-participar.mjs';
import {calma} from './accion-freno.mjs';
const errores={plazo:['El plazo para jugar ha terminado.','The time to play is over.'],agotado:['No quedan jugadas.','There are no plays left.'],participa:['Primero participa y acepta las bases.','Enter and accept the terms first.']};
const SVG='http://www.w3.org/2000/svg',COLORES=['#e2af62','#9e3b18','#5f8a6d','#c9772f','#2f6f73','#b98a3e'];
const forma=(tag,datos)=>{const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(datos))n.setAttribute(k,v);return n};
const punto=(grados,r)=>[100+r*Math.sin(grados*Math.PI/180),100-r*Math.cos(grados*Math.PI/180)].map(x=>x.toFixed(2)).join(' ');

// Tramos iguales y alternos con «sin premio». El dibujo no representa probabilidades y el texto lo dice.
function rueda(premios,vacio){
  const tramos=premios.flatMap(p=>[p.nombre,null]),paso=360/tramos.length;
  const svg=forma('svg',{viewBox:'0 0 200 200','aria-hidden':'true',class:'wheel'}),disco=forma('g',{class:'disc'});
  tramos.forEach((nombre,i)=>{
    const a=i*paso-paso/2,b=a+paso;
    disco.append(forma('path',{d:`M100 100L${punto(a,94)}A94 94 0 ${paso>180?1:0} 1 ${punto(b,94)}Z`,fill:nombre?COLORES[(i/2)%COLORES.length]:'#fffdf6',stroke:'#193930','stroke-width':1.5}));
    const texto=forma('text',{transform:`rotate(${i*paso} 100 100) translate(100 ${tramos.length>8?24:30})`,'text-anchor':'middle','font-size':tramos.length>8?8:10,'font-weight':650,fill:nombre&&(i/2)%COLORES.length!==0&&(i/2)%COLORES.length!==5?'#fff':'#193930'});
    const etiqueta=nombre||vacio;
    // Dos líneas como mucho. El nombre completo está siempre en la lista de premios.
    const lineas=[''],largo=tramos.length>8?10:14;
    for(const palabra of etiqueta.split(/\s+/)){
      if(lineas.at(-1)&&(lineas.at(-1)+' '+palabra).length>largo)lineas.push(palabra);
      else lineas.push((lineas.pop()+' '+palabra).trim());
    }
    lineas.slice(0,2).forEach((linea,k)=>{
      const tspan=forma('tspan',{x:0,dy:k?'1.15em':0}),corta=linea.length>largo||(k&&lineas.length>2);
      tspan.textContent=(k?' ':'')+(corta?linea.slice(0,largo-1).trim()+'…':linea);
      texto.append(tspan);
    });
    disco.append(texto);
  });
  svg.append(disco,forma('circle',{cx:100,cy:100,r:13,fill:'#193930'}),forma('path',{d:'M100 18L91 1h18Z',fill:'#193930',stroke:'#fffdf6','stroke-width':2}));
  return {svg,disco,destino:premio=>{const i=premio===null?1:tramos.indexOf(premio);return 360*5-i*paso}};
}
export function juegoInmediato(root,ref,t,alGanar){
  let who=null,data=null,message=null,busy=false,ficha,cerrada,mostrado=false,animando=false;
  const quieto=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const texto=premio=>premio===null?t('Esta vez no ha tocado. Gracias por jugar.','No prize this time. Thank you for playing.'):t('Has ganado: ','You have won: ')+premio;
  const boton=(texto,onclick,clase='')=>Object.assign(node('button',texto),{type:'button',onclick,disabled:busy,className:clase});
  function paint(a=ficha,closed=cerrada){
    ficha=a;cerrada=closed;
    if(animando)return;
    if(who!==get(session)){who=get(session);data=message=null;mostrado=false}
    root.hidden=closed&&!who;
    if(root.hidden)return;
    const {modo,jugadas,premios}=a.juego,esRuleta=modo==='ruleta',jugada=data?.jugada;
    const status=node('p',message?t(...message):'');
    status.setAttribute('role','status');status.tabIndex=-1;
    root.replaceChildren(node('h2',esRuleta?t('La ruleta','The wheel'):t('Tu rasca','Your scratch card')));
    const lista=node('ul','');
    for(const p of premios)lista.append(node('li',p.unidades+' × '+p.nombre));
    if(!jugada)root.append(node('p',t('Una jugada por persona. En total hay ','One play per person. In total there are ')+jugadas+t(' jugadas y estos premios:',' plays and these prizes:')),lista,
      node('small',t('Cuando se acaban las jugadas no se admite a nadie más. Los premios que no salgan antes del cierre no se entregan. El dibujo no representa las probabilidades.',
        'Once the plays run out nobody else can enter. Prizes that do not come out before closing are not given. The drawing does not represent the odds.')));
    const escena=node('div','');
    escena.className='scene';
    if(esRuleta){
      const r=rueda(premios,t('Sin premio','No prize'));
      if(jugada&&mostrado)r.disco.style.transform=`rotate(${r.destino(jugada.premio)}deg)`;
      escena.append(r.svg);escena.rueda=r;
    }
    if(jugada&&mostrado){
      const salida=node('output',texto(jugada.premio));
      salida.className=jugada.premio===null?'result':'result won';salida.tabIndex=-1;
      if(esRuleta)root.append(escena);
      root.append(salida);
      if(jugada.premio!==null)root.append(node('p',t('Recógelo en el local. Pide tu código en «Tu resultado».','Collect it at the venue. Get your code under “Your result”.')));
    }else if(!who)root.append(...(esRuleta?[escena]:[]),node('p',t('Entra con tu cuenta en «Participa» para jugar.','Sign in under “Enter” to play.')));
    else if(!data)root.append(...(esRuleta?[escena]:[]),boton(t('Preparar mi jugada','Get my play ready'),()=>pedir('mia')));
    else if(!data.participa)root.append(...(esRuleta?[escena]:[]),node('p',t(...errores.participa)),boton(t('Ya he participado','I have entered'),()=>pedir('mia'),'plain'));
    else if(jugada&&!esRuleta)root.append(tarjeta(jugada.premio));
    else if(!data.abierta&&!jugada)root.append(node('p',t(...errores.plazo)));
    else root.append(...(esRuleta?[escena]:[]),boton(jugada?t('Ver mi resultado','See my result'):esRuleta?t('Girar la ruleta','Spin the wheel'):t('Abrir mi rasca','Open my scratch card'),()=>jugada?ensenar():pedir('jugar')));
    root.append(status);
  }
  // Rascar con el dedo es opcional. El botón hace lo mismo con teclado o lector de pantalla.
  function tarjeta(premio){
    const caja=node('div',''),debajo=node('p',texto(premio)),capa=node('canvas','');
    caja.className='scratch';
    debajo.setAttribute('aria-hidden','true');capa.setAttribute('aria-hidden','true');
    capa.width=640;capa.height=300;
    const g=capa.getContext('2d'),fondo=g.createLinearGradient(0,0,640,300);
    fondo.addColorStop(0,'#c79a55');fondo.addColorStop(.5,'#ecc98a');fondo.addColorStop(1,'#b5833d');
    g.fillStyle=fondo;g.fillRect(0,0,640,300);
    g.fillStyle='#193930';g.font='600 34px Georgia,serif';g.textAlign='center';g.fillText(t('Rasca aquí','Scratch here'),320,162);
    g.globalCompositeOperation='destination-out';g.lineWidth=64;g.lineCap=g.lineJoin='round';
    const celdas=new Set();
    let previo=null;
    const en=e=>{const r=capa.getBoundingClientRect();return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*300/r.height]};
    capa.onpointerdown=e=>{capa.setPointerCapture(e.pointerId);previo=en(e)};
    capa.onpointermove=e=>{
      if(!previo)return;
      const p=en(e);
      g.beginPath();g.moveTo(...previo);g.lineTo(...p);g.stroke();
      for(let k=0;k<=8;k++)celdas.add(Math.floor((previo[0]+(p[0]-previo[0])*k/8)/64)+'/'+Math.floor((previo[1]+(p[1]-previo[1])*k/8)/60));
      previo=p;
      if(celdas.size>=20)ensenar();
    };
    capa.onpointerup=capa.onpointercancel=()=>{previo=null};
    caja.append(debajo,capa);
    const todo=node('div','');
    todo.className='card';
    todo.append(caja,boton(t('Descubrir sin rascar','Reveal without scratching'),()=>ensenar(),'plain'));
    return todo;
  }
  function ensenar(){
    mostrado=true;animando=false;message=null;
    paint();
    root.querySelector('output').focus();
    alGanar(data.jugada.premio!==null);
  }
  async function pedir(paso){
    if(busy)return;
    const token=who;
    busy=true;message=['Un momento…','Please wait…'];paint();
    message=null;
    try{
      const res=await fetch('/api/orders',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),
        body:JSON.stringify({action:'acciones-jugar',restaurantId:ref.restaurantId,slug:ref.slug,paso})});
      const r=await res.json();
      if(token!==get(session))return;
      if(res.status===401||res.status===403){
        sessionStorage.removeItem(session);
        busy=false;paint();
        message=['Accede con una cuenta verificada.','Sign in with a verified account.'];
      }else if(res.ok&&r.ok)data=r;
      else if(calma(r))message=calma(r);
      else if(errores[r.reason])message=errores[r.reason];
      else throw Error();
    }catch{message=['No se pudo confirmar. Repite: tu jugada no cambia.','Could not confirm. Try again: your play does not change.']}
    finally{busy=false;paint()}
    if(!data?.jugada||message)return root.querySelector('[role=status]').focus();
    // Una jugada ya hecha se enseña sin repetir el espectáculo.
    if(paso==='mia')return ensenar();
    if(ficha.juego.modo==='rasca')return quieto()?ensenar():root.querySelector('.scratch+button').focus();
    if(quieto())return ensenar();
    const {disco,destino}=root.querySelector('.scene').rueda,giro=disco.animate([{transform:'rotate(0deg)'},{transform:`rotate(${destino(data.jugada.premio)}deg)`}],{duration:3600,easing:'cubic-bezier(.12,.7,.12,1)',fill:'forwards'});
    animando=true;
    root.querySelector('button').disabled=true;
    await giro.finished.catch(()=>{});
    if(token===get(session))ensenar();else{animando=false;paint()}
  }
  return paint;
}
