/* FICHA 61 — AMBIENTE SONORO EN LA WEB

   Solo se activa si la marca aporta su música Y confirma en el Studio que tiene permiso de
   uso (titular y nota de licencia). Sin esa confirmación no aparece nada.

   - Reproducción VOLUNTARIA: nunca suena sola; el visitante pulsa «Música».
   - Volumen, y SILENCIO PERSISTENTE: si el visitante la silencia, sigue silenciada en las
     siguientes visitas (localStorage, sin datos personales).
   - Se pausa al cambiar de pestaña y se reanuda solo si estaba sonando.
   - Se DETIENE al iniciar la carta sonora (lectura en voz alta).
   - Archivo propio de la marca: `assets/…`, `https://…` o una referencia de la Media Library
     (`media:…`). Ningún servicio de streaming de terceros (ficha 04).

   Datos: modules.ambient = {enabled, src, title, license:{confirmed, holder, note}}
*/
(() => {
  'use strict';
  const PREF='restaurant.ambient.prefs';
  const str=(v,m=160)=>String(v??'').trim().slice(0,m);

  /* ---------- puro ---------- */
  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const l=r.license&&typeof r.license==='object'?r.license:{};
    return {enabled:r.enabled===true,src:str(r.src,400),title:str(r.title,80),
      license:{confirmed:l.confirmed===true,holder:str(l.holder,80),note:str(l.note,200)}};
  }
  const safeSrc=s=>/^(https:\/\/|\.?\/?assets\/|media:)/i.test(s)?s:'';
  /* activo solo con música, permiso confirmado y titular indicado */
  function active(c){
    const reasons=[];
    if(!c.enabled)reasons.push('apagado');
    if(!safeSrc(c.src))reasons.push('sin archivo de música propio');
    if(!c.license.confirmed)reasons.push('sin permiso de uso confirmado');
    if(!c.license.holder)reasons.push('falta el titular de los derechos');
    return {on:reasons.length===0,reasons};
  }
  const prefs=raw=>{const p=raw&&typeof raw==='object'?raw:{};const v=Number(p.volume);return {muted:p.muted===true,volume:Number.isFinite(v)?Math.max(0,Math.min(1,v)):.5}};
  const api={normalize,active,safeSrc,prefs};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window==='undefined'||typeof document==='undefined')return;
  if(window.RestaurantAmbient)return;

  /* ---------- web ---------- */
  const get=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const set=(p,v)=>window.RestaurantStudioConfig?.set?.(p,v);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const loadPrefs=()=>{try{return prefs(JSON.parse(localStorage.getItem(PREF)||'{}'))}catch{return prefs({})}};
  const savePrefs=p=>{try{localStorage.setItem(PREF,JSON.stringify(p))}catch{}};
  let box=null,audio=null,srcKey='',wasPlaying=false;

  async function resolve(src){
    if(src.startsWith('media:'))return (await window.RestaurantMedia?.url?.(src.slice(6)))||'';
    return src;
  }
  function style(){
    if(document.getElementById('amb-styles'))return;
    const s=el('style');s.id='amb-styles';s.textContent=`
.amb{position:fixed;left:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:999px;background:rgb(12 12 10 / .78);color:#f4efe4;backdrop-filter:blur(8px);font:13px system-ui}
.amb button{font:inherit;min-height:36px;min-width:36px;padding:0 12px;border-radius:999px;border:1px solid rgb(244 239 228 / .5);background:transparent;color:inherit;cursor:pointer}
.amb button:focus-visible,.amb input:focus-visible{outline:2px solid #f4efe4;outline-offset:2px}
.amb input[type=range]{width:84px;accent-color:#f4efe4}.amb[data-state=playing] [data-amb-play]{background:#f4efe4;color:#151512}
.amb small{opacity:.75;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:520px){.amb small{display:none}.amb input[type=range]{width:64px}}`;
    document.head.append(s);
  }
  function unmount(){audio?.pause();audio=null;box?.remove();box=null;srcKey='';delete document.documentElement.dataset.ambient}
  async function mount(){
    const c=normalize(get('modules.ambient')),st=active(c);
    if(!st.on){unmount();return}
    const key=c.src+'|'+c.title;
    if(box&&key===srcKey)return;
    unmount();srcKey=key;style();
    const p=loadPrefs();
    audio=new Audio();audio.loop=true;audio.preload='none';audio.volume=p.volume;audio.muted=p.muted;
    audio.src=await resolve(safeSrc(c.src));
    box=el('div','amb');box.setAttribute('role','group');box.setAttribute('aria-label','Música de ambiente');box.dataset.state='paused';
    const play=el('button','','♪ Música');play.type='button';play.dataset.ambPlay='';play.setAttribute('aria-pressed','false');
    const mute=el('button','',p.muted?'Activar sonido':'Silenciar');mute.type='button';mute.dataset.ambMute='';mute.setAttribute('aria-pressed',String(p.muted));
    const vol=el('input');vol.type='range';vol.min='0';vol.max='1';vol.step='0.05';vol.value=String(p.volume);vol.dataset.ambVolume='';vol.setAttribute('aria-label','Volumen');
    const credit=el('small','',c.title?`${c.title} · © ${c.license.holder}`:`© ${c.license.holder}`);credit.dataset.ambCredit='';
    const sync=()=>{const on=!audio.paused;box.dataset.state=on?'playing':'paused';play.setAttribute('aria-pressed',String(on));play.textContent=on?'❚❚ Pausa':'♪ Música'};
    play.onclick=async()=>{if(audio.paused){try{await audio.play()}catch{}}else audio.pause();sync()};
    mute.onclick=()=>{audio.muted=!audio.muted;const q={...loadPrefs(),muted:audio.muted};savePrefs(q);mute.textContent=audio.muted?'Activar sonido':'Silenciar';mute.setAttribute('aria-pressed',String(audio.muted))};
    vol.oninput=()=>{audio.volume=Number(vol.value);savePrefs({...loadPrefs(),volume:audio.volume})};
    audio.addEventListener('play',sync);audio.addEventListener('pause',sync);
    box.append(play,mute,vol,credit);document.body.append(box);
    document.documentElement.dataset.ambient='ready';
  }
  /* Al iniciar la carta sonora (ficha 16, voz local) se detiene la música: cualquier lectura
     en voz alta del navegador la para. También vale el evento genérico `restaurant:voice-start`. */
  const stopForVoice=()=>{if(audio&&!audio.paused){audio.pause();wasPlaying=false;document.documentElement.dataset.ambientStoppedBy='voz'}};
  window.addEventListener('restaurant:voice-start',stopForVoice);
  const synth=window.speechSynthesis;
  if(synth&&typeof synth.speak==='function'&&!synth.__ambientWrapped){
    const speak=synth.speak.bind(synth);
    try{synth.speak=u=>{stopForVoice();return speak(u)};synth.__ambientWrapped=true}catch{}
  }

  document.addEventListener('visibilitychange',()=>{
    if(!audio)return;
    if(document.hidden){wasPlaying=!audio.paused;audio.pause()}
    else if(wasPlaying){audio.play().catch(()=>{});wasPlaying=false}
  });

  /* ---------- Studio ---------- */
  let panel=null,navButton=null;
  function renderPanel(){
    if(!panel)return;
    const c=normalize(get('modules.ambient')),st=active(c);
    const P='modules.ambient';
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','FICHA 61 · AMBIENTE'),el('h3','','Ambiente sonoro'),
      el('p','','Solo con música de la marca y permiso de uso. Nunca suena sola: el visitante la activa, y si la silencia queda silenciada.'));
    const f=(label,node)=>{const l=el('label','amb-field');l.append(el('span','',label),node);return l};
    const chk=(label,path,val,attr)=>{const l=el('label','amb-field amb-check');const i=el('input');i.type='checkbox';i.checked=val;i.dataset[attr]='';i.onchange=()=>set(path,i.checked);l.append(i,el('span','',' '+label));return l};
    const txt=(path,val,max,ph,attr)=>{const i=el('input');i.type='text';i.maxLength=max;i.value=val;i.placeholder=ph;i.dataset[attr]='';i.onchange=()=>set(path,i.value.trim());return i};
    const status=el('p','studio-help',st.on?'Activo en la web.':`Inactivo: ${st.reasons.join(', ')}.`);status.dataset.ambStatus='';
    panel.replaceChildren(intro,
      chk('Mostrar «Música» en la web',`${P}.enabled`,c.enabled,'ambEnabled'),
      f('Archivo de música (assets/…, https://… o media:…)',txt(`${P}.src`,c.src,400,'assets/audio/ambiente.mp3','ambSrc')),
      f('Título que se muestra',txt(`${P}.title`,c.title,80,'Ej.: Sesión de sobremesa','ambTitle')),
      chk('La marca tiene permiso de uso de esta música en la web',`${P}.license.confirmed`,c.license.confirmed,'ambLicense'),
      f('Titular de los derechos',txt(`${P}.license.holder`,c.license.holder,80,'Ej.: Estudio Sonoro QA','ambHolder')),
      f('Nota de licencia (tipo, territorio, caducidad)',txt(`${P}.license.note`,c.license.note,200,'Ej.: licencia de uso web, España, hasta 2027','ambNote')),
      status);
  }
  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Ambiente');navButton.type='button';navButton.dataset.panel='ambient';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      if(!panel){panel=el('section','studio-panel amb-panel');panel.dataset.panel='ambient';panel.hidden=true;document.querySelector('#studio-scroll')?.append(panel);
        const css=el('style');css.textContent='.amb-panel .amb-field{display:grid;gap:4px;margin:0 0 10px}.amb-panel .amb-check{display:flex;gap:6px;align-items:center}.amb-panel input[type=text]{width:100%;font:inherit}';document.head.append(css)}
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      renderPanel();
    });
    document.documentElement.dataset.ambientStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{
    mount();const a=document.activeElement;if(panel&&!panel.hidden&&!(a&&panel.contains(a)&&a.matches('input[type=text]')))renderPanel()})});
  const timer=setInterval(()=>{if(install())clearInterval(timer)},200);setTimeout(()=>clearInterval(timer),30000);
  mount();
  window.RestaurantAmbient=Object.freeze({...api,mount,audio:()=>audio});
})();
