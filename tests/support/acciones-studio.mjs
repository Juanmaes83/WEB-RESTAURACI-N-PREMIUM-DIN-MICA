// Panel de Acciones en un navegador real, con sesión y transporte simulados sobre la base efímera.
import assert from 'node:assert/strict';
export function panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo}){
  async function studio(actor,width=390,opciones={}){
    const ctx=await b.newContext({viewport:{width,height:844},reducedMotion:'reduce',
      ...(FOTOS&&width===390?{recordVideo:{dir:FOTOS,size:{width:390,height:844}}}:{}),...opciones});
    const p=await ctx.newPage();
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(e.message));
    const s={ctx,p,perder:'',pedidos:[],click:name=>p.getByRole('button',{name,exact:true}).first().click(),
      idioma:l=>p.evaluate(x=>{document.documentElement.dataset.locale=x},l)};
    await p.route('**/api/**',async route=>{
      const body=route.request().postDataJSON();
      const json=body.action==='acciones-status'?await quotes(body):await http(body,actor);
      if(body.op)s.pedidos.push(body);
      if(s.perder===body.op){s.perder='';return route.abort()}   // Guardado en el servidor, pero la respuesta no llega.
      await route.fulfill({status:json.status,json});
    });
    await p.route(url+'/panel',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width"><body style="background:#faf7ed;margin:12px"><div id="studio"><div class="studio-nav"></div>
      <div id="studio-scroll"><div data-panel="publicar-redes"></div></div></div></body></html>`}));
    await p.goto(url+'/panel');
    await p.addScriptTag({url:url+'/dos-idiomas.js'});
    await p.evaluate(async id=>{
      window.RestaurantLocal={id:()=>id};
      window.RestaurantStudioConfig={get:()=>[]};
      window.RestaurantPublicarStudio={comprobarAccion(){},show(){},ui:{empieza:async d=>{window.borrador=d}}};
      await (await import('/studio-acciones.mjs')).mount({token:async()=>'ficticia',projectId:id});
    },R1);
    await p.getByRole('button',{name:'Acciones'}).click();
    return s;
  }
  async function medir(p,zona,nombre){
    const previo=p.viewportSize();
    for(const width of [320,390,1200]){
      await p.setViewportSize({width,height:844});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nombre+' '+width);
      const altos=await p.locator(zona+' :is(button,summary,select,textarea,input:not([type=checkbox]),label:has([type=checkbox]))')
        .evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height).filter(Boolean));
      for(const alto of altos)assert.ok(alto>=43.9,`${nombre} ${width}: control de ${alto}`);
      if(FOTOS){
        await p.locator(zona).first().evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
        await p.screenshot({path:`${FOTOS}/${prefijo}-${nombre}-${width}.png`});
      }
    }
    await p.setViewportSize(previo);
  }
  return {studio,medir};
}
