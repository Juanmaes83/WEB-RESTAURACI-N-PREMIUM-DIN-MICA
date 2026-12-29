/* Rubik SEO/GEO Production Hardening A — deployment materializer.
   The canonical Publisher remains the only SEO authority. This adapter only turns
   its decisions into physical files/routes and preserves the premium HOME shell. */
'use strict';

const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const core=require('../rubik-seo-geo-core.js');
const releaseB=require('../rubik-seo-geo-release-b.js');
const publisher=require('../rubik-seo-geo-publisher.js');

const clone=value=>JSON.parse(JSON.stringify(value));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));
const text=value=>typeof value==='string'?value.trim():'';
const escapeRe=value=>String(value).replace(/[.*+?^$()|[\]\\]/g,'\\$&');

function argValue(name,args=process.argv.slice(2)){
  const prefix='--'+name+'=';
  const hit=args.find(x=>x.startsWith(prefix));
  return hit?hit.slice(prefix.length):'';
}

function pathGet(obj,key){
  return String(key||'').split('.').reduce((acc,part)=>acc?.[part],obj);
}

function stripCanonicalSeoHead(html){
  let out=String(html);
  out=out.replace(/<title\b[^>]*data-rubik-seo=["'][^"']+["'][^>]*>[\s\S]*?<\/title>\s*/gi,'');
  out=out.replace(/<script\b[^>]*data-rubik-seo=["'][^"']+["'][^>]*>[\s\S]*?<\/script>\s*/gi,'');
  out=out.replace(/<(?:meta|link)\b[^>]*data-rubik-seo=["'][^"']+["'][^>]*>\s*/gi,'');
  return out;
}

function replaceTextById(html,id,value){
  const safe=esc(value);
  const re=new RegExp('(<([a-zA-Z][\\w:-]*)\\b[^>]*\\bid=["\\\']'+escapeRe(id)+'["\\\'][^>]*>)[\\s\\S]*?(<\\/\\2>)','i');
  return html.replace(re,(m,open,tag,close)=>open+safe+close);
}

function replaceInnerById(html,id,markup){
  const re=new RegExp('(<([a-zA-Z][\\w:-]*)\\b[^>]*\\bid=["\\\']'+escapeRe(id)+'["\\\'][^>]*>)[\\s\\S]*?(<\\/\\2>)','i');
  return html.replace(re,(m,open,tag,close)=>open+markup+close);
}

function replaceMediaHost(html,slot,markup){
  const re=new RegExp('(<div\\b[^>]*data-media-host=["\\\']'+escapeRe(slot)+'["\\\'][^>]*>)[\\s\\S]*?(<\\/div>)','i');
  return html.replace(re,(m,open,close)=>open+markup+close);
}

function premiumHomeBody(template,state){
  const map={
    'hero-kicker':'hero.kicker','hero-line1':'hero.line1','hero-line2':'hero.line2',
    'hero-body':'hero.body','hero-cta':'hero.cta','hero-stamp':'hero.stamp',
    'scroll-hint':'hero.scroll','philosophy-index':'philosophy.index',
    'philosophy-title':'philosophy.title','philosophy-body1':'philosophy.body1',
    'philosophy-body2':'philosophy.body2','orbital-index':'orbital.index',
    'orbital-kicker':'orbital.kicker','orbital-title':'orbital.title',
    'explore-label':'orbital.explore','origin-index':'origin.index',
    'origin-title':'origin.title','origin-body':'origin.body','origin-caption':'origin.caption',
    'atmosphere-index':'atmosphere.index','atmosphere-title':'atmosphere.title',
    'atmosphere-caption':'atmosphere.caption','atmosphere-body':'atmosphere.body',
    'atmosphere-cta':'atmosphere.cta','chef-index':'chef.index','chef-title':'chef.title',
    'chef-quote':'chef.quote','visit-kicker':'visit.kicker','visit-title':'visit.title',
    'visit-cta':'visit.cta','address-label':'visit.addressLabel','address-text':'visit.address',
    'service-label':'visit.serviceLabel','service-text':'visit.service',
    'contact-label':'visit.contactLabel','contact-text':'visit.contact',
    'footer-left':'footer.left','footer-center':'footer.center','footer-right':'footer.right'
  };
  let html=String(template);
  for(const [id,key] of Object.entries(map)) html=replaceTextById(html,id,pathGet(state,key)??'');

  const badges=(state.chef?.badges||[]).map(x=>'<span>'+esc(x)+'</span>').join('');
  html=replaceInnerById(html,'chef-badges',badges);

  const dishes=(state.dishes||[]).filter(d=>d&&d.enabled!==false&&text(d.name));
  if(dishes.length){
    const first=dishes[0];
    html=replaceTextById(html,'dish-meta',first.meta||'');
    html=replaceTextById(html,'dish-title',first.name||'');
    html=replaceTextById(html,'dish-short',first.short||'');
    html=replaceTextById(html,'dish-counter','01 / '+String(dishes.length).padStart(2,'0'));
    const buttons=dishes.map(d=>'<button type="button" class="orbit-dish" data-id="'+esc(d.id)+'"><img src="'+esc(d.image||'')+'" alt="'+esc(d.name)+'"></button>').join('');
    html=replaceInnerById(html,'orbit-stage',buttons);
  }

  for(const slot of ['hero','origin','atmosphere','chef']){
    const m=state.media?.[slot]||{};
    if(!text(m.url)) continue;
    const tag=m.type==='video'
      ? '<video class="section-media-element" src="'+esc(m.url)+'" muted loop playsinline preload="metadata"></video>'
      : '<img class="section-media-element" src="'+esc(m.url)+'" alt="" loading="'+(slot==='hero'?'eager':'lazy')+'">';
    html=replaceMediaHost(html,slot,tag);
  }

  return html;
}

