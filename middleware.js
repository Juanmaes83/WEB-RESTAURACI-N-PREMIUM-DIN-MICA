/* Dominio y hosting · fase 0: cada dominio de cliente muestra su web publicada.
   AUTOCONTENIDO a propósito: Vercel compila este archivo a CommonJS y un import de .mjs lo rompía
   (MIDDLEWARE_INVOCATION_FAILED en la portada, 17/12/2026). Debe ser idéntico a server/site-host.mjs
   (tests/site-public-pg.mjs lo comprueba). Apagado salvo SITE_HOSTS_ENABLED=1; la plataforma y *.vercel.app no se tocan. */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const HOST=/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

function cleanHost(raw){
  const h=String(raw||'').trim().toLowerCase().split(':')[0].replace(/\.$/,'');
  return h.replace(/^www\./,'');
}
function isPlatformHost(host,platformHosts=''){
  if(!host||host==='localhost'||host==='127.0.0.1'||host.endsWith('.vercel.app'))return true;
  return String(platformHosts).split(',').map(cleanHost).filter(Boolean).includes(host);
}
const pass=()=>new Response(null,{headers:{'x-middleware-next':'1'}});
const rewriteTo=url=>new Response(null,{headers:{'x-middleware-rewrite':String(url)}});

async function siteRewrite(request,{env=globalThis.process?.env||{},fetchImpl=globalThis.fetch}={}){
  try{
    if(env.SITE_HOSTS_ENABLED!=='1')return pass();
    const url=new URL(request.url);
    if(url.searchParams.has('restaurantSite'))return pass();
    const host=cleanHost(request.headers.get('host')||url.host);
    if(isPlatformHost(host,env.PLATFORM_HOSTS)||!HOST.test(host))return pass();
    /* en Producción, nunca el sandbox (M01 · R1) */
    const base=env.VERCEL_ENV==='production'?(env.SUPABASE_URL!==env.RESTAURANT_SANDBOX_URL?env.SUPABASE_URL:''):(env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL),key=env.SUPABASE_SECRET_KEY;
    if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(String(base||''))||!key)return pass();
    const auth=String(key).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${key}`};
    const r=await fetchImpl(`${base}/rest/v1/rpc/site_for_host`,{method:'POST',
      headers:{apikey:key,...auth,'Content-Type':'application/json'},body:JSON.stringify({p_host:host}),signal:AbortSignal.timeout(2500)});
    if(!r.ok)return pass();
    const id=await r.json().catch(()=>null);
    if(typeof id!=='string'||!UUID.test(id))return pass();
    const to=new URL('/',url);
    for(const [k,v] of url.searchParams)to.searchParams.append(k,v);
    to.searchParams.set('restaurantSite',id);
    return rewriteTo(to);
  }catch{return pass()}
}

export const config={matcher:['/','/index.html']};

export default function middleware(request){
  return siteRewrite(request);
}
