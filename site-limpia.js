/* La web publicada de un local, sin nada de la muestra (V15). Solo la pone server/site-page.mjs, con SITE_HEAD_ENABLED=1:
   ni la plataforma, ni Studio, ni las demostraciones la cargan.
   1 · «Reservar» nunca abre el formulario de la muestra, que no envía nada y dice que sí. Sin enlace de reservas ni módulo,
       enseña el teléfono o el correo del local. Si tampoco los hay, no hay botón.
   2 · Una sección sin nada escrito por el local no enseña solo su título.
   3 · La sala, el producto y el chef de la muestra no pasan por suyos. */
(() => {
  'use strict';
  const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const get=k=>window.RestaurantStudioConfig?.get?.(k),str=v=>String(v??'').trim(),en=()=>root.dataset.locale==='en';
  const SECTIONS=[
    {el:$('#story'),texts:['philosophy-title','philosophy-body1','philosophy-body2']},
    {el:$('#signature'),dishes:true},
    {el:$('#experience'),texts:['origin-title','origin-body','origin-caption'],media:'origin',box:'.produce-media'},
    {el:$('.experience-section'),texts:['atmosphere-title','atmosphere-body','atmosphere-caption'],media:'atmosphere',box:'.wide-image'},
    {el:$('.chef-section'),texts:['chef-title','chef-quote'],media:'chef',box:'.chef-image'},
    {el:$('#visit'),texts:['visit-kicker','visit-title','address-text','service-text','contact-text']}
  ].filter(s=>s.el);
  /* lo que ya estaba en la página al empezar: si un motor cuelga luego algo suyo de una sección, esa sección no se esconde */
  const known=new Set(SECTIONS.flatMap(s=>$$('*',s.el)));
  const filled=ids=>ids.some(id=>str(document.getElementById(id)?.textContent));
  const ownMedia=slot=>{const m=get('media.'+slot),d=window.RestaurantDefaults?.media?.[slot];return !!str(m?.url)&&(!!m.cloudPath||m.url!==d?.url)};
  const guest=s=>{
    const texts=(s.texts||[]).map(id=>document.getElementById(id)).filter(Boolean);
    return $$('section,article,form,ul,ol,table,button,a,canvas,video,img',s.el).some(n=>!known.has(n)&&!n.closest('[data-media-host],#orbit-stage')&&!texts.some(t=>t.contains(n))&&!n.hidden);
  };

  /* ---- reservar ---- */
  const MAIL=/[^\s<>()"',;:]+@[^\s<>()"',;:]+\.[a-z]{2,}/i,PHONE=/(?:\+|00)?\d[\d\s().\-/]{7,}\d/;
  function ways(){
    const place=get('modules.location')||{},texts=[str(get('visit.contact')),place.enabled?str(place.phone):''].filter(t=>t&&!/965 000 000|@lumina\.demo/.test(t));
    const mail=texts.map(t=>t.match(MAIL)?.[0]).find(Boolean),phone=texts.map(t=>t.replace(new RegExp(MAIL,'gi'),' ').match(PHONE)?.[0]).find(p=>p&&p.replace(/\D/g,'').length>=9);
    return {mail,phone:phone?.trim()};
  }
  const booking=()=>{const u=str(get('visit.bookingUrl'));return (u&&u!=='#')||root.dataset.reservations==='ready'};
  const dialog=$('#reserve-dialog');
  function contact(){
    if(!dialog)return;
    const {mail,phone}=ways();let box=$('.sl-contacto',dialog);
    if(!box){box=document.createElement('div');box.className='sl-contacto';dialog.append(box);dialog.classList.add('sin-muestra');dialog.setAttribute('aria-labelledby','sl-titulo')}
    const h=document.createElement('h2'),p=document.createElement('p'),out=[h,p];h.id='sl-titulo';h.className='display';
    h.textContent=str(get('brand.name'))||(en()?'Bookings':'Reservas');p.textContent=en()?'Book directly with the restaurant.':'Reserva directamente con el restaurante.';
    const link=(href,label)=>{const a=document.createElement('a');a.href=href;a.textContent=label;out.push(a)};
    if(phone)link('tel:'+phone.replace(/(?!^\+)\D/g,''),(en()?'Call ':'Llamar al ')+phone);
    if(mail)link('mailto:'+mail,(en()?'Write to ':'Escribir a ')+mail);
    if(box.dataset.firma!==out.map(n=>n.textContent).join('|')){box.dataset.firma=out.map(n=>n.textContent).join('|');box.replaceChildren(...out)}
    $('.modal-close',dialog)?.setAttribute('aria-label',en()?'Close':'Cerrar');
  }

  /* ---- repaso ---- */
  let last='';
  function review(){
    if(root.dataset.restaurantCloud!=='site'||!window.RestaurantStudioConfig)return;
    const {mail,phone}=ways(),book=booking()||!!mail||!!phone;
    root.classList.toggle('sl-sin-reserva',!book);if(!booking())contact();
    for(const s of SECTIONS){
      const mine=!!s.media&&ownMedia(s.media),has=s.dishes?!!$('#orbit-stage .orbit-dish'):filled(s.texts)||mine;
      s.el.classList.toggle('sl-vacia',!has&&!guest(s));
      if(s.box){$(s.box,s.el)?.classList.toggle('sl-vacia',!mine);s.el.classList.toggle('sl-sin-foto',!mine)}
    }
    const title=$('#orbital-title');if(title&&/^\s*The Orbital Menu\s*$/i.test(title.textContent))title.textContent=en()?'The menu':'La carta';
    const hero=$('.hero');
    if(hero){
      hero.classList.toggle('sl-sin-foto',!ownMedia('hero'));
      let name=$('.sl-nombre',hero);const need=$('.hero-grid[data-hero-empty="1"]',hero)?str(get('brand.name')):'';
      if(need){if(!name){name=document.createElement('p');name.className='sl-nombre display';hero.append(name)}if(name.textContent!==need)name.textContent=need}
      else if(name)name.textContent='';
    }
    /* un enlace del menú que ya no lleva a ninguna parte */
    for(const a of $$('.desktop-nav a[href^="#"],.mobile-actions a[href^="#"],.hero .text-link[href^="#"]')){
      const id=a.getAttribute('href').slice(1),to=id&&document.getElementById(id);a.classList.toggle('sl-vacia',!!to&&to.classList.contains('sl-vacia'));
    }
    /* si no queda nada, ni barra vacía ni «desliza» hacia ningún sitio */
    const bar=$('.mobile-actions'),off=n=>n.classList.contains('sl-vacia')||(!book&&n.classList.contains('reserve-open'));
    bar?.classList.toggle('sl-vacia',[...bar.children].every(off));
    $('#scroll-hint')?.classList.toggle('sl-vacia',$$('main>section').every(n=>n===hero||n.classList.contains('sl-vacia')));
    const now=$$('.sl-vacia').length+'|'+root.className;if(now!==last){last=now;window.ScrollTrigger?.refresh?.()}
  }
  let wait=0;const soon=()=>{if(!wait)wait=setTimeout(()=>{wait=0;review()},120)};
  document.addEventListener('restaurant:config-applied',()=>{review();soon()});window.addEventListener('restaurant:locale-change',soon);
  /* los motores llegan después y a su ritmo: se repasa mientras la página se monta */
  const watch=new MutationObserver(soon),main=$('main');if(main)watch.observe(main,{childList:true,subtree:true});
  new MutationObserver(soon).observe(root,{attributes:true,attributeFilter:['data-restaurant-cloud','data-reservations','data-locale']});
  setTimeout(()=>watch.disconnect(),20000);
  window.RestaurantSiteClean=Object.freeze({review});
})();
