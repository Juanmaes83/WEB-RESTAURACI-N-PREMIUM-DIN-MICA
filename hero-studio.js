/* Hero en Studio (26/12/2026) · pestaña «Hero de portada» del Studio.

   · Los 19 heroes WOW con su miniatura, su nombre, para quién son y sus presets (el Libro: Milenario, Abuela, Grimorio).
   · Elegir uno lo guarda en el proyecto, de forma aditiva: `modules.heroPortada = {hero, preset}`. Con «Portada de
     siempre» se guarda {hero:null} y todo queda como hoy. Pasa por RestaurantStudioConfig.set: deshacer, autoguardado.
   · Vista previa del elegido con el nombre del local y las fotos de su carta que salen de la biblioteca (hero-portada.html
     en un marco, escritorio o móvil, con un deslizador de avance), y la lista de lo adaptado y de lo que queda de demo.
   DORMIDO: el cargador (class4-runtime-guard.js) solo lo descarga con el Studio abierto Y heroes-status encendido
   (HEROES_WOW_TEST=1, nunca en Producción). Ver docs/HERO-EN-STUDIO.md. */
(function(){
  'use strict';
  if(window.RestaurantHeroStudio)return;
  const root=document.documentElement,HP=window.HeroPortada;
  if(!HP)return;
  const C=()=>window.RestaurantStudioConfig;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  let nav=null,btn=null,panel=null,frame=null,viewport='desktop';

  const css=`
  .hs-panel .hs-note{font:12px/1.45 system-ui;padding:10px 12px;border-radius:10px;background:#f1ebe0;margin:0 0 12px}
  .hs-panel .hs-current{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:0 0 12px;font:13px/1.3 system-ui}
  .hs-panel button.hs-btn{font:600 12px/1 system-ui;padding:9px 12px;min-height:36px;border-radius:99px;border:1px solid #17140f;background:transparent;color:#17140f;cursor:pointer}
  .hs-panel button.hs-btn[aria-pressed="true"]{background:#17140f;color:#f3efe6}
  .hs-panel .hs-stage{position:relative;overflow:hidden;border-radius:12px;background:#07060a;margin:0 auto 8px}
  .hs-panel .hs-stage iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#07060a}
  .hs-panel .hs-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 8px}
  .hs-panel .hs-tools input[type=range]{flex:1 1 140px;min-width:120px}
  .hs-panel .hs-report{display:grid;grid-template-columns:1fr 1fr;gap:10px;font:12px/1.4 system-ui;margin:0 0 16px}
  .hs-panel .hs-report ul{margin:4px 0 0;padding-left:16px}
  .hs-panel .hs-report[data-demo="1"] .hs-demo strong{color:#8a4b00}
  .hs-panel .hs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
  .hs-panel .hs-card{display:grid;grid-template-rows:auto 1fr;border:1px solid rgba(23,20,15,.16);border-radius:12px;overflow:hidden;background:#fbf9f4}
  .hs-panel .hs-card[data-selected="1"]{outline:3px solid #17140f;outline-offset:1px}
  .hs-panel .hs-pick{all:unset;cursor:pointer;display:grid;grid-template-rows:auto 1fr}
  .hs-panel .hs-pick:focus-visible{outline:3px solid #17140f;outline-offset:-3px}
  .hs-panel .hs-thumb{aspect-ratio:16/10;width:100%;object-fit:cover;display:block;background:#1a1510}
  .hs-panel .hs-body{display:grid;gap:4px;padding:8px 10px 10px}
  .hs-panel .hs-name{font:600 13px/1.2 system-ui;margin:0}
  .hs-panel .hs-meta{font:11px/1.3 system-ui;opacity:.68;margin:0}
  .hs-panel .hs-presets{display:flex;flex-wrap:wrap;gap:4px;padding:0 10px 10px}
  .hs-panel .hs-presets button{font:600 11px/1 system-ui;padding:6px 9px;min-height:30px;border-radius:99px;border:1px solid rgba(23,20,15,.3);background:transparent;cursor:pointer}
  .hs-panel .hs-presets button[aria-pressed="true"]{background:#17140f;color:#f3efe6;border-color:#17140f}
  @media (max-width:520px){.hs-panel .hs-report{grid-template-columns:1fr}}`;

  const chosen=()=>{const v=C()?.get('modules.heroPortada')||{};return {hero:HP.byKey[v.hero]?v.hero:'',preset:v.preset||''}};
  /* lo que enseña el panel: si el proyecto cambia por otro lado (llega tarde, se deshace), se vuelve a pintar */
  let drawn='';
  const key=()=>JSON.stringify([chosen(),C()?.get('projectId')]);
  function save(hero,preset){
    C()?.set('modules.heroPortada',hero?{hero,preset:preset||''}:{hero:null});
    if(drawn!==key())render();
  }

  function card(h,sel){
    const c=el('article','hs-card');c.dataset.hsHero=h.key;if(sel.hero===h.key)c.dataset.selected='1';
    const b=el('button','hs-pick');b.type='button';b.setAttribute('aria-pressed',sel.hero===h.key?'true':'false');
    const pr=sel.hero===h.key&&sel.preset?sel.preset:(h.presets?h.presets[0].id:'');
    const img=el('img','hs-thumb');img.src=h.thumb(pr);img.alt='';img.loading='lazy';img.decoding='async';img.width=320;img.height=200;
    const body=el('div','hs-body');
    body.append(el('p','hs-name',h.name),el('p','hs-meta',h.para),el('p','hs-meta',`Lote ${h.lote}${h.presets?` · ${h.presets.length} presets`:''}`));
    b.append(img,body);
    b.addEventListener('click',()=>save(h.key,sel.hero===h.key?sel.preset:(h.presets?h.presets[0].id:'')));
    c.append(b);
    if(h.presets){
      const ps=el('div','hs-presets');ps.setAttribute('role','group');ps.setAttribute('aria-label',`Presets de ${h.name}`);
      for(const p of h.presets){
        const x=el('button','',p.name);x.type='button';x.dataset.hsPreset=p.id;
        x.setAttribute('aria-pressed',sel.hero===h.key&&(sel.preset||h.presets[0].id)===p.id?'true':'false');
        x.addEventListener('click',()=>save(h.key,p.id));ps.append(x);
      }
      c.append(ps);
    }
    return c;
  }

  function sizeStage(stage){
    const W=Math.max(240,stage.parentElement.clientWidth||480);
    const [fw,fh]=viewport==='mobile'?[390,780]:[1280,800];
    const s=viewport==='mobile'?Math.min(W/fw,440/fh):W/fw;
    stage.style.width=Math.round(fw*s)+'px';stage.style.height=Math.round(fh*s)+'px';
    frame.style.width=fw+'px';frame.style.height=fh+'px';frame.style.transform=`scale(${s.toFixed(4)})`;
  }
  function scrub(v){
    try{const w=frame.contentWindow,d=w.document.documentElement;w.scrollTo(0,v*Math.max(0,d.scrollHeight-w.innerHeight))}catch(e){}
  }
  function preview(sel){
    const box=panel.querySelector('.hs-preview');box.replaceChildren();
    const rep=panel.querySelector('.hs-report');rep.replaceChildren();
    if(!sel.hero){box.append(el('p','hs-note','Sin hero elegido: la portada pública es la de siempre. Elige uno abajo para verlo aquí.'));rep.hidden=true;frame=null;return}
    rep.hidden=false;
    const tools=el('div','hs-tools');
    const vd=el('button','hs-btn','Escritorio'),vm=el('button','hs-btn','Móvil');
    [vd,vm].forEach(x=>{x.type='button'});vd.dataset.hsView='desktop';vm.dataset.hsView='mobile';
    vd.setAttribute('aria-pressed',viewport==='desktop'?'true':'false');vm.setAttribute('aria-pressed',viewport==='mobile'?'true':'false');
    const range=el('input');range.type='range';range.min='0';range.max='100';range.value='0';range.setAttribute('aria-label','Avance del hero');range.dataset.hsScrub='';
    tools.append(vd,vm,range);
    const stage=el('div','hs-stage');frame=el('iframe');frame.title=`Vista previa: ${HP.byKey[sel.hero].name}`;
    frame.src=`hero-portada.html?hero=${encodeURIComponent(sel.hero)}${sel.preset?`&preset=${encodeURIComponent(sel.preset)}`:''}`;
    frame.addEventListener('load',()=>{try{frame.contentWindow.addEventListener('scroll',()=>{const w=frame.contentWindow,d=w.document.documentElement,span=d.scrollHeight-w.innerHeight;if(span>0)range.value=String(Math.round(w.scrollY/span*100))},{passive:true})}catch(e){}});
    stage.append(frame);box.append(tools,stage);sizeStage(stage);
    [vd,vm].forEach(x=>x.addEventListener('click',()=>{viewport=x.dataset.hsView;preview(chosen())}));
    range.addEventListener('input',()=>scrub(range.value/100));
    /* informe: lo que sale de tu local y lo que queda de demo */
    const r=HP.options(sel.hero,sel.preset,C()?.snapshot?.()||{}).report;
    rep.dataset.demo=r.usesDemo?'1':'0';
    const a=el('div','hs-adapted'),d=el('div','hs-demo');
    a.append(el('strong','','De tu local'));const ua=el('ul');r.adapted.forEach(t=>ua.append(el('li','',t)));a.append(ua);
    d.append(el('strong','',r.usesDemo?'Con imágenes de demo':'Sin demo'));const ud=el('ul');r.demo.forEach(t=>ud.append(el('li','',t)));d.append(ud);
    rep.append(a,d);
  }

  function render(){
    if(!panel)return;
    drawn=key();
    const sel=chosen();
    const cur=panel.querySelector('.hs-current');cur.replaceChildren();
    const h=HP.byKey[sel.hero];
    const label=el('span','',h?`Elegido: ${h.name}${sel.preset&&h.presets?` · ${h.presets.find(p=>p.id===sel.preset)?.name||''}`:''}`:'Portada de siempre (sin hero)');
    label.dataset.hsCurrent=sel.hero||'none';
    const off=el('button','hs-btn','Portada de siempre');off.type='button';off.dataset.hsOff='';off.disabled=!h;
    off.addEventListener('click',()=>save('',''));
    cur.append(label,off);
    const grid=panel.querySelector('.hs-grid');grid.replaceChildren(...HP.heroes.map(x=>card(x,sel)));
    preview(sel);
  }

  function build(){
    panel=el('section','studio-panel hs-panel');panel.dataset.panel='hero-portada';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','HERO DE PORTADA · ENSAYO'),el('h3','','Hero de portada'),
      el('p','','Elige uno de los 19 heroes WOW para la entrada de tu web. Se monta con tu nombre y con las fotos de tu carta que salen de la biblioteca; lo que no se puede adaptar se ve con imágenes de demo y aquí se dice.'));
    panel.append(intro,
      el('p','hs-note','Dormido: solo se ve en esta Preview de ensayo (interruptor heroes-status). En Producción la portada pública no cambia aunque haya un hero elegido.'),
      el('div','hs-current'),el('div','hs-preview'),Object.assign(el('div','hs-report'),{hidden:true}),
      el('h4','','Los 19 heroes'),el('div','hs-grid'));
    document.querySelector('#studio-scroll')?.append(panel);
    addEventListener('resize',()=>{const s=panel.querySelector('.hs-stage');if(s&&frame&&!panel.hidden)sizeStage(s)});
  }
  function show(){
    nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));
    document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
    render();
    const sc=document.querySelector('#studio-scroll');if(sc)sc.scrollTop=0;
  }
  function install(){
    nav=document.querySelector('#studio .studio-nav');
    if(!nav||btn)return !!btn;
    const style=el('style');style.id='hero-studio-styles';style.textContent=css;document.head.append(style);
    btn=el('button','','Hero de portada');btn.type='button';btn.dataset.panel='hero-portada';
    nav.append(btn);build();
    btn.addEventListener('click',show);
    document.addEventListener('restaurant:config-applied',()=>{if(!panel.hidden&&drawn!==key())render()});
    /* otra pestaña: app-v4 oculta los paneles por data-panel; el nuestro también, porque es .studio-panel */
    root.dataset.heroStudio='ready';
    return true;
  }
  window.RestaurantHeroStudio=Object.freeze({render,show,scrub:v=>scrub(v),get frame(){return frame}});
  if(!install()){
    const mo=new MutationObserver(()=>{if(install())mo.disconnect()});
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }
})();
