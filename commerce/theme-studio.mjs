/* FS06 · Tema de la tienda en el Studio (Pedido, ?tienda=ensayo).
   Guarda `modules.storefront.theme` = {mode, accent, radius}. «Usar los colores del sitio» lo borra
   (la tienda vuelve a sus colores de siempre). Enseña el contraste resultante para que el
   propietario vea que el texto sigue siendo legible (AA). */
import {normalizeTheme,tokens,contrast,MODES} from './theme.mjs';

const W=window,D=document,KEY='modules.storefront.theme';
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const write=v=>W.RestaurantStudioConfig.patch({[KEY]:v},{immediate:true});
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const NAMES={auto:'Según el dispositivo',light:'Claro',dark:'Oscuro'};

export function report(raw,prefersDark=false){
  const v=tokens(raw,prefersDark).vars;
  return {ink:contrast(v['--fs-ink'],v['--fs-paper']),muted:contrast(v['--fs-muted'],v['--fs-paper']),
    onAccent:contrast(v['--fs-on-accent'],v['--fs-accent']),focus:contrast(v['--fs-focus'],v['--fs-paper'])};
}

export function mount(panel){
  if(panel.querySelector('.fs-theme-admin'))return;
  const box=el('section','fs-admin fs-theme-admin');box.setAttribute('aria-labelledby','fs-theme-t');
  const h=el('h4','fs-admin-title','Tema de la tienda · ensayo');h.id='fs-theme-t';
  const status=el('p','fs-admin-status');status.setAttribute('role','status');
  const fs=el('fieldset','fs-theme-modes');fs.append(el('legend','','Modo'));
  const radios=MODES.map(m=>{const l=el('label','fs-admin-feat');const r=el('input');r.type='radio';r.name='fs-theme-mode';r.value=m;l.append(r,D.createTextNode(' '+NAMES[m]));fs.append(l);return r});
  const accL=el('label','fs-admin-field','Color de acento ');const acc=el('input');acc.type='color';acc.dataset.fsTheme='accent';accL.append(acc);
  const radL=el('label','fs-admin-field','Redondeo ');const rad=el('input');rad.type='range';rad.min='0';rad.max='28';rad.step='2';rad.dataset.fsTheme='radius';radL.append(rad);
  const reset=el('button','','Usar los colores del sitio');reset.type='button';
  const info=el('p','fs-admin-help');
  box.append(h,fs,accL,radL,reset,info,status);panel.append(box);
  const cur=()=>normalizeTheme(get(KEY));
  const render=()=>{
    const raw=get(KEY),t=normalizeTheme(raw);
    radios.forEach(r=>{r.checked=!!raw&&r.value===t.mode});acc.value=t.accent;rad.value=String(t.radius);
    const r=report(t,W.matchMedia?.('(prefers-color-scheme: dark)').matches);
    info.textContent=raw?`Contraste: texto ${r.ink.toFixed(1)}:1 · secundario ${r.muted.toFixed(1)}:1 · botón ${r.onAccent.toFixed(1)}:1 · foco ${r.focus.toFixed(1)}:1`:'La tienda usa los colores del sitio.';
  };
  const save=patch=>{write({...cur(),...patch});render();status.textContent='Tema guardado.'};
  radios.forEach(r=>r.onchange=()=>save({mode:r.value}));
  acc.onchange=()=>save({accent:acc.value});
  rad.onchange=()=>save({radius:Number(rad.value)});
  reset.onclick=()=>{write(null);render();status.textContent='La tienda vuelve a los colores del sitio.'};
  render();
}
export function attach(){
  const find=()=>D.querySelector('#studio .studio-panel[data-panel="order"]');
  if(find()){mount(find());return}
  const mo=new MutationObserver(()=>{const p=find();if(p){mount(p);mo.disconnect()}});
  mo.observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),30000);
}
