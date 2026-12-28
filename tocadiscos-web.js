/* F6 · El tocadiscos de las noches (28/12/2026, lote F) · lo une a Recuerdos (Class 23) y al Studio. No guarda noches propias: son los mismos recuerdos.
   La casilla escribe modules.memories.extra='night-vinyl'; en cada recuerdo, «Qué suena» escribe `sound`.
   Solo lo descarga class4-runtime-guard.js con el servidor encendido. DORMIDO. Ver docs/EL-TOCADISCOS.md */
(function(root){
  'use strict';
  if(root.RestaurantTocadiscosWeb)return;
  const doc=root.document,ID='night-vinyl',cfg=k=>root.RestaurantStudioConfig?.get?.(k),got={},HOUSE=['sobremesa','terraza','barra'];
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const words=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.add({'El tocadiscos de las noches':'Nights on vinyl','Cada recuerdo es un disco con su portada. Si lo quitas, vuelve la presentación elegida arriba.':'Each memory is a record with its sleeve. Turn it off and the layout chosen above comes back.',
    'Siempre empieza en silencio: suena solo si quien mira pulsa «Poner el disco». Elige qué suena dentro de cada recuerdo. Ahora tienen sonido {n} de {m}.':'It always starts silent: it only plays when the visitor presses “Play the record”. Choose the sound inside each memory. Right now {n} of {m} have sound.',
    'Si usas el sonido de tu vídeo, tiene que ser tuyo o con licencia para tu web. Una canción conocida de fondo necesita permiso.':'If you use the sound of your video, it must be yours or licensed for your website. A well-known song in the background needs permission.','La Cuerda de la Casa está puesta y manda. Quítala para ver el tocadiscos.':'The House Line is on and takes priority. Turn it off to see the record player.',
    'Qué suena en el tocadiscos':'What the record plays','Nada, en silencio':'Nothing, silent','El sonido de su vídeo':'The sound of its video','Música de la casa · Sobremesa':'House music · After dinner','Música de la casa · Terraza':'House music · Terrace','Música de la casa · Barra llena':'House music · Full bar'}));
  const files=()=>Promise.all([css('tocadiscos.css'),words()]).then(()=>js('tocadiscos.js',()=>root.RestaurantTocadiscos));
  const video=i=>(i.media||[]).some(m=>m?.kind==='video');
  /* el sonido de un recuerdo: solo si lo eligió el local y existe */
  const soundOf=(i,k)=>{if(HOUSE.includes(i.sound))return {track:i.sound};if(i.sound==='video'){const v=k.usable(i).find(m=>m.kind==='video');if(v)return {video:k.urlOf(v)}}return null};
  async function deck(){
    const E=root.RestaurantMemoriesEngine;if(!E?.addRenderer)return;await files();
    if(E.addRenderer(ID,(list,k)=>{const r=root.RestaurantTocadiscos.render(list.map(i=>{const m=k.usable(i),first=m[0];return {id:i.id,title:i.title,meta:k.metaLine(i)||String(i.author||'').trim(),text:i.text,src:k.urlOf(first),kind:first?.kind,poster:k.urlOf(m.find(x=>x.kind!=='video')),more:m.length,sound:soundOf(i,k),item:i}}),{open:(it,b)=>k.openStory(it.item,b)});k.track(()=>r.destroy());return r.node}))await E.refresh();
  }
  const on=()=>cfg('modules.memories.extra')===ID,t=(s,v)=>root.RestaurantIdiomas?.t(s,v)??s;
  /* «Qué suena», dentro de cada recuerdo del editor de Class 23 */
  const soundField=(item,path)=>[t('Qué suena en el tocadiscos'),path,{options:[['',t('Nada, en silencio')],...(video(item)||item.sound==='video'?[['video',t('El sonido de su vídeo')]]:[]),['sobremesa',t('Música de la casa · Sobremesa')],['terraza',t('Música de la casa · Terraza')],['barra',t('Música de la casa · Barra llena')]],value:item.sound||''}];
  async function box(){
    const at=doc.querySelector('.mem-preset-box');if(!at||at.dataset.tdBox)return;at.dataset.tdBox='1';
    try{await words()}catch{delete at.dataset.tdBox;return}if(!at.isConnected||at.querySelector('[data-td-toggle]'))return;
    const I=root.RestaurantIdiomas,mk=(q,c)=>{const n=doc.createElement(q);if(c)n.className=c;return n},w=mk('label','mem-field mem-check'),i=mk('input'),s=mk('span'),[n,c,y,p]=[0,0,0,0].map(()=>mk('p','mem-preset-note'));w.dataset.tdToggle='1';y.dataset.tdSuena='1';i.type='checkbox';w.append(i,s);
    const say=()=>{const list=(cfg('modules.memories.items')||[]).filter(x=>x&&x.enabled!==false);i.checked=on();s.textContent=t('El tocadiscos de las noches');n.textContent=t('Cada recuerdo es un disco con su portada. Si lo quitas, vuelve la presentación elegida arriba.');y.textContent=t('Siempre empieza en silencio: suena solo si quien mira pulsa «Poner el disco». Elige qué suena dentro de cada recuerdo. Ahora tienen sonido {n} de {m}.',{n:list.filter(x=>HOUSE.includes(x.sound)||x.sound==='video'&&video(x)).length,m:list.length});p.textContent=t('Si usas el sonido de tu vídeo, tiene que ser tuyo o con licencia para tu web. Una canción conocida de fondo necesita permiso.');c.textContent=t('La Cuerda de la Casa está puesta y manda. Quítala para ver el tocadiscos.');y.hidden=p.hidden=!on();c.hidden=!(on()&&cfg('modules.memories.rope')===true)};
    const again=()=>{if(!w.isConnected){off();doc.removeEventListener('restaurant:config-applied',again);return}say()},off=I.onChange(again);say();doc.addEventListener('restaurant:config-applied',again);
    i.addEventListener('change',()=>{root.RestaurantStudioConfig.set('modules.memories.extra',i.checked?ID:'');if(i.checked)deck().catch(()=>{});say()});at.append(w,n,c,y,p);
  }
  const mo=new root.MutationObserver(()=>box()),studio=()=>doc.querySelector('.studio')||doc.body;mo.observe(studio(),{childList:true,subtree:true});box();
  const check=()=>{if(on()&&cfg('modules.memories.enabled')===true&&!root.RestaurantMemoriesEngine?.presets().includes(ID))deck().catch(()=>{})};
  doc.addEventListener('restaurant:config-applied',check);check();
  root.RestaurantTocadiscosWeb=Object.freeze({deck,soundField});
  if(on())root.RestaurantMemoriesStudio?.refresh?.();/* el editor ya estaba abierto cuando ha llegado esto */
})(window);
