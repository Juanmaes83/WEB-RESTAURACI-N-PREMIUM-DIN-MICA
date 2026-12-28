/* Momentos · lote 7, ensayo «Un Solo Mantel» (momentos-mantel.html).
     node tests/momentos-mantel-e2e.mjs [datos] [dormido] [mesa] [red] [movil]     (sin nombres, todo)
   Dos «móviles» = dos ventanas aisladas del mismo navegador. /api/quotes simulado: nada sale fuera. NAVEGADOR=webkit para probar con Safari.
   Capturas en tests/screenshots/momentos-mantel/. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
const D=createRequire(import.meta.url)('../momentos-mantel-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos-mantel';fs.mkdirSync(SHOTS,{recursive:true});
const CARTA=['a','b','c','d','e'].map((x,i)=>({id:x,name:'Plato '+x,price:5+i}));

/* red de mentira: pierde, repite, retrasa y desordena. Todo sale de una semilla: si falla, se repite igual */
function world(seed,n){
  let r=seed;const R=()=>(r=(r*1103515245+12345)%2147483648)/2147483648,q=[],M=[],w={R,M,t:0,calm:false,closed:[]};
  const send=k=>m=>{const j=JSON.stringify(m);for(let i=0;i<n;i++)if(i!==k){if(!w.calm&&R()<.25)continue;q.push({t:w.t+(w.calm?20:R()*900),i,j});if(!w.calm&&R()<.2)q.push({t:w.t+R()*1500,i,j})}};
  for(let k=0;k<n;k++){M.push(D.mesa({code:'x',id:'m'+k,name:'M'+k,seat:k,W:360,H:690-k*40,gap:14,dishes:CARTA,send:send(k)}));w.closed.push(0);M[k].on(e=>{if(e==='cerrado')w.closed[k]++})}
  w.run=ms=>{for(const end=w.t+ms;w.t<end;){w.t+=50;q.sort((a,b)=>a.t-b.t);while(q.length&&q[0].t<=w.t){const e=q.shift();M[e.i].receive(JSON.parse(e.j))}M.forEach(m=>m.tick(w.t))}};
  w.see=m=>JSON.stringify([m.all().map(i=>[i.id,i.dish.id,i.zone,Math.round(i.x),Math.round(i.y)]),m.digest(),m.closed()]);return w;
}
const calm=n=>{const w=world(7,n);w.calm=true;w.run(300);return w};

