/* FS06 · Barra móvil de la tienda de ensayo. Amplía la barra que ya existe (.mobile-actions,
   restaurant-mobile-navigation.js) sin quitarle nada: añade «Inicio» delante y «Pedido» (solo si
   el pedido está activo, con su número de platos). «Carta» lleva a la tienda. «Reservar» y
   «Visita» siguen igual. «Cuenta» no aparece: no hay cuentas de cliente todavía (FS14).
   Con el teclado virtual abierto la barra se oculta para no tapar el campo ni el botón. */
import {t,siteLang} from './i18n.mjs';

const W=window,D=document;
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};

export function start(){
  const nav=D.querySelector('.mobile-actions');
  if(!nav||nav.dataset.fsBar)return null;
  nav.dataset.fsBar='on';
  const home=el('a','fs-bar-home');home.href='#top';home.dataset.fsBarHome='1';
  nav.prepend(home);
  const menu=nav.querySelector('[data-mobile-menu]');
  const prevHref=menu?.getAttribute('href')||'';
  const bag=el('button','fs-bar-order');bag.type='button';bag.dataset.fsBarOrder='1';bag.hidden=true;
  const badge=el('span','fs-bar-count');badge.setAttribute('aria-hidden','true');
  const label=el('span','fs-bar-label');
  bag.append(label,badge);
  (nav.querySelector('.reserve-open')||null)?.before(bag);
  bag.addEventListener('click',()=>W.RestaurantOrder?.open?.());

  function sync(){
    const L=siteLang();
    home.textContent=t('Inicio',null,L);
    if(menu&&D.getElementById('fs-tienda'))menu.setAttribute('href','#fs-tienda');
    nav.setAttribute('aria-label',t('Navegación de la tienda',null,L));
    const st=W.RestaurantOrder?.state?.();
    const on=!!(st&&st.enabled&&st.mounted);
    bag.hidden=!on;
    if(on){
      label.textContent=t('Pedido',null,L);
      badge.textContent=st.count?String(st.count):'';badge.hidden=!st.count;
      bag.setAttribute('aria-label',st.count?t('Pedido: {n}',{n:st.count},L):t('Pedido',null,L));
    }
  }
  /* teclado virtual: la ventana visible encoge mucho más que la de diseño */
  const vv=W.visualViewport;
  const onVV=()=>{const open=!!vv&&W.innerHeight-vv.height>140&&/^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement?.tagName||'');
    if(open)D.documentElement.dataset.fsKeyboard='open';else delete D.documentElement.dataset.fsKeyboard};
  vv?.addEventListener('resize',onVV);
  D.addEventListener('focusout',()=>setTimeout(onVV,50));
  D.addEventListener('restaurant:config-applied',()=>setTimeout(sync,0));
  W.addEventListener('restaurant:locale-change',()=>setTimeout(sync,0));
  W.addEventListener('restaurant:order-change',sync);
  D.addEventListener('click',()=>setTimeout(sync,60));
  const tick=setInterval(sync,1000);
  sync();
  return {sync,stop(){clearInterval(tick);vv?.removeEventListener('resize',onVV);home.remove();bag.remove();if(menu)menu.setAttribute('href',prevHref);delete nav.dataset.fsBar}};
}
