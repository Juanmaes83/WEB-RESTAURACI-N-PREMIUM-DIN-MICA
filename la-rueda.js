/* F5 · La rueda de los años (lote F, 28/12/2026, dormida con RUEDA_TEST). Los recuerdos de Class 23 alrededor de un dial de latón, del más antiguo al más nuevo.
   RestaurantRueda.render(recuerdos,{open}) → {node,state,go,destroy} · recuerdo: {id,title,date,meta,text,src,kind,poster,alt,more,sample}
   · Se gira arrastrando, con las flechas de la pantalla, con el teclado (← → foto, Re Pág / Av Pág década, Inicio y Fin), por décadas o eligiendo el año.
   · La lista enseña exactamente los mismos recuerdos, agrupados igual.
   · El año sale solo de lo que escribió el local (la-rueda-anos.js). Sin año claro, «Sin año».
   · Solo se cargan las fotos cercanas. Quieta no dibuja. Ver docs/LA-RUEDA-DE-LOS-ANOS.md */
(function(root){
  'use strict';
  if(root.RestaurantRueda)return;
  const doc=root.document,A=root.RestaurantRuedaAnos,I=root.RestaurantIdiomas,DIAL='assets/biblioteca/rueda-anos/dial-laton.webp',SPAN=3;
  const h=(t,a={},...k)=>{const n=doc.createElement(t);for(const x in a)if(a[x]!=null&&a[x]!==false)x==='class'?n.className=a[x]:n.setAttribute(x,a[x]===true?'':a[x]);n.append(...k.filter(x=>x!=null&&x!==false));return n};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  I.add({'La rueda de los años':'Through the years','Recuerdos por años. Flechas: foto anterior o siguiente. Retroceder y avanzar página: década.':'Memories by year. Arrows: previous or next photo. Page up and page down: decade.','Recuerdo anterior':'Previous memory','Recuerdo siguiente':'Next memory','Décadas':'Decades','Años {d}':'{d}s','Sin año':'Undated','sin año':'undated','Ir al año':'Go to year','Ver en lista':'See as a list','Ver la rueda':'See the wheel','{i} de {n}':'{i} of {n}','{n} recuerdos':'{n} memories','1 recuerdo':'1 memory','Imagen orientativa':'Illustrative image','Recuerdo':'Memory','Abrir: {x}':'Open: {x}','{n} fotos':'{n} photos'});
  function render(items,{open}={}){
    const t=I.t,calm=root.matchMedia('(prefers-reduced-motion: reduce)'),w=A.wheel(items),N=w.order.length,many=n=>n===1?t('1 recuerdo'):t('{n} recuerdos',{n});
    const table=h('div',{class:'ra-mesa',role:'group',tabindex:'-1'}),dial=h('img',{class:'ra-dial',src:DIAL,alt:'',draggable:'false'}),spin=h('div',{class:'ra-giro'}),needle=h('div',{class:'ra-aguja','aria-hidden':'true'}),
      prev=h('button',{type:'button',class:'ra-flecha','data-d':'-1'},'‹'),next=h('button',{type:'button',class:'ra-flecha','data-d':'1'},'›'),say=h('p',{class:'ra-dice',role:'status'}),decs=h('div',{class:'ra-dec',role:'group'}),pick=h('select',{}),pickName=h('span',{}),swap=h('button',{type:'button',class:'ra-b ra-mas'}),list=h('div',{class:'ra-lista',hidden:true}),
      controls=h('div',{class:'ra-mandos'},say,h('div',{class:'ra-fila'},decs,h('label',{class:'ra-elige'},pickName,pick),swap)),node=h('section',{class:'ra','data-ra':''},table,controls,list);
    table.append(dial,spin,needle,prev,next);
    const G={W:0,H:0,w:0,a:0,R:0,r:0,step:.4,cy:0};let pos=0,aim=0,vel=0,raf=0,last=0,slow=0,dead=false,hold=null,seen=true,asList=false,cur=-1;
    const label=e=>e.year==null?t('sin año'):String(e.year),name=e=>e.item.title||e.item.meta||t('Recuerdo');
    /* cada recuerdo: su foto, su raya en el dial y, el primero de cada año, el año grabado */
    const cards=w.order.map((e,i)=>{const it=e.item,b=h('button',{type:'button',class:'ra-foto','data-ra-item':it.id,hidden:true}),v=h('span',{class:'ve'}),cap=h('span',{});
      const pic=it.kind==='video'?it.poster:it.src;if(pic){const im=h('img',{alt:'',draggable:'false',decoding:'async'});im.dataset.src=pic;im.onerror=()=>{im.remove();v.append(h('span',{class:'nota'},it.text||name(e)))};v.append(im)}else v.append(h('span',{class:'nota'},it.text||name(e)));if(it.kind==='video')v.append(h('span',{class:'play','aria-hidden':'true'}));
      const sample=it.sample?h('span',{class:'ejemplo'}):null;if(sample)v.append(sample);b.append(v,h('span',{class:'pie'},cap,it.more>1?h('small',{},''):null));
      b.addEventListener('click',ev=>{ev.preventDefault();if(hold?.moved||table.dataset.arrastre)return;if(i===Math.round(aim))open?.(it,b);else go(i)});
      const mark=h('div',{class:'ra-raya','aria-hidden':'true'}),year=e.first?h('div',{class:'ra-ano','aria-hidden':'true'},h('span',{})):null;spin.append(mark);if(year)spin.append(year);spin.append(b);return {e,b,cap,mark,year,sample,more:b.querySelector('small')}});
    function lay(){
      const W=table.clientWidth;if(!W||dead)return;const wide=W>=720;G.W=W;G.H=wide?clamp(W*.56,520,660):clamp(W*1.27,430,560);G.w=wide?clamp(W*.3,280,380):clamp(W*.66,190,280);G.a=G.w*(wide?.86:1.06);
      G.R=wide?clamp(W*.95,760,1250):W*1.75;G.step=(G.w*(wide?1.16:1.1))/G.R;G.r=G.R-G.a/2-(wide?34:26);const top=wide?30:22,c=top+G.a/2;G.cy=c+G.R;
      node.style.setProperty('--ra-h',G.H+'px');node.style.setProperty('--ra-w',G.w+'px');node.style.setProperty('--ra-a',G.a+'px');node.style.setProperty('--ra-c',c+'px');node.style.setProperty('--ra-t',(wide?46:36)+'px');
      const k=G.r/1000;Object.assign(dial.style,{width:1800*k+'px',left:W/2-900*k+'px',top:G.cy-G.r-70*k+'px'});Object.assign(spin.style,{left:W/2+'px',top:G.cy+'px'});Object.assign(needle.style,{left:W/2+'px',top:G.cy-G.r-13+'px'});
      const band=G.r*(1-.105);cards.forEach((q,i)=>{const a=i*G.step;q.b.style.transform=`rotate(${a}rad) translateY(${-G.R}px)`;q.mark.style.height=(q.e.first?.026:.018)*G.r+'px';q.mark.style.transform=`rotate(${a}rad) translateY(${-G.r*.962}px)`;if(q.year)q.year.style.transform=`rotate(${a}rad) translateY(${-band}px)`});
      paint(true);
    }
    function paint(force){
      spin.style.transform=`rotate(${(-pos*G.step).toFixed(5)}rad)`;const now=Math.round(clamp(aim,0,N-1));
      cards.forEach((q,i)=>{const d=Math.abs(i-pos),show=d<=SPAN&&i*G.step-pos*G.step<1.5;if(q.b.hidden===show)q.b.hidden=!show;const v=show?'':'none';if(q.mark.style.display!==v){q.mark.style.display=v;if(q.year)q.year.style.display=v}if(show){const im=q.b.querySelector('img[data-src]');if(im){im.src=im.dataset.src;im.removeAttribute('data-src')}}});
      if(now!==cur||force){cur=now;cards.forEach((q,i)=>{q.b.tabIndex=i===now?0:-1;q.b.style.zIndex=i===now?2:1;if(i===now)q.b.setAttribute('aria-current','true');else q.b.removeAttribute('aria-current')});words()}
      node.dataset.quieto=raf||hold?'0':'1';
    }
    function words(){
      const e=w.order[cur];if(!e)return;const it=e.item,sub=[e.year==null?t('Sin año'):e.year,it.meta&&String(it.meta)!==String(e.year)?it.meta:null,t('{i} de {n}',{i:cur+1,n:N})].filter(Boolean).join(' · ');say.replaceChildren(h('b',{},name(e)),h('span',{},sub));prev.disabled=cur<=0;next.disabled=cur>=N-1;
      for(const b of decs.children)b.setAttribute('aria-current',String(b.dataset.dec===String(e.year==null?null:Math.floor(e.year/10)*10)));const on=decs.querySelector('[aria-current=true]');if(on){const l=on.offsetLeft-decs.offsetLeft;if(l<decs.scrollLeft||l+on.offsetWidth>decs.scrollLeft+decs.clientWidth)decs.scrollTo({left:l-12,behavior:calm.matches?'auto':'smooth'})}pick.value=String(e.year);
    }
    function step(now){
      raf=0;if(dead)return;const gap=(now-(last||now-16))/1000;last=now;slow=gap>.2?slow+1:0;
      if(hold){paint();return}
      /* muelle con el tiempo de verdad, en pasos cortos; si el equipo no puede seguir, se coloca de golpe */
      if(calm.matches||slow>2){pos=aim;vel=0}else for(let left=Math.min(gap,.5);left>0;left-=.012){const dt=Math.min(left,.012);vel+=((aim-pos)*95-vel*17)*dt;pos+=vel*dt}
      if(Math.abs(aim-pos)<.0012&&Math.abs(vel)<.01){pos=aim;vel=0;last=slow=0;paint();return}raf=root.requestAnimationFrame(step);paint();
    }
    const wake=()=>{if(dead||!seen)return;/* también si el fotograma ya estaba pedido: un gesto entero entre dos fotogramas no la deja «quieta» mientras gira */node.dataset.quieto='0';if(!raf)raf=root.requestAnimationFrame(step)};
    function go(i,focus){aim=clamp(Math.round(i),0,N-1);/* un salto largo no pasa por todas las fotos: se acerca y entra girando */if(Math.abs(aim-pos)>5)pos=aim-Math.sign(aim-pos)*2.6;if(calm.matches)pos=aim;last=0;paint();wake();if(focus)cards[aim].b.focus({preventScroll:true})}
    /* arrastrar: la rueda sigue al dedo; al soltar, el impulso decide en qué foto para. El gesto vertical es de la página */
    const X=ev=>ev.clientX,down=ev=>{if(ev.button||!ev.isPrimary||ev.target.closest('.ra-flecha'))return;hold={id:ev.pointerId,x:X(ev),p:pos,moved:false,v:0,lx:X(ev),lt:ev.timeStamp}},
      move=ev=>{if(!hold||ev.pointerId!==hold.id)return;const dx=X(ev)-hold.x;if(!hold.moved){if(Math.abs(dx)<7)return;hold.moved=true;table.classList.add('tira');table.setPointerCapture?.(hold.id)}const dt=Math.max(1,ev.timeStamp-hold.lt);hold.v=.6*hold.v+.4*(X(ev)-hold.lx)/dt;hold.lx=X(ev);hold.lt=ev.timeStamp;let p=hold.p-dx/(G.R*G.step);if(p<0)p*=.35;if(p>N-1)p=N-1+(p-N+1)*.35;pos=p;aim=clamp(p,0,N-1);if(!raf)raf=root.requestAnimationFrame(step)},
      up=ev=>{if(!hold||ev.pointerId!==hold.id)return;const q=hold;hold=null;table.classList.remove('tira');if(!q.moved){paint();return}table.dataset.arrastre='1';root.setTimeout(()=>delete table.dataset.arrastre,60);const v=ev.timeStamp-q.lt>90?0:-q.v*1000/(G.R*G.step);vel=clamp(v,-14,14);aim=clamp(Math.round(pos+vel*.22),0,N-1);last=0;wake()};
    table.addEventListener('pointerdown',down);table.addEventListener('pointermove',move);for(const k of ['pointerup','pointercancel'])table.addEventListener(k,up);table.addEventListener('dragstart',ev=>ev.preventDefault());
    /* rueda del ratón o panel táctil: solo el gesto horizontal; el vertical sigue moviendo la página */
    let sum=0;table.addEventListener('wheel',ev=>{const d=ev.shiftKey?ev.deltaY||ev.deltaX:ev.deltaX;if(!d||(!ev.shiftKey&&Math.abs(ev.deltaX)<=Math.abs(ev.deltaY)))return;ev.preventDefault();sum+=d*(ev.deltaMode===1?33:1);if(Math.abs(sum)>70){go(Math.round(aim)+Math.sign(sum));sum=0}},{passive:false});
    table.addEventListener('keydown',ev=>{if(ev.altKey||ev.ctrlKey||ev.metaKey)return;const at=Math.round(aim),k={ArrowRight:at+1,ArrowLeft:at-1,PageDown:A.jump(w,at,1),PageUp:A.jump(w,at,-1),Home:0,End:N-1}[ev.key];if(k==null)return;ev.preventDefault();go(k,true)});
    for(const b of [prev,next])b.addEventListener('click',()=>go(Math.round(aim)+ +b.dataset.d));
    pick.addEventListener('change',()=>{const g=w.years.find(y=>String(y.year)===pick.value);if(!g)return;if(asList)list.querySelector(`[data-ano="${g.year}"]`)?.scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'});go(g.at)});
    swap.addEventListener('click',()=>{asList=!asList;view();swap.focus({preventScroll:true})});
    function view(){table.hidden=asList;say.hidden=asList;decs.hidden=asList;list.hidden=!asList;node.dataset.vista=asList?'lista':'rueda';swap.textContent=t(asList?'Ver la rueda':'Ver en lista');if(asList)fill();else lay()}
    function fill(){list.replaceChildren(...w.years.flatMap(g=>[h('h3',{'data-ano':String(g.year)},g.year==null?t('Sin año'):String(g.year)),h('ul',{},...w.order.slice(g.at,g.at+g.count).map(e=>{const it=e.item,pic=it.kind==='video'?it.poster:it.src,b=h('button',{type:'button','data-ra-lista':it.id},pic?h('img',{loading:'lazy',src:pic,alt:'',decoding:'async'}):h('i',{}),h('span',{},h('b',{},name(e)),h('small',{},[it.meta,it.sample&&t('Imagen orientativa')].filter(Boolean).join(' · '))));b.addEventListener('click',()=>open?.(it,b));return h('li',{},b)}))]))}
    function text(){
      table.setAttribute('aria-label',t('Recuerdos por años. Flechas: foto anterior o siguiente. Retroceder y avanzar página: década.'));node.setAttribute('aria-label',t('La rueda de los años'));prev.setAttribute('aria-label',t('Recuerdo anterior'));next.setAttribute('aria-label',t('Recuerdo siguiente'));decs.setAttribute('aria-label',t('Décadas'));pickName.textContent=t('Ir al año');
      decs.replaceChildren(...w.decades.map(d=>{const b=h('button',{type:'button',class:'ra-b','data-dec':String(d.decade)},d.decade==null?t('Sin año'):t('Años {d}',{d:d.decade}));b.addEventListener('click',()=>go(d.at));return b}));
      pick.replaceChildren(...w.years.map(g=>h('option',{value:String(g.year)},`${g.year==null?t('Sin año'):g.year} · ${many(g.count)}`)));
      for(const q of cards){q.cap.textContent=q.e.item.title||q.e.item.meta||'';q.b.setAttribute('aria-label',t('Abrir: {x}',{x:[name(q.e),q.e.year==null?t('Sin año'):q.e.year].join(', ')}));if(q.year)q.year.firstChild.textContent=label(q.e);if(q.sample)q.sample.textContent=t('Imagen orientativa');if(q.more)q.more.textContent=t('{n} fotos',{n:q.e.item.more})}
      controls.querySelector('.ra-fila').hidden=N<2;swap.textContent=t(asList?'Ver la rueda':'Ver en lista');if(asList)fill();if(cur>=0)words();
    }
    let later=0;const off=I.onChange(text),/* colocar cambia el alto de lo mismo que se vigila: se hace en el fotograma siguiente, y así Safari no avisa de un ajuste sin entregar */ ro=new root.ResizeObserver(()=>{root.cancelAnimationFrame(later);later=root.requestAnimationFrame(()=>{if(!asList)lay()})}),io=new root.IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;if(seen&&pos!==aim){last=0;wake()}});ro.observe(table);io.observe(node);text();node.dataset.vista='rueda';
    return {node,go,list:v=>{asList=!!v;view()},state:()=>({count:N,at:Math.round(aim),pos,id:w.order[Math.round(aim)]?.item.id,year:w.order[Math.round(aim)]?.year??null,running:!!raf,years:w.years.map(y=>y.year),loaded:cards.filter(q=>q.b.querySelector('img:not([data-src])')).length,view:node.dataset.vista}),destroy(){dead=true;root.cancelAnimationFrame(raf);root.cancelAnimationFrame(later);off();ro.disconnect();io.disconnect();node.remove()}};
  }
  root.RestaurantRueda=Object.freeze({render});
})(window);
