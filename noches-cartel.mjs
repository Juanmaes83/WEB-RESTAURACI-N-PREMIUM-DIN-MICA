/* El cartel de una noche: la pieza de Codex (labs/campanas-eventos) con la marca de la casa y aire de cartel impreso. Lo usan la página del cliente y el Studio.
   labs/ no se toca: es una hoja encima. */
import {mount} from './labs/campanas-eventos/index.mjs';
import {vestir,escenaDe} from './experiencias-marca.mjs';
export function hojaCartel(marca){
  const {p,f,glow}=escenaDe(marca);
  return `article{display:flex;flex-direction:column;align-items:center;padding:0 0 26px;overflow:hidden;border:1px solid ${p.edge};outline:0;border-radius:20px;background:linear-gradient(${glow},${p.bg});box-shadow:0 26px 60px #0007}
article .cover{order:-1;width:100%;height:clamp(200px,42svh,400px);object-fit:cover;margin:0 0 22px;border-radius:0}
article:not(:has(.cover)){padding-top:44px}
article .progress{margin:0;padding:7px 16px;border-radius:99px;background:${p.brand};color:${p.onBrand};box-shadow:inset 0 0 0 1px ${p.brandEdge};font:600 15px/1.2 system-ui,sans-serif;letter-spacing:0;text-transform:none}
article h1{font-size:clamp(38px,9vw,68px);line-height:1;margin:16px 18px 12px;color:${p.fg};text-wrap:balance}
article time{font-size:18px;line-height:1.35;padding:0 18px;color:${p.brandText};font-weight:600}.zone{color:${p.mute}}
article .resultado{width:100%;margin:18px 0 0;padding:0 18px;box-sizing:border-box}article .resultado button{margin:4px}
article .resultado .primary~.primary,article .resultado .primary~.primary:hover{background:transparent;color:${p.fg};box-shadow:inset 0 0 0 1px ${p.edge}}
main h2{margin:34px auto 10px;font-size:28px;color:${p.fg}}
ol{list-style:none;border-top:1px solid ${p.line}}li{gap:18px;padding:13px 0;border-color:${p.line};font-size:17px}li strong{flex:none;min-width:62px;color:${p.brandText};font:${f.weight} 21px/1.1 ${f.stack}}
main>.resultado{display:grid;gap:12px}main>.resultado>div:not([role]){display:grid;grid-template-columns:96px minmax(0,1fr);gap:16px;align-items:center;margin:0;padding:12px;text-align:left;background:${p.field};border:1px solid ${p.line};border-radius:16px}
main>.resultado>div:not([role]):not(:has(img)){grid-template-columns:minmax(0,1fr)}main>.resultado img{width:96px;height:96px;margin:0;object-fit:cover;border-radius:12px}main>.resultado strong{font-size:21px;margin-bottom:4px}
main>.resultado>button{position:static;justify-self:center}`;
}
export function cartel(sitio,{evento,menu,marca,lang='es',brand='',eventActions=[],actions=[],onAction,now,extra=''}){
  const fin=mount(sitio,{lang,brand,menu,event:evento,eventActions,actions,onAction,now});
  if(marca)vestir(sitio,marca,document,hojaCartel(marca)+extra);
  return fin;
}
