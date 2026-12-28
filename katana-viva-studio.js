/* Katana Viva (28/12/2026) · pestaña del Studio. Guarda de forma aditiva `modules.katana` = {enabled, surface, skin, local,
   intensity, armas, personaje, sonido, firma, golpes, calm} con RestaurantStudioConfig.set (deshacer y autoguardado incluidos).
   La vista previa usa el proyecto abierto. Debajo se dice qué foto es del local, qué pone la plataforma y qué falta.
   DORMIDO: solo se descarga con el Studio abierto y katana-status encendido (KATANA_TEST=1, nunca en Producción). Ver docs/KATANA-VIVA.md */
(function(){
  'use strict';
  const V=window.KatanaViva;if(!V||window.RestaurantKatanaStudio)return;
  const C=()=>window.RestaurantStudioConfig,el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  let nav=null,btn=null,panel=null,frame=null,view='mobile',timer=0;
  const css=`
  #studio .kvs{font:15px/1.45 system-ui;color:#17140f}#studio .kvs h4{font:600 17px/1.2 system-ui;margin:26px 0 8px}#studio .kvs p{margin:0 0 10px;max-width:62ch}
  #studio .kvs .kvs-note{padding:10px 12px;background:#f1ebe0}
  #studio .kvs .kvs-row{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:0 0 12px}
  #studio .kvs label{display:flex;flex-direction:row;gap:8px;align-items:center;width:auto;min-height:44px;margin:0;font:15px/1.3 system-ui;letter-spacing:0;text-transform:none;color:inherit}
  #studio .kvs label.kvs-f{flex-direction:column;align-items:stretch;gap:4px;flex:1 1 210px;min-width:0;min-height:0}
  #studio .kvs input[type=checkbox]{width:22px;height:22px;margin:0;flex:none}
  #studio .kvs input[type=text],#studio .kvs select{font:15px system-ui;min-height:44px;width:100%;min-width:0;margin:0;padding:0 10px;border:1px solid #17140f;border-radius:0;background:#fff;color:inherit;box-sizing:border-box}
  #studio .kvs .kvs-btn{font:600 15px/1.2 system-ui;min-height:44px;padding:0 14px;border:1px solid #17140f;border-radius:0;background:transparent;color:#17140f;cursor:pointer}
  #studio .kvs .kvs-btn[aria-pressed=true]{background:#17140f;color:#fff}
  #studio .kvs .kvs-skins{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #studio .kvs .kvs-skin{display:block;text-align:left;padding:0;border:1px solid #17140f;border-radius:0;background:#fff;color:inherit;font:15px/1.4 system-ui;cursor:pointer}
  #studio .kvs .kvs-skin img{display:block;width:100%;aspect-ratio:16/8;object-fit:cover;object-position:78% 40%}#studio .kvs .kvs-skin span{display:block;padding:10px 12px}#studio .kvs .kvs-skin b{display:block;font-weight:600}
  #studio .kvs .kvs-skin[aria-pressed=true]{outline:3px solid #17140f;outline-offset:2px}
  #studio .kvs .kvs-stage{position:relative;overflow:hidden;background:#0e0b08;margin:0 auto 14px}#studio .kvs .kvs-stage iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0}
  #studio .kvs ul{margin:0;padding:0;list-style:none}#studio .kvs .kvs-notes li{padding:8px 0 8px 26px;border-top:1px solid rgba(23,20,15,.2);position:relative;max-width:62ch}
  #studio .kvs .kvs-notes li::before{content:"✓";position:absolute;left:2px;font-weight:700}#studio .kvs .kvs-notes li[data-ok="0"]::before{content:"!"}#studio .kvs .kvs-notes li[data-ok="0"]{font-weight:600}
  @media (max-width:560px){#studio .kvs .kvs-skins{grid-template-columns:1fr}}`;
  const raw=()=>C()?.get('modules.katana')||{},state=()=>V.settings(raw()),project=()=>C()?.previewSnapshot?.()||C()?.snapshot?.()||{};
  const save=patch=>{C()?.set('modules.katana',{...raw(),...patch});render();clearTimeout(timer);timer=setTimeout(preview,300)};
  const check=(k,label,on,fn)=>{const l=el('label'),i=el('input');i.type='checkbox';i.checked=on;i.dataset.kvs=k;i.addEventListener('change',()=>fn(i.checked));l.append(i,label);return l};
  const select=(k,label,opts,value,fn)=>{const l=el('label','kvs-f',label),s=el('select');opts.forEach(([v,t])=>s.append(new Option(t,v)));s.value=value;s.dataset.kvs=k;s.addEventListener('change',()=>fn(s.value));l.append(s);return l};
  const row=(...n)=>{const r=el('div','kvs-row');r.append(...n);return r};
  function notes(M,s){
    const out=[],r=M.report,list=(t,a,ok=0)=>{if(a.length)out.push([ok,t+' '+a.join(', ')+'.'])};
    if(s.surface!=='carta'){
      if(!M.firma)out.push([0,'Tu carta está vacía: la portada enseña solo tu nombre y los botones.']);
      else{
        out.push([M.firma.image?1:0,`Plato firma: ${M.firma.name}${r.auto?' (elegido por la plataforma; puedes cambiarlo)':''}. ${!M.firma.image?'No tiene foto y no hay una fiable en la biblioteca: la portada termina en el nombre y el precio.':M.firma.kind==='local'?'Foto tuya.':'Foto orientativa de la biblioteca, y así se dice en la web.'}`]);
        out.push([1,r.cuts.length?'Se corta lo que tu plato lleva escrito: '+r.cuts.map(c=>({salmon:'salmón',chashu:'cerdo',cebolleta:'cebolleta'})[c]).join(' y ')+'.':'Tu plato firma no lleva escrito ningún ingrediente que sepamos cortar (salmón, cerdo o cebolleta): el corte es solo de luz.']);
      }
      if(C()?.get('modules.heroPortada.hero'))out.push([0,'También tienes elegido un Hero de portada. Mientras esta portada esté puesta, se ve esta; el otro no se borra.']);
    }
    if(s.surface!=='hero'){
      if(C()?.get('modules.cartaPop.enabled')===true)out.push([0,'También tienes puesta la Carta Viva. Mientras esta carta esté puesta, se ve esta; la otra no se borra.']);
      list('Con foto orientativa, y así se dice:',[...new Set([...r.missing,...r.library])],1);list('Sin foto fiable; se enseñan solo con texto:',r.onlyText);
      list('Sin alérgenos escritos; la carta manda preguntar en sala:',r.noAllergens);list('Sin precio; se lee «Consultar»:',r.noPrice);
    }
    if(s.personaje&&!M.person)out.push([1,'Sin armas no sale el maestro: en su foto hay una katana envainada. Se ve la barra vacía.']);
    return out;
  }
  function render(){
    if(!panel)return;
    const s=state(),M=V.model(project(),s),box=panel.querySelector('.kvs-form'),act=document.activeElement?.dataset?.kvs,neon=s.skin==='ninja';box.replaceChildren();
    box.append(row(check('enabled','Usar Katana Viva en mi web',s.enabled,v=>save({enabled:v}))),
      row(select('surface','Dónde se ve',[['ambas','En la portada y en la carta'],['hero','Solo en la portada'],['carta','Solo en la carta']],s.surface,v=>save({surface:v})),select('local','Tipo de local',Object.entries(V.LOCALS).map(([k,x])=>[k,x.name]),s.local,v=>save({local:v}))));
    box.append(el('h4','','Aspecto'));const sk=el('div','kvs-skins');
    for(const [id,k] of Object.entries(V.SKINS)){const b=el('button','kvs-skin');b.type='button';b.dataset.kvs='skin-'+id;b.setAttribute('aria-pressed',s.skin===id?'true':'false');const i=el('img');i.src=k.person;i.alt='';const t=el('span');t.append(el('b','',k.name),k.text);b.append(i,t);b.addEventListener('click',()=>save({skin:id}));sk.append(b)}
    box.append(sk,el('h4','','Tu plato firma'),row(select('firma','Plato en el que termina la portada',[['','Que lo elija la plataforma'],...M.flat.map(d=>[d.id,d.name])],s.firma,v=>save({firma:v}))));
    const beats=row();['Primer golpe','Segundo golpe','Tercer golpe'].forEach((t,i)=>{const l=el('label','kvs-f',t),n=el('input');n.type='text';n.maxLength=28;n.value=s.golpes[i];n.placeholder=V.model(project(),{...s,golpes:[]}).beats[i];n.dataset.kvs='golpe-'+i;n.addEventListener('change',()=>{const g=[...s.golpes];g[i]=n.value.trim();save({golpes:g})});l.append(n);beats.append(l)});
    box.append(el('p','','Tres palabras acompañan al corte. Si las cambias, escribe solo lo que haces de verdad en tu cocina.'),beats);
    box.append(el('h4','','Efectos'),row(select('armas','Armas',Object.entries(V.WEAPONS).filter(([k])=>neon||k!=='completo').map(([k,x])=>[k,x.name]),s.armas,v=>save({armas:v})),select('intensity','Intensidad',[['0','Sutil'],['1','Media'],...(neon?[['2','Alta']]:[])],String(s.intensity),v=>save({intensity:+v}))),
      row(check('personaje','Enseñar a la persona de la barra',s.personaje,v=>save({personaje:v})),check('sonido','Ofrecer sonido (el cliente lo enciende)',s.sonido,v=>save({sonido:v})),check('calm','Modo tranquilo, sin movimiento',s.calm,v=>save({calm:v}))));
    const ul=el('ul','kvs-notes');for(const [ok,t] of notes(M,s)){const li=el('li','',t);li.dataset.ok=ok?'1':'0';ul.append(li)}box.append(el('h4','','Lo que verá tu cliente'),ul);
    if(act)panel.querySelector(`[data-kvs="${CSS.escape(act)}"]`)?.focus({preventScroll:true});
  }
  function size(){const st=panel.querySelector('.kvs-stage'),W=Math.max(240,st.parentElement.clientWidth),[fw,fh]=view==='mobile'?[390,780]:[1280,800],k=view==='mobile'?Math.min(1,W/fw,620/fh):W/fw;
    Object.assign(st.style,{width:Math.round(fw*k)+'px',height:Math.round(fh*k)+'px'});Object.assign(frame.style,{width:fw+'px',height:fh+'px',transform:`scale(${k.toFixed(4)})`})}
  function preview(){if(!panel||panel.hidden)return;const w=frame.contentWindow;if(frame.src&&w?.katanaRedraw)w.katanaRedraw();else if(!frame.src)frame.src='katana-viva.html';size()}
  function show(){nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('#studio .studio-panel').forEach(p=>{p.hidden=p!==panel});render();preview();const sc=document.querySelector('#studio-scroll');if(sc)sc.scrollTop=0}
  function install(){
    nav=document.querySelector('#studio .studio-nav');const scroll=document.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;
    document.head.append(Object.assign(el('style'),{id:'katana-studio-styles',textContent:css}));
    panel=el('section','studio-panel kvs');panel.dataset.panel='katana';panel.hidden=true;
    const intro=el('div','panel-intro');intro.append(el('h3','','Katana Viva'),el('p','','Para sushi, ramen y cocina asiática de fusión. Un corte limpio separa los ingredientes y aparece tu plato, en la portada y en cada línea de la carta.'));
    const tools=el('div','kvs-row');for(const [id,t] of [['mobile','Móvil'],['desktop','Escritorio']]){const b=el('button','kvs-btn',t);b.type='button';b.dataset.kvsView=id;b.setAttribute('aria-pressed',id===view?'true':'false');b.addEventListener('click',()=>{view=id;tools.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));size()});tools.append(b)}
    const stage=el('div','kvs-stage');frame=el('iframe');frame.title='Vista previa de Katana Viva';stage.append(frame);
    panel.append(intro,el('p','kvs-note','En ensayo: solo se ve en esta Preview. En Producción tu web sigue como siempre aunque esté marcada.'),tools,stage,el('div','kvs-form'));
    scroll.append(panel);btn=el('button','','Katana Viva');btn.type='button';btn.dataset.panel='katana';nav.append(btn);btn.addEventListener('click',show);
    addEventListener('resize',()=>{if(!panel.hidden)size()});document.documentElement.dataset.katanaStudio='ready';return true;
  }
  window.RestaurantKatanaStudio=Object.freeze({show,render,get frame(){return frame}});
  if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}
})();
