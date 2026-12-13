(() => {
  'use strict';

  const MESSAGE = 'restaurant-studio-preview:snapshot';
  const READY = 'restaurant-studio-preview:ready';
  const SYNCED = 'restaurant-studio-preview:synced';
  const desktop = {width: 1440, height: 900};
  const mobile = {width: 390, height: 844};
  const stage = document.getElementById('pilot-stage');
  const frameSize = document.getElementById('pilot-frame-size');
  const device = document.getElementById('pilot-device');
  const message = document.getElementById('pilot-status');
  const menuButton = document.getElementById('pilot-menu');
  const controls = document.querySelector('.pilot-controls');
  const restaurantButtons = [...controls.querySelectorAll('[data-restaurant]')];
  const variantButtons = [...controls.querySelectorAll('[data-variant]')];
  const mareaDirection = [
    {word: 'COSTA', accent: '#e8d8b7', backgroundColor: '#0b2427'},
    {word: 'BRASA', accent: '#d99d72', backgroundColor: '#301b13'},
    {word: 'LIMÓN', accent: '#e2e8a4', backgroundColor: '#202819'}
  ];
  let restaurant = 'lumina';
  let variant = 'depth-carousel';
  let frame;
  let config;
  let timeout;
  let revision = 0;
  let marea;

  function setBusy(busy, text){
    stage.setAttribute('aria-busy', String(busy));
    menuButton.disabled = busy || !frame;
    message.textContent = text;
  }

  function fit(){
    if(!frame)return;
    const {width,height} = device.value === 'mobile' ? mobile : desktop;
    const padding = parseFloat(getComputedStyle(stage).paddingLeft) * 2;
    const scale = Math.min(1, Math.max(1, stage.clientWidth - padding) / width);
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    frameSize.style.width = Math.floor(width * scale) + 'px';
    frameSize.style.height = Math.ceil(height * scale) + 'px';
  }

  function showMenu(){
    frame?.contentDocument?.getElementById('signature')?.scrollIntoView({block:'start',behavior:'instant'});
  }

  async function readProject(key){
    if(key === 'lumina')return structuredClone(window.RestaurantDefaults);
    marea ??= fetch('../../presets/MAREA-CLASS06.json').then(response=>{
      if(!response.ok)throw new Error('No se pudo cargar la configuración de MAREA.');
      return response.json();
    }).catch(error=>{marea = undefined; throw error;});
    const runtime = window.RestaurantProjectModel.importJSON(await marea);
    const source = runtime.config;
    const dishes = source.dishes.map((dish,index)=>({
      ...dish,
      image: new URL('./media/' + dish.id + '.webp', location.href).href,
      depthCarousel: {...dish.depthCarousel, ...mareaDirection[index]}
    }));
    return {...source, dishes};
  }

  async function render(){
    const current = ++revision;
    clearTimeout(timeout);
    frame?.remove();
    frame = undefined;
    restaurantButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.restaurant === restaurant)));
    variantButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.variant === variant)));
    setBusy(true, 'Cargando la carta…');
    try{
      const source = await readProject(restaurant);
      if(current !== revision)return;
      config = {...source, motion:{...source.motion, orbitalStyle:variant}};
      frame = document.createElement('iframe');
      frame.title = 'Carta de ' + config.brand.name;
      const url = new URL('../../',location.href);
      url.searchParams.set('studioPreview','1');
      frame.src = url.href;
      frameSize.replaceChildren(frame);
      fit();
      timeout = setTimeout(()=>{
        if(current !== revision)return;
        frame.remove();
        frame = undefined;
        setBusy(false,'La carta no ha terminado de cargar. Vuelve a seleccionar el restaurante.');
      },20000);
    }catch(error){
      if(current === revision)setBusy(false,error.message);
    }
  }

  window.addEventListener('message',event=>{
    if(event.origin !== location.origin || event.source !== frame?.contentWindow)return;
    if(event.data?.type === READY){
      frame.contentWindow.postMessage({type:MESSAGE, config},location.origin);
    }else if(event.data?.type === SYNCED){
      clearTimeout(timeout);
      fit();
      showMenu();
      setBusy(false,config.brand.name + ' · ' + (variant === 'elegant' ? 'Órbita' : 'Cinematic Depth Carousel'));
    }
  });

  controls.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if(!button)return;
    if(button === menuButton){showMenu();return;}
    if(button.dataset.restaurant)restaurant = button.dataset.restaurant;
    if(button.dataset.variant)variant = button.dataset.variant;
    render();
  });
  device.addEventListener('change',()=>{fit();requestAnimationFrame(showMenu);});
  new ResizeObserver(fit).observe(stage);
  render();
})();

