/* Hero en Studio (26/12/2026) · pestaña «Hero de portada» del Studio.

   · Los 19 heroes WOW con su miniatura, su nombre, para quién son y sus presets (el Libro: Milenario, Abuela, Grimorio).
   · Elegir uno lo guarda en el proyecto, de forma aditiva: `modules.heroPortada = {hero, preset}`. Con «Portada de
     siempre» se guarda {hero:null} y todo queda como hoy. Pasa por RestaurantStudioConfig.set: deshacer, autoguardado.
   · «Personaliza tu portada» (28/12): textos, platos, fotos, botones y datos del hero elegido (hero-personaliza.js).
     Se guarda aparte por hero, en `modules.heroPortada.custom.<hero>`: cambiar de hero o quitarlo no lo borra.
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
  .hs-panel .hs-form{margin:0 0 18px}
  /* la vista previa se queda a la vista mientras se rellena lo de debajo */
  @media (min-height:640px){.hs-panel .hs-preview{position:sticky;top:0;z-index:3;background:#f3efe6;padding:6px 0 2px}
    .hs-panel .hs-form :is(input,textarea,select,button,summary){scroll-margin-top:min(440px,56vh)}}
  .hs-panel .hs-form h4{margin:0 0 4px}
  .hs-panel .hs-form details{border:1px solid rgba(23,20,15,.16);border-radius:12px;background:#fbf9f4;margin:8px 0;padding:0 12px}
  .hs-panel .hs-form summary{cursor:pointer;font:600 14px/1.3 system-ui;padding:13px 0;min-height:44px;box-sizing:border-box}
  .hs-panel .hs-form fieldset{border:0;border-top:1px solid rgba(23,20,15,.12);margin:0;padding:10px 0 12px;display:grid;gap:8px;min-width:0}
  .hs-panel .hs-form legend{float:left;width:100%;font:600 12px/1.3 system-ui;padding:0}
  .hs-panel .hs-form label{display:grid;gap:4px;font:12px/1.35 system-ui;min-width:0}
  .hs-panel .hs-form :is(input:not([type=checkbox]):not([type=file]),textarea,select){font:14px/1.35 system-ui;width:100%;box-sizing:border-box;padding:9px 10px;min-height:42px;border:1px solid rgba(23,20,15,.3);border-radius:9px;background:#fff;color:#17140f}
  .hs-panel .hs-form ::placeholder{color:#17140f;opacity:.55}
  .hs-panel .hs-form label.hs-check{display:flex;gap:9px;align-items:center;min-height:40px;font-size:13px}
  .hs-panel .hs-form label.hs-check input{width:20px;height:20px;flex:none}
  .hs-panel .hs-form label.hs-check img{width:38px;height:38px;object-fit:contain;flex:none;background:#1a1510;border-radius:8px}
  .hs-panel .hs-form :is(input,textarea,select,button,summary):focus-visible{outline:3px solid #17140f;outline-offset:2px}
  .hs-panel .hs-form p{font:12px/1.45 system-ui;margin:4px 0 8px}
  .hs-panel .hs-form .hs-back{margin:0 0 12px}
  @media (max-width:520px){.hs-panel .hs-report{grid-template-columns:1fr}}`;

  const chosen=()=>{const v=C()?.get('modules.heroPortada')||{};return {hero:HP.byKey[v.hero]?v.hero:'',preset:v.preset||''}};
  /* lo que enseña el panel: si el proyecto cambia por otro lado (llega tarde, se deshace), se vuelve a pintar */
  let drawn='';
  const raw=()=>C()?.get('modules.heroPortada')||{};
  const key=()=>JSON.stringify([raw(),C()?.get('projectId')]);
  function save(hero,preset){
    const custom=raw().custom;
    C()?.set('modules.heroPortada',{...(hero?{hero,preset:preset||''}:{hero:null}),...(custom?{custom}:{})});
    if(drawn!==key())render();
  }

  /* ───────── personaliza tu portada ───────── */
  const HZ=()=>window.HeroPersonaliza,own=()=>HZ().clean(chosen().hero,raw().custom);
  const signed=()=>{const c=window.RestaurantCloudPreview;return !!(c?.projectId?.()&&c.token)};
  /* guarda lo de este hero (vacío = el original) sin volver a pintar el formulario: no se pierde el foco */
  function put(change,{texts=false}={}){
    const sel=chosen(),next={...own(),...change};Object.keys(next).forEach(k=>{if(next[k]===undefined)delete next[k]});
    const all={...(raw().custom||{})},c=HZ().clean(sel.hero,{[sel.hero]:next});
    if(Object.keys(c).length)all[sel.hero]=c;else delete all[sel.hero];
    const v={hero:sel.hero,preset:sel.preset};if(Object.keys(all).length)v.custom=all;
    drawn=JSON.stringify([v,C()?.get('projectId')]);
    C()?.set('modules.heroPortada',v);
    report(sel);if(!texts)reload();
  }
  let at=0;
  /* marcar cinco platos seguidos recarga la vista previa una vez, no cinco */
  let due=0;
  function reload(){clearTimeout(due);const f=frame;if(f)due=setTimeout(()=>{if(f!==frame)return;at=Number(panel.querySelector('[data-hs-scrub]')?.value||0)/100;again(f)},220)}
  /* se vuelve a pedir. La de antes deja de contar: si la nueva no llega, no se da por buena la vieja */
  function again(f){try{f.contentWindow.heroPreview=null;f.contentWindow.location.reload()}catch(e){}watch(f)}
  /* una vista previa que se queda por el camino (red lenta, petición colgada) se pide otra vez, dos como mucho */
  let guard=0,tries=0;
  function watch(f,first=false){clearTimeout(guard);if(first)tries=0;const wait=15000*(tries+1);
    guard=setTimeout(()=>{if(f!==frame||inst()||panel.hidden){tries=0;return}if(tries<2){tries++;again(f)}},wait)}
  const inst=()=>{try{return frame?.contentWindow?.heroPreview?.instance||null}catch(e){return null}};
  function field(label,name,value,on,{area=false,max=60,hint=''}={}){
    const l=el('label','',label),i=el(area?'textarea':'input');if(!area)i.type='text';else i.rows=area===true?2:area;
    i.value=value||'';i.maxLength=max;i.placeholder=hint;i.dataset.hs=name;i.addEventListener('change',()=>on(i.value));l.append(i);return l;
  }
  function group(id,title,fields,...body){
    const d=el('details');d.dataset.hsGroup=id;d.open=open.has(id);d.addEventListener('toggle',()=>{d.open?open.add(id):open.delete(id)});
    const back=el('button','hs-btn hs-back','Volver al original');back.type='button';back.dataset.hsReset=id;
    back.addEventListener('click',()=>{put(Object.fromEntries(fields.map(f=>[f,undefined])));form(chosen());panel.querySelector(`[data-hs-reset="${id}"]`)?.focus()});
    d.append(el('summary','',title),...body,back);return d;
  }
  const open=new Set(['textos']);
  function form(sel){
    const box=panel.querySelector('.hs-form');box.replaceChildren();box.hidden=!sel.hero;if(!sel.hero)return;
    const Z=HZ(),h=HP.byKey[sel.hero],o=own(),p=C()?.previewSnapshot?.()||C()?.snapshot?.()||{},data=Z.DATA[sel.hero]||{},brand=HP.brandOf(p);
    box.append(el('h4','','Personaliza tu portada'),el('p','','Cambia lo que quieras: se ve arriba al momento. Lo que dejes vacío sale como en el original. Cada animación guarda lo suyo.'));
    /* textos: una ficha por pantalla. Al entrar en un campo, la vista previa va a esa pantalla */
    const beats=inst()?.original;
    if(!beats)box.append(group('textos','Textos',['texts'],el('p','','Cargando los textos de la animación…')));
    else{
      const base=Z.base(sel.hero,brand,beats),sets=beats.map((b,i)=>{
        const f=el('fieldset');f.append(el('legend','',`Pantalla ${i+1} de ${beats.length}`));
        const all=()=>{const t={};box.querySelectorAll('[data-hs^="t."]').forEach(n=>{const [,j,k]=n.dataset.hs.split('.');if(n.value.trim())(t[j]??={})[k]=n.value});return t};
        for(const [k,name] of [['kicker','Línea pequeña'],['title','Título'],['text','Texto']]){
          const l=field(name,`t.${i}.${k}`,o.texts?.[i]?.[k],()=>put({texts:all()},{texts:true}),{max:Z.MAX[k],hint:base[i][k],area:k==='text'});
          const n=l.lastChild;
          n.addEventListener('focus',()=>scrub(i===beats.length-1?1:Math.max(0,(Math.max(0,b.from)+Math.min(1,b.to))/2)));
          n.addEventListener('input',()=>inst()?.setTexts(Z.overlay(sel.hero,brand,Z.clean(sel.hero,{[sel.hero]:{texts:all()}}))));
          f.append(l);
        }
        return f});
      box.append(group('textos','Textos',['texts'],el('p','','Cuanto más corto, mejor se lee sobre la foto, sobre todo en el móvil.'),...sets));
    }
    /* platos */
    const slot=h.adapt.find(a=>!a.word),list=HP.localDishes(p);
    if(slot){
      const none=el('p','','Tu carta no tiene platos con foto recortada de la biblioteca. Pon una desde Platos y saldrá aquí.');
      if(!list.length)box.append(group('platos','Platos',['dish','dishes'],none));
      else if(slot.list){
        const on=new Set(o.dishes||list.slice(0,slot.max).map(d=>d.id)),say=el('p');say.setAttribute('role','status');
        const tell=()=>{say.textContent=on.size>=slot.min?`${on.size} platos elegidos (de ${slot.min} a ${slot.max}).`:`Has elegido ${on.size}. Hacen falta ${slot.min}: con menos salen los platos de demo.`};
        const rows=list.map(d=>{const l=el('label','hs-check'),i=el('input'),im=el('img');i.type='checkbox';i.checked=on.has(d.id);i.dataset.hs='dish.'+d.id;im.src=d.src;im.alt='';im.loading='lazy';
          i.addEventListener('change',()=>{if(i.checked&&on.size>=slot.max){i.checked=false;say.textContent=`Caben ${slot.max} como mucho. Quita uno antes.`;return}
            i.checked?on.add(d.id):on.delete(d.id);put({dishes:list.filter(x=>on.has(x.id)).map(x=>x.id)});tell()});
          l.append(i,im,el('span','',d.name));return l});
        tell();box.append(group('platos','Platos',['dishes'],el('p','','Salen los platos de tu carta con foto recortada de la biblioteca.'),say,...rows));
      }else{
        const l=el('label','','Plato que se sirve al final'),s=el('select');s.dataset.hs='dish';
        s.append(new Option('El que mejor le va a la escena',''),...list.map(d=>new Option(d.name,d.id)));s.value=o.dish&&list.some(d=>d.id===o.dish)?o.dish:'';
        s.addEventListener('change',()=>{put({dish:s.value||undefined});if(data.recipe){form(chosen());panel.querySelector('[data-hs="dish"]')?.focus()}});l.append(s);
        box.append(group('platos',sel.hero==='libro'?'Plato y receta':'Plato',['dish',...(data.recipe?['recipe']:[])],el('p','','Salen los platos de tu carta con foto recortada de la biblioteca.'),l,...(data.recipe?recipe(o,list,sel,p):[])));
      }
    }
    /* fotos del local */
    const slots=Z.PHOTOS[sel.hero];
    if(slots)box.append(group('fotos','Fotos de tu local',['photos'],el('p','',signed()?'Mejor apaisadas y con el sitio a la vista.':'Para subir una foto aquí hay que entrar con tu cuenta. Sin sesión puedes usar las de Media.'),...slots.flatMap(q=>{
      const opts=Z.photosOf(p,q.id),l=el('label','',q.name),s=el('select');s.dataset.hs='photo.'+q.id;
      s.append(new Option('La de demo',''),...opts.map(x=>new Option(x.name,x.id)));s.value=opts.some(x=>x.id===o.photos?.[q.id])?o.photos[q.id]:'';
      const set=v=>put({photos:{...(own().photos||{}),[q.id]:v||undefined}});s.addEventListener('change',()=>set(s.value));l.append(s);
      if(!signed())return [l];
      const u=el('label','',`Subir una foto: ${q.name.toLowerCase()}`),f=el('input'),say=el('p');f.type='file';f.accept='image/jpeg,image/png,image/webp,image/avif';f.dataset.hs='file.'+q.id;say.setAttribute('role','status');
      f.addEventListener('change',async()=>{const file=f.files?.[0];if(!file)return;if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)){say.textContent='Usa una foto en JPG, PNG, WebP o AVIF.';return}
        f.disabled=true;say.textContent='Subiendo la foto…';
        try{const {cloudPath}=await window.RestaurantCloudPreview.upload(file);drawn='';C().set('media.'+Z.slotOf(q.id),{type:'image',cloudPath,name:file.name,local:false});if(chosen().hero===sel.hero){set('propia');form(chosen())}}
        catch(e){say.textContent=e?.message||'No se ha podido subir la foto. Prueba otra vez.';f.disabled=false;f.value=''}});
      u.append(f);return [l,u,say]})));
    /* botones */
    const cta=()=>own().cta||Z.DEFAULT_CTA(sel.hero),order=p.modules?.order?.enabled===true,said=el('p');said.setAttribute('role','status');
    box.append(group('botones','Botones',['cta','labels'],el('p','','De uno a tres. Puedes cambiar lo que pone en cada uno.'),said,...Object.entries(Z.CTA).flatMap(([id,[name]])=>{
      const l=el('label','hs-check'),i=el('input');i.type='checkbox';i.dataset.hs='cta.'+id;i.checked=cta().includes(id)&&(id!=='pedido'||order);i.disabled=id==='pedido'&&!order;
      i.addEventListener('change',()=>{const now=cta().filter(k=>k!==id&&(k!=='pedido'||order));if(i.checked)now.push(id);
        if(!now.length||now.length>3){i.checked=!i.checked;said.textContent=now.length?'Caben tres como mucho. Quita uno antes.':'Tiene que quedar al menos uno.';return}
        said.textContent='';put({cta:Object.keys(Z.CTA).filter(k=>now.includes(k))})});
      l.append(i,el('span','',name+(id==='pedido'&&!order?' (enciende antes los pedidos)':'')));
      return [l,field(`Texto de «${name}»`,'label.'+id,o.labels?.[id],v=>put({labels:{...(own().labels||{}),[id]:v}}),{max:Z.MAX.label,hint:name})]})));
    /* datos que solo sabe el dueño */
    if(data.word)box.append(group('datos','La palabra',['word'],field('Palabra que se llena','word',o.word,v=>put({word:v}),{max:Z.MAX.word,hint:'De 2 a 8 letras, sin espacios'})));
    if(data.origin)box.append(group('datos','El origen',['origin',...(data.producer?['producer']:[])],el('p','','Escribe solo lo que sea verdad hoy. Nadie lo comprueba por ti, y si lo dejas vacío la etiqueta no sale.'),
      ...data.origin.map((name,i)=>field(name,'origin.'+i,o.origin?.[i],v=>{const l=[...(own().origin||['','','',''])];l[i]=v;put({origin:l})},{max:Z.MAX.origin})),
      ...(data.producer?[field(data.producer,'producer',o.producer,v=>put({producer:v}),{max:24,hint:'De temporada'})]:[])));
  }
  /* la receta del libro: sale de la carta; aquí se puede escribir de otra manera */
  function recipe(o,list,sel,p){
    const Z=HZ(),r=o.recipe||{},now=HP.options(sel.hero,sel.preset,p).opts.media.libro.recipe,set=x=>put({recipe:{...(own().recipe||{}),...x}});
    if(!now)return [el('p','','Elige un plato de tu carta para escribir su receta. Mientras tanto se ve la de demo.')];
    return [el('p','','La receta sale de lo que dice tu carta. Puedes escribirla a tu manera. Los alérgenos no van aquí: van en la carta.'),
      field('Encabezado','recipe.kicker',r.kicker,v=>set({kicker:v}),{max:40}),
      field('Receta, una línea por renglón (hasta cuatro)','recipe.body',(r.body||[]).join('\n'),v=>set({body:v.split('\n')}),{area:4,max:480,hint:r.body?'':(now.body||[]).join(' ')}),
      field('El secreto','recipe.note',r.note,v=>set({note:v}),{max:80}),field('Sello','recipe.stamp',r.stamp,v=>set({stamp:v}),{max:40})];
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
    const s=viewport==='mobile'?Math.min(W/fw,Math.min(440,innerHeight*.46)/fh):W/fw;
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
    const tools=el('div','hs-tools');
    const vd=el('button','hs-btn','Escritorio'),vm=el('button','hs-btn','Móvil');
    [vd,vm].forEach(x=>{x.type='button'});vd.dataset.hsView='desktop';vm.dataset.hsView='mobile';
    vd.setAttribute('aria-pressed',viewport==='desktop'?'true':'false');vm.setAttribute('aria-pressed',viewport==='mobile'?'true':'false');
    const range=el('input');range.type='range';range.min='0';range.max='100';range.value='0';range.setAttribute('aria-label','Avance del hero');range.dataset.hsScrub='';
    tools.append(vd,vm,range);
    const stage=el('div','hs-stage');frame=el('iframe');frame.title=`Vista previa: ${HP.byKey[sel.hero].name}`;
    frame.src=`hero-portada.html?hero=${encodeURIComponent(sel.hero)}${sel.preset?`&preset=${encodeURIComponent(sel.preset)}`:''}`;
    frame.addEventListener('load',()=>{const f=frame;settle(f,sel);try{frame.contentWindow.addEventListener('scroll',()=>{const w=frame.contentWindow,d=w.document.documentElement,span=d.scrollHeight-w.innerHeight;if(span>0)range.value=String(Math.round(w.scrollY/span*100))},{passive:true})}catch(e){}});
    stage.append(frame);box.append(tools,stage);sizeStage(stage);watch(frame,true);
    [vd,vm].forEach(x=>x.addEventListener('click',()=>{viewport=x.dataset.hsView;preview(chosen())}));
    range.addEventListener('input',()=>scrub(range.value/100));
    report(sel);
  }
  /* cuando la animación está lista: los textos originales al formulario y la vista previa donde estaba */
  function settle(f,sel){
    let n=0;const t=setInterval(()=>{
      if(f!==frame||++n>200)return clearInterval(t);
      if(!inst())return;clearInterval(t);
      if(at)scrub(at);
      if(!panel.querySelector('[data-hs="t.0.title"]'))form(chosen());
    },150);
  }
  /* informe: lo que sale de tu local y lo que queda de demo */
  function report(sel){
    const rep=panel.querySelector('.hs-report');rep.replaceChildren();rep.hidden=!sel.hero;if(!sel.hero)return;
    const r=HP.options(sel.hero,sel.preset,C()?.previewSnapshot?.()||C()?.snapshot?.()||{}).report;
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
    at=0;preview(sel);form(sel);
  }

  function build(){
    panel=el('section','studio-panel hs-panel');panel.dataset.panel='hero-portada';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','HERO DE PORTADA · ENSAYO'),el('h3','','Hero de portada'),
      el('p','','Elige uno de los 19 heroes WOW para la entrada de tu web. Se monta con tu nombre y con las fotos de tu carta que salen de la biblioteca; lo que no se puede adaptar se ve con imágenes de demo y aquí se dice.'));
    const work=el('div','hs-work');work.append(el('div','hs-preview'),Object.assign(el('div','hs-form'),{hidden:true}),Object.assign(el('div','hs-report'),{hidden:true}));
    panel.append(intro,
      el('p','hs-note','Dormido: solo se ve en esta Preview de ensayo (interruptor heroes-status). En Producción la portada pública no cambia aunque haya un hero elegido.'),
      el('div','hs-current'),work,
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
  /* las reglas de personalización van con el panel */
  HP.custom().then(()=>{if(!install()){
    const mo=new MutationObserver(()=>{if(install())mo.disconnect()});
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }}).catch(e=>console.error('[hero-studio]',e));
})();