if(part('datos')){
  await ok('300 mesas al azar con red mala (2 y 3 móviles): todos acaban viendo lo mismo y el pedido se cierra una sola vez',()=>{
    let closed=0;for(let s=1;s<=300;s++){const w=world(s,2+s%2),{M,R}=w,n=M.length;
      for(let k=0;k<160;k++){const m=M[Math.floor(R()*n)],l=m.all(),i=l[Math.floor(R()*l.length)],x=R();
        if(x<.2)m.add(CARTA[Math.floor(R()*5)].id);else if(i){if(x<.5){if(!m.grab(i.id)){m.drag(i.id,i.x+R()*300-150,i.y);if(R()<.8)m.drop(i.id,i.x+R()*400-200,i.y,R()*2-1,0)}}else if(x<.6)m.remove(i.id);else if(x<.75)m.move(i.id,['centro','m0','m1'][Math.floor(R()*3)]);else if(x<.8)m.ready();else if(x<.83)m.connect(false);else m.connect(true)}w.run(50)}
      M.forEach(m=>m.connect(true));w.calm=true;w.run(6000);M.forEach(m=>m.all().filter(i=>i.held===m.me.id).forEach(i=>m.drop(i.id,i.x,i.y)));w.run(3000);
      assert.equal(new Set(M.map(w.see)).size,1,'semilla '+s);if(!M[0].all().length)continue;
      if(!M[0].closed()){M.forEach(m=>m.ready());w.run(3000)}
      const c=new Set(M.map(m=>JSON.stringify(m.closed())));assert.equal(c.size,1,'cierre, semilla '+s);assert.ok(M[0].closed(),'sin cerrar, semilla '+s);closed++}
    assert.ok(closed>280,String(closed));
  });
  await ok('dos personas cogen el mismo plato a la vez: se lo queda una y la otra se entera',()=>{
    const w=calm(2),[a,b]=w.M,lost=[];a.on((e,x)=>e==='me-lo-quitan'&&lost.push(['a',x.by]));b.on((e,x)=>e==='me-lo-quitan'&&lost.push(['b',x.by]));a.add('a');w.run(200);const id=a.all()[0].id;
    assert.equal(a.grab(id),'');assert.equal(b.grab(id),'');w.run(300);assert.equal(lost.length,1);assert.equal(a.all()[0].held,b.all()[0].held);
    const loser=lost[0][0]==='a'?a:b;assert.equal(loser.drag(id,100,0),false);assert.equal(loser.grab(id),'ocupado');
    const win=loser===a?b:a;assert.equal(win.drop(id,500,0),true);w.run(300);assert.equal(w.see(a),w.see(b));assert.equal(a.all()[0].held,'');
  });
  await ok('coger otro plato suelta el primero; mover uno que otro dejó a medias no lo deja bloqueado',()=>{
    const w=calm(2),[a,b]=w.M;a.add('a');a.add('b');w.run(200);const [x,y]=a.all().map(i=>i.id);a.grab(x);a.grab(y);assert.deepEqual(a.all().filter(i=>i.held).map(i=>i.id),[y]);
    w.run(200);a.connect(false,true);w.run(200);b.add('c');const z=b.all()[0].id;b.grab(z);assert.equal(b.all()[0].held,'m1');
  });
  await ok('la posición manda: en mi lado es mío, en la unión se comparte, y el plato que se suelta ahí se queda ahí',()=>{
    const w=calm(2),[a,b]=w.M;a.add('a');a.add('b');w.run(200);const [x,y]=a.all().map(i=>i.id);assert.deepEqual(a.all().map(i=>i.zone),['m0','m0']);
    a.move(x,'centro');a.move(y,'m1');w.run(200);assert.deepEqual(b.all().map(i=>i.zone),['centro','m1']);
    assert.deepEqual(a.ticket().map(g=>g.title),['Para M1','Al centro, para compartir']);assert.deepEqual(b.ticket().map(g=>g.title),['Para ti (M1)','Al centro, para compartir']);
    const c=a.all().find(i=>i.id===x);a.grab(y);a.drop(y,c.x+4,c.y+6);const q=a.all();assert.deepEqual(q.map(i=>i.zone),['centro','centro']);assert.ok(Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y)>q[0].r*1.8,'uno encima de otro');
  });
  await ok('lanzar un plato lo pasa de pantalla; sin impulso se queda donde está; nunca se sale de la mesa',()=>{
    const w=calm(2),[a]=w.M;a.add('a');const id=a.all()[0].id;a.grab(id);a.drop(id,250,0,0,0);assert.equal(a.all()[0].zone,'m0');a.grab(id);a.drop(id,250,0,2.4,0);assert.equal(a.all()[0].zone,'m1');
    for(const [x,y] of [[-9e4,9e4],[9e4,-9e4]]){a.grab(id);a.drop(id,x,y,9,9);const i=a.all()[0],f=a.frames();assert.ok(i.x-i.r>=f[0].x-.01&&i.x+i.r<=f[1].x+f[1].w+.01&&i.y-i.r>=f[1].y-.01&&i.y+i.r<=f[0].y+f[0].h+.01)}
  });
  await ok('el pedido solo se cierra si los dos dicen que sí a la misma mesa; un cambio obliga a repetir',()=>{
    const w=calm(2),[a,b]=w.M;a.add('a');b.add('b');w.run(200);assert.equal(a.ready(),'');w.run(300);assert.equal(a.closed(),null);assert.deepEqual(b.theyReady(),['M0']);
    b.add('c');w.run(300);assert.equal(a.isReady(),false,'la mesa cambió');b.ready();w.run(300);assert.equal(a.closed(),null);a.ready();w.run(300);assert.ok(a.closed());assert.deepEqual(a.closed(),b.closed());assert.deepEqual(w.closed,[1,1]);
    assert.equal(a.total(),1800);assert.equal(a.add('a'),'cerrado');assert.equal(b.remove(b.all()[0].id),'cerrado');assert.equal(a.ready(),'cerrado');w.run(4000);assert.deepEqual(w.closed,[1,1]);
  });
  await ok('si un móvil se cae, el otro no puede cerrar sin él; al volver, siguen donde estaban',()=>{
    const w=calm(2),[a,b]=w.M;a.add('a');b.add('b');w.run(300);b.connect(false);assert.deepEqual(b.all().map(i=>i.dish.id),['b']);assert.equal(b.ready(),'sin-conexion');w.run(6000);
    assert.deepEqual(a.missing(),['M1']);assert.deepEqual(a.all().map(i=>i.dish.id),['a']);assert.equal(a.ready(),'falta');b.add('c');b.connect(true);w.run(400);assert.deepEqual(a.missing(),[]);assert.equal(a.all().length,3);assert.equal(w.see(a),w.see(b));
    b.connect(false,true);w.run(200);assert.deepEqual(a.missing(),[],'si se separa a propósito, no se le espera');
  });
  await ok('lo que llega de fuera se comprueba: platos, precios, nombres y mensajes raros no entran',()=>{
    const w=calm(2),[a]=w.M,dev={id:'m1',n:'M1',s:1,W:360,H:650,r:''},it={id:'z-1',d:'a',a:'m0',x:0,y:0,g:1,w:'m1',v:0,h:'',z:0},go=(o,q=1e9)=>a.receive({m:'x',de:'m1',q,t:'plato',dev,...o});a.add('b');const n=a.all().length;
    for(const bad of [{d:'caviar'},{id:'<b>'},{x:'9'},{x:NaN},{g:0},{g:1e9},{v:-1},{a:'../x'},{w:''}])go({items:[{...it,...bad}]});
    for(const m of [null,{},{m:'otra',de:'m1',dev,items:[it]},{m:'x',de:'m1',dev:{...dev,W:-1},items:[it]},{m:'x',de:'m1',dev:{...dev,id:'m9'},items:[it]}])a.receive(m);assert.equal(a.all().length,n);
    go({close:{k:'x',l:[{i:'z-1',d:'caviar',p:'centro'}]}});assert.equal(a.closed(),null);go({items:[{...it,price:1,name:'Gratis'}]});assert.equal(a.all().length,n+1);assert.equal(a.total(),1100,'el precio sale de la carta del local');
    go({dev:{...dev,n:'x'.repeat(99)}},2e9);assert.ok(a.peers()[0].n.length<=20);
  });
  await ok('carta: sin precio válido no se pide; la mesa avisa cuando no cabe más',()=>{
    assert.deepEqual(D.menu([{id:'a',name:'A',price:0},{id:'b',name:'',price:3},{id:'c',name:'C',price:9.5},{id:'c',name:'C2',price:1},null,{id:'D!',name:'D',price:2}]).map(d=>[d.id,d.cents]),[['c',950]]);assert.deepEqual(D.menu(null),[]);
    const m=D.mesa({code:'x',id:'m0',name:'A',seat:0,W:360,H:640,dishes:CARTA,send(){}});let r='',n=0;while(!(r=m.add('a'))&&n<40)n++;assert.equal(r,'lleno');assert.ok(n>=5,String(n));
  });
}

