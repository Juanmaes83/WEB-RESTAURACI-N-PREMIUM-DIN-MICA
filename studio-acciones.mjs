// AR01 · Un único panel por Studio. La sesión queda en el cierre de la vista privada.
export async function mount({token,projectId}){
  const studio=document.querySelector('#studio'),nav=studio?.querySelector('.studio-nav');
  const scroll=studio?.querySelector('#studio-scroll');
  const ready=()=>projectId&&window.RestaurantLocal?.id()===projectId&&
    scroll?.querySelector('[data-panel="publicar-redes"]')&&!nav?.querySelector('[data-panel="acciones"]');
  if(!nav||!ready()||!token)return;
  try{
    if(!await token())return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:projectId,action:'acciones-status'})});
    const d=await r.json();
    if(!r.ok||d.ok!==true||d.enabled!==true||!ready())return;
  }catch{return}
  const I=window.RestaurantIdiomas;
  I.add({'Acciones':'Actions','Nueva acción':'New action','Todavía no hay acciones.':'No actions yet.'});
  const btn=document.createElement('button'),panel=document.createElement('section');
  btn.type='button';
  btn.dataset.panel='acciones';
  panel.className='studio-panel';
  panel.dataset.panel='acciones';
  panel.hidden=true;
  const host=document.createElement('div');
  host.className='fs-acciones';
  panel.append(host);
  const title=()=>{btn.textContent=I.t('Acciones');panel.setAttribute('aria-label',btn.textContent)};
  title();
  I.onChange(title);
  btn.addEventListener('click',()=>{
    for(const b of nav.querySelectorAll('button'))b.classList.toggle('active',b===btn);
    for(const p of studio.querySelectorAll('.studio-panel'))p.hidden=p!==panel;
    scroll.scrollTop=0;
  });
  const empty=document.createElement('p'),create=document.createElement('button');
  create.type='button';
  create.disabled=true;
  create.style.minHeight='44px';
  const translate=()=>{empty.textContent=I.t('Todavía no hay acciones.');create.textContent=I.t('Nueva acción')};
  translate();
  I.onChange(translate);
  host.append(empty,create);
  scroll.append(panel);
  nav.append(btn);
}
