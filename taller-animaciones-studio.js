(function(){
  const I=window.RestaurantIdiomas;
  I.add({'Taller de animaciones':'Animation workshop','Plato al óleo':'Dish in oils','La cuadrilla del muro':'The mural crew','Nogal':'Walnut','Oro':'Gold','Negro':'Black','Marco':'Frame','Pieza':'Scene','Plato':'Dish','Repetir':'Replay','Descargar MP4':'Download MP4','Falta un plato con foto':'Add a dish with a photo','No se pudo cargar la escena':'Could not load scene','Vídeo no disponible':'Video unavailable','Tengo permiso para usar esta foto':'I have permission to use this photo','Vista fotográfica':'Photo view','Pausa':'Pause'});
  const t=s=>I.t(s);
  function el(tag,text){
    const n=document.createElement(tag);if(text)n.textContent=text;
    if(tag==='button')n.type='button';
    return n;
  }
  function mount(host,project){
    let scene,frameId,visible=false,generation=0,controller,playing=false;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const canvas=el('canvas'),x=canvas.getContext('2d');
    canvas.width=canvas.height=1080;
    const status=el('p');status.setAttribute('role','status');
    let selected='',piece='oil',frame='nogal',asset='';
    function stop(){
      cancelAnimationFrame(frameId);playing=false;
    }
    function play(){
      stop();if(!scene||!visible||document.hidden)return;
      const start=performance.now();playing=true;
      function tick(now){
        const seconds=reduced.matches?scene.duration:(now-start)/1000;
        scene.paint(x,seconds);
        if(seconds<scene.duration)frameId=requestAnimationFrame(tick);
        else stop();
      }
      tick(start);
    }
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?play():stop()});
    io.observe(canvas);document.addEventListener('visibilitychange',play);reduced.addEventListener('change',play);
    async function refresh(){
      const id=++generation;
      stop();controller?.abort();scene?.dispose();scene=null;
      if(asset)URL.revokeObjectURL(asset);asset='';
      const data=project(),en=I.lang()==='en';
      const dishes=(data.dishes||[]).filter(d=>d&&d.enabled!==false&&!d.hidden&&d.name&&(d.image||d.localMedia));
      const dish=dishes.find(d=>String(d.id)===selected)||dishes[0];
      const title=el('h2',t('Taller de animaciones'));
      const controls=el('div');controls.className='ta-controls';
      host.replaceChildren(title,controls,status);status.textContent='';
      if(!dish){status.textContent=t('Falta un plato con foto');return}
      selected=String(dish.id);
      function choose(label,entries,value,change){
        const box=el('label',t(label)),select=el('select');
        for(const [key,name] of entries)select.add(new Option(name,key));
        select.value=value;select.onchange=()=>{change(select.value);refresh()};
        box.append(select);controls.append(box);
      }
      choose('Pieza',[['oil',t('Plato al óleo')],['crew',t('La cuadrilla del muro')]],piece,v=>piece=v);
      choose('Plato',dishes.map(d=>[d.id,data.i18n?.[I.lang()]?.dishes?.[d.id]?.name||d.name]),selected,v=>selected=v);
      if(piece==='oil')choose('Marco',['Nogal','Oro','Negro'].map(f=>[f.toLowerCase(),t(f)]),frame,v=>frame=v);
      try{
        let src=typeof dish.image==='string'?dish.image:dish.image?.src;
        if(dish.localMedia&&!dish.cloudPath){
          const media=await window.RestaurantStore?.loadMedia?.(dish.id);
          if(id!==generation)return;
          src=asset=URL.createObjectURL(media.file);
        }
        const name=data.i18n?.[I.lang()]?.dishes?.[dish.id]?.name||dish.name;
        const allergens=Array.isArray(dish.allergens)?dish.allergens.filter(a=>typeof a==='string').join(', '):'';
        const s=await TallerAnimaciones.create({dish:{name,price:String(dish.price??''),src,own:!!(asset||dish.cloudPath),allergens},frame,mural:piece==='crew',en,brand:data.brand?.name||'',accent:data.brand?.accent});
        if(id!==generation){s.dispose();return}
        scene=s;
        canvas.setAttribute('aria-label',[name,dish.price,allergens||(en?'Ask the restaurant about allergens':'Pregunta al local por los alérgenos')].join(' · '));
        const repeat=el('button',t('Repetir')),pause=el('button',t('Pausa'));
        repeat.onclick=play;pause.onclick=stop;controls.append(repeat,pause);
        host.append(canvas);
        if(!s.gpu)status.textContent=t('Vista fotográfica');
        scene.paint(x,scene.duration);play();
        const permission=el('input');permission.type='checkbox';
        const label=el('label',t('Tengo permiso para usar esta foto'));label.prepend(permission);
        const download=el('button',t('Descargar MP4'));download.disabled=true;
        label.append(' ');host.append(label,download);
        permission.onchange=()=>download.disabled=!permission.checked;
        download.onclick=async()=>{
          if(!permission.checked)return;
          controller=new AbortController();download.disabled=permission.disabled=true;stop();
          try{
            const blob=await VideoPlatos.makeScene(s,{signal:controller.signal});
            if(id!==generation)return;
            const a=el('a');a.href=URL.createObjectURL(blob);a.download='taller.mp4';a.click();
            setTimeout(()=>URL.revokeObjectURL(a.href),60000);
          }catch{if(id===generation)status.textContent=t('Vídeo no disponible')}
          finally{permission.disabled=download.disabled=false}
        };
      }catch{if(id===generation)status.textContent=t('No se pudo cargar la escena')}
    }
    I.onChange(refresh);refresh();
    return {refresh};
  }
  const lab=document.querySelector('[data-taller-lab]');
  if(lab){
    lab.replaceChildren(I.picker());
    const host=el('div');host.className='ta';lab.append(host);
    mount(host,()=>({brand:{name:'Casa Ficticia'},dishes:[{id:'fish',name:'Merluza en salsa verde',price:'18 €',image:'assets/biblioteca/pescados/merluza-verde.webp'}],i18n:{en:{dishes:{fish:{name:'Hake in green sauce'}}}}}));
    return;
  }
  function install(){
    const nav=document.querySelector('#studio .studio-nav'),scroll=document.querySelector('#studio-scroll');
    if(!nav||!scroll)return false;
    const btn=el('button',t('Taller de animaciones')),panel=el('section'),host=el('div');
    host.className='ta';panel.className='studio-panel';panel.hidden=true;
    btn.dataset.panel=panel.dataset.panel='taller';panel.append(host);nav.append(btn);scroll.append(panel);
    I.onChange(()=>btn.textContent=t('Taller de animaciones'));
    let ui;
    btn.onclick=()=>{
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      const cfg=window.RestaurantStudioConfig;
      if(ui)ui.refresh();else ui=mount(host,()=>cfg?.previewSnapshot?.()||cfg?.snapshot?.()||{});
    };
    return true;
  }
  if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.body,{subtree:true,childList:true})}
})();
