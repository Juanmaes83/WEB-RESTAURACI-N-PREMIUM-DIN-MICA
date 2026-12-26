/* Demo (26/12/2026) · SOLO en la rama demo/inversores-23-12; no va a main ni a Producción.
   scripts/demo-enlazar.cjs lo añade a cada página al publicar la Preview.
   · Pestaña «Demo» en el borde para volver a demo.html desde cualquier pantalla.
   · Portadas WOW: baja a la elegida (#id) y sus botones llevan a la carta, la reserva y el pedido de la demo.
   · /?abrir=studio[&panel=…] abre el Studio de muestra: en móvil la cabecera no enseña ese botón. */
(()=>{
  if(window.top!==window||/\/demo(\.html)?$/.test(location.pathname))return;
  const a=document.createElement('a');a.href='./demo.html';a.textContent='‹ Demo';a.setAttribute('aria-label','Volver a la portada de la demo');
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
  const panel=/^[a-z0-9-]+$/i.test(q.get('panel')||'')?q.get('panel'):'';let n=0,opened=false;
  const t=setInterval(()=>{
    if(++n>200)return clearInterval(t);
    if(!opened){const b=document.querySelector('.studio-open');if(!window.RestaurantStudioConfig?.get||!b)return;b.click();opened=true;return}
    if(!panel)return clearInterval(t);
    const p=document.querySelector(`#studio .studio-nav [data-panel="${panel}"]`);if(p){p.click();clearInterval(t)}
  },150);
})();
