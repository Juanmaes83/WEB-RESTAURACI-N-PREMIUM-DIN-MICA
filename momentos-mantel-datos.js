/* Momentos · lote 7, ensayo «Un Solo Mantel» (28/12/2026) · reglas de la mesa compartida.
   Sin DOM y sin red: recibe y entrega mensajes. Se prueba con una red que pierde, repite y desordena.
   · Cada móvil guarda la mesa entera y la repite cada segundo. Si se pierde un aviso, el siguiente lo arregla.
   · Cada plato tiene un turno (g), quién lo cogió (w) y sus pasos (v). Gana el turno más alto: todos acaban viendo lo mismo.
   · La posición manda: en tu móvil es para ti; sobre la unión, para compartir.
   · El pedido se cierra una sola vez, y solo si todos los presentes confirman exactamente la misma mesa.
   Ver docs/MOMENTOS-LOTE-7.md */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosMantelDatos=api})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const txt=(v,n=60)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n).trim();
  const clamp=(v,a,b)=>Math.min(Math.max(v,a),Math.max(a,b)),ID=/^[a-z0-9][a-z0-9-]{0,31}$/,num=(v,m=1e5)=>Number.isFinite(v)&&Math.abs(v)<=m;
  const MAX=14,PULSO=1000,AUSENTE=5000,LABEL=24;

  /* carta: nombre y precio del local. Sin precio válido no se puede pedir, así que no sale */
  function menu(list){const seen=new Set();return (Array.isArray(list)?list:[]).filter(d=>d&&ID.test(d.id)&&txt(d.name)&&Number.isFinite(d.price)&&d.price>0&&!seen.has(d.id)&&seen.add(d.id)).slice(0,24)
    .map(d=>({id:d.id,name:txt(d.name),cents:Math.round(d.price*100),allergens:txt(d.allergens,160),src:d.src||''}))}
  const money=c=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);

  /* ───────── La mesa: los móviles, uno al lado del otro ───────── */
  /* eje 'x': lado con lado. eje 'y': uno encima de otro, con las barras hacia fuera */
  function layout(devs,axis='x',gap=0){
    const l=[...devs].sort((a,b)=>a.s-b.s||(a.id<b.id?-1:1));let at=0;
    return l.map((d,i)=>{const f=axis==='y'?{id:d.id,x:-d.W/2,y:at,w:d.W,h:d.H}:{id:d.id,x:at,y:-d.H/2,w:d.W,h:d.H};at+=(axis==='y'?d.H:d.W)+gap;
      const low=d.H<430;f.t=axis==='y'?(i===0?64:0):low?6:78;f.b=axis==='y'?(i===0&&l.length>1?0:i===0?6:64):low?64:86;if(axis==='y'&&l.length===1&&d.s>0){f.t=6;f.b=64}return f});
  }
  const radius=fr=>fr.length?clamp(Math.min(Math.min(...fr.map(f=>f.w))*.185,Math.min(...fr.map(f=>f.h-f.t-f.b))*.27),46,76):60;
  const seams=(fr,axis)=>fr.slice(1).map((f,i)=>{const p=fr[i];return axis==='y'?(p.y+p.h+f.y)/2:(p.x+p.w+f.x)/2});
  /* la vela vive en la primera unión. Con un solo móvil queda cortada en el borde por donde llega el otro */
  function candle(fr,axis,seat=0){
    if(!fr.length)return null;const f=fr[0],r=radius(fr)*.78;
    if(axis==='y'){const w=Math.min(...fr.map(q=>q.w));return {r,x:-w*.33,y:fr.length>1?seams(fr,axis)[0]:seat>0?f.y:f.y+f.h}}
    const h=Math.min(...fr.map(q=>q.h));return {r,y:h<430?-h*.27:-h*.25,x:fr.length>1?seams(fr,axis)[0]:seat>0?f.x:f.x+f.w};
  }
  const home=(fr,x,y,axis)=>{let b=fr[0],m=1e9;for(const f of fr){const d=axis==='y'?Math.max(f.y-y,0,y-f.y-f.h):Math.max(f.x-x,0,x-f.x-f.w);if(d<m){m=d;b=f}}return b};
  /* ningún plato se sale de la mesa: por fuera, entero; por la unión, puede quedar entre dos */
  function hold(x,y,r,fr,axis){
    const a=fr[0],z=fr[fr.length-1],f=home(fr,x,y,axis);
    if(axis==='y')return {x:clamp(x,f.x+r,f.x+f.w-r),y:clamp(y,a.y+a.t+r,z.y+z.h-z.b-r-LABEL)};
    return {x:clamp(x,a.x+r,z.x+z.w-r),y:clamp(y,f.y+f.t+r,f.y+f.h-f.b-r-LABEL)};
  }
  const over=(x,y,r,others)=>others.reduce((s,o)=>s+Math.max(0,(o.r+r)*.97-Math.hypot(o.x-x,o.y-y)),0);
  /* sitio libre dentro de un móvil, o sobre la unión */
  function free(fr,axis,r,others,where){
    const c=[],f=fr.find(q=>q.id===where)||fr[0],S=seams(fr,axis);
    if(where==='centro'&&S.length){const a=axis==='y'?f.x+r:f.y+f.t+r,b=axis==='y'?f.x+f.w-r:f.y+f.h-f.b-r-LABEL;for(let i=0;i<=16;i++){const k=a+(b-a)*(i/16);for(const s of S)c.push(axis==='y'?{x:k,y:s}:{x:s,y:k})}}
    else for(let j=0;j<=10;j++)for(let i=0;i<=8;i++)c.push({x:f.x+r+4+(f.w-2*r-8)*(i/8),y:f.y+f.t+r+(f.h-f.t-f.b-2*r-LABEL)*(j/10)});
    let best=c[0],m=1e9;c.forEach(p=>{const q=hold(p.x,p.y,r,fr,axis),mid=where==='centro'?Math.abs(axis==='y'?q.x:q.y)*.002:0,s=over(q.x,q.y,r,others)+mid;if(s<m-.01){m=s;best=q}});return best;
  }
  /* al soltar, el plato aparta lo justo para no quedar encima de otro */
  function settle(x,y,r,others,fr,axis){
    let p=hold(x,y,r,fr,axis);
    for(let n=0;n<60;n++){let mx=0,my=0;for(const o of others){let dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);const k=(o.r+r)*.98-d;if(k>0){if(d<1){dx=1;dy=.6;d=1.17}mx+=dx/d*k;my+=dy/d*k}}if(Math.abs(mx)+Math.abs(my)<.5)return p;const q=hold(p.x+mx,p.y+my,r,fr,axis);if(Math.hypot(q.x-p.x,q.y-p.y)<.3)break;p=q}
    return over(p.x,p.y,r,others)<3?p:free(fr,axis,r,others,home(fr,x,y,axis).id);
  }
  /* quien suelta sobre la unión quiere compartir: si ahí choca, se busca otro hueco de la unión y no se echa a un lado */
  function land(x,y,r,others,fr,axis){
    const h=hold(x,y,r,fr,axis),p=settle(x,y,r,others,fr,axis);if(zone(h.x,h.y,r,fr,axis)!=='centro'||zone(p.x,p.y,r,fr,axis)==='centro')return p;
    let best=p,m=1e9;for(const s of seams(fr,axis))for(let i=0;i<=24;i++){const f=fr[0],q=axis==='y'?hold(f.x+f.w*i/24,s,r,fr,axis):hold(s,f.y+f.h*i/24,r,fr,axis),d=Math.hypot(q.x-x,q.y-y);if(d<m&&over(q.x,q.y,r,others)<4){m=d;best=q}}return best;
  }
  const zone=(x,y,r,fr,axis)=>seams(fr,axis).some(s=>Math.abs((axis==='y'?y:x)-s)<r*.6)?'centro':home(fr,x,y,axis).id;

  /* ───────── Quién manda en cada plato ───────── */
  const newer=(a,b)=>!b||a.g!==b.g?!b||a.g>b.g:a.w!==b.w?a.w>b.w:a.v>b.v;
  function cleanItem(i,dishes){return i&&ID.test(i.id)&&ID.test(i.a)&&ID.test(i.w)&&dishes.has(i.d)&&num(i.x)&&num(i.y)&&Number.isInteger(i.g)&&i.g>0&&i.g<1e6&&Number.isInteger(i.v)&&i.v>=0&&i.v<1e7?{id:i.id,d:i.d,a:i.a,x:i.x,y:i.y,g:i.g,w:i.w,v:i.v,h:i.h===i.w?i.w:'',z:i.z?1:0}:null}
  function cleanDev(d){return d&&ID.test(d.id)&&Number.isInteger(d.s)&&d.s>=0&&d.s<8&&num(d.W,4000)&&num(d.H,4000)&&d.W>60&&d.H>60?{id:d.id,n:txt(d.n,20)||'Otro móvil',s:d.s,W:d.W,H:d.H,r:typeof d.r==='string'?d.r.slice(0,40):''}:null}
  function cleanClose(c,dishes){const l=Array.isArray(c?.l)?c.l:[];if(typeof c?.k!=='string'||!l.length||l.length>MAX+4||!l.every(x=>x&&ID.test(x.i)&&dishes.has(x.d)&&(x.p==='centro'||ID.test(x.p))))return null;return {k:c.k.slice(0,40),l:l.map(x=>({i:x.i,d:x.d,p:x.p,n:txt(x.n,20)}))}}
  function hash(s){let a=0x811c9dc5,b=0x1000193;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b+s.charCodeAt(i),2654435761)^(b>>>13)}return (a>>>0).toString(36)+(b>>>0).toString(36)}

  /* ───────── La mesa vista desde un móvil ───────── */
  function mesa(o){
    const dishes=new Map(menu(o.dishes).map(d=>[d.id,d])),me={id:o.id,n:txt(o.name,20)||'Yo',s:o.seat||0,W:o.W,H:o.H,r:''};
    const items=new Map(),peers=new Map(),lost=new Map(),subs=[];let axis=o.axis||'x',gap=o.gap||0,close=null,seq=Number.isInteger(o.now)?o.now:0,beat=-1e9,online=o.online!==false,now=o.now||0,mine='';
    const emit=(why,x)=>subs.forEach(f=>f(why,x));
    const devs=()=>[me,...[...peers.values()].map(p=>p.d)],frames=()=>layout(devs(),axis,gap),here=id=>id===me.id||peers.has(id);
    const live=()=>[...items.values()].filter(i=>!i.z&&here(i.a)).sort((a,b)=>a.id<b.id?-1:1);
    const at=(i,fr=frames(),r=radius(fr))=>{const f=fr.find(q=>q.id===i.a)||fr[0];return hold(f.x+f.w/2+i.x,f.y+f.h/2+i.y,r,fr,axis)};
    const held=i=>i.h&&here(i.h)?i.h:'';
    const all=()=>{const fr=frames(),r=radius(fr);return live().map(i=>{const p=at(i,fr,r);return {id:i.id,dish:dishes.get(i.d),x:p.x,y:p.y,r,held:held(i),zone:zone(p.x,p.y,r,fr,axis),out:!!close&&!close.l.some(l=>l.i===i.id)}})};
    const others=id=>{const fr=frames(),c=candle(fr,axis,me.s),l=all().filter(i=>i.id!==id).map(i=>({x:i.x,y:i.y,r:i.r}));if(c)l.push({x:c.x,y:c.y,r:c.r*.9});return l};
    const digest=()=>{const l=all();return l.length?hash(l.map(i=>i.id+':'+i.dish.id+':'+i.zone).join('|')):''};
    const send=(t,x)=>{if(online)o.send({m:o.code,de:me.id,q:++seq,t,dev:{...me},...x})};
    const whole=()=>{beat=now;send('todo',{items:[...items.values()],close})};
    /* escribir un plato: su sitio se guarda respecto al móvil donde cae, para que siga ahí si otro se va */
    function put(i,x,y,extra){const fr=frames(),f=home(fr,x,y,axis),n={...i,a:f.id,x:x-f.x-f.w/2,y:y-f.y-f.h/2,...extra};items.set(n.id,n);send('plato',{items:[n]});return n}
    const claim=i=>({g:i.g+1,w:me.id,v:0,h:''});/* un turno nuevo borra al que lo tenía */
    const lock=i=>!i||i.z?'no':close?'cerrado':held(i)&&held(i)!==me.id?'ocupado':'';
    function check(){
      if(me.r&&!close&&me.r!==digest()){me.r='';emit('cambio-tras-listo')}
      if(close||!online||!me.r||lost.size)return;/* si alguien se ha caído, se le espera */const l=all();if(!l.length||l.some(i=>i.held))return;
      if([...peers.values()].every(p=>p.d.r===me.r)){const names=new Map(devs().map(d=>[d.id,d.n]));close={k:me.r,l:l.map(i=>({i:i.id,d:i.dish.id,p:i.zone,n:names.get(i.zone)||''}))};emit('cerrado');whole()}
    }
    const api={
      me,dishes,frames,all,digest,on:f=>subs.push(f),radius:()=>radius(frames()),axis:()=>axis,candle:()=>candle(frames(),axis,me.s),peers:()=>[...peers.values()].map(p=>({...p.d})),online:()=>online,closed:()=>close,
      total:()=>(close?close.l.map(x=>dishes.get(x.d)):all().map(i=>i.dish)).reduce((s,d)=>s+d.cents,0),
      /* el pedido, por personas y al centro */
      ticket(){const l=close?close.l.map(x=>({p:x.p,n:x.n,d:dishes.get(x.d)})):all().map(i=>({p:i.zone,n:devs().find(d=>d.id===i.zone)?.n||'',d:i.dish})),g=new Map();for(const x of l){if(!g.has(x.p))g.set(x.p,{id:x.p,title:x.p==='centro'?'Al centro, para compartir':x.p===me.id?`Para ti (${x.n})`:`Para ${x.n||'otro móvil'}`,lines:new Map()});const m=g.get(x.p).lines,e=m.get(x.d.id)||{dish:x.d,n:0};e.n++;m.set(x.d.id,e)}
        return [...g.values()].sort((a,b)=>(a.id==='centro')-(b.id==='centro')||(b.id===me.id)-(a.id===me.id)||(a.id<b.id?-1:1)).map(x=>({...x,lines:[...x.lines.values()]}))},
      add(dish,where,spot){if(close)return 'cerrado';if(!dishes.has(dish))return 'no';if(all().length>=MAX)return 'lleno';const fr=frames(),r=radius(fr),f=fr.find(q=>q.id===me.id),near=others(),p=spot?settle(f.x+f.w*spot[0],f.y+f.t+(f.h-f.t-f.b)*spot[1],r,near,fr,axis):free(fr,axis,r,near,where||me.id);if(over(p.x,p.y,r,near)>r*.5)return 'lleno';let n=items.size+1,id;do id=`${me.id}-${n++}`.slice(-32);while(items.has(id));put({id,d:dish,g:1,w:me.id,v:0,h:'',z:0},p.x,p.y);check();emit('plato',id);return ''},
      grab(id){const i=items.get(id),no=lock(i);if(no)return no;if(mine&&mine!==id){const o=items.get(mine),q=o&&at(o);if(o)api.drop(mine,q.x,q.y)}/* un dedo, un plato */const p=at(i);mine=id;put(i,p.x,p.y,{...claim(i),h:me.id});emit('plato',id);return ''},
      drag(id,x,y){const i=items.get(id);if(mine!==id||!i||i.h!==me.id)return false;const fr=frames(),p=hold(x,y,radius(fr),fr,axis);put(i,p.x,p.y,{v:i.v+1});return true},
      /* al soltar con impulso, sigue deslizándose: así pasa de una pantalla a otra */
      drop(id,x,y,vx=0,vy=0){const i=items.get(id);if(mine!==id||!i||i.h!==me.id){if(mine===id)mine='';return false}mine='';const s=Math.hypot(vx,vy),k=s>.16?Math.min(300,620/s):0,fr=frames(),p=land(x+vx*k,y+vy*k,radius(fr),others(id),fr,axis);put(i,p.x,p.y,{v:i.v+1,h:''});check();emit('plato',id);return true},
      nudge(id,dx,dy){const i=items.get(id),no=lock(i);if(no)return no;const q=at(i),fr=frames(),p=hold(q.x+dx,q.y+dy,radius(fr),fr,axis);put(i,p.x,p.y,claim(i));check();emit('plato',id);return ''},
      move(id,where){const i=items.get(id),no=lock(i);if(no)return no;const fr=frames(),p=free(fr,axis,radius(fr),others(id),where);put(i,p.x,p.y,claim(i));check();emit('plato',id);return ''},
      remove(id){const i=items.get(id),no=lock(i);if(no)return no;const p=at(i);put(i,p.x,p.y,{...claim(i),z:1});check();emit('plato',id);return ''},
      ready(yes=true){if(close)return 'cerrado';if(yes&&!online)return 'sin-conexion';if(yes&&lost.size)return 'falta';const d=digest();if(yes&&!d)return 'vacia';if(yes&&all().some(i=>i.held))return 'ocupado';me.r=yes?d:'';whole();check();emit('listo');return ''},
      waiting:()=>[...peers.values()].filter(p=>!me.r||p.d.r!==me.r).map(p=>p.d.n),isReady:()=>!!me.r,theyReady:()=>[...peers.values()].filter(p=>p.d.r&&p.d.r===digest()).map(p=>p.d.n),
      resize(W,H,ax,g){if(W>60&&H>60){me.W=W;me.H=H}if(ax)axis=ax;if(Number.isFinite(g))gap=g;whole();emit('mesa')},
      /* leave: se separan a propósito. Sin leave es un corte: los demás siguen esperando */
      connect(on,leave=false){if(on===online){if(!on&&leave)lost.clear();return}if(!on){if(leave)send('adios');me.r='';for(const [id,p] of peers)leave||lost.set(id,p.d.n);if(leave)lost.clear();online=false;peers.clear()}else{online=true;whole()}emit('mesa')},
      missing:()=>[...lost.values()],bye(){send('adios')},
      receive(m){
        if(!online||!m||m.m!==o.code||m.de===me.id||!ID.test(m.de||''))return;
        if(m.t==='adios'){const a=peers.delete(m.de),b=lost.delete(m.de);if(a||b){check();emit('mesa')}return}
        const d=cleanDev(m.dev);if(!d||d.id!==m.de)return;const p=peers.get(d.id),q=Number.isInteger(m.q)?m.q:0;if(!p&&peers.size>=5)return;
        lost.delete(d.id);const fresh=!p||q>p.q,news=!p,shape=!p||p.d.W!==d.W||p.d.H!==d.H||p.d.s!==d.s;
        if(fresh)peers.set(d.id,{d,q,at:now});else p.at=now;/* un aviso viejo da fe de presencia, pero no cambia quién está listo */
        const c=cleanClose(m.close,dishes);if(c&&(!close||c.k<close.k)){close=c;emit('cerrado')}
        for(const raw of (Array.isArray(m.items)?m.items:[]).slice(0,80)){const i=cleanItem(raw,dishes);if(!i||!newer(i,items.get(i.id)))continue;if(items.size>=80&&!items.has(i.id))continue;items.set(i.id,i);if(mine===i.id&&i.h!==me.id){mine='';emit('me-lo-quitan',{id:i.id,by:devs().find(x=>x.id===i.w)?.n||''})}}
        if(news)whole();check();emit(news||shape?'mesa':'plato');
      },
      tick(t){now=t;let gone=false;for(const [id,p] of peers)if(t-p.at>AUSENTE){peers.delete(id);lost.set(id,p.d.n);me.r='';gone=true}if(gone)emit('mesa');if(t-beat>=PULSO)whole();check()},
      dump:()=>({items:[...items.values()].sort((a,b)=>a.id<b.id?-1:1),close})
    };
    return api;
  }
  return {menu,money,layout,radius,seams,candle,hold,free,settle,land,zone,newer,mesa,MAX,PULSO,AUSENTE};
});