function materializePremiumHome(template,state,environment){
  const published=publisher.publish(state,environment);
  let html=premiumHomeBody(template,{...state,seo:published.seo});
  html=stripCanonicalSeoHead(html);
  html=html.replace('</head>',()=>published.publisher.head+'\n</head>');
  return {html,published};
}

function emptySitemap(){
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';
}

function notFoundHtml(){
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>404 · Página no encontrada</title></head><body><main><h1>404</h1><p>Página no encontrada.</p><p><a href="/">Volver al inicio</a></p></main></body></html>';
}

function routeFile(outputDir,route){
  if(route==='/') return path.join(outputDir,'index.html');
  const clean=route.replace(/^\/+|\/+$/g,'');
  return path.join(outputDir,clean,'index.html');
}

function writeFile(file,body){
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,body,'utf8');
}

function loadDefaultProjectState(file=path.resolve(__dirname,'..','class4-config.js')){
  const source=fs.readFileSync(file,'utf8');
  const sandbox={window:{},console:{log(){},warn(){},error(){}}};
  sandbox.globalThis=sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source,sandbox,{filename:file,timeout:3000});
  if(!sandbox.window.RestaurantDefaults) throw new Error('RestaurantDefaults not found');
  return clone(sandbox.window.RestaurantDefaults);
}

function normalizeState(input,{baseUrl=''}={}){
  const state=clone(input||{});
  state.seo=core.reconcile(state);
  if(baseUrl) state.seo.site.baseUrl=baseUrl;
  state.seo=core.reconcile(state);
  return state;
}

function materializeSite({state,template,outputDir,environment='preview',baseUrl=''}){
  if(!['preview','production'].includes(environment)) throw new Error('environment must be preview|production');
  const normalized=normalizeState(state,{baseUrl});
  if(environment==='production'&&!core.baseUrl(normalized.seo?.site?.baseUrl)){
    throw new Error('Production materialization requires a valid HTTPS baseUrl');
  }

  const home=materializePremiumHome(template,normalized,environment);
  const working={...normalized,seo:home.published.seo};
  const registry=releaseB.registry(working);
  const homePage=registry.find(page=>page.path==='/');
  const homeGate=publisher.rawHtmlContract(working,homePage,home.html,environment);
  if(environment==='production'&&!homeGate.ok)throw new Error('HOME raw HTML contract failed: '+homeGate.blockers.join(','));
  writeFile(routeFile(outputDir,'/'),home.html);

  const materialized=['/'],contracts={'/':homeGate};
  for(const page of registry){
    if(page.path==='/'||!releaseB.canPublish(working,page)) continue;
    const html=publisher.renderPage(working,page,environment),gate=publisher.rawHtmlContract(working,page,html,environment);
    if(environment==='production'&&!gate.ok)throw new Error(page.path+' raw HTML contract failed: '+gate.blockers.join(','));
    writeFile(routeFile(outputDir,page.path),html);
    materialized.push(page.path);contracts[page.path]=gate;
  }

  const sitemap=home.published.publisher.sitemap||emptySitemap();
  writeFile(path.join(outputDir,'sitemap.xml'),sitemap);
  writeFile(path.join(outputDir,'robots.txt'),home.published.publisher.robotsTxt);
  writeFile(path.join(outputDir,'404.html'),notFoundHtml());

  const manifest={
    version:1,
    environment,
    adapter:home.published.publisher.adapter,
    routes:materialized,
    redirects:home.published.publisher.redirects,
    indexable:home.published.publisher.indexable,
    canonical:home.published.publisher.canonical,
    contracts
  };
  writeFile(path.join(outputDir,'seo-geo-routes.json'),JSON.stringify(manifest,null,2)+'\n');

  return {state:working,publisher:home.published.publisher,manifest};
}

function runCli(){
  const root=path.resolve(__dirname,'..');
  const output=path.resolve(root,argValue('output')||'.');
  const templatePath=path.resolve(root,argValue('template')||'index.html');
  const projectPath=argValue('project-state');
  const explicitEnv=argValue('environment');
  const baseUrl=argValue('base-url')||process.env.SEO_GEO_PRODUCTION_BASE_URL||'';
  const environment=explicitEnv||(process.env.VERCEL_ENV==='production'&&core.baseUrl(baseUrl)?'production':'preview');
  const state=projectPath
    ? JSON.parse(fs.readFileSync(path.resolve(root,projectPath),'utf8'))
    : loadDefaultProjectState();
  const template=fs.readFileSync(templatePath,'utf8');
  const result=materializeSite({state,template,outputDir:output,environment,baseUrl});
  process.stdout.write(JSON.stringify({
    environment,
    routes:result.manifest.routes,
    redirects:result.manifest.redirects.length,
    indexable:result.manifest.indexable,
    canonical:result.manifest.canonical
  })+'\n');
}

if(require.main===module) runCli();

module.exports=Object.freeze({
  materializeSite,
  materializePremiumHome,
  loadDefaultProjectState,
  normalizeState,
  stripCanonicalSeoHead,
  premiumHomeBody
});
