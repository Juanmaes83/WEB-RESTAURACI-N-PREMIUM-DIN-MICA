import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
import {textos} from './support/textos.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import * as pw from 'playwright';
const motor=process.env.MOTOR||'chromium',out=process.env.FOTOS||'tests/screenshots/programa';
await mkdir(out,{recursive:true});
const browser=await pw[motor].launch(),{url,server}=await startServer(0);
try{
  for(const [width,height] of [[390,844],[1440,900],[320,720]]){
    const c=await browser.newContext({viewport:{width,height},timezoneId:'America/New_York',reducedMotion:'reduce'});
    const p=await c.newPage(),errors=[],log=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>log.push(r.status()+' '+new URL(r.url()).pathname));
    p.on('console',m=>log.push(m.type()+' '+m.text()));
    await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:true}}));
    await p.clock.setFixedTime(new Date('2027-01-05T12:59:55Z'));
    const shot=async n=>{
      await p.evaluate(()=>document.fonts.ready);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.deepEqual(await textos(p),[],'textos: '+n+' '+width);
      await p.screenshot({path:out+'/'+n+'-'+width+'.png'});
    };
    await c.tracing.start({screenshots:true,snapshots:true});
    try{
      await p.goto(url+'/invitacion.html?programa&abrir=no');
      const current=p.locator('.inv-horas [aria-current=time]');
      await current.waitFor();
      assert.match(await current.textContent(),/Bienvenida/);
      await shot('portada');
      const boton=await p.locator('.inv-confirmar').boundingBox();assert.ok(boton.y+boton.height<=height,JSON.stringify(boton));
      await p.locator('.inv-confirmar').click();
      assert.equal(await p.evaluate(()=>document.activeElement.name),'coming');
      await p.fill('[name=name]','Ensayo');
      await p.clock.setFixedTime(new Date('2027-01-05T13:00:00Z'));
      await current.filter({hasText:'Comida'}).waitFor();
      assert.equal(await p.inputValue('[name=name]'),'Ensayo');
      await p.locator('.inv-preguntas summary').click();
      await p.locator('.inv-programa').evaluate(el=>el.scrollIntoView());
      await shot('ahora');
      assert.match(await p.locator('.inv-horas em').textContent(),/actualizada/);
      await p.getByRole('button',{name:'EN',exact:true}).click();
      await current.filter({hasText:'Now'}).waitFor();
      /* B05 · la cuenta atrás, vista desde Nueva York: manda la hora del lugar */
      const cuenta=p.locator('.inv-faltan');
      const dice=async(hora,es)=>{await p.clock.setFixedTime(new Date(hora));await cuenta.filter({hasText:es}).waitFor({timeout:5000})};
      assert.equal(await p.locator('[data-hora-lugar]').textContent(),'The time shown is local to the party.');
      await dice('2027-01-05T13:00:01Z',/^It has started$/);
      await p.goto(url+'/invitacion.html?programa&abrir=no');await cuenta.filter({hasText:'It has started'}).waitFor();
      await p.getByRole('button',{name:'ES',exact:true}).click();
      await dice('2027-01-05T13:00:01Z',/^Ya ha empezado$/);await dice('2027-01-05T11:50:00Z',/^Empieza en 40 min$/);await dice('2027-01-05T09:30:00Z',/^Empieza en 3 h$/);
      await p.fill('[name=name]','Sin perder');await dice('2027-01-05T09:10:00Z',/^Empieza en 3 h y 20 min$/);
      assert.equal(await p.inputValue('[name=name]'),'Sin perder');
      await cuenta.evaluate(el=>el.scrollIntoView({block:'center'}));await shot('cuenta-horas');
      await dice('2027-01-04T22:59:59Z',/^Falta 1 día$/);await shot('cuenta-vispera');
      await dice('2027-01-04T23:00:00Z',/^Empieza en 13 h y 30 min$/);
      await p.clock.setFixedTime(new Date('2027-01-05T23:00:00Z'));await cuenta.waitFor({state:'hidden'});
      await p.clock.setFixedTime(new Date('2027-01-05T13:00:00Z'));
      await p.goto(url+'/invitacion.html?programa&abrir=no&estado=cerrada');
      await current.waitFor();
      assert.equal(await p.locator('.inv-confirmar').count(),0);
      assert.deepEqual(errors,[]);
      console.log('PASS',width,'Programa en dos idiomas, hora de Madrid, RSVP y cierre');
    }finally{
      await c.tracing.stop({path:out+'/programa-'+width+'.zip'});
      await writeFile(out+'/red-'+width+'.txt',[...log,...errors].join('\n'));
      await c.close();
    }
  }
}finally{await browser.close();server.close()}
