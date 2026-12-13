/* CLASS 41 — RESERVAS · VISTA 3D (se carga sólo al pedirla)

   La MISMA geometría del plano (zonas y mesas) levantada en CSS 3D: el suelo se inclina,
   las mesas tienen volumen y sillas, y la cámara viaja hasta la mesa elegida. No hay
   librería ni modelo: si este archivo no carga, el plano 2D y la lista siguen igual.
   La vista es un complemento visual: la selección accesible está en el plano y la lista
   (aquí las mesas no entran en el orden de tabulación), pero un clic también elige.
   Movimiento reducido: la cámara salta, sin viaje.
*/
(() => {
  'use strict';
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const WORLD=1000;

  function mount(host,{settings:s,statuses={},selected='',zone='all',phase='',reduced=false,onSelect=()=>{},labels={}}){
    const W=s.plan.width,H=s.plan.height,k=WORLD/W,PH=H*k;
    host.replaceChildren();
    const scene=el('div','r3-scene'),world=el('div','r3-world'),cap=el('p','r3-cap');
    scene.setAttribute('aria-hidden','true');cap.setAttribute('aria-live','polite');
    world.style.width=`${WORLD}px`;world.style.height=`${PH}px`;
    if(reduced)scene.classList.add('is-reduced');
    s.plan.zones.forEach(z=>{
      const d=el('div',`r3-zone is-${z.kind}${z.bookable?'':' is-off'}${z.shape==='round'?' is-round':''}`);d.dataset.r3Zone=z.id;
      Object.assign(d.style,{left:`${z.x*k}px`,top:`${z.y*k}px`,width:`${z.w*k}px`,height:`${z.h*k}px`});
      d.append(el('span','r3-zname',z.name));
      if(z.kind!=='terraza')['n','s','e','w'].forEach(side=>d.append(el('i',`r3-wall is-${side}`)));
      world.append(d);
    });
    s.plan.features.forEach(f=>{if(!f.w||!f.h)return;
      const d=el('div',`r3-feat is-${f.type}`);Object.assign(d.style,{left:`${f.x*k}px`,top:`${f.y*k}px`,width:`${f.w*k}px`,height:`${f.h*k}px`});
      if(f.label)d.append(el('span','',f.label));world.append(d)});
    const nodes=new Map();
    s.tables.forEach(t=>{
      const b=el('button',`r3-table is-${t.shape}`);b.type='button';b.tabIndex=-1;b.dataset.r3Table=t.id;
      Object.assign(b.style,{left:`${t.x*k}px`,top:`${t.y*k}px`,width:`${t.w*k}px`,height:`${t.h*k}px`});
      if(t.rot)b.style.setProperty('--r3-rot',`${t.rot}deg`);
      const M=window.RestaurantReservationsModel,kind=s.plan.zones.find(z=>z.id===t.zone)?.kind||'';
      b.append(el('span','r3-shadow'));
      (M?.chairs?M.chairs(t,kind):[]).forEach(p=>{const c=el('i','r3-chair');c.style.left=`${p.x}%`;c.style.top=`${p.y}%`;b.append(c)});
      b.append(Object.assign(el('span','r3-top'),{textContent:M?.short?M.short(t):t.name}));
      b.addEventListener('click',()=>onSelect(t.id));
      world.append(b);nodes.set(t.id,b);
    });
    scene.append(world);host.append(scene,cap);

    let state={statuses,selected,zone,phase},fit=1;
    function camera(){
      const r=host.getBoundingClientRect();fit=Math.min(r.width/(WORLD*1.08),(r.height||r.width*.62)/(PH*1.25))||1;
      /* la zona filtrada manda: una mesa fuera de ella no se encuadra ni se rotula */
      const z=s.plan.zones.find(x=>x.id===state.zone);
      const t=s.tables.find(x=>x.id===state.selected&&(!z||x.zone===z.id));
      let fx=WORLD/2,fy=PH/2,zoom=fit,spin=-18;
      if(t){fx=(t.x+t.w/2)*k;fy=(t.y+t.h/2)*k;zoom=fit*2.1;spin=-28}
      else if(z){fx=(z.x+z.w/2)*k;fy=(z.y+z.h/2)*k;zoom=Math.min(fit*WORLD/(z.w*k*1.1),fit*2)}
      world.style.setProperty('--fx',`${fx}px`);world.style.setProperty('--fy',`${fy}px`);
      world.style.setProperty('--zoom',zoom.toFixed(4));world.style.setProperty('--spin',`${spin}deg`);
      cap.textContent=t?`${t.name} · ${(s.plan.zones.find(x=>x.id===t.zone)||{}).name||''}`:'';
    }
    function update(next){
      state={...state,...next};
      nodes.forEach((b,id)=>{
        const st=state.statuses[id]||'free';
        b.className=`r3-table is-${s.tables.find(t=>t.id===id).shape} is-${st}`+(id===state.selected?' is-sel':'')+(id===state.selected&&state.phase==='holding'?' is-held':'')+
          (id===state.selected&&(state.phase==='confirmed'||state.phase==='requested')?' is-done':'')+
          (state.zone!=='all'&&s.tables.find(t=>t.id===id).zone!==state.zone?' is-dim':'');
      });
      camera();
    }
    const ro=new ResizeObserver(camera);ro.observe(host);
    update({});
    return {
      update,
      focusZone:zone=>update({zone}),
      selected:()=>[...nodes].find(([,b])=>b.classList.contains('is-sel'))?.[0]||'',
      destroy(){ro.disconnect();host.replaceChildren()}
    };
  }
  window.RestaurantReservations3D=Object.freeze({mount});
})();
