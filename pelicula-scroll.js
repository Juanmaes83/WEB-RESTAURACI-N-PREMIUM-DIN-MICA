/* Película al scroll (28/12/2026) · convierte el recorrido de la página en un momento de 0 a 1. Sirve para cualquier plato con capas, no solo la hamburguesa.
   · No toca la rueda ni el dedo: la página se mueve como siempre y la escena se queda pegada (position:sticky). Se puede salir en cualquier momento.
   · En un equipo lento baja el detalle y va directo al momento que toca; nunca se queda atrás a cámara lenta.
   · Fuera de la vista no dibuja nada. */
(function(root){
  'use strict';
  if(root.RestaurantPelicula)return;
  /* node: la sección larga · scene: lo que se queda pegado · largo: pantallas de recorrido · pinta(p,{dt,simple}) → true si quiere otro fotograma */
  function crea({node,scene,canvas,largo=7,pinta,quieta}){
    const doc=root.document,calm=root.matchMedia('(prefers-reduced-motion: reduce)');let raf=0,last=0,p=0,to=0,seen=false,dead=false,lento=0,simple=false,W=0,H=0,dpr=1,frames=0,pide=true;
    node.style.setProperty('--pl-largo',largo);
    const lee=()=>{const r=node.getBoundingClientRect(),h=scene.offsetHeight||root.innerHeight,d=r.height-h;return d<=0?0:Math.min(1,Math.max(0,-r.top/d))};
    function talla(){const r=scene.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;dpr=Math.min(root.devicePixelRatio||1,simple?1:2);const w=Math.round(W*dpr),h=Math.round(H*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}pide=true;mira()}
    function paso(ms){
      raf=0;if(dead)return;const real=last?ms-last:16,dt=Math.min(.1,real/1000);last=ms;to=quieta&&calm.matches?quieta(lee()):lee();const d=to-p,va=Math.abs(d)>.00004;
      if(calm.matches||simple)p=to;else p=va?p+d*(1-Math.exp(-dt*11)):to;
      if(real>42&&real<500)lento++;else if(real<24)lento=Math.max(0,lento-1);if(lento>12&&!simple){simple=true;talla()}
      pide=false;frames++;const mas=pinta(p,{dt,simple,calm:calm.matches,W,H,dpr});node.dataset.quieta=mas||p!==to?'0':'1';if(mas||p!==to||pide)mira();else last=0;
    }
    const mira=()=>{if(!raf&&!dead&&seen&&!doc.hidden)raf=root.requestAnimationFrame(paso)},ya=()=>{pide=true;mira()};
    const ro=new root.ResizeObserver(()=>root.requestAnimationFrame(()=>{if(!dead)talla()}));ro.observe(scene);
    const io=new root.IntersectionObserver(l=>{const v=l.at(-1).isIntersecting;if(v===seen)return;seen=v;if(v){last=0;p=lee();ya()}else{root.cancelAnimationFrame(raf);raf=0}},{rootMargin:'20%'});io.observe(node);
    root.addEventListener('scroll',mira,{passive:true});doc.addEventListener('visibilitychange',ya);calm.addEventListener('change',ya);talla();
    return {ya,talla,ir(q,suave=!calm.matches){const r=node.getBoundingClientRect();root.scrollTo({top:root.scrollY+r.top+q*(r.height-scene.offsetHeight),behavior:suave?'smooth':'instant'})},
      state:()=>({p,to,seen,frames,simple,quieta:!raf,W,H,dpr}),destroy(){dead=true;root.cancelAnimationFrame(raf);ro.disconnect();io.disconnect();root.removeEventListener('scroll',mira);doc.removeEventListener('visibilitychange',ya);calm.removeEventListener('change',ya)}};
  }
  root.RestaurantPelicula=Object.freeze({crea});
})(window);
