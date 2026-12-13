/* CLASS 39 — MEDIDOR · MOTOR

   Un dial semicircular que traduce un atributo del plato (picante por defecto; curación,
   maduración, graduación… desde el Studio). Referencias: MOLTEN (vídeo 093104), cuya aguja
   sube al cambiar de salsa y cuya carta se filtra por intensidad, y sprig (vídeo 234831),
   con su medidor de calorías.

   Qué hace:
     · el dial pinta la escala en tramos, del color frío al caliente; la aguja va al valor
       del plato activo con un muelle que se pasa un poco y vuelve, y la cifra cuenta a la
       vez que la aguja (la cifra es la lectura de la aguja: nunca dicen cosas distintas);
     · a su lado, la ficha corta del plato activo (foto, nombre, descripción y precio de la
       carta) y «Ver la ficha», que abre la ficha compartida (Class 21);
     · debajo, los tramos como filtro («Todos», «Suave»…, con cuántos platos hay en cada
       uno) y la tira de platos visibles; si el filtro deja fuera al plato activo, pasa a
       serlo el primero que queda;
     · un plato sin valor dice «Sin dato» y la aguja descansa en el mínimo, apagada;
     · un valor de demostración lo dice («Valor de ejemplo»).
   Teclado: la tira es un grupo de opciones (flechas, Inicio y Fin cambian de plato); los
   tramos y las flechas anterior/siguiente son botones. Movimiento reducido: la aguja y la
   cifra saltan, sin muelle. El dial es un `role="meter"` con su valor y su texto.

   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (platos, textos y valores llegan de `modules.meter` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantMeterModel,cfg=()=>window.RestaurantStudioConfig;
  const $=(s,r=document)=>r.querySelector(s);
  const NS='http://www.w3.org/2000/svg';
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const svg=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(hover: none), (pointer: coarse)');
  const root=document.documentElement;
  const KEY='modules.meter';
  /* geometría del dial (unidades del viewBox) */
  const CX=120,CY=120,R=96,W=18;

  let section=null,settings=null,signature='',structure='',mounted=false,refs={},io=null;
  let passToken=0,chain=Promise.resolve();
  let active='',filterBy='all',needle={a:-90,v:0,target:-90,armed:false},raf=0,lastT=0;

  const lang=()=>(root.lang||'es').slice(0,2);
  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const tr=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang()]?.dishes||{};
    return list.map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta,short:tr[d.id].short||d.short}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.meter,dishes());
  const item=id=>settings?.items.find(i=>i.id===id)||null;
  const visible=()=>M().filter(settings,filterBy);

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','mt-section');section.id='meter';section.setAttribute('aria-labelledby','mt-title');
    const head=el('div','mt-head');
    const eyebrow=el('p','mt-eyebrow'),title=el('h2','mt-title'),lead=el('p','mt-lead');title.id='mt-title';
    head.append(eyebrow,title,lead);

    const body=el('div','mt-body');
    /* el dial */
    const gauge=el('div','mt-gauge');gauge.setAttribute('role','meter');
    const dial=svg('svg',{class:'mt-dial',viewBox:'0 0 240 142','aria-hidden':'true',focusable:'false'});
    const track=svg('path',{class:'mt-track',d:arc(-90,90,R),fill:'none','stroke-width':String(W)});
    const arcs=svg('g',{class:'mt-arcs'}),ticks=svg('g',{class:'mt-ticks'}),ends=svg('g',{class:'mt-ends'});
    const hand=svg('g',{class:'mt-needle'});
    hand.append(svg('path',{class:'mt-needle-hand',d:`M ${CX-3.2} ${CY} L ${CX} ${CY-R+6} L ${CX+3.2} ${CY} Z`}),
      svg('circle',{class:'mt-needle-cap',cx:String(CX),cy:String(CY),r:'9'}),svg('circle',{class:'mt-needle-pin',cx:String(CX),cy:String(CY),r:'3'}));
    dial.append(track,arcs,ticks,ends,hand);
    const read=el('div','mt-readout');
    const attr=el('p','mt-attr'),fig=el('p','mt-figure'),num=el('span','mt-value'),unit=el('span','mt-unit');fig.append(num,unit);
    const band=el('p','mt-band'),demo=el('p','mt-demo');
    read.append(attr,fig,band,demo);
    gauge.append(dial,read);

    /* la ficha corta del plato activo */
    const card=el('article','mt-card');card.setAttribute('aria-live','off');
    const photo=el('div','mt-photo'),img=el('img');img.alt='';img.decoding='async';photo.append(img);
    const info=el('div','mt-info');
    const name=el('h3','mt-name'),meta=el('p','mt-meta'),short=el('p','mt-short'),price=el('p','mt-price');
    const open=el('button','mt-open');open.type='button';
    info.append(meta,name,short,price,open);
    card.append(photo,info);
    body.append(gauge,card);

    /* filtro y tira */
    const controls=el('div','mt-controls');
    const filters=el('div','mt-filters');filters.setAttribute('role','group');
    const nav=el('div','mt-nav');
    const prev=el('button','mt-step mt-prev','‹'),next=el('button','mt-step mt-next','›');prev.type=next.type='button';
    const strip=el('div','mt-strip');strip.setAttribute('role','radiogroup');
    nav.append(prev,strip,next);
    const empty=el('p','mt-empty');empty.hidden=true;
    controls.append(filters,nav,empty);
    const live=el('p','mt-live');live.setAttribute('aria-live','polite');

    section.append(head,body,controls,live);
    refs={head,eyebrow,title,lead,gauge,dial,arcs,ticks,ends,hand,attr,num,unit,band,demo,card,img,name,meta,short,price,open,filters,strip,prev,next,empty,live};

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    open.addEventListener('click',()=>{const it=item(active);if(it&&window.RestaurantProductDetail?.open){window.RestaurantProductDetail.open(it.id);refs.live.textContent=it.name}});
    prev.addEventListener('click',()=>stepBy(-1,false));
    next.addEventListener('click',()=>stepBy(1,false));
    strip.addEventListener('click',e=>{const b=e.target.closest?.('.mt-dish');if(b&&strip.contains(b))select(b.dataset.mtDish,{announce:true})});
    strip.addEventListener('keydown',onStripKey);
    filters.addEventListener('click',e=>{const b=e.target.closest?.('.mt-filter');if(b&&!b.disabled)setFilter(b.dataset.mtFilter)});
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){section.classList.add('is-in');io?.disconnect()}},{threshold:.2});
    io.observe(section);
    mounted=true;
    root.dataset.meter='ready';
  }
  function unmount(quiet=false){
    cancelAnimationFrame(raf);raf=0;lastT=0;io?.disconnect();io=null;
    section?.remove();section=null;mounted=false;refs={};structure='';needle={a:-90,v:0,target:-90,armed:false};
    if(!quiet){signature='';active='';filterBy='all';root.dataset.meter='off'}
  }

  /* un arco del dial entre dos ángulos (−90° izquierda, 0° arriba, +90° derecha) */
  function pt(a,r){const t=(a-90)*Math.PI/180;return [CX+r*Math.cos(t),CY+r*Math.sin(t)]}
  function arc(a0,a1,r){const [x0,y0]=pt(a0,r),[x1,y1]=pt(a1,r);return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}

  /* ------------------------------------------------------------------ pintura */
  function paintTexts(){
    const s=settings,st=section.style;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.attr.textContent=s.attribute.label;
    refs.open.textContent=s.labels.open;
    refs.prev.setAttribute('aria-label',s.labels.prev);refs.next.setAttribute('aria-label',s.labels.next);
    refs.strip.setAttribute('aria-label',s.labels.dishes);
    refs.filters.setAttribute('aria-label',s.labels.filter);
    refs.empty.textContent=s.labels.empty;
    refs.gauge.setAttribute('aria-label',s.attribute.label);
    refs.gauge.setAttribute('aria-valuemin',String(s.scale.min));refs.gauge.setAttribute('aria-valuemax',String(s.scale.max));
    s.dial.ground?st.setProperty('--mt-ground',s.dial.ground):st.removeProperty('--mt-ground');
    s.dial.ink?st.setProperty('--mt-ink',s.dial.ink):st.removeProperty('--mt-ink');
    st.setProperty('--mt-cool',s.dial.cool);st.setProperty('--mt-hot',s.dial.hot);
  }
  function paintDial(){
    const s=settings,X=M();
    refs.arcs.replaceChildren();refs.ticks.replaceChildren();refs.ends.replaceChildren();
    /* un segmento por tramo, con un respiro entre ellos; color en el centro del tramo */
    const gap=s.bands.length>1?1.4:0;
    s.bands.forEach((b,i)=>{
      const r=X.rangeOf(s,i),a0=X.angle(s,r.from),a1=X.angle(s,r.to);
      const mid=(X.ratio(s,r.from)+X.ratio(s,r.to))/2;
      const from=i===0?a0:a0+gap/2,to=i===s.bands.length-1?a1:a1-gap/2;
      const span=to-from<.8?[a1-.4,a1+.4].map(a=>Math.max(-90,Math.min(90,a))):[from,to];
      const p=svg('path',{class:'mt-arc',d:arc(span[0],span[1],R),fill:'none','stroke-width':String(W),stroke:X.mix(s.dial.cool,s.dial.hot,mid)});
      p.dataset.mtBand=String(i);refs.arcs.append(p);
    });
    /* marcas: cada paso si son pocos; si no, los límites de los tramos */
    const steps=Math.round((s.scale.max-s.scale.min)/s.scale.step);
    const marks=steps<=20?Array.from({length:steps+1},(_,k)=>s.scale.min+k*s.scale.step):[s.scale.min,...s.bands.map(b=>b.upTo)];
    marks.forEach(v=>{const a=X.angle(s,v),[x0,y0]=pt(a,R-W/2-4),[x1,y1]=pt(a,R-W/2-10);
      refs.ticks.append(svg('line',{class:'mt-tick',x1:x0.toFixed(2),y1:y0.toFixed(2),x2:x1.toFixed(2),y2:y1.toFixed(2)}))});
    [[s.scale.min,'start'],[s.scale.max,'end']].forEach(([v,anchor])=>{
      const [x,y]=pt(X.angle(s,v),R);const t=svg('text',{class:'mt-end',x:(x+(anchor==='start'?-W/2:W/2)).toFixed(2),y:(y+16).toFixed(2),'text-anchor':anchor==='start'?'start':'end'});
      t.textContent=X.format(s,v,lang());refs.ends.append(t);
    });
  }
  function dishLabel(it){
    const s=settings;
    return [it.name,`${s.attribute.label}: ${valueText(it)}`].join(' · ');
  }
  function valueText(it){
    const s=settings,X=M();
    if(it.value===null)return s.labels.noData;
    const n=X.format(s,it.value,lang()),b=s.bands[X.bandOf(s,it.value)]?.label||'';
    const tail=s.attribute.unit?`${n} ${s.attribute.unit}`:`${n} ${s.labels.of} ${X.format(s,s.scale.max,lang())}`;
    return [tail,b,it.demo?s.labels.demo:''].filter(Boolean).join(', ');
  }
  function paintStrip(){
    const s=settings;
    refs.strip.replaceChildren();
    s.items.forEach(it=>{
      const b=el('button','mt-dish');b.type='button';b.setAttribute('role','radio');b.dataset.mtDish=it.id;
      const th=el('span','mt-thumb');if(it.image){const im=el('img');im.alt='';im.decoding='async';im.loading='lazy';im.src=it.image;th.append(im)}
      const nm=el('span','mt-dish-name',it.name);
      const v=el('span','mt-dish-value',it.value===null?s.labels.noData:M().format(s,it.value,lang()));
      if(it.value===null)b.classList.add('is-empty');
      b.append(th,nm,v);b.setAttribute('aria-label',dishLabel(it));
      refs.strip.append(b);
    });
  }
  function paintFilters(){
    const s=settings,c=M().counts(s);
    refs.filters.replaceChildren();
    const mk=(key,label,n)=>{const b=el('button','mt-filter');b.type='button';b.dataset.mtFilter=key;
      b.append(el('span','mt-filter-label',label),el('span','mt-filter-count',String(n)));
      b.setAttribute('aria-label',`${label} (${n})`);b.disabled=n===0;return b};
    refs.filters.append(mk('all',s.labels.all,s.items.length),...s.bands.map((b,i)=>mk(String(i),b.label,c[i])));
  }
  /* qué se ve según el filtro, y quién lleva el foco de la tira */
  function paintVisibility(){
    const ids=new Set(visible().map(i=>i.id));
    refs.strip.querySelectorAll('.mt-dish').forEach(b=>{
      b.hidden=!ids.has(b.dataset.mtDish);
      const on=b.dataset.mtDish===active;
      b.setAttribute('aria-checked',on?'true':'false');b.classList.toggle('is-active',on);
      b.tabIndex=on?0:-1;
    });
    if(!ids.has(active)){const first=refs.strip.querySelector('.mt-dish:not([hidden])');if(first)first.tabIndex=0}
    refs.filters.querySelectorAll('.mt-filter').forEach(b=>{const on=b.dataset.mtFilter===String(filterBy);b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('is-active',on)});
    refs.empty.hidden=ids.size>0;
    const many=ids.size>1;refs.prev.disabled=refs.next.disabled=!many;
  }
  /* la ficha, el tramo, el aviso de demo y el meter accesible: al instante */
  function paintActive(){
    const s=settings,it=item(active),X=M();
    section.classList.toggle('is-empty',!it||it.value===null);
    if(!it){refs.card.hidden=true;return}
    refs.card.hidden=false;refs.card.dataset.mtDish=it.id;
    if(refs.img.getAttribute('src')!==it.image){refs.img.removeAttribute('src');if(it.image)refs.img.src=it.image}
    refs.img.parentNode.hidden=!it.image;
    refs.name.textContent=it.name;refs.meta.textContent=it.meta;refs.meta.hidden=!it.meta;
    refs.short.textContent=it.short;refs.short.hidden=!it.short;
    refs.price.textContent=it.price;refs.price.hidden=!it.price;
    refs.open.hidden=!window.RestaurantProductDetail?.open&&!window.RestaurantProgressiveRuntime;
    refs.open.setAttribute('aria-label',`${s.labels.open}: ${it.name}`);
    const bi=X.bandOf(s,it.value);
    refs.band.textContent=bi<0?'':s.bands[bi].label;refs.band.hidden=bi<0;
    refs.demo.textContent=s.labels.demo;refs.demo.hidden=!it.demo;
    refs.arcs.querySelectorAll('.mt-arc').forEach(p=>p.classList.toggle('is-on',Number(p.dataset.mtBand)===bi));
    refs.unit.textContent=it.value===null?'':(s.attribute.unit||`${s.labels.of} ${X.format(s,s.scale.max,lang())}`);
    refs.gauge.setAttribute('aria-valuetext',`${it.name}: ${valueText(it)}`);
    if(it.value===null)refs.gauge.removeAttribute('aria-valuenow');else refs.gauge.setAttribute('aria-valuenow',String(it.value));
    paintVisibility();
  }

  /* ------------------------------------------------------------------ la aguja y la cifra */
  /* la cifra es la lectura de la aguja; al llegar, el valor exacto del plato */
  function paintNeedle(){
    const s=settings,it=item(active),X=M();
    refs.hand.setAttribute('transform',`rotate(${needle.a.toFixed(3)} ${CX} ${CY})`);
    if(!it||it.value===null){refs.num.textContent=s.labels.noData;return}
    const settled=needle.a===needle.target;
    const v=settled?it.value:Math.min(s.scale.max,Math.max(s.scale.min,X.valueAt(s,needle.a)));
    refs.num.textContent=X.format(s,settled?v:Math.round(v/s.scale.step)*s.scale.step,lang());
  }
  function aim(){
    const it=item(active);
    needle.target=M().angle(settings,it?.value??null);
    if(reduced.matches){needle.a=needle.target;needle.v=0;cancelAnimationFrame(raf);raf=0;section.classList.remove('is-moving');paintNeedle();return}
    /* hasta que el dial entra en pantalla la aguja espera en el mínimo */
    if(!needle.armed){paintNeedle();return}
    if(!raf){lastT=0;raf=requestAnimationFrame(tick)}
    section.classList.add('is-moving');
  }
  function tick(t){
    const dt=lastT?(t-lastT)/1000:1/60;lastT=t;
    const n=M().spring(needle.a,needle.v,needle.target,M().NEEDLE,dt);
    needle.a=n.x;needle.v=n.v;
    paintNeedle();
    if(n.done||reduced.matches){needle.a=needle.target;needle.v=0;raf=0;lastT=0;section?.classList.remove('is-moving');paintNeedle();return}
    raf=requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ acciones */
  function select(id,{announce=false,focus=false}={}){
    if(!mounted||!item(id))return false;
    active=id;
    paintActive();aim();
    if(focus)refs.strip.querySelector(`.mt-dish[data-mt-dish="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
    reveal(id);
    if(announce){const it=item(id);refs.live.textContent=dishLabel(it)}
    return true;
  }
  /* la tira se desplaza sola hasta el plato activo, sin mover la página */
  function reveal(id){
    const b=refs.strip.querySelector(`.mt-dish[data-mt-dish="${CSS.escape(id)}"]`);if(!b||b.hidden)return;
    const s=refs.strip,l=b.offsetLeft-s.offsetLeft,r=l+b.offsetWidth;
    if(l<s.scrollLeft||r>s.scrollLeft+s.clientWidth)s.scrollTo({left:l-(s.clientWidth-b.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'});
  }
  function stepBy(d,focus){
    const list=visible();if(!list.length)return;
    const i=list.findIndex(x=>x.id===active);
    const n=list[((i<0?0:i+d)%list.length+list.length)%list.length];
    select(n.id,{announce:true,focus});
  }
  function setFilter(f){
    if(!mounted)return false;
    const key=f==='all'||f===undefined||f===null||f===''?'all':String(Number(f));
    if(key!=='all'&&!settings.bands[Number(key)])return false;
    filterBy=key;
    const list=visible(),next=M().keepActive(list,active);
    if(next&&next!==active){active=next;paintActive();aim();reveal(next)}else paintActive();
    const label=key==='all'?settings.labels.all:settings.bands[Number(key)].label;
    refs.live.textContent=list.length?`${label}: ${list.length} · ${dishLabel(item(active))}`:`${label}: ${settings.labels.empty}`;
    return true;
  }
  function onStripKey(e){
    const k=e.key;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(k))return;
    e.preventDefault();
    const list=visible();if(!list.length)return;
    if(k==='Home')return select(list[0].id,{announce:true,focus:true});
    if(k==='End')return select(list[list.length-1].id,{announce:true,focus:true});
    stepBy(k==='ArrowLeft'||k==='ArrowUp'?-1:1,true);
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#meter'))unmount();return}
      const sig=JSON.stringify([next,lang()]);
      if(mounted&&sig===signature)return;
      settings=next;signature=sig;
      const fresh=!mounted;
      if(fresh)build();
      paintTexts();
      const shape=JSON.stringify([next.items,next.bands,next.scale,next.attribute,next.labels,next.dial,lang()]);
      if(shape!==structure){structure=shape;paintDial();paintStrip();paintFilters()}
      if(filterBy!=='all'&&!next.bands[Number(filterBy)])filterBy='all';
      if(fresh||!item(active))active=M().firstActive(next);
      const kept=M().keepActive(visible(),active);
      if(kept)active=kept;
      paintActive();
      if(fresh){needle.target=M().angle(next,item(active)?.value??null);paintNeedle();
        /* la aguja sube cuando el medidor entra en pantalla (como en la referencia) */
        const go=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){go.disconnect();if(mounted){needle.armed=true;aim()}}},{threshold:.35});
        go.observe(refs.gauge);
        if(reduced.matches){needle.a=needle.target;paintNeedle()}
      }else aim();
    }).catch(err=>{console.error('[meter]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  reduced.addEventListener?.('change',()=>{if(mounted&&reduced.matches){needle.a=needle.target;needle.v=0;paintNeedle()}});

  window.RestaurantMeter=Object.freeze({
    refresh,
    select:id=>select(id,{announce:true}),
    filter:f=>setFilter(f),
    /* lleva la vista al medidor y activa ese plato (para el Studio) */
    spot(id){
      if(!mounted)return false;
      if(filterBy!=='all'&&!visible().some(i=>i.id===id))setFilter('all');
      section.scrollIntoView({behavior:'instant',block:'start'});
      return select(id,{announce:true,focus:true});
    },
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const it=item(active),X=M();
      return {mounted:true,active,filter:filterBy,
        visible:visible().map(i=>i.id),counts:X.counts(settings),
        needle:{angle:needle.a,target:needle.target},moving:!!raf,
        figure:refs.num.textContent,unit:refs.unit.textContent,band:refs.band.hidden?'':refs.band.textContent,
        demo:!refs.demo.hidden,empty:section.classList.contains('is-empty'),
        card:{id:refs.card.dataset.mtDish||'',name:refs.name.textContent,price:refs.price.hidden?'':refs.price.textContent,image:refs.img.getAttribute('src')||''},
        aria:{now:refs.gauge.getAttribute('aria-valuenow'),text:refs.gauge.getAttribute('aria-valuetext'),min:refs.gauge.getAttribute('aria-valuemin'),max:refs.gauge.getAttribute('aria-valuemax')},
        reduced:reduced.matches,coarse:coarse.matches,inView:section.classList.contains('is-in'),
        attribute:settings.attribute,scale:settings.scale,bands:settings.bands,title:settings.title,
        items:settings.items.map(i=>({id:i.id,name:i.name,price:i.price,value:i.value,demo:i.demo})),
        expected:it?{value:it.value,angle:X.angle(settings,it.value),figure:X.format(settings,it.value,lang())}:null};
    }
  });
  refresh();
})();
