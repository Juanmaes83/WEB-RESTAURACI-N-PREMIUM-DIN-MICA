/* Los envases para llevar (F3, encargo de Juan del 28/12): qué tipos hay, cuál toca y qué se imprime. Puro: sin red y sin DOM.
   Se guarda en modules.packaging. Todo tiene un valor por defecto: sin tocar nada ya sale la caja con el nombre y el color del local */
export const TYPES=Object.freeze({
  restaurante:{es:'Caja de restaurante',en:'Restaurant box',color:'#b98a58',steam:.6},
  pizza:{es:'Caja de pizza',en:'Pizza box',color:'#c39a6b',steam:1},
  hamburguesa:{es:'Caja de hamburguesa',en:'Burger box',color:'#c39a6b',steam:.8},
  wok:{es:'Cubo asiático',en:'Noodle box',color:'#f3eee4',steam:1},
  sushi:{es:'Caja de sushi',en:'Sushi box',color:'#1d1b1a',steam:0},
  india:{es:'Caja de curris y naan',en:'Curry and naan box',color:'#c39a6b',steam:1},
  pasteleria:{es:'Caja de pastelería',en:'Pastry box',color:'#f6e9e4',steam:0},
  bolsa:{es:'Bolsa de papel',en:'Paper bag',color:'#c39a6b',steam:0},
});
export const COLORS=Object.freeze([['#c39a6b','Kraft'],['#f3eee4','Blanco roto'],['#1d1b1a','Negro'],['#7a1f2b','Burdeos'],['#1f4d3a','Verde botella'],['#24365c','Azul noche'],['#d9a441','Mostaza'],['#b04a32','Teja']]);
const WORDS=[
  ['pizza',/\b(pizzas?|calzones?|focaccias?|margherita|margarita de b[uú]fala|diavola|quattro|napolitanas?)\b/],
  ['hamburguesa',/\b(hamburguesas?|burgers?|cheeseburgers?|smash|patty)\b/],
  ['sushi',/\b(sushi|makis?|uramakis?|nigiris?|sashimis?|temakis?|gunkans?|futomakis?)\b/],
  ['wok',/\b(wok|noodles?|fideos|ramen|udon|soba|yakisoba|pad thai|chow mein|arroz frito|gyozas?|dim sum|baos?|tallarines (?:chinos|salteados))\b/],
  ['india',/\b(currys?|curris?|tikka|masala|naan|biryanis?|tandoori|samosas?|dal|paneer|korma|vindaloo|chapatis?|lassi)\b/],
  ['pasteleria',/\b(tartas?|pasteles?|cupcakes?|macarons?|croissants?|cruasan(?:es)?|cookies?|galletas|brownies?|donuts?|bollos?|bizcochos?|milhojas|palmeras?|magdalenas)\b/],
  ['bolsa',/\b(bocadillos?|bocatas?|sandwich(?:es)?|kebabs?|durum|burritos?|tacos?|wraps?|baguettes?|pan de|barra de pan)\b/],
];
const plain=s=>String(s||'').toLowerCase().normalize('NFD').replace(/(?![\u0303])[\u0300-\u036f]/g,'').normalize('NFC');
/* qué envase pide una lista de platos [{name,qty}]. Gana el tipo con más unidades; empate o ninguna pista: null */
export function guess(lines){
  const n={};let all=0;for(const l of lines||[]){const w=plain(l?.name),q=Math.max(1,Number(l?.qty)||1);all+=q;for(const [t,re] of WORDS)if(re.test(w)){n[t]=(n[t]||0)+q;break}}
  /* el postre acompaña: solo manda la pastelería si es más de la mitad */
  const e=Object.entries(n).filter(([t,q])=>t!=='pasteleria'||q>all/2).sort((a,b)=>b[1]-a[1]);
  return !e.length||e[1]&&e[1][1]===e[0][1]?null:e[0][0];
}
const hex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():null,txt=(v,n)=>String(v??'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
export const safeUrl=v=>{try{const u=new URL(String(v||''));return u.protocol==='https:'&&!u.username&&String(v).length<=300?u.href:null}catch{return null}};
/* lo guardado en el Studio → lo que se puede usar. Lo que no se entiende vuelve a su valor por defecto */
export function normalize(raw){
  const r=raw&&typeof raw==='object'?raw:{},pick=(v,l,d)=>l.includes(v)?v:d;
  return {type:pick(r.type,['auto',...Object.keys(TYPES)],'auto'),color:hex(r.color),inside:hex(r.inside),name:txt(r.name,40),tagline:txt(r.tagline,60),phone:txt(r.phone,24).replace(/[^\d+() .-]/g,''),web:txt(r.web,60),social:txt(r.social,40),
    logo:pick(r.logo,['color','placa','tinta','no'],'color'),qr:pick(r.qr,['carta','web','no'],'carta'),qrUrl:safeUrl(r.qrUrl)};
}
/* el envase de este pedido: el que eligió el local; si puso «según el pedido», el de los platos, y si no hay pista, el que más vende su carta */
export const choose=(pack,lines,house)=>pack.type!=='auto'?pack.type:guess(lines)||(TYPES[house]?house:'restaurante');
export const luma=h=>{const n=parseInt(h.slice(1),16),f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};
export const contrast=(a,b)=>{const x=luma(a),y=luma(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* tinta que se lee sobre ese cartón: la del local si llega a 3:1; si no, oscura o clara */
export const ink=(paper,wish)=>wish&&contrast(paper,wish)>=3?wish:contrast(paper,'#241a14')>=contrast(paper,'#fff8ec')?'#241a14':'#fff8ec';
export const colors=(type,pack,accent)=>{const out=pack.color||TYPES[type].color,ins=pack.inside||(luma(out)>.3||type==='pizza'?mix(out,'#ffffff',.28):'#e9dcc6');return {out,ins,onOut:ink(out),accOut:ink(out,accent),onIns:ink(ins),accIns:ink(ins,accent)}};
export function mix(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')}
