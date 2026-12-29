/* Todo conectado (29/12/2026) · las páginas a las que se llega desde la web de un local (…&web=1) enseñan cómo volver a ella. Sin &web=1 (un QR, un enlace suelto) no cambia nada. */
(function(){
  'use strict';
  const q=new URLSearchParams(location.search),r=q.get('r')||'';if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(r))return;
  const K='food-studio.web.'+r;try{if(q.get('web')==='1')sessionStorage.setItem(K,'1');if(sessionStorage.getItem(K)!=='1')return}catch{if(q.get('web')!=='1')return}
  const a=document.createElement('a'),en=()=>/^en/i.test(document.documentElement.dataset.locale||document.documentElement.lang||''),pon=()=>{const s=en()?'‹ Back to the website':'‹ Volver a la web';if(a.textContent!==s)a.textContent=s};
  a.id='volver-web';a.href='/?restaurantSite='+encodeURIComponent(r);a.style.cssText='display:inline-flex;align-items:center;min-height:44px;margin:0 0 8px;padding:0 20px;font:600 16px/1.2 system-ui,sans-serif;color:inherit;text-decoration:underline;text-underline-offset:4px;position:relative;z-index:5';
  pon();document.body.prepend(a);new MutationObserver(pon).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-locale']});
})();
