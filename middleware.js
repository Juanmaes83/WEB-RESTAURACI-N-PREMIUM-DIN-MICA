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
const rewriteTo=(url,headers={})=>new Response(null,{headers:{...headers,'x-middleware-rewrite':String(url)}});
/* la reescritura es interna: el navegador solo ve el dominio. Esta cookie técnica le dice a la página qué local es. Solo el identificador, que es público */
const placeCookie=(id,age=86400)=>`fs_local=${id}; Path=/; Max-Age=${age}; SameSite=Lax; Secure`;

async function siteRewrite(request,{env=globalThis.process?.env||{},fetchImpl=globalThis.fetch}={}){
  try{
    const own=env.SITE_HOSTS_ENABLED==='1',head=env.SITE_HEAD_ENABLED==='1';
    if(!own&&!head)return pass();
    const url=new URL(request.url),asked=url.searchParams.get('restaurantSite')||'';
    const host=cleanHost(request.headers.get('host')||url.host);
    /* con SITE_HEAD_ENABLED, la página de un local sale ya con su nombre y su foto (server/site-page.mjs) */
    const page=id=>{const to=new URL('/api/quotes',url);to.searchParams.set('pagina',id);return to};
    if(!own||isPlatformHost(host,env.PLATFORM_HOSTS)||!HOST.test(host))return head&&UUID.test(asked)&&url.searchParams.get('studioPreview')!=='1'?rewriteTo(page(asked)):pass();
    /* en Producción, nunca el sandbox (M01 · R1) */
    const base=env.VERCEL_ENV==='production'?(env.SUPABASE_URL!==env.RESTAURANT_SANDBOX_URL?env.SUPABASE_URL:''):(env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL),key=env.SUPABASE_SECRET_KEY;
    if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(String(base||''))||!key)return pass();
    const auth=String(key).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${key}`};
    const r=await fetchImpl(`${base}/rest/v1/rpc/site_for_host`,{method:'POST',
      headers:{apikey:key,...auth,'Content-Type':'application/json'},body:JSON.stringify({p_host:host}),signal:AbortSignal.timeout(2500)});
    if(!r.ok)return pass();
    const id=await r.json().catch(()=>undefined);
    if(typeof id!=='string'||!UUID.test(id)){
      /* el dominio ya no es de nadie: que no quede el local de antes */
      if(id===null&&/(?:^|;\s*)fs_local=/.test(request.headers.get('cookie')||''))return new Response(null,{headers:{'x-middleware-next':'1','set-cookie':placeCookie('',0)}});
      return pass();
    }
    const to=new URL('/',url);
    for(const [k,v] of url.searchParams)to.searchParams.append(k,v);
    /* en el dominio de un local manda su local: un enlace con identificador, suyo o de otro, se queda en la dirección limpia */
    if(to.searchParams.has('restaurantSite')){to.searchParams.delete('restaurantSite');return new Response(null,{status:307,headers:{location:String(to),'set-cookie':placeCookie(id)}})}
    to.searchParams.set('restaurantSite',id);
    return rewriteTo(head?page(id):to,{'set-cookie':placeCookie(id)});
  }catch{return pass()}
}

export const config={matcher:['/','/index.html']};

export default function middleware(request){
  return siteRewrite(request);
}
