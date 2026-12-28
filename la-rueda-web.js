/* F5 · La rueda de los años (28/12/2026, lote F) · la une a Recuerdos (Class 23) y al Studio. No guarda recuerdos propios: son los mismos.
   Una casilla en Recuerdos escribe modules.memories.extra='years-wheel'; al quitarla vuelve la presentación de antes.
   Solo la descarga class4-runtime-guard.js con el servidor encendido. DORMIDA. Ver docs/LA-RUEDA-DE-LOS-ANOS.md */
(function(root){
  'use strict';
  if(root.RestaurantRuedaWeb)return;
  const doc=root.document,ID='years-wheel',cfg=k=>root.RestaurantStudioConfig?.get?.(k),got={};
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const words=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.add({'La rueda de los años':'Through the years','Estos mismos recuerdos, ordenados por año alrededor de un dial. Si la quitas, vuelve la presentación elegida arriba.':'These same memories, sorted by year around a dial. Turn it off and the layout chosen above comes back.',
    'El año sale de la fecha que escribas en cada recuerdo. Los que no lo digan claro van a «Sin año»: ahora son {n} de {m}.':'The year comes from the date you write on each memory. Those that do not say it clearly go under “Undated”: right now, {n} of {m}.','Pon solo fotos tuyas o con permiso de quien las hizo y de quien sale.':'Only use photos that are yours, or that you may use, with the consent of the people in them.','La Cuerda de la Casa está puesta y manda. Quítala para ver la rueda.':'The House Line is on and takes priority. Turn it off to see the wheel.'}));
  const files=()=>Promise.all([css('la-rueda.css'),words(),js('la-rueda-anos.js',()=>root.RestaurantRuedaAnos)]).then(()=>js('la-rueda.js',()=>root.RestaurantRueda));
  async function wheel(){
    const E=root.RestaurantMemoriesEngine;if(!E?.addRenderer)return;await files();
    if(E.addRenderer(ID,(list,k)=>{const r=root.RestaurantRueda.render(list.map(i=>{const m=k.usable(i),first=m[0];return {id:i.id,title:i.title,date:i.date,meta:k.metaLine(i)||String(i.author||'').trim(),text:i.text,src:k.urlOf(first),kind:first?.kind,poster:k.urlOf(m.find(x=>x.kind!=='video')),more:m.length,item:i}}),{open:(it,b)=>k.openStory(it.item,b)});k.track(()=>r.destroy());return r.node}))await E.refresh();
  }
  const on=()=>cfg('modules.memories.extra')===ID;
  async function box(){
    const at=doc.querySelector('.mem-preset-box');if(!at||at.dataset.raBox)return;at.dataset.raBox='1';
    try{await Promise.all([words(),js('la-rueda-anos.js',()=>root.RestaurantRuedaAnos)])}catch{delete at.dataset.raBox;return}if(!at.isConnected||at.querySelector('[data-ra-toggle]'))return;
    const I=root.RestaurantIdiomas,mk=(t,c)=>{const n=doc.createElement(t);if(c)n.className=c;return n},w=mk('label','mem-field mem-check'),i=mk('input'),s=mk('span'),n=mk('p','mem-preset-note'),y=mk('p','mem-preset-note'),p=mk('p','mem-preset-note'),c=mk('p','mem-preset-note');
    w.dataset.raToggle='1';y.dataset.raSin='1';c.dataset.raCuerda='1';i.type='checkbox';w.append(i,s);
    const say=()=>{const list=(cfg('modules.memories.items')||[]).filter(x=>x&&x.enabled!==false),none=list.filter(x=>root.RestaurantRuedaAnos.yearOf(x.date)==null).length;i.checked=on();s.textContent=I.t('La rueda de los años');n.textContent=I.t('Estos mismos recuerdos, ordenados por año alrededor de un dial. Si la quitas, vuelve la presentación elegida arriba.');y.textContent=I.t('El año sale de la fecha que escribas en cada recuerdo. Los que no lo digan claro van a «Sin año»: ahora son {n} de {m}.',{n:none,m:list.length});p.textContent=I.t('Pon solo fotos tuyas o con permiso de quien las hizo y de quien sale.');c.textContent=I.t('La Cuerda de la Casa está puesta y manda. Quítala para ver la rueda.');y.hidden=p.hidden=!on();c.hidden=!(on()&&cfg('modules.memories.rope')===true)};
    say();const off=I.onChange(say2);function say2(){if(!w.isConnected){off();doc.removeEventListener('restaurant:config-applied',say2);return}say()}doc.addEventListener('restaurant:config-applied',say2);
    i.addEventListener('change',()=>{root.RestaurantStudioConfig.set('modules.memories.extra',i.checked?ID:'');if(i.checked)wheel().catch(()=>{});say()});at.append(w,n,c,y,p);
  }
  const mo=new root.MutationObserver(()=>box()),studio=()=>doc.querySelector('.studio')||doc.body;mo.observe(studio(),{childList:true,subtree:true});box();
  const check=()=>{if(on()&&cfg('modules.memories.enabled')===true&&!root.RestaurantMemoriesEngine?.presets().includes(ID))wheel().catch(()=>{})};
  doc.addEventListener('restaurant:config-applied',check);check();
  root.RestaurantRuedaWeb=Object.freeze({wheel});
})(window);
