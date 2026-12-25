// Cada escena usa la misma acción de reserva que la cabecera.
(() => {
  const hero = document.querySelector('.hero');
  const visit = document.querySelector('#visit');
  const reserve = document.querySelector('.topbar .reserve-open');
  if (!hero || !reserve || !visit) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const choice = new URLSearchParams(location.search).get('reserva');
  const mode = ['invitation','experience','restaurant'].includes(choice) ? choice : 'table';
  const seats = '<span class="tt-seat"></span><span class="tt-seat"></span>';
  const pieces = {
    table: seats + `<span class="tt-wood">
      <span class="tt-silver"></span><span class="tt-silver"></span>
      <span class="tt-flame"></span></span>`,
    invitation: `<span class="tt-letter"><span class="tt-lid"></span>
      <span class="tt-card"><b>LÚMINA</b><i></i></span>
      <span class="tt-pocket"></span><span class="tt-seal">L</span></span>`,
    experience: seats + `<span class="tt-setting">
      <span class="tt-linen"></span><span class="tt-plates"></span>
      <span class="tt-gold"></span><span class="tt-crystal"></span>
      <span class="tt-wine"></span><span class="tt-fire"></span>
      <span class="tt-flame"></span></span>`,
    restaurant: `<span class="tt-room"><span></span><span></span><span></span></span>`
  };
  const titles = {
    table:['Tu mesa te espera','Your table awaits'],
    invitation:['Una invitación privada','A private invitation'],
    experience:['Preparamos tu mesa','Setting your table'],
    restaurant:['Entra en la sala','Step inside']
  };
  const scenes = [hero,visit].map((host,index) => {
    const button = document.createElement('button');
    button.className = index ? 'tt-finale' : 'table-invitation';
    button.type = 'button';
    button.innerHTML = `<span class="tt-stage tt-${mode}" aria-hidden="true">${pieces[mode]}</span>
      <span class="tt-title"></span><span class="tt-action"></span>`;
    button.addEventListener('click', () => openScene(button));
    const stage = button.querySelector('.tt-stage');
    if (mode === 'restaurant' || mode === 'invitation') {
      button.addEventListener('pointermove', e => {
        if (reduced.matches) return;
        const rect = button.getBoundingClientRect();
        const ratio = (e.clientX-rect.left)/rect.width;
        stage.style.setProperty('--tilt', (ratio-.5)*24+'deg');
        stage.dataset.zone = ratio < .37 ? '1' : ratio < .63 ? '2' : '3';
      });
      button.addEventListener('pointerleave', () => {
        stage.style.removeProperty('--tilt');
        delete stage.dataset.zone;
      });
    }
    return {host,button,stage};
  });

  // El desplazamiento gobierna el montaje final. La portada lo reproduce al entrar.
  function progress() {
    const {button,stage} = scenes[1];
    if (!button.isConnected) return;
    const rect = button.getBoundingClientRect();
    const p = reduced.matches ? 1 : Math.max(0,Math.min(1,
      (innerHeight-rect.top)/Math.min(innerHeight*.6,rect.height*1.1)));
    stage.style.setProperty('--set',p);
  }
  if (mode === 'experience') {
    addEventListener('scroll',progress,{passive:true});
    addEventListener('resize',progress);
    reduced.addEventListener('change',progress);
  }
  function sync() {
    const active = window.RestaurantStudioConfig?.get('brand.name') === 'LÚMINA';
    document.documentElement.classList.toggle('has-table', active);
    const en = document.documentElement.lang.startsWith('en') || /^reserve|^book/i.test(reserve.textContent.trim());
    for (const {host,button} of scenes) {
      if (!active) { button.remove(); continue; }
      button.querySelector('.tt-title').textContent = titles[mode][Number(en)];
      button.querySelector('.tt-action').textContent = en ? 'Reserve a table' : 'Reservar mesa';
      const card = button.querySelector('.tt-card i');
      if (card) card.textContent = en ? 'Your table awaits' : 'Tu mesa te espera';
      if (!button.isConnected) host.append(button);
    }
    if (mode === 'experience') progress();
  }
  document.addEventListener('restaurant:config-applied', sync);
  new MutationObserver(sync).observe(reserve, {childList:true, subtree:true, characterData:true});
  new MutationObserver(sync).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  sync();

  // La apertura es síncrona incluso para proveedores que necesitan un gesto real.
  function openScene(scene) {
    const stage = scene.querySelector('.tt-stage');
    const start = stage.getBoundingClientRect();
    reserve.click();
    const dialog = document.querySelector('#reservations:not([hidden]), #reserve-dialog[open]');
    if (!dialog) return;
    dialog.querySelector('.rv-sheet')?.focus({preventScroll:true});
    let animation;
    const restore = new MutationObserver(() => {
      if (dialog.matches('[open], #reservations:not([hidden])')) return;
      restore.disconnect();
      scene.style.visibility = '';
      animation?.cancel();
      if (scene.isConnected) scene.focus({preventScroll:true});
    });
    restore.observe(dialog, {attributes:true, attributeFilter:['hidden','open']});
    if (reduced.matches) return;
    const flight = stage.cloneNode(true);
    flight.classList.add('tt-flight');
    flight.style.setProperty('--set',1);
    // El diálogo nativo se renderiza en la capa superior.
    const host = dialog.matches('dialog') ? dialog : document.body;
    host.append(flight);
    const origin = flight.getBoundingClientRect();
    const end = (dialog.querySelector('h2') || dialog).getBoundingClientRect();
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    const pose = (cx, cy, size, angle) =>
      `translate(${cx-origin.left-100}px,${cy-origin.top-100}px) rotateX(${angle}deg) scale(${size/200})`;
    const frames = [
      {transform:pose(x,y,start.width,24),opacity:1},
      {transform:pose(innerWidth*.5,innerHeight*.46,Math.min(innerWidth*.64,innerHeight*.45),0),offset:.42,opacity:1},
      {transform:pose(end.left+end.width/2,end.top+end.height/2,Math.min(64,end.width),0),opacity:0}
    ];
    animation = flight.animate(frames, {duration:mode==='invitation'?1550:1080,easing:'cubic-bezier(.4,.02,.36,1)'});
    // El plano llega tras consultar disponibilidad. El vuelo nunca retiene una mesa.
    const sheet = dialog.querySelector('.rv-sheet');
    const reveal = sheet?.animate([{opacity:0},{opacity:0,offset:.34},{opacity:1}], {duration:mode==='invitation'?1280:850});
    const align = () => {
      if (animation.playState !== 'running' || animation.currentTime > 650) return;
      const seats = [...dialog.querySelectorAll('.rv-ptable[aria-disabled="false"]')];
      const area = dialog.querySelector('.rv-plan')?.getBoundingClientRect();
      if (!area) return;
      const target = seats.map(node=>node.getBoundingClientRect()).find(rect =>
        rect.width && rect.top >= area.top && rect.bottom <= Math.min(innerHeight,area.bottom)
        && rect.left >= area.left && rect.right <= area.right);
      if (!target) return;
      frames[2].transform = pose(target.left+target.width/2,target.top+target.height/2,target.width,0);
      animation.effect.setKeyframes(frames);
    };
    const plan = new MutationObserver(align);
    if (sheet) {
      plan.observe(sheet,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-disabled']});
      requestAnimationFrame(align);
    }
    scene.style.visibility = 'hidden';
    animation.onfinish = animation.oncancel = () => {
      plan.disconnect();
      reveal?.cancel();
      flight.remove();
      scene.style.visibility = '';
    };
  }
})();
