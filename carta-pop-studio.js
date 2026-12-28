/* Carta Viva (26/12/2026) · pestaña «Carta Viva» del Studio: pieles pop y premium sobre el mismo motor.
   Guarda en el proyecto, de forma aditiva, `modules.cartaPop` = {enabled, skin, intensity, noPhoto, accent, ono, calm, firma, featured, transforms, colors}
   con RestaurantStudioConfig.set (deshacer y autoguardado incluidos). Enseña la vista previa con la carta real y dice qué platos
   no tienen foto propia, alérgenos o precio. DORMIDO: solo se descarga con el Studio abierto y carta-pop-status encendido
   (CARTA_POP_TEST=1, nunca en Producción). Ver docs/CARTA-POP-ART-VIVA.md. */
(function(){
  'use strict';
  const CP=window.CartaPop;if(!CP||window.RestaurantCartaPopStudio)return;
  const C=()=>window.RestaurantStudioConfig;
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  let nav=null,btn=null,panel=null,frame=null,view='mobile',timer=0;
  const css=`
  #studio .cps{font:14px/1.45 system-ui;color:#17140f}#studio .cps h4{font:600 16px/1.2 system-ui;margin:22px 0 8px}
  #studio .cps .cps-note{padding:10px 12px;background:#f1ebe0;margin:0 0 14px}
  #studio .cps .cps-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:0 0 12px}
  #studio .cps label{display:flex;flex-direction:row;font:14px/1.3 system-ui;letter-spacing:0;text-transform:none;color:inherit;width:auto;gap:8px;align-items:center;min-height:40px;margin:0}#studio .cps input[type=checkbox]{width:20px;height:20px;flex:none;margin:0}
  #studio .cps select{font:14px system-ui;min-height:40px;max-width:100%;padding:0 8px;border:1px solid #17140f;background:#fff;color:inherit;width:auto}
  #studio .cps input[type=color]{width:44px;height:40px;padding:2px;border:1px solid #17140f;background:#fff}
  #studio .cps .cps-fam{margin:12px 0 8px}
  #studio .cps .cps-skins{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #studio .cps .cps-skin{font:14px/1.4 system-ui;text-align:left;padding:0;border:1px solid #17140f;background:#fff;color:inherit;cursor:pointer;display:grid;border-radius:0}
  #studio .cps .cps-skin[aria-pressed=true]{outline:3px solid #17140f;outline-offset:2px}
  #studio .cps .cps-sw{display:flex;height:34px}#studio .cps .cps-sw i{flex:1}#studio .cps .cps-skin span{padding:10px 12px}#studio .cps .cps-skin b{display:block;font-weight:600}
  #studio .cps .cps-cats{display:grid;gap:0;margin:0;padding:0;list-style:none}
  #studio .cps .cps-cat{display:grid;grid-template-columns:minmax(110px,1fr) auto auto auto;gap:8px 12px;align-items:center;padding:8px 0;border-top:1px solid rgba(23,20,15,.2)}
  #studio .cps .cps-cat small{display:block;font-size:13px;opacity:.75}
  #studio .cps .cps-btn{font:600 14px/1 system-ui;min-height:40px;padding:0 14px;border:1px solid #17140f;background:transparent;color:#17140f;cursor:pointer;border-radius:0}
  #studio .cps .cps-btn[aria-pressed=true]{background:#17140f;color:#fff}
  #studio .cps .cps-stage{position:relative;overflow:hidden;background:#17140f;margin:0 auto}#studio .cps .cps-stage iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#fff}
  #studio .cps .cps-report p{margin:0 0 6px}#studio .cps .cps-report strong{font-weight:600}
  #studio .cps[data-family=premium] .cps-cat{grid-template-columns:1fr auto}
  @media (max-width:560px){#studio .cps .cps-skins{grid-template-columns:1fr}#studio .cps .cps-cat{grid-template-columns:1fr auto}#studio .cps .cps-cat>:first-child{grid-column:1/-1}}`;
  const state=()=>CP.settings(C()?.get('modules.cartaPop'));
  /* lo que enseña el panel: si el proyecto cambia por otro lado (llega tarde, se deshace), se vuelve a pintar */
  let drawn='';
  const key=()=>JSON.stringify([C()?.get('modules.cartaPop'),C()?.get('projectId'),C()?.get('dishes')]);
  const save=patch=>{const {textOnly,...now}=state();C()?.set('modules.cartaPop',{...now,...patch});render();clearTimeout(timer);timer=setTimeout(preview,250)};
  const check=(key,label,on,fn)=>{const l=el('label'),i=el('input');i.type='checkbox';i.checked=on;i.dataset.cps=key;i.addEventListener('change',()=>fn(i.checked));l.append(i,label);return l};
  const select=(key,label,opts,value,fn)=>{const l=el('label'),s=el('select');s.dataset.cps=key;opts.forEach(([v,t])=>s.append(new Option(t,v)));s.value=value;s.addEventListener('change',()=>fn(s.value));if(typeof label==='string')l.append(label,s);else{s.setAttribute('aria-label',label.aria);l.append(s)}return l};
  function render(){
    if(!panel)return;
    drawn=key();
    const s=state(),prem=CP.SKINS[s.skin].family==='premium',M=CP.model(C()?.snapshot?.()||{},s),box=panel.querySelector('.cps-form'),act=document.activeElement?.dataset?.cps;
    box.replaceChildren();panel.dataset.family=CP.SKINS[s.skin].family;
    const r1=el('div','cps-row');r1.append(check('enabled','Usar esta carta en mi web',s.enabled,v=>save({enabled:v})));box.append(r1);
    box.append(el('h4','','Piel'));
    for(const [fam,title] of [['pop','Pop: color, trama y golpe'],['premium','Premium: luz, aire y tipografía']]){
    box.append(el('p','cps-fam',title));const sk=el('div','cps-skins');box.append(sk);
    for(const [id,k] of Object.entries(CP.SKINS).filter(([,k])=>k.family===fam)){const b=el('button','cps-skin');b.type='button';b.dataset.cps='skin-'+id;b.setAttribute('aria-pressed',s.skin===id?'true':'false');
      const sw=el('i','cps-sw');[...new Set(k.swatch||k.colors)].slice(0,5).forEach(c=>{const i=el('i');i.style.background=c;sw.append(i)});const t=el('span');t.append(el('b','',k.name),k.text);b.append(sw,t);b.addEventListener('click',()=>save({skin:id}));sk.append(b)}}
    box.append(el('h4','',prem?'Luz y movimiento':'Movimiento'));
    const r2=el('div','cps-row');
    r2.append(prem?select('intensity','Intensidad',[['0','Sutil'],['1','Media']],String(Math.min(1,s.intensity)),v=>save({intensity:+v})):select('intensity','Intensidad',[['0','Suave'],['1','Normal'],['2','Máxima']],String(s.intensity),v=>save({intensity:+v})));
    if(!prem)r2.append(check('ono','Onomatopeyas («¡Crac!»)',s.ono,v=>save({ono:v})));
    r2.append(check('calm','Modo calma, sin movimiento',s.calm,v=>save({calm:v})));
    box.append(r2,select('firma','Plato firma en la portada',[['','Ninguno'],...M.flat.map(d=>[d.id,d.name])],s.firma,v=>save({firma:v})),
      select('noPhoto','Platos sin foto propia',[['text','Solo texto'],['library','Foto orientativa de la biblioteca, marcada']],s.textOnly?'text':'library',v=>save({noPhoto:v})));
    if(prem){const l=el('label'),i=el('input');i.type='color';i.dataset.cps='accent';i.value=s.accent||CP.SKINS[s.skin].colors[0];i.addEventListener('change',()=>save({accent:i.value}));l.append('Tinta de acento',i);box.append(l)}
    box.append(el('h4','','Tus categorías'));
    const ul=el('ul','cps-cats');
    for(const c of M.cats){
      const li=el('li','cps-cat');li.dataset.cpsCat=c.id;const n=el('div','',c.name);n.append(el('small','',`${c.dishes.length} ${c.dishes.length===1?'plato':'platos'}`));
      const col=el('input');col.type='color';col.value=c.color;col.dataset.cps='color-'+c.id;col.setAttribute('aria-label',`Color de ${c.name}`);col.addEventListener('change',()=>save({colors:{...s.colors,[c.id]:col.value}}));
      if(prem){li.append(n)}else li.append(n,select('tf-'+c.id,{aria:`Transformación de ${c.name}`},[['','Según el plato'],...CP.TRANSFORMS.map(t=>[t.id,t.name])],s.transforms[c.id]||'',v=>{const t={...s.transforms};if(v)t[c.id]=v;else delete t[c.id];save({transforms:t})}),
        col);
      li.append(check('top-'+c.id,'Primero',s.featured.includes(c.id),v=>save({featured:v?[...s.featured,c.id]:s.featured.filter(x=>x!==c.id)})));
      ul.append(li);
    }
    box.append(ul);
    const reset=el('button','cps-btn','Volver a los colores de la piel');reset.type='button';reset.dataset.cps='reset';reset.hidden=prem?!s.accent:!Object.keys(s.colors).length;reset.addEventListener('click',()=>save(prem?{accent:''}:{colors:{}}));box.append(reset);
    /* lo que falta en la carta, dicho sin adornos */
    const rep=panel.querySelector('.cps-report'),r=M.report;rep.replaceChildren(el('h4','','Tu carta, plato a plato'));
    const line=(t,list)=>{const p=el('p');p.append(el('strong','',t));if(list?.length)p.append(' '+list.join(', ')+'.');rep.append(p)};
    line(`${r.own} de ${r.total} platos tienen foto propia.`);
    if(r.missing.length)line('Sin foto; se enseña una orientativa y la ficha lo dice:',r.missing);
    if(r.onlyText.length)line('Sin foto propia; se enseñan solo con texto:',r.onlyText);
    if(r.library.length)line('Con foto de la biblioteca de la plataforma, también marcada como orientativa:',r.library);
    if(r.noAllergens.length)line('Sin alérgenos escritos; la ficha manda preguntar en sala:',r.noAllergens);
    if(r.noPrice.length)line('Sin precio; se enseña «Consultar»:',r.noPrice);
    if(r.guessed)line('Tus platos no tienen categoría escrita: se han agrupado por la familia de su foto. Revísalo en Platos.');
    if(act)panel.querySelector(`[data-cps="${CSS.escape(act)}"]`)?.focus({preventScroll:true});
  }
  function size(){
    const st=panel.querySelector('.cps-stage'),W=Math.max(240,st.parentElement.clientWidth),[fw,fh]=view==='mobile'?[390,780]:[1280,800],k=view==='mobile'?Math.min(1,W/fw,620/fh):W/fw;
    Object.assign(st.style,{width:Math.round(fw*k)+'px',height:Math.round(fh*k)+'px'});Object.assign(frame.style,{width:fw+'px',height:fh+'px',transform:`scale(${k.toFixed(4)})`});
  }
  function preview(){
    if(!panel||panel.hidden)return;
    const w=frame.contentWindow;if(frame.src&&w?.cartaPopRedraw)w.cartaPopRedraw();else if(!frame.src)frame.src='carta-pop.html';
    size();
  }
  function show(){
    nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));
    document.querySelectorAll('#studio .studio-panel').forEach(p=>{p.hidden=p!==panel});
    render();preview();const sc=document.querySelector('#studio-scroll');if(sc)sc.scrollTop=0;
  }
  function install(){
    nav=document.querySelector('#studio .studio-nav');const scroll=document.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;
    document.head.append(Object.assign(el('style'),{id:'carta-pop-studio-styles',textContent:css}));
    panel=el('section','studio-panel cps');panel.dataset.panel='carta-pop';panel.hidden=true;
    const intro=el('div','panel-intro');intro.append(el('h3','','Carta Viva'),el('p','','Tu carta entera se toca: el nombre del plato se convierte en el plato y vuelve a ser texto. Elige una piel pop o una premium; la carta, los precios y los alérgenos son siempre los tuyos.'));
    const tools=el('div','cps-row');for(const [id,t] of [['mobile','Móvil'],['desktop','Escritorio']]){const b=el('button','cps-btn',t);b.type='button';b.dataset.cpsView=id;b.setAttribute('aria-pressed',id===view?'true':'false');b.addEventListener('click',()=>{view=id;tools.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));size()});tools.append(b)}
    const stage=el('div','cps-stage');frame=el('iframe');frame.title='Vista previa de la Carta Viva';stage.append(frame);
    panel.append(intro,el('p','cps-note','En ensayo: solo se ve en esta Preview. En Producción tu web sigue con la carta de siempre aunque esté marcada.'),tools,stage,el('div','cps-form'),el('div','cps-report'));
    scroll.append(panel);btn=el('button','','Carta Viva');btn.type='button';btn.dataset.panel='carta-pop';nav.append(btn);btn.addEventListener('click',show);
    addEventListener('resize',()=>{if(!panel.hidden)size()});
    document.addEventListener('restaurant:config-applied',()=>{if(!panel.hidden&&drawn!==key()){render();clearTimeout(timer);timer=setTimeout(preview,250)}});
    document.documentElement.dataset.cartaPopStudio='ready';return true;
  }
  window.RestaurantCartaPopStudio=Object.freeze({show,render,get frame(){return frame}});
  if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}
})();