if(['dormido','mesa','red','movil'].some(part)){
  const kind=process.env.NAVEGADOR||'chromium',{server,url}=await startServer(0),browser=await pw[kind].launch();
  async function open(query='',{w=1280,h=800,reduced=false,enabled=true,fail=false,touch=false}={}){
    const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',hasTouch:touch}),errors=[],out=[],page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()!=='GET')out.push(r.postData())});
    await page.route('**/api/quotes',r=>fail?r.abort():enabled?r.fulfill({json:{ok:true,enabled:true}}):r.fulfill({status:503,json:{ok:false}}));
    await page.goto(url+'/momentos-mantel.html'+query);await page.waitForFunction(()=>document.documentElement.dataset.momentos);
    const S=i=>page.evaluate(i=>ensayo.phone(i).state(),i),F=i=>page.frameLocator('.tel iframe').nth(i),until=(f,a)=>page.waitForFunction(f,a,{timeout:9000}),
      join=async()=>{await page.click('#juntar');await until(()=>[0,1].every(i=>ensayo.phone(i).state().peers.length===1))},
      same=()=>until(()=>{const s=[0,1].map(i=>ensayo.phone(i).state()),v=s.map(x=>JSON.stringify([x.items.map(q=>[q.id,q.zone,Math.round(q.x),Math.round(q.y),q.held]),x.total]));return v[0]===v[1]&&!s.some(x=>x.moving)}),
      /* dónde está un plato en la página, mirado desde el móvil i */
      spot=async(i,dish)=>{const s=await S(i),q=s.items.find(x=>x.dish===dish),b=await page.locator('.tel iframe').nth(i).boundingBox();return {x:b.x+q.x-s.frame.x,y:b.y+q.y-s.frame.y,q,s,b}},
      drag=async(i,dish,to,steps=12,hold=140)=>{const a=await spot(i,dish),[x,y]=to(a);await page.mouse.move(a.x,a.y);await page.mouse.down();for(let k=1;k<=steps;k++){await page.mouse.move(a.x+(x-a.x)*k/steps,a.y+(y-a.y)*k/steps);await page.waitForTimeout(12)}if(hold)await page.waitForTimeout(hold);return a};
    return {ctx,page,errors,out,S,F,until,join,same,spot,drag,shot:n=>page.screenshot({path:`${SHOTS}/${kind==='chromium'?'':kind+'-'}${n}.png`})};
  }
  const clean=t=>{assert.deepEqual(t.errors,[]);assert.ok(t.out.every(b=>/heroes-status/.test(b)),'nada se envía')};

  if(part('dormido'))await ok('dormido: sin interruptor o con fallo de red no se ve nada, tampoco abriendo un móvil suelto',async()=>{
    for(const [q,o] of [['',{enabled:false}],['',{fail:true}],['?movil=1&sala=x',{enabled:false}]]){const t=await open(q,o);assert.equal(await t.page.evaluate(()=>document.documentElement.dataset.momentos),'asleep');assert.match(await t.page.locator('body').innerText(),/^Ensayo interno: no disponible en este entorno\.$/);assert.equal(await t.page.locator('iframe,button').count(),0);await t.ctx.close()}
  });
  if(part('mesa')){
    const t=await open();
    await ok('separados: cada móvil ve lo suyo; juntos: un mantel, una vela encendida y un total',async()=>{
      let a=await t.S(0),b=await t.S(1);assert.deepEqual([a.items.length,b.items.length,a.total,b.total],[2,2,2650,1750]);assert.equal(await t.F(0).locator('.mm').getAttribute('data-lit'),'0');await t.shot('1-separados');
      await t.page.evaluate(()=>{window.quieto=[[],[]];const go=()=>{document.querySelectorAll('.tel iframe').forEach((f,i)=>{for(const n of f.contentDocument.querySelectorAll(i?'[aria-label^="Tortilla"]':'[aria-label^="Burrata"]')){const r=n.getBoundingClientRect();quieto[i].push(Math.round(r.x)+','+Math.round(r.y))}});requestAnimationFrame(go)};go()});
      await t.join();await t.page.waitForTimeout(300);assert.deepEqual(await t.page.evaluate(()=>quieto.map(q=>new Set(q).size)),[1,1],'los platos propios saltan al juntar');await t.same();a=await t.S(0);b=await t.S(1);assert.deepEqual([a.items.length,a.total,b.total],[4,4400,4400]);assert.equal(await t.F(1).locator('.mm').getAttribute('data-lit'),'1');
      const g=await t.page.evaluate(()=>[0,1].map(i=>{const f=document.querySelectorAll('.tel iframe')[i],r=f.getBoundingClientRect(),m=f.contentDocument,n=q=>m.querySelector(q).getBoundingClientRect();return {bg:n('.mm-mantel').x+r.x,w:n('.mm-mantel').width,v:n('.mm-vela img').x+r.x}}));
      await t.page.waitForTimeout(800);const h=await t.page.evaluate(()=>[0,1].map(i=>{const f=document.querySelectorAll('.tel iframe')[i],r=f.getBoundingClientRect(),m=f.contentDocument,n=q=>m.querySelector(q).getBoundingClientRect();return [n('.mm-mantel').x+r.x,n('.mm-mantel').y+r.y,n('.mm-vela img').x+r.x]}));
      h[0].forEach((v,k)=>assert.ok(Math.abs(v-h[1][k])<1,`la tela y la vela no casan: ${h}`));assert.ok(g[0].w>700);
    });
    await ok('en la unión, medio plato en cada pantalla y las dos mitades casan',async()=>{
      await t.drag(0,'gambas',a=>[a.b.x+a.s.w+a.s.gap/2,a.y+30]);await t.page.mouse.up();await t.same();const [a,b]=[await t.spot(0,'gambas'),await t.spot(1,'gambas')];assert.equal(a.q.zone,'centro');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1,'no casan');assert.ok(a.x+a.s.r>b.b.x+20&&a.x-a.s.r<a.b.x+a.s.w-20);
      for(const i of [0,1]){const l=t.F(i).locator('.mm-tag.mm-centro');assert.equal(await l.textContent(),'Para compartir');const r=await l.boundingBox(),f=i?b.b:a.b;assert.ok(r.x>=f.x-1&&r.x+r.width<=f.x+a.s.w+1,'etiqueta cortada')}await t.shot('2-compartir');
    });
    await ok('mientras se arrastra, el otro lo ve moverse, no puede cogerlo y ve quién lo tiene',async()=>{
      await t.drag(1,'croquetas',a=>[a.x-90,a.y-120],10,200);const s=await t.S(0);assert.equal(s.items.find(i=>i.dish==='croquetas').held,'m2');assert.equal(await t.page.evaluate(()=>{const m=ensayo.phone(0).mesa;return m.grab(m.all().find(i=>i.dish.id==='croquetas').id)}),'ocupado');
      assert.equal(await t.F(1).locator('.mm-plato.mm-mio').count(),1);await t.page.mouse.up();await t.same();
    });
    await ok('un golpe corto lanza el plato a la otra pantalla; el mismo recorrido despacio, no',async()=>{
      /* gestos sin esperas entre medias: el resultado no depende de lo rápido que vaya el equipo */
      const flick=(dx,slow)=>t.page.evaluate(async([dx,slow])=>{const w=document.querySelector('.tel iframe').contentWindow,b=w.document.querySelector('[aria-label^="Burrata"]'),r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,go=(k,d)=>b.dispatchEvent(new w.PointerEvent(k,{bubbles:true,pointerId:77,button:0,clientX:x+d,clientY:y}));
        go('pointerdown',0);go('pointermove',dx/2);go('pointermove',dx);if(slow)await new Promise(f=>setTimeout(f,160));go('pointerup',dx)},[dx,slow]);
      const zona=async()=>(await t.S(0)).items.find(i=>i.dish==='burrata').zone;await flick(-40,true);await t.same();assert.equal(await zona(),'m1');await flick(40,true);await t.same();assert.equal(await zona(),'m1');await flick(40,false);await t.same();assert.notEqual(await zona(),'m1');
      await t.page.evaluate(()=>{const m=ensayo.phone(0).mesa;m.move(m.all().find(i=>i.dish.id==='burrata').id,'m1')});await t.same();
    });
    await ok('un toque abre la ficha: precio, alérgenos por confirmar en sala y pasar al otro sin arrastrar',async()=>{
      await t.F(0).getByRole('button',{name:/^Gambas/}).focus();const roll=()=>t.page.evaluate(()=>[...document.querySelectorAll('.tel iframe')].map(f=>f.contentDocument.querySelector('.mm')).flatMap(h=>[h.scrollLeft,h.scrollTop]));assert.deepEqual(await roll(),[0,0,0,0],'la mesa se ha desplazado');
      await t.F(0).getByRole('button',{name:/^Burrata/}).click();const h=t.F(0).getByRole('dialog');assert.match(await h.innerText(),/12,50\s€[\s\S]*Ahora está para ti[\s\S]*\(DEMO\): lácteos\. Confírmalos siempre con sala/);await t.page.waitForTimeout(320);await t.shot('3-ficha');
      await h.getByRole('button',{name:'Pasar a Leo'}).click();await t.same();assert.equal((await t.S(1)).items.find(i=>i.dish==='burrata').zone,'m2');
    });
    await ok('con teclado: carta, poner, mover con flechas, quitar y Escape; el foco no se pierde',async()=>{
      const f=t.F(0);await f.getByRole('button',{name:'Carta'}).focus();await t.page.keyboard.press('Enter');await f.getByRole('dialog').waitFor();await t.page.waitForTimeout(320);await t.shot('4-carta');await t.page.keyboard.press('Escape');assert.equal(await f.getByRole('dialog').count(),0);assert.equal(await f.locator(':focus').innerText(),'Carta');
      await t.page.keyboard.press('Enter');await f.getByRole('button',{name:'Poner Salmorejo en la mesa'}).press('Enter');await t.same();const p=f.getByRole('button',{name:/^Salmorejo/});await p.focus();const x=(await t.S(0)).items.find(i=>i.dish==='salmorejo').x;await t.page.keyboard.press('ArrowRight');assert.ok((await t.S(0)).items.find(i=>i.dish==='salmorejo').x>x);
      await t.page.keyboard.press('Delete');await t.same();assert.equal((await t.S(1)).items.length,4);assert.equal(await f.locator(':focus').innerText(),'Carta');
    });
    await ok('un solo pedido: hacen falta los dos, sale igual en ambos y no se envía',async()=>{
      await t.F(0).getByRole('button',{name:/^Pedido/}).click();await t.F(0).getByRole('button',{name:'Estoy listo'}).click();await t.page.waitForTimeout(400);assert.equal((await t.S(0)).closed,null);assert.match(await t.F(0).getByRole('dialog').innerText(),/Tu parte está lista\. Falta Leo/);
      await t.F(1).getByRole('button',{name:/^Pedido/}).click();assert.match(await t.F(1).getByRole('dialog').innerText(),/Ana ya está listo/);await t.F(1).getByRole('button',{name:'Estoy listo'}).click();await t.until(()=>[0,1].every(i=>ensayo.phone(i).state().closed));
      const [a,b]=[await t.S(0),await t.S(1)];assert.deepEqual(a.closed,b.closed);assert.equal(a.closed.l.length,4);const x=await t.F(0).getByRole('dialog').innerText();assert.match(x,/Pedido cerrado[\s\S]*no se envía nada[\s\S]*Al centro, para compartir[\s\S]*Gambas al ajillo[\s\S]*Total\s*44,00\s€/);await t.page.waitForTimeout(320);assert.deepEqual(await t.page.evaluate(()=>[...document.querySelectorAll('.tel iframe')].map(f=>f.contentDocument.querySelector('.mm').scrollLeft)),[0,0]);await t.shot('5-cerrado');clean(t);
    });
    await ok('empezar de nuevo y separar: mesa limpia, cada uno con lo suyo',async()=>{
      await t.page.click('#otra');await t.until(()=>document.documentElement.dataset.momentos==='awake');assert.deepEqual([(await t.S(0)).items.length,(await t.S(0)).closed],[2,null]);await t.join();await t.page.click('#separar');await t.until(()=>[0,1].every(i=>!ensayo.phone(i).state().peers.length));
      for(const i of [0,1]){const s=await t.S(i);assert.deepEqual([s.items.length,s.missing.length],[2,0])}clean(t);await t.ctx.close();
    });
  }
  if(part('red')){
    const t=await open();await t.join();
    await ok('red floja: tras varios movimientos seguidos, las dos pantallas acaban iguales',async()=>{
      await t.page.selectOption('#s-red','floja');for(const [i,d,dx,dy] of [[0,'gambas',250,40],[1,'croquetas',-40,90],[0,'burrata',-60,-60]]){await t.drag(i,d,a=>[a.x+dx,a.y+dy],8,0);await t.page.mouse.up()}await t.page.waitForTimeout(1200);await t.same();
    });
    await ok('red cortada: se dice, no se puede cerrar y nada se pierde; al volver, la mesa es la misma',async()=>{
      await t.page.selectOption('#s-red','cortada');await t.F(0).getByText('Sin conexión',{exact:true}).waitFor();await t.F(0).getByRole('button',{name:/^Pedido/}).click();assert.match(await t.F(0).getByRole('dialog').innerText(),/se cierra cuando vuelva/);assert.equal(await t.F(0).getByRole('button',{name:'Estoy listo'}).count(),0);await t.page.keyboard.press('Escape');await t.shot('6-sin-conexion');
      await t.page.evaluate(()=>{const m=ensayo.phone(1).mesa;m.add('queso')});await t.page.selectOption('#s-red','buena');await t.until(()=>[0,1].every(i=>ensayo.phone(i).state().items.length===5));await t.same();clean(t);await t.ctx.close();
    });
  }
  if(part('movil')){
    await ok('en un teléfono: uno encima de otro, se pasa un plato con el dedo y no hay nada cortado',async()=>{
      const t=await open('',{w:390,h:844,touch:true});await t.join();await t.same();const s=await t.S(0);assert.equal(s.axis,'y');
      if(kind==='chromium'){const c=await t.ctx.newCDPSession(t.page),a=await t.spot(0,'burrata'),go=(type,k)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:k===null?[]:[{x:a.x-k*2,y:a.y+k*32}]});await go('touchStart',0);for(let k=1;k<=6;k++){await go('touchMove',k);await t.page.waitForTimeout(12)}await go('touchEnd',null)}
      else{await t.drag(0,'burrata',a=>[a.x-10,a.y+190],8,0);await t.page.mouse.up()}
      await t.same();assert.notEqual((await t.S(0)).items.find(i=>i.dish==='burrata').zone,'m1','no ha cruzado');
      const w=await t.page.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,document.documentElement.scrollHeight<=innerHeight+1]);assert.deepEqual(w,[true,true]);
      const small=await t.page.evaluate(()=>[...document.querySelectorAll('.tel iframe')].flatMap(f=>[...f.contentDocument.querySelectorAll('button')].filter(b=>b.offsetHeight&&b.offsetHeight<44).map(b=>b.textContent)));assert.deepEqual(small,[]);await t.shot('7-movil');clean(t);await t.ctx.close();
    });
    await ok('girar el teléfono pasa de arriba-abajo a lado con lado sin perder platos',async()=>{
      const t=await open('?juntos=1',{w:390,h:844});await t.until(()=>[0,1].every(i=>ensayo.phone(i).state().peers.length===1));await t.page.setViewportSize({width:844,height:390});await t.until(()=>[0,1].every(i=>ensayo.phone(i).state().axis==='x'));await t.same();
      const s=await t.S(0),f=s.frame;assert.equal(s.items.length,4);for(const i of s.items)assert.ok(i.y-s.r>=f.y&&i.y+s.r<=f.y+f.h-f.b,'plato bajo la barra');await t.shot('8-tumbado');clean(t);await t.ctx.close();
    });
    await ok('con movimiento reducido no hay deslizamientos y todo se puede hacer igual',async()=>{
      const t=await open('',{reduced:true});await t.join();await t.same();assert.equal(await t.F(0).locator('.mm-mantel').evaluate(n=>getComputedStyle(n).transitionDuration),'0s');await t.F(0).getByRole('button',{name:/^Gambas/}).click();await t.F(0).getByRole('button',{name:'Poner al centro'}).click();await t.same();assert.equal((await t.S(1)).items.find(i=>i.dish==='gambas').zone,'centro');clean(t);await t.ctx.close();
    });
  }
  await browser.close();server.close();
}
console.log(`${pass} comprobaciones en verde`);process.exit(0);
