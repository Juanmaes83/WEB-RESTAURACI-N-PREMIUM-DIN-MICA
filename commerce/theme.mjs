/* FS06 · Tokens de marca para la tienda de ensayo: fondo, tinta, contraste, foco, radio y acento.
   `modules.storefront.theme` = {mode:'auto'|'light'|'dark', accent:'#rrggbb', radius:0..28}.
   Puro: sin DOM. `tokens()` devuelve variables CSS que la tienda aplica en su sección y en sus
   diálogos. Garantías: tinta sobre fondo ≥ 7:1, texto apagado ≥ 4.5:1, el texto sobre el
   acento elige negro o blanco por contraste (≥ 4.5:1) y el foco se ve sobre el fondo (≥ 3:1). */
export const MODES=['auto','light','dark'];
const HEX=/^#([0-9a-f]{6})$/i;
const clampN=(v,a,b,f)=>{const n=Number(v);return Number.isFinite(n)?Math.min(b,Math.max(a,Math.round(n))):f};

export function normalizeTheme(raw){
  const t=raw&&typeof raw==='object'?raw:{};
  return {
    mode:MODES.includes(t.mode)?t.mode:'auto',
    accent:HEX.test(String(t.accent||''))?String(t.accent).toLowerCase():'#d8ff4f',
    radius:clampN(t.radius,0,28,16)
  };
}

const rgb=hex=>{const n=parseInt(hex.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const lin=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};
export const luminance=hex=>{const [r,g,b]=rgb(hex);return .2126*lin(r)+.7152*lin(g)+.0722*lin(b)};
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};

const PALETTE={
  light:{bg:'#ece6da',surface:'#f5f0e7',ink:'#080807',muted:'#5d5a52'},
  dark:{bg:'#11110f',surface:'#1c1b18',ink:'#f3eee4',muted:'#b9b2a4'}
};

export const scheme=(mode,prefersDark)=>mode==='auto'?(prefersDark?'dark':'light'):mode;

export function tokens(raw,prefersDark=false){
  const t=normalizeTheme(raw),s=scheme(t.mode,prefersDark),p=PALETTE[s];
  const onAccent=contrast(t.accent,'#000000')>=contrast(t.accent,'#ffffff')?'#000000':'#ffffff';
  /* el foco usa el acento si se ve sobre el fondo; si no, la tinta */
  const focus=contrast(t.accent,p.bg)>=3?t.accent:p.ink;
  /* el acento como texto sobre el fondo solo si llega a AA; si no, se acerca a la tinta */
  let accentText=t.accent;for(let i=1;i<=10&&contrast(accentText,p.bg)<4.5;i++)accentText=mix(t.accent,p.ink,i/10);
  return {scheme:s,vars:{
    '--fs-paper':p.bg,'--fs-cream':p.surface,'--fs-ink':p.ink,'--fs-muted':p.muted,
    '--fs-line':s==='dark'?'rgba(243,238,228,.18)':'rgba(8,8,7,.14)',
    '--fs-accent':t.accent,'--fs-on-accent':onAccent,'--fs-accent-text':accentText,
    '--fs-focus':focus,'--fs-radius':`${t.radius}px`
  }};
}
