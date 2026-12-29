/* Demo (26/12/2026) · SOLO en las ramas de demo; no va a main ni a Producción.
   scripts/demo-enlazar.cjs lo añade a cada página al publicar la Preview.
   · Pestaña «Demo» en el borde para volver a demo.html desde cualquier pantalla.
   · Portadas WOW: baja a la elegida (#id) y sus botones llevan a la carta, la reserva y el pedido de la demo.
   · /?abrir=studio[&local=…][&panel=…] abre el Studio de muestra: en móvil la cabecera no enseña ese botón. */
(()=>{
  if(window.top!==window||/\/revision(\.html)?$/.test(location.pathname))return;
  const a=document.createElement('a');a.href='./revision.html'+(sessionStorage.getItem('revision-parada')||'');a.textContent='‹ Guía';a.setAttribute('aria-label','Volver a la guía de revisión');
  a.style.cssText='position:fixed;right:0;top:27%;z-index:2147483600;background:#fff;color:#14181a;font:600 14px/1 system-ui,sans-serif;padding:15px 11px;border-radius:10px 0 0 10px;text-decoration:none;box-shadow:0 1px 8px rgba(0,0,0,.28);writing-mode:vertical-rl';
  document.body.append(a);
  /* la ficha de Carta Viva y otros diálogos nativos tapan la página: la pestaña se muda dentro del que esté abierto */
  new MutationObserver(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.body;if(a.parentNode!==d)d.append(a)}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']});
  if(/\/heroes-wow/.test(location.pathname)){
    /* la página nace oculta hasta saber si está encendida: el navegador no encuentra el ancla y se queda arriba */
    const id=location.hash.slice(1),h=document.documentElement;let k=0;
    if(id)new Promise(r=>{const w=setInterval(()=>{if(h.dataset.heroesReady||++k>200){clearInterval(w);r()}},100)}).then(()=>{if(scrollY<40)document.getElementById(id)?.scrollIntoView({behavior:'instant'})});
    const R='e5a13000-2312-4000-8000-00000000ca5a',GO={'Ver la carta':'./carta-pop.html?piel=gourmet','Reservar mesa':`./reservar.html?r=${R}&n=Casa%20Prueba`,'Pedir a domicilio':`./configurador.html?configurador=ensayo&restaurantSite=${R}`};
    document.addEventListener('click',e=>{const t=e.target.closest?.('a'),u=t&&GO[t.textContent.trim()];if(u){e.preventDefault();e.stopImmediatePropagation();location.href=u}},true);
  }
  const q=new URLSearchParams(location.search);if(q.get('abrir')!=='studio')return;
  /* &local=<restaurante>: el Studio COMPLETO con los datos publicados de ese local ficticio. Se importa en este navegador
     (sin cuenta ni nube) y no toca el local. Solo la primera vez: al recargar siguen los cambios de quien prueba. */
  const local=/^[0-9a-f-]{36}$/i.test(q.get('local')||'')?q.get('local'):'',MARK='demo-studio-local';let ready=!local;
  const cargar=async()=>{
    try{
      if(localStorage.getItem(MARK)===local)return;
      const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:local,action:'site'})}),d=await r.json();
      const input=document.getElementById('import-config'),config=d?.snapshot&&window.RestaurantProjectModel.toRuntime(d.snapshot).config;if(!r.ok||!config||!input)return;
      const aviso=window.alert,done=new Promise(res=>{const fin=()=>{window.alert=aviso;res()};setTimeout(fin,8000);window.alert=fin});/* el aviso de «importada» no aporta aquí */
      const dt=new DataTransfer();dt.items.add(new File([JSON.stringify({config})],'local.json',{type:'application/json'}));
      input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));await done;localStorage.setItem(MARK,local);
    }catch(e){console.warn('demo: no se pudo cargar el local',e)}finally{ready=true}
  };
  const panel=/^[a-z0-9-]+$/i.test(q.get('panel')||'')?q.get('panel'):'';let n=0,opened=false;
  const t=setInterval(()=>{
    if(++n>300)return clearInterval(t);
    if(!opened){const b=document.querySelector('.studio-open');if(!window.RestaurantStudioConfig?.get||!b)return;b.click();opened=true;if(local)cargar();return}
    if(!ready)return;
    if(!panel)return clearInterval(t);
    const p=document.querySelector(`#studio .studio-nav [data-panel="${panel}"]`);if(p){p.click();clearInterval(t)}
  },150);
})();
