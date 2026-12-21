/* M03 · Página de salto del QR de mesa (q.html?c=<código>&r=<local>).
   Pregunta a POST /api/quotes {action:'qr'} el destino actual y lo abre con location.replace (el botón
   «atrás» no vuelve al salto). Destino seguro: ante cualquier fallo o tras TIMEOUT ms, la carta del local. */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CODE=/^[a-z0-9]{10}$/;
export const TIMEOUT=4000;
const ALLOWED=/^\/(?:\?restaurantSite=[0-9a-f-]{36}&carta=lectura|opinion\.html\?r=[0-9a-f-]{36}|cuenta\.html\?r=[0-9a-f-]{36}|mesa\.html\?r=[0-9a-f-]{36}&c=[a-z0-9]{10})$/i;

export const cartaUrl=r=>`/?restaurantSite=${encodeURIComponent(r)}&carta=lectura`;

export async function resolveQr({loc=location,fetchImpl=fetch,msg=document.getElementById('msg'),timeout=TIMEOUT}={}){
  const q=new URLSearchParams(loc.search),code=q.get('c')||'',r=q.get('r')||'';
  if(!UUID.test(r)){if(msg)msg.textContent='Este código no es válido. Pide la carta al personal.';return {to:null,reason:'restaurant'}}
  const go=(to,reason)=>{loc.replace(to);return {to,reason}};
  if(!CODE.test(code))return go(cartaUrl(r),'code');
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout);
  try{
    const res=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:r,action:'qr',code}),signal:ctl.signal});
    const d=await res.json().catch(()=>({}));
    /* solo se sigue un destino propio del mismo local; cualquier otra cosa, a la carta */
    if(res.ok&&d.ok&&d.projectId===r&&ALLOWED.test(String(d.url||''))&&String(d.url).includes(r))return go(d.url,'ok');
    return go(cartaUrl(r),d.reason||'fallback');
  }catch{return go(cartaUrl(r),'network')}
  finally{clearTimeout(timer)}
}
