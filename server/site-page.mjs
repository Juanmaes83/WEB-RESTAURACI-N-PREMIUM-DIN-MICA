/* La página de un local con su propia cabecera (V15). El HTML público es uno para todos y sale con la web de muestra:
   quien no ejecuta JavaScript (WhatsApp, redes, muchos buscadores) veía «LÚMINA» en la web de cualquier restaurante.
   GET /api/quotes?pagina=<id del local> devuelve la misma página con SU nombre, SUS textos y SU foto. La llama
   middleware.js por dentro, y solo con SITE_HEAD_ENABLED=1: el visitante sigue viendo su dirección.
   Quien decide el SEO es el publicador de siempre (rubik-seo-geo-publisher.js); aquí no hay otra autoridad.
   Lo que el local no ha escrito sale vacío, nunca con datos de la muestra. */
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {siteService} from './site.mjs';
import {cleanHost,isPlatformHost} from './site-host.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
const core=require('../rubik-seo-geo-core.js');
const M=require('../scripts/seo-geo-materialize-public.cjs');
const HOST=/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const SLOTS=['hero','origin','atmosphere','chef'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let cached;
export const template=async()=>cached??=await readFile(new URL('../index.html',import.meta.url),'utf8');

const NEUTRAL='<title data-rubik-seo="title">Restaurante</title>\n<meta name="robots" content="noindex,nofollow" data-rubik-seo="robots">';
/* sin local que enseñar (no publicado, base caída): la misma página sin la muestra. El navegador dirá lo que pase */
export function neutralPage(html){
  return emptyBody(M.stripCanonicalSeoHead(html).replace('</head>',()=>NEUTRAL+'\n</head>'),{});
}
/* la muestra trae platos y fotos: lo que el local no tenga se quita, no se deja */
function emptyBody(html,config){
  let out=(config.brand?html:M.premiumHomeBody(html,{})).replace(/(<strong id="studio-project-name">)[^<]*/,(m,a)=>a).replace('vuelve a LÚMINA','vuelve a la muestra');
  if(!(config.dishes||[]).some(d=>d&&d.enabled!==false&&String(d.name||'').trim())){
    out=out.replace(/(<div id="orbit-stage"[^>]*>)[\s\S]*?(<\/div>)/,(m,a,b)=>a+b);
    for(const id of ['dish-meta','dish-title','dish-short','dish-counter'])out=out.replace(new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(</\\2>)`),(m,a,t,b)=>a+b);
  }
  for(const slot of SLOTS)if(!String(config.media?.[slot]?.url||'').trim())
    out=out.replace(new RegExp(`(<div\\b[^>]*data-media-host="${slot}"[^>]*>)[\\s\\S]*?(</div>)`),(m,a,b)=>a+b);
  return out;
}

export function localPage({html,snapshot,media={},origin='',ownBase='',shareUrl='',production=false}){
  const config=structuredClone(projectModel.toRuntime(snapshot).config||{});
  for(const m of Object.values(config.media||{}))if(m?.cloudPath)m.url=media[m.cloudPath]||'';
  for(const d of config.dishes||[])if(d?.cloudPath)d.image=media[d.cloudPath]||'';
  /* la web se abre en español y lee primero esos textos (class6-product.js): aquí, igual, para que coincidan */
  for(const [section,copy] of Object.entries(config.i18n?.es||{}))if(copy&&typeof copy==='object'&&section!=='dishes'&&section!=='ui')
    for(const [key,v] of Object.entries(copy))if(typeof v==='string'&&v.trim())(config[section]??={})[key]=v;
  const state=M.normalizeState(config,{baseUrl:ownBase}),home=state.seo.pages.home;
  /* solo un dominio propio se puede guardar en los buscadores; la dirección con identificador, no */
  if(!ownBase&&state.seo.site)state.seo.site.baseUrl='';
  const hero=state.media?.hero;
  if(!home.socialImageRef&&hero?.url&&hero.type!=='video')home.socialImageRef='hero';
  let out=M.materializePremiumHome(html,state,production&&ownBase?'production':'preview').html;
  out=emptyBody(out,{...state,brand:state.brand||{}});
  const absolute=u=>{try{return new URL(u,origin||undefined).href}catch{return u}};
  out=out.replace(/(<meta property="og:image" content=")([^"]*)/,(m,a,u)=>a+esc(absolute(u.replaceAll('&amp;','&'))));
  if(shareUrl)out=out.replace(/(<meta property="og:url" content=")(")/,(m,a,b)=>a+esc(shareUrl)+b);
  return tidy(out);
}
/* en el navegador, «Reservar» sin formulario de mentira y ninguna sección vacía ni foto de la muestra (site-limpia.js). Va antes que los motores */
function tidy(html){
  const at=html.indexOf('<script src=',html.indexOf('<body'));if(at<0)return html;
  return (html.slice(0,at)+'<script src="site-limpia.js"></script>'+html.slice(at)).replace('</head>',()=>'<link rel="stylesheet" href="site-limpia.css">\n</head>');
}

/* Vercel puede dar la dirección de fuera o la de dentro: el local llega como pagina o como restaurantSite */
export function sitePageId(req){
  let q;try{q=new URL(req.url||'/','http://x').searchParams}catch{q=new URLSearchParams()}
  const id=String(q.get('pagina')||req.query?.pagina||q.get('restaurantSite')||'');
  return UUID.test(id)?id.toLowerCase():'';
}

export async function sitePage({rpc,sign,id,host='',env=process.env,loadTemplate=template}){
  const html=await loadTemplate();
  try{
    if(!rpc)return {status:200,found:false,html:neutralPage(html)};
    const r=await siteService({rpc,sign,reviews:false}).site(id);
    if(r.status!==200)return {status:200,found:false,html:neutralPage(html)};
    const h=cleanHost(host);
    /* el dominio se comprueba en la base: la cabecera Host la escribe quien pregunta */
    const own=HOST.test(h)&&!isPlatformHost(h,env.PLATFORM_HOSTS)&&await rpc('site_for_host',{p_host:h}).catch(()=>null)===id;
    const platform=core.baseUrl(env.PUBLIC_BASE_URL||'')||'';
    const origin=own?`https://${h}/`:platform;
    return {status:200,found:true,html:localPage({html,snapshot:r.snapshot,media:r.media,origin,ownBase:own?`https://${h}/`:'',
      shareUrl:own?`https://${h}/`:platform?`${platform.replace(/\/$/,'')}/?restaurantSite=${id}`:'',production:env.VERCEL_ENV==='production'})};
  }catch{return {status:200,found:false,html:neutralPage(html)}}
}
