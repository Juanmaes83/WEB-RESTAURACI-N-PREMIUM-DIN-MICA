/* El pasillo de los recuerdos (28/12/2026) · lo une a Recuerdos (Class 23) y al Studio. No guarda recuerdos propios: son los mismos.
   La casilla escribe modules.memories.extra='memory-hall'; «Color de la pared» escribe hallWall y «Orden» escribe hallOrder.
   Solo lo descarga class4-runtime-guard.js con el servidor encendido. DORMIDO. Ver docs/PASILLO-DE-LOS-RECUERDOS.md */
(function(root){
  'use strict';
  if(root.RestaurantPasilloWeb)return;
  const doc=root.document,ID='memory-hall',cfg=k=>root.RestaurantStudioConfig?.get?.(k),got={};let live=null;
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const words=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.add({'El pasillo de los recuerdos':'Hall of memories','Estos mismos recuerdos, colgados en un pasillo con su lámpara. Si lo quitas, vuelve la presentación elegida arriba.':'These same memories, hung in a hall, each with its own lamp. Turn it off and the layout chosen above comes back.',
    'Color de la pared':'Wall colour','El de tu marca':'Your brand colour','Verde botella':'Bottle green','Vino':'Wine','Azul noche':'Midnight blue','Carbón':'Charcoal','Hueso':'Bone','Orden':'Order','Como están aquí':'As they are here','Por tema':'By theme','Por año':'By year',
    'Pon solo fotos tuyas o con permiso de quien las hizo y de quien sale. Las de redes se suben una a una: nada se copia solo.':'Only use photos that are yours, or that the photographer and the people in them have allowed. Social posts are added one by one: nothing is copied automatically.','La Cuerda de la Casa está puesta y manda. Quítala para ver el pasillo.':'The House Line is on and takes priority. Turn it off to see the hall.'}));
  const files=()=>Promise.all([css('pasillo.css'),words(),js('la-rueda-anos.js',()=>root.RestaurantRuedaAnos),js('pasillo-salas.js',()=>root.RestaurantPasilloSalas)]).then(()=>js('pasillo-recuerdos.js',()=>root.RestaurantPasillo));
  const PAREDES=[['marca','El de tu marca'],['verde','Verde botella'],['vino','Vino'],['azul','Azul noche'],['carbon','Carbón'],['hueso','Hueso']],ORDEN=[['casa','Como están aquí'],['tema','Por tema'],['anio','Por año']];
  const una=(l,v,d)=>l.some(x=>x[0]===v)?v:d,wall=()=>una(PAREDES,cfg('modules.memories.hallWall'),'verde'),order=()=>una(ORDEN,cfg('modules.memories.hallOrder'),'casa'),color=()=>wall()==='marca'?cfg('brand.accent')||'verde':wall();
  async function hall(){
    const E=root.RestaurantMemoriesEngine;if(!E?.addRenderer)return;await files();
    if(E.addRenderer(ID,(list,k)=>{const r=root.RestaurantPasillo.render(list.map(i=>{const m=k.usable(i),first=m[0];return {id:i.id,type:i.type,date:i.date,title:i.title,meta:k.metaLine(i)||String(i.author||'').trim(),text:i.text,src:k.urlOf(first),kind:first?.kind,poster:k.urlOf(m.find(x=>x.kind!=='video')),more:m.length,item:i}}),{open:(it,b)=>k.openStory(it.item,b),color:color(),por:order()});live={r,wall:color(),order:order()};k.track(()=>{if(live?.r===r)live=null;r.destroy()});return r.node}))await E.refresh();
  }
  const on=()=>cfg('modules.memories.extra')===ID,t=(s,v)=>root.RestaurantIdiomas?.t(s,v)??s;
  async function box(){
    const at=doc.querySelector('.mem-preset-box');if(!at||at.dataset.prBox)return;at.dataset.prBox='1';
    try{await words()}catch{delete at.dataset.prBox;return}if(!at.isConnected||at.querySelector('[data-pr-toggle]'))return;
    const I=root.RestaurantIdiomas,mk=(q,c)=>{const n=doc.createElement(q);if(c)n.className=c;return n},w=mk('label','mem-field mem-check'),i=mk('input'),s=mk('span'),[n,c,p]=[0,0,0].map(()=>mk('p','mem-preset-note'));w.dataset.prToggle='1';i.type='checkbox';w.append(i,s);
    const campo=(name,list,key,read)=>{const l=mk('label','mem-field'),b=mk('span'),x=mk('select');x.dataset.prCampo=key;l.append(b,x);x.addEventListener('change',()=>root.RestaurantStudioConfig.set('modules.memories.'+key,x.value));return {l,say(){b.textContent=t(name);const k=I.lang();if(x.dataset.k!==k){x.dataset.k=k;x.replaceChildren(...list.map(([v,q])=>new root.Option(t(q),v)))}x.value=read();l.hidden=!on();l.style.display=on()?'':'none'}}},A=campo('Color de la pared',PAREDES,'hallWall',wall),B=campo('Orden',ORDEN,'hallOrder',order);
    const say=()=>{i.checked=on();s.textContent=t('El pasillo de los recuerdos');n.textContent=t('Estos mismos recuerdos, colgados en un pasillo con su lámpara. Si lo quitas, vuelve la presentación elegida arriba.');p.textContent=t('Pon solo fotos tuyas o con permiso de quien las hizo y de quien sale. Las de redes se suben una a una: nada se copia solo.');c.textContent=t('La Cuerda de la Casa está puesta y manda. Quítala para ver el pasillo.');A.say();B.say();p.hidden=!on();c.hidden=!(on()&&cfg('modules.memories.rope')===true)};
    const again=()=>{if(!w.isConnected){off();doc.removeEventListener('restaurant:config-applied',again);return}say()},off=I.onChange(again);say();doc.addEventListener('restaurant:config-applied',again);
    i.addEventListener('change',()=>{root.RestaurantStudioConfig.set('modules.memories.extra',i.checked?ID:'');if(i.checked)hall().catch(()=>{});say()});at.append(w,n,c,A.l,B.l,p);
  }
  const mo=new root.MutationObserver(()=>box()),studio=()=>doc.querySelector('.studio')||doc.body;mo.observe(studio(),{childList:true,subtree:true});box();
  const check=()=>{if(!on()||cfg('modules.memories.enabled')!==true)return;if(!root.RestaurantMemoriesEngine?.presets().includes(ID))hall().catch(()=>{});else if(live){/* cambiar el color o el orden no vuelve a montar el pasillo */if(live.wall!==color())live.r.paint(live.wall=color());if(live.order!==order())live.r.order(live.order=order())}};
  doc.addEventListener('restaurant:config-applied',check);check();
  root.RestaurantPasilloWeb=Object.freeze({hall});
})(window);
