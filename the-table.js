// The Table · la acción se delega en el mismo botón que utiliza la cabecera.
(() => {
  const hero = document.querySelector('.hero');
  const reserve = document.querySelector('.topbar .reserve-open');
  if (!hero || !reserve) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = document.createElement('button');
  scene.className = 'table-invitation';
  scene.type = 'button';
  scene.innerHTML = `
    <span class="tt-stage" aria-hidden="true">
      <span class="tt-seat"></span><span class="tt-seat"></span>
      <span class="tt-wood">
        <span class="tt-silver"></span><span class="tt-silver"></span>
        <span class="tt-flame"></span>
      </span>
    </span>
    <span class="tt-title"></span><span class="tt-action"></span>`;
  const stage = scene.querySelector('.tt-stage');
  function sync() {
    const active = window.RestaurantStudioConfig?.get('brand.name') === 'LÚMINA';
    document.documentElement.classList.toggle('has-table', active);
    if (!active) return scene.remove();
    const en = document.documentElement.lang.startsWith('en') || /^reserve|^book/i.test(reserve.textContent.trim());
    scene.querySelector('.tt-title').textContent = en ? 'Your table awaits' : 'Tu mesa te espera';
    scene.querySelector('.tt-action').textContent = en ? 'Reserve a table' : 'Reservar mesa';
    if (!scene.isConnected) hero.append(scene);
  }
  document.addEventListener('restaurant:config-applied', sync);
  new MutationObserver(sync).observe(reserve, {childList:true, subtree:true, characterData:true});
  new MutationObserver(sync).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  sync();

  // La apertura es síncrona incluso para proveedores que necesitan un gesto real.
  scene.addEventListener('click', () => {
    const start = stage.getBoundingClientRect();
    reserve.click();
    const dialog = document.querySelector('#reservations:not([hidden]), #reserve-dialog[open]');
    if (!dialog) return;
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
    animation = flight.animate(frames, {duration:1080,easing:'cubic-bezier(.4,.02,.36,1)'});
    // El plano llega tras consultar disponibilidad. El vuelo nunca retiene una mesa.
    const sheet = dialog.querySelector('.rv-sheet');
    const reveal = sheet?.animate([{opacity:0},{opacity:0,offset:.34},{opacity:1}], {duration:850});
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

  });
})();
