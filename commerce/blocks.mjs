/* FS03 · Portada modular de la tienda — modelo puro (sin DOM).

   `modules.storefront.blocks`: lista [{id, type, visible, ...campos del tipo}] en el orden en
   que se muestran (la posición es el índice). Sin lista (null) la tienda es la de FS01.
   Los bloques guardan IDENTIFICADORES de plato, nunca precios: el precio sale siempre del
   catálogo. Los recomendados salen del catálogo de FS02 (`featured`), no se duplican aquí. */

export const BLOCK_TYPES={
  hero:'Portada',categories:'Carta y categorías',featured:'Recomendados',offer:'Oferta',
  composer:'Compositor',ingredients:'Ingredientes',delivery:'Recogida y entrega',story:'Historia',contact:'Contacto',
  combo:'Menú combinado'   /* FS05: las ofertas viven en modules.composer.combo */
};
export const FEATURED_MAX=8;
const text=(v,max=280)=>typeof v==='string'?v.trim().slice(0,max):'';
const ids=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()))]:[];

/* enlaces: solo anclas de la página, https, tel y mailto */
export function safeLink(url){
  const u=text(url,500);
  if(!u)return '';
  if(/^#[A-Za-z][\w-]*$/.test(u))return u;
  if(/^tel:\+?[0-9 ()-]{6,}$/.test(u))return u.replace(/\s+/g,'');
  if(/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u))return u;
  try{const p=new URL(u);return p.protocol==='https:'?p.href:''}catch{return ''}
}
/* fecha AAAA-MM-DD o '' */
const day=v=>/^\d{4}-\d{2}-\d{2}$/.test(text(v))?text(v):'';

export function normalizeBlocks(raw){
  if(!Array.isArray(raw))return null;
  const seen=new Set();
  return raw.map((b,i)=>{
    if(!b||!BLOCK_TYPES[b.type])return null;
    let id=text(b.id,40).replace(/[^a-z0-9-]/gi,'').toLowerCase()||`${b.type}-${i}`;
    while(seen.has(id))id+='-x';seen.add(id);
    const out={id,type:b.type,visible:b.visible!==false};
    if(b.type==='hero'){out.title=text(b.title,90);out.text=text(b.text)}
    if(b.type==='offer'){out.title=text(b.title,90);out.text=text(b.text);out.dishIds=ids(b.dishIds);out.from=day(b.from);out.until=day(b.until)}
    if(b.type==='ingredients'){out.dishIds=ids(b.dishIds).slice(0,6)}
    if(b.type==='delivery'){out.pickup=b.pickup!==false;out.delivery=b.delivery===true;out.text=text(b.text)}
    if(b.type==='story'){out.title=text(b.title,90);out.text=text(b.text);out.link=safeLink(b.link)||'#story';
      out.media=b.media&&typeof b.media==='object'&&safeMedia(b.media.src)?{kind:b.media.kind==='video'?'video':'image',src:safeMedia(b.media.src),alt:text(b.media.alt,140)}:null}
    if(b.type==='contact'){out.links=(Array.isArray(b.links)?b.links:[]).map(l=>({label:text(l?.label,40),href:safeLink(l?.href)})).filter(l=>l.label&&l.href).slice(0,6)}
    return out;
  }).filter(Boolean);
}
/* medios: rutas del propio sitio o https */
export function safeMedia(src){
  const s=text(src,500);
  if(!s)return '';
  if(/^(\.\/|\/)?assets\/[\w./-]+\.(webp|jpe?g|png|avif|mp4|webm)$/i.test(s))return s;
  try{const p=new URL(s);return p.protocol==='https:'?p.href:''}catch{return ''}
}

/* «hoy» en el huso del local (no en el del navegador) */
export function todayIn(tz,now=new Date()){
  try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz||'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
  catch{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
}
export function offerActive(b,today){
  if(b.from&&today<b.from)return false;
  if(b.until&&today>b.until)return false;
  return true;
}

/* lo que se pinta: visibles, ofertas vigentes y con contenido */
export function activeBlocks(raw,{now=new Date(),tz='Europe/Madrid',composer=false}={}){
  const list=normalizeBlocks(raw);
  if(!list)return null;
  const today=todayIn(tz,now);
  return list.filter(b=>b.visible&&(b.type!=='offer'||(offerActive(b,today)&&(b.title||b.text)))&&(b.type!=='composer'||composer));
}

export function moveBlock(raw,id,delta){
  const list=normalizeBlocks(raw)||[];
  const i=list.findIndex(b=>b.id===id),j=i+delta;
  if(i<0||j<0||j>=list.length)return list;
  const out=[...list];out.splice(j,0,...out.splice(i,1));return out;
}
export function moveBlockTo(raw,id,index){
  const list=normalizeBlocks(raw)||[];
  const i=list.findIndex(b=>b.id===id);
  if(i<0)return list;
  const out=[...list];const [b]=out.splice(i,1);out.splice(Math.max(0,Math.min(index,out.length)),0,b);return out;
}
export const patchBlock=(raw,id,patch)=>(normalizeBlocks((normalizeBlocks(raw)||[]).map(b=>b.id===id?{...b,...patch,id,type:b.type}:b))||[]);
export function addBlock(raw,type){
  const list=normalizeBlocks(raw)||[];
  if(!BLOCK_TYPES[type])return list;
  let n=1;while(list.some(b=>b.id===`${type}-${n}`))n++;
  return normalizeBlocks([...list,{id:`${type}-${n}`,type,visible:true}]);
}
export const removeBlock=(raw,id)=>(normalizeBlocks(raw)||[]).filter(b=>b.id!==id);

/* punto de partida que reproduce la tienda de FS01 y añade lo nuevo apagado */
export const starterBlocks=()=>normalizeBlocks([
  {id:'portada',type:'hero',visible:true},
  {id:'recomendados',type:'featured',visible:true},
  {id:'carta',type:'categories',visible:true},
  {id:'oferta',type:'offer',visible:false},
  {id:'entrega',type:'delivery',visible:false,pickup:true},
  {id:'historia',type:'story',visible:false,link:'#story'},
  {id:'contacto',type:'contact',visible:false,links:[{label:'Visítanos',href:'#visit'}]}
]);

/* recomendados: ids del catálogo FS02, en el orden de la carta, como mucho 8 */
export const featuredIds=catalog=>(catalog?.items||[]).filter(i=>i.featured).slice(0,FEATURED_MAX).map(i=>i.id);
