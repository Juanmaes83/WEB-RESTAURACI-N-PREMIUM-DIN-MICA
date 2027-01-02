p='tests/site-public-pg.mjs';b=open(p,newline='').read();assert '\r\n' not in b
a="  assert.equal((await go('desconocido.es','/')).get('x-middleware-next'),'1');\n";assert b.count(a)==1
b=b.replace(a,"""  /* la reescritura es interna: la página se entera por la cookie */
  assert.equal(w.get('set-cookie'),`fs_local=${R1}; Path=/; Max-Age=86400; SameSite=Lax; Secure`);
  /* en el dominio de un local manda su local: ni su identificador ni el de otro se quedan en la dirección */
  for(const id of [R1,'99999999-9999-4999-8999-999999999999','x']){const r=await siteRewrite(req('marea-prueba.es',`/index.html?restaurantSite=${id}&carta=lectura`),{env:ENV,fetchImpl:f});
    assert.equal(r.status,307);assert.equal(r.headers.get('location'),'https://marea-prueba.es/?carta=lectura');assert.match(r.headers.get('set-cookie'),new RegExp('^fs_local='+R1))}
  assert.equal((await go('preview-x.vercel.app',`/?restaurantSite=${R1}`)).get('x-middleware-next'),'1','la plataforma sigue abriendo por identificador');
  assert.equal((await go('desconocido.es',`/?restaurantSite=${R1}`)).get('x-middleware-next'),'1');
  /* un dominio que deja de ser de alguien borra la cookie; un fallo de la base, no */
  const old=(fetchImpl,host='desconocido.es')=>siteRewrite(new Request('https://'+host+'/',{headers:{host,cookie:`a=1; fs_local=${R1}`}}),{env:ENV,fetchImpl});
  assert.match((await old(f)).headers.get('set-cookie'),/^fs_local=; .*Max-Age=0/);assert.equal((await old(f)).headers.get('x-middleware-next'),'1');
  for(const bad of [async()=>new Response('{}',{status:500}),async()=>new Response('<html>'),async()=>{throw new Error('red')}])assert.equal((await old(bad,'marea-prueba.es')).headers.get('set-cookie'),null);
"""+a)
open(p,'w',newline='').write(b)
