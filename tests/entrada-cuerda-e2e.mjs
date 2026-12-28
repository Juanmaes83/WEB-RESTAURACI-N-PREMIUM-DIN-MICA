/* La Entrada y La Cuerda de la Casa (28/12/2026, lote B).
     node tests/entrada-cuerda-e2e.mjs            todo
     node tests/entrada-cuerda-e2e.mjs datos      una o varias partes: datos | entrada | cuerda | reservar | web | studio
     MOTOR=webkit   motor de Safari.
   Con /api/quotes simulado y datos INVENTADOS. Capturas en tests/screenshots/entrada-cuerda/ (sin versionar). */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {entradaCuerdaEnabled} from '../server/commerce-http.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),SHOTS=path.join(ROOT,'tests','screenshots','entrada-cuerda');fs.mkdirSync(SHOTS,{recursive:true});
const MOTOR=process.env.MOTOR||'chromium',type=MOTOR==='webkit'?'webkit':'chromium';let only=process.argv.slice(2);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const {server,url}=await startServer(0),port=new URL(url).port,LOCAL=`http://127.0.0.1:${port}`,WEB=`http://ec.test:${port}`;
const browser=await (pw.default?.[type]||pw[type]).launch(type==='webkit'?{}:{args:['--host-resolver-rules=MAP ec.test 127.0.0.1']});
const shot=(p,n)=>p.screenshot({path:path.join(SHOTS,`${MOTOR}-${n}.png`)}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const MINE=/la-(cuerda|entrada)\.|entrada-cuerda/;
async function open({w=1280,h=900,enabled=true,fail=false,down=false,reduced=false,answer=null}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',...(w<600?{isMobile:true,hasTouch:true}:{}),acceptDownloads:true,locale:'es-ES',timezoneId:'America/Mexico_City'}),page=await ctx.newPage(),errors=[],requests=[],sent=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/favicon|404|Failed to load resource|fonts\.g|net::ERR/.test(m.text()))errors.push(m.text())});page.on('dialog',d=>d.accept().catch(()=>{}));
  page.on('request',r=>{const u=new URL(r.url());requests.push(u.pathname.slice(1));if(r.method()!=='GET')sent.push({url:r.url(),body:r.postData()||''})});
  await ctx.route(/fonts\.g(oogleapis|static)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await ctx.route('**/api/quotes',route=>{if(down)return route.abort();if(fail)return route.fulfill({status:500,body:'x'});const b=JSON.parse(route.request().postData()||'{}'),a=answer?.(b);
    return route.fulfill({status:a?.status||200,contentType:'application/json',body:JSON.stringify(a||{ok:true,enabled:b.action==='entrada-status'?enabled:false})})});
  return {ctx,page,errors,requests,sent};
}
const lab=async(o={},q='')=>{const z=await open(o);await z.page.goto(`${LOCAL}/entrada-cuerda.html${q}`);await z.page.waitForFunction(()=>document.documentElement.dataset.ec);return z};
const DAY=864e5,madrid=(n=0)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date(Date.now()+n*DAY));

const parts={
  async datos(){
    const root={matchMedia:()=>({matches:false}),document:{},TextEncoder,Date,Intl,console};root.window=root;root.self=root;const box=vm.createContext(root);
    for(const f of ['momentos-cena-datos.js','la-entrada.js','la-cuerda.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),box);
    const E=root.RestaurantEntrada,C=root.RestaurantCuerda,now=new Date('2026-12-28T12:00:00Z'),R=(x={})=>({ref:'R-1',date:'2027-01-06',time:'21:30',party:4,name:'Lucía',status:'confirmed',...x});
    await ok('servidor · apagada sin la variable y siempre apagada en Producción',()=>{assert.equal(entradaCuerdaEnabled({}),false);assert.equal(entradaCuerdaEnabled({ENTRADA_CUERDA_TEST:'1',VERCEL_ENV:'preview'}),true);assert.equal(entradaCuerdaEnabled({ENTRADA_CUERDA_TEST:'1',VERCEL_ENV:'production'}),false)});
    await ok('entrada · solo hay entrada con una reserva entera y viva',()=>{
      assert.equal(E.read(R(),now).stamp,'Confirmada');
      for(const bad of [null,{},R({status:'cancelled'}),R({status:'no-show'}),R({status:'completed'}),R({status:'constructor'}),R({date:'2027-02-30'}),R({time:'25:00'}),R({ref:' '}),R({party:0}),R({party:'x'})])assert.equal(E.read(bad,now),null,JSON.stringify(bad))});
    await ok('entrada · pendiente y prueba nunca dicen «Confirmada»',()=>{
      for(const s of ['pending','requested']){const t=E.read(R({status:s}),now);assert.equal(t.stamp,'Sin confirmar');assert.match(t.note,/Todavía no es una reserva/);assert.equal(t.cut,false)}
      const p=E.read(R({simulated:true}),now);assert.equal(p.stamp,'Prueba');assert.match(p.note,/no hay ninguna mesa/)});
    await ok('entrada · el resguardo se corta el mismo día, en la hora del restaurante, y solo confirmada',()=>{
      assert.equal(E.read(R(),now).cut,false);assert.equal(E.read(R({date:'2026-12-28'}),now).cut,true);assert.equal(E.read(R({date:'2026-12-28',status:'pending'}),now).cut,false);
      /* 23:30 UTC del día 5 ya es día 6 en Madrid */
      assert.equal(E.read(R(),new Date('2027-01-05T23:30:00Z')).cut,true);assert.equal(E.read(R({date:'2026-12-20'}),now).cut,false);assert.equal(E.read(R({date:'2026-12-20'}),now).past,true)});
    await ok('calendario · la hora es la del restaurante, en invierno, en verano y con el cambio de hora',()=>{
      const z=(d,t,tz)=>E.utc(d,t,tz).toISOString();assert.equal(z('2027-01-06','21:30'),'2027-01-06T20:30:00.000Z');assert.equal(z('2027-07-06','21:30'),'2027-07-06T19:30:00.000Z');
      assert.equal(z('2027-03-28','14:00'),'2027-03-28T12:00:00.000Z');assert.equal(z('2027-10-31','14:00'),'2027-10-31T13:00:00.000Z');assert.equal(z('2027-01-06','21:30','Atlantic/Canary'),'2027-01-06T21:30:00.000Z')});
    await ok('calendario · formato correcto: escapes, líneas de 75 octetos y estado honesto',()=>{
      const t=E.read(R({status:'pending'}),now),brand='Casa «Ñandú»; mesón, y taberna con un nombre larguísimo de verdad — 日本料理 el rincón',s=E.ics(t,brand,undefined,now);
      assert.ok(s.endsWith('END:VCALENDAR\r\n'));assert.ok(!/[^\r]\n/.test(s));for(const l of s.split('\r\n'))assert.ok(Buffer.byteLength(l)<=75,l);
      const flat=s.replace(/\r\n /g,'');assert.ok(flat.includes('Ñandú»\\; mesón\\, y taberna'));assert.ok(flat.includes('日本料理'));assert.match(flat,/STATUS:TENTATIVE/);assert.match(flat,/SUMMARY:Sin confirmar/);assert.match(flat,/DTSTART:20270106T203000Z/);
      assert.match(E.ics(E.read(R(),now),'Casa',undefined,now),/STATUS:CONFIRMED/);assert.match(E.ics(E.read(R({simulated:true}),now),'Casa',undefined,now),/STATUS:TENTATIVE/);
      assert.ok(!E.ics(E.read(R(),now),'A\nATTENDEE:x',undefined,now).split('\r\n').some(l=>l.startsWith('ATTENDEE')))});
    await ok('cuerda · cede más donde cuelga el peso y se queda fija en los clavos',()=>{
      const n=41,a=C.rest(n,{}),b=C.rest(n,{10:20});assert.equal(b[0],0);assert.equal(b[n-1],0);assert.ok(a.every((v,i)=>i===0||i===n-1||v>0));
      const top=[...b].indexOf(Math.max(...b));assert.ok(top<20&&top>=10,'punto más bajo '+top);for(let i=1;i<n-1;i++)assert.ok(Math.abs((2*b[i]-b[i-1]-b[i+1])-(1+(i===10?20:0)))<1e-9)});
    await ok('cuerda · reparte las fotos sin perder ninguna',()=>{for(let c=1;c<40;c++)for(const p of [2,3]){const s=C.spans(c,p);assert.equal(s.reduce((a,b)=>a+b,0),c);assert.ok(Math.max(...s)<=p);assert.ok(Math.max(...s)-Math.min(...s)<=1)}});
    await ok('biblioteca · las cinco imágenes están en el catálogo, con su huella y su procedencia',()=>{
      const fam=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/biblioteca/catalogo.json'),'utf8')).familias['entrada-cuerda'];assert.equal(fam.length,5);
      for(const x of fam){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,x.file))).digest('hex'),x.sha256,x.id);assert.ok(fs.existsSync(path.join(ROOT,x.procedencia)));assert.ok(fs.existsSync(path.join(ROOT,x.job)))}});
  },
  async entrada(){
    for(const [name,o] of [['apagada',{enabled:false}],['con error del servidor',{fail:true}],['sin servidor',{down:true}]]){const z=await lab(o);await ok(`página de ensayo ${name} · no enseña nada`,async()=>{assert.equal(await z.page.locator('main').count(),0);assert.equal(await z.page.locator('.le,.lc').count(),0);assert.ok(!z.requests.some(r=>r.startsWith('assets/')))});await z.ctx.close()}
    const z=await lab(),{page}=z,T=()=>page.locator('.le'),pick=k=>page.click(`[data-k=${k}]`);
    await ok('entrada · día, hora, personas, nombre y referencia, y dice que la foto es orientativa',async()=>{const s=await T().innerText();for(const x of ['Casa Ficticia','21:30','4 personas','Lucía','R-7K2M','Imagen orientativa','Quedan 9 noches'])assert.ok(s.includes(x),x+' / '+s);assert.match(s,/confirmada/i)});
    await ok('nombre · la foto se queda dentro de las letras y no se sale del papel',async()=>{await sleep(2400);const r=await page.evaluate(()=>{const n=document.querySelector('.le-name'),w=n.firstChild,c=getComputedStyle(n);return {clip:c.webkitBackgroundClip||c.backgroundClip,img:c.backgroundImage,full:getComputedStyle(document.querySelector('.le-full')).opacity,a:w.getBoundingClientRect().toJSON(),b:n.getBoundingClientRect().toJSON()}});
      assert.match(r.clip,/^text(, text)?$/);assert.match(r.img,/sala-noche/);assert.equal(r.full,'0');assert.ok(r.a.width<=r.b.width+1&&r.a.height<=r.b.height+1&&r.a.top>=r.b.top-1,JSON.stringify(r))});
    await ok('calendario · el archivo se crea en el dispositivo y no se envía nada',async()=>{const n=z.sent.length,[d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Añadir al calendario'}).click()]);assert.match(d.suggestedFilename(),/^reserva-\d{4}-\d\d-\d\d\.ics$/);const s=fs.readFileSync(await d.path(),'utf8');assert.match(s,/BEGIN:VEVENT/);assert.equal(z.sent.length,n)});
    await ok('estados · cada uno dice lo suyo y solo «es hoy» deja cortar',async()=>{const cut=()=>page.getByRole('button',{name:'Cortar el resguardo'}).count();
      assert.equal(await cut(),0);await pick('pendiente');assert.match(await T().innerText(),/Sin confirmar[\s\S]*Todavía no es una reserva/i);assert.equal(await cut(),0);
      await pick('prueba');assert.match(await T().innerText(),/Prueba[\s\S]*no hay ninguna mesa reservada/i);await pick('pasada');assert.match(await T().innerText(),/ya pasó/);assert.equal(await page.locator('.le-acts button').count(),0);await pick('hoy');assert.equal(await cut(),1)});
    await ok('resguardo · se corta con el teclado, el foco no se pierde y se dice que no avisa a nadie',async()=>{await page.getByRole('button',{name:'Cortar el resguardo'}).focus();await page.keyboard.press('Enter');await sleep(1100);const r=await page.evaluate(()=>({cut:ecTicket.state().torn,t:getComputedStyle(document.querySelector('.le-stub')).transform,f:document.activeElement.textContent,l:document.querySelector('.le-live').textContent}));
      assert.equal(r.cut,true);assert.notEqual(r.t,'none');assert.equal(r.f,'Es un cumpleaños');assert.match(r.l,/no recibe ningún aviso/);await shot(page,'entrada-cortada')});
    await ok('cumpleaños · confeti, aviso honesto y se quita solo',async()=>{const b=page.getByRole('button',{name:'Es un cumpleaños'});await b.click();assert.equal(await page.locator('.le-confetti').count(),1);assert.equal(await b.getAttribute('aria-pressed'),'true');assert.match(await page.locator('.le-live').innerText(),/solo se ve aquí/);await page.waitForFunction(()=>!document.querySelector('.le-confetti'),null,{timeout:9000});await b.click();assert.equal(await b.getAttribute('aria-pressed'),'false')});
    await ok('sin errores y sin enviar nada',()=>{assert.deepEqual(z.errors,[]);assert.ok(z.sent.every(s=>s.url.endsWith('/api/quotes')))});await z.ctx.close();
    await ok('entrada · doble toque, fallo recuperable y dos sellos de prueba',async()=>{
      const z=await lab({w:390,h:844},'?lang=en&fallo=1');
      try{
        await z.page.click('[data-k=booking]');
        const btn=z.page.getByRole('button',{name:'Tear to confirm booking'});
        await btn.press('Enter');
        await z.page.waitForSelector('.le-live:text("Could not confirm")');
        assert.equal(await btn.isEnabled(),true);
        assert.equal(await z.page.locator('.le.is-cut').count(),0);
        assert.equal(await z.page.locator('.le-stamp').textContent(),'Prueba');
        for(const mode of ['booking','attendance']){
          await z.page.goto(LOCAL+'/entrada-cuerda.html?lang=en');
          await z.page.click('[data-k='+mode+']');
          await z.page.locator('.le-grip').dblclick();
          assert.equal(await z.page.locator('.le-stamp').textContent(),'Prueba');
          await z.page.waitForSelector('.le.is-cut');
          assert.equal(await z.page.locator('.le-stamp').textContent(),mode==='booking'?'Test · Confirmed':"Test · You're coming");
        }
        assert.deepEqual(z.errors,[]);
      }finally{await z.ctx.close()}
    });
    for(const [w,name] of [[390,'Ana'],[320,'Maximiliano de Todos lo'],[1280,'Íñigo']]){const m=await lab({w,h:844,reduced:true},`?nombre=${encodeURIComponent(name)}`);await ok(`${w} px · «${name}» cabe entero, nada se sale y los botones son grandes`,async()=>{const r=await m.page.evaluate(()=>{const n=document.querySelector('.le-name').getBoundingClientRect(),w=document.querySelector('.le-name span').getBoundingClientRect();return {over:document.documentElement.scrollWidth-innerWidth,fit:w.width<=n.width+1,gap:n.height-w.height,b:[...document.querySelectorAll('.le-btn')].map(b=>b.getBoundingClientRect().height),k:[...document.querySelectorAll('.le-rows dd')].every(d=>d.scrollWidth<=d.clientWidth+1),anim:document.getAnimations().length}});
      assert.ok(r.over<=0,'desborda '+r.over);assert.ok(r.fit&&r.k&&(r.gap<45),JSON.stringify(r));assert.ok(r.b.every(h=>h>=44));assert.equal(r.anim,0,'con «reducir movimiento» no se anima nada')});await shot(m.page,'entrada-'+w);await m.ctx.close()}
  },
  async cuerda(){
    const z=await lab(),{page}=z;await page.locator('.lc').scrollIntoViewIfNeeded();await page.waitForFunction(()=>ecRope.state().seen&&ecRope.state().textured);const st=()=>page.evaluate(()=>ecRope.state());
    await ok('cuerda · ocho recuerdos, todos con su texto y ninguno inventado',async()=>{assert.equal((await st()).count,8);const t=await page.locator('.lc-photo').allInnerTexts();assert.equal(t.length,8);assert.ok(t[1].includes('La paella del domingo')&&t[3].includes('Volveremos'))});
    await ok('cuerda · todas las fotos llegan a verse, también las del final',async()=>{await page.evaluate(()=>{const s=document.querySelector('.lc-scroll');s.scrollLeft=s.scrollWidth});await page.waitForFunction(()=>{const l=[...document.querySelectorAll('.lc-pic img')];return l.length>=6&&l.every(i=>i.complete&&i.naturalWidth>0)},null,{timeout:10000});await page.evaluate(()=>{document.querySelector('.lc-scroll').scrollLeft=0});await sleep(300)});
    await ok('cuerda · cada foto cuelga de la cuerda, no a su lado',async()=>{for(const li of await page.locator('.lc-item').all()){
      await li.evaluate(n=>n.querySelector('button').scrollIntoView({block:'nearest',inline:'center'}));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const d=await li.evaluate(n=>{
        const c=document.querySelector('.lc-rope'),r=c.getBoundingClientRect(),p=n.getBoundingClientRect();
        const k=c.width/r.width,x=Math.round((p.left-r.left)*k),px=c.getContext('2d').getImageData(x,0,1,c.height).data;
        const ys=[];for(let y=0;y<c.height;y++)if(px[y*4+3]>235)ys.push(y);
        return Math.abs((ys[0]+ys.at(-1))/2/k-(p.top-r.top));
      });
      assert.ok(d<6,String(d));
    }
    await page.evaluate(()=>document.querySelector('.lc-scroll').scrollLeft=0)});
    await ok('cuerda · soltar y volver a colgar con teclado',async()=>{
      const pin=page.locator('.lc-release').first(),photo=page.locator('.lc-photo').first();
      await pin.press('Enter');assert.ok(await pin.isHidden());assert.match(await photo.getAttribute('aria-label'),/Volver a colgar/);
      await photo.press('Enter');assert.ok(await pin.isVisible());assert.equal(await page.locator('dialog[open]').count(),0);
    });
    await ok('cuerda · al desplazarla las fotos se mecen y después se calman',async()=>{await sleep(2500);const a=await st();await page.evaluate(()=>document.querySelector('.lc-next').click());await sleep(500);const b=await st();assert.ok(Math.max(...b.angles.map(Math.abs))>Math.max(...a.angles.map(Math.abs))+.01,JSON.stringify([a.angles,b.angles]));await page.waitForFunction(()=>Math.max(...ecRope.state().angles.map(Math.abs))<.03,null,{timeout:12000})});
    await ok('cuerda · en calma no se redibuja en cada fotograma',async()=>{const a=await st();await sleep(1500);const b=await st();assert.equal(b.running,true);assert.ok(b.drawn-a.drawn<=12,`${b.drawn-a.drawn} dibujos en 1,5 s`)});
    await ok('cuerda · teclado: se llega a todas las fotos y la que tiene el foco se ve',async()=>{await page.locator('.lc-scroll').focus();for(let i=0;i<15;i++)await page.keyboard.press(MOTOR==='webkit'?'Alt+Tab':'Tab');await sleep(500);const r=await page.evaluate(()=>{const f=document.activeElement,b=f.getBoundingClientRect();return {i:f.dataset.lcItem,l:b.left,r:b.right,w:innerWidth}});assert.equal(r.i,'m8');assert.ok(r.l>=-20&&r.r<=r.w+20,JSON.stringify(r))});
    await ok('cuerda · la foto se abre y el foco vuelve a ella',async()=>{await page.keyboard.press('Enter');assert.equal(await page.locator('dialog h3').innerText(),'Mesas puestas para una boda');await page.keyboard.press('Escape');await page.waitForFunction(()=>document.activeElement?.dataset?.lcItem==='m8',null,{timeout:3000})});
    await ok('cuerda · arrastrar con el ratón la mueve y no abre ninguna foto',async()=>{const b=await page.evaluate(()=>{const r=[...document.querySelectorAll('.lc-photo')].map(p=>p.getBoundingClientRect()).find(r=>r.left>60&&r.right<innerWidth-300);return {x:r.left+r.width/2-400,y:r.top,height:r.height}}),x0=await page.evaluate(()=>document.querySelector('.lc-scroll').scrollLeft);await page.mouse.move(b.x+400,b.y+b.height*.45);await page.mouse.down();for(let i=1;i<=8;i++)await page.mouse.move(b.x+400+i*30,b.y+b.height*.45);await page.mouse.up();await sleep(80);assert.ok(await page.evaluate(()=>document.querySelector('.lc-scroll').scrollLeft)<x0-150);assert.equal(await page.locator('dialog[open]').count(),0)});
    await ok('cuerda · fuera de pantalla no gasta',async()=>{await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>!ecRope.state().running&&!ecRope.state().seen,null,{timeout:4000})});
    await ok('cuerda · pared fija al recorrer, dos pinzas y vuelta en inglés',async()=>{
      const result=await page.evaluate(async()=>{
        const scroll=document.querySelector('.lc-scroll'),rope=document.querySelector('.lc-rope');
        const x=rope.getBoundingClientRect().left,photo=document.querySelector('.lc-photo'),before=photo.getBoundingClientRect().left;
        scroll.scrollLeft=0;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
        const fixed=rope.getBoundingClientRect().left===x&&getComputedStyle(scroll).backgroundImage.includes('pared.webp');
        const moved=Math.abs(photo.getBoundingClientRect().left-before)>50;
        document.documentElement.lang=document.documentElement.dataset.locale='en';
        const r=RestaurantCuerda.render([{title:'Sample',text:'Test',pegs:2}]);document.body.append(r.node);
        await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
        const [a,b]=r.node.querySelectorAll('.lc-release'),button=r.node.querySelector('.lc-photo');
        a.click();const one=a.hidden&&!b.hidden&&!r.node.querySelector('[data-fallen]');
        b.click();const fallen=button.getAttribute('aria-label');
        button.click();const restored=!a.hidden&&!b.hidden;r.destroy();
        return {fixed,moved,one,fallen,restored};
      });
      assert.deepEqual(result,{fixed:true,moved:true,one:true,fallen:'Hang back up · Sample',restored:true});
    });
    await ok('cuerda · quitarla no deja nada detrás',async()=>{await page.evaluate(()=>ecRope.destroy());assert.equal(await page.locator('.lc').count(),0);assert.deepEqual(z.errors,[])});await z.ctx.close();
    const s=await lab({reduced:true});await ok('cuerda · con «reducir movimiento» se ve igual y no se mueve',async()=>{await s.page.locator('.lc').scrollIntoViewIfNeeded();await s.page.waitForFunction(()=>ecRope.state().textured);const a=await s.page.locator('.lc-item').evaluateAll(l=>l.map(x=>x.style.transform));await sleep(600);const b=await s.page.locator('.lc-item').evaluateAll(l=>l.map(x=>x.style.transform));assert.deepEqual(a,b);assert.ok(a.every(Boolean));assert.equal((await s.page.evaluate(()=>ecRope.state())).running,false)});await s.ctx.close();
    for(const [w,n] of [[390,8],[320,8],[1280,1],[1280,2]]){const m=await lab({w,h:844},`?n=${n}`);await m.page.locator('.lc').scrollIntoViewIfNeeded();await m.page.waitForFunction(()=>ecRope.state().textured);await sleep(1500);await ok(`${w} px con ${n} · la página no se desborda, el texto se lee y la foto no se corta por abajo`,async()=>{const r=await m.page.evaluate(()=>{const L=document.querySelector('.lc-line').getBoundingClientRect();return {over:document.documentElement.scrollWidth-innerWidth,low:Math.max(...[...document.querySelectorAll('.lc-photo')].map(p=>p.getBoundingClientRect().bottom))-L.bottom,font:Math.min(...[...document.querySelectorAll('.lc-title,.lc-meta')].map(t=>parseFloat(getComputedStyle(t).fontSize))),go:document.querySelector('.lc-next').hidden}});assert.ok(r.over<=0&&r.low<0&&r.font>=18,JSON.stringify(r));if(n<3)assert.equal(r.go,true,'sin nada que recorrer no hay flechas')});await shot(m.page,`cuerda-${w}-${n}`);await m.ctx.close()}
  },
  async reservar(){
    const RID='11111111-1111-4111-8111-111111111111',mk=(o,status='confirmed',day=madrid(5))=>({...o,answer:b=>b.action==='reserva-status'?{ok:true,enabled:true}:b.action==='reservaLookup'?{ok:true,reservation:{ref:'R-9QX',day,time:'21:00',party:2,guest:'Noa',status}}:null});
    const go=async o=>{const z=await open(o);await z.ctx.addInitScript(([rid])=>{for(const k of ['food-studio.reserva.'+rid])localStorage.setItem(k,JSON.stringify({key:'k'.repeat(36),ref:'R-9QX'}))},[RID]);await z.page.goto(`${WEB}/reservar.html?r=${RID}&n=Casa%20Prueba`);await z.page.waitForSelector('[data-reserva-estado]',{timeout:15000});return z};
    for(const mode of ['booking','attendance'])await ok('reservar.html · persiste el corte '+mode,async()=>{
      let ack=null,status='pending',writes=0;
      const z=await go({answer:b=>{
        if(b.action==='reservaTicket'){
          if(b.expected){
            writes++;ack=mode;
            if(mode==='booking')status='confirmed';
          }
          return {ok:true,ticket:{ref:'R-9QX',mode,status,ack}};
        }
        return mk({},status).answer(b);
      }});
      const p=z.page;
      await p.getByRole('button',{name:/Cortar y confirmar/}).click({timeout:8000});
      await p.waitForSelector('.le.is-cut',{timeout:5000});
      await p.reload();
      await p.waitForSelector('.le.is-cut',{timeout:5000});
      assert.equal(await p.locator('.le-stamp').textContent(),mode==='booking'?'Confirmada':'Vendrás');
      assert.equal(await p.locator('[data-reserva-estado]').getAttribute('data-reserva-estado'),mode==='booking'?'confirmed':'pending');
      assert.equal(writes,1);
      assert.deepEqual(z.errors,[]);
      await z.ctx.close();
    });
    const a=await go(mk({}));await ok('reservar.html · la confirmada saca su entrada, con el nombre del local de la dirección',async()=>{await a.page.waitForSelector('.le',{timeout:10000});assert.equal(await a.page.evaluate(()=>getComputedStyle(document.querySelector('.le-stub-time')).color),'rgb(36, 26, 18)','la tinta no hereda los colores de la página');const s=await a.page.locator('.le').innerText();for(const x of ['Casa Prueba','Noa','R-9QX','2 personas','21:00'])assert.ok(s.includes(x),s);assert.match(s,/confirmada/i);
      await a.page.getByRole('button',{name:'Comprobar de nuevo'}).click();await sleep(700);assert.equal(await a.page.locator('.le').count(),1);await shot(a.page,'reservar');assert.deepEqual(a.errors,[]);assert.ok(a.sent.every(s=>!/Noa|R-9QX/.test(s.body)))});await a.ctx.close();
    const p=await go(mk({w:390,h:844},'pending'));await ok('reservar.html · la pendiente no parece confirmada, también en el móvil',async()=>{await p.page.waitForSelector('.le');const s=await p.page.locator('.le').innerText();assert.match(s,/Sin confirmar/i);assert.ok(!/confirmada/i.test(s));assert.ok(await p.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))});await p.ctx.close();
    for(const [n,o] of [['cancelada',mk({},'cancelled')],['dormida',mk({enabled:false})]]){const c=await go(o);await ok(`reservar.html · ${n}: la página de siempre, sin entrada`,async()=>{await sleep(900);assert.equal(await c.page.locator('.le').count(),0);assert.equal(await c.page.locator('[data-reserva-estado]').count(),1);if(n==='dormida')assert.ok(!c.requests.some(r=>MINE.test(r)))});await c.ctx.close()}
  },
  async web(){
    const boot=async o=>{const z=await open(o);await z.page.goto(`${WEB}/`,{waitUntil:'load',timeout:60000});await z.page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});return z};
    const book=async(page,name='Ada Prueba')=>{await page.evaluate(()=>RestaurantStudioConfig.set('modules.reservations.enabled',true));await page.waitForFunction(()=>document.documentElement.dataset.reservations==='ready'&&RestaurantReservations.state().mounted&&!RestaurantReservations.state().loading,null,{timeout:30000});
      await page.evaluate(()=>RestaurantReservations.open?.()||[...document.querySelectorAll('.reserve-open')].find(b=>b.offsetParent)?.click());await page.waitForFunction(()=>RestaurantReservations.state().open&&!RestaurantReservations.state().loading);
      const id=await page.evaluate(()=>{const b=[...document.querySelectorAll('#reservations .rv-ltable')].find(b=>/free|libre/i.test(b.className+b.textContent)&&!b.disabled);b.click();return b.dataset.rvTable});await page.locator('#reservations [data-rv-act=hold]').click();await page.waitForSelector('#reservations .rv-form input[name=name]:visible');
      await page.fill('#reservations .rv-form input[name=name]',name);await page.fill('#reservations .rv-form input[name=email]','ada@example.com');await page.locator('#reservations .rv-submit').click();await page.waitForFunction(()=>RestaurantReservations.state().phase==='confirmed',null,{timeout:10000});return id};
    const a=await boot({});await ok('web · sin reservar y sin cuerda no se descarga nada de esto',async()=>{await sleep(800);assert.ok(!a.requests.some(r=>MINE.test(r)))});
    await ok('web · al reservar sale la entrada en el diálogo, marcada como prueba',async()=>{await book(a.page);await a.page.waitForSelector('#reservations .rv-card .le',{timeout:15000});const s=await a.page.locator('.le').innerText();assert.match(s,/Prueba/i);assert.match(s,/Ada Prueba/);await a.page.locator('.le').scrollIntoViewIfNeeded();await sleep(2300);await shot(a.page,'web-entrada')});
    await ok('web · al cancelar la reserva se va su entrada',async()=>{await a.page.locator('#reservations [data-rv-act=cancel]').click();await a.page.waitForFunction(()=>!document.querySelector('.le'),null,{timeout:6000});assert.notEqual(await a.page.evaluate(()=>RestaurantReservations.state().phase),'confirmed')});
    await ok('web · el nombre y el correo no salen del navegador',()=>{assert.ok(a.sent.every(s=>!/Ada|ada@/.test(s.body)));assert.deepEqual(a.errors,[])});await a.ctx.close();
    const b=await boot({enabled:false});await ok('web · dormida: se reserva como siempre, sin entrada y sin descargas',async()=>{await book(b.page);await sleep(1200);assert.equal(await b.page.locator('.le').count(),0);assert.ok(!b.requests.some(r=>MINE.test(r)));assert.deepEqual(b.errors,[])});await b.ctx.close();
  },
  async studio(){
    const MEM={enabled:true,preset:'memory-stack',eyebrow:'Memoria',title:'Lo que ha pasado',intro:'',items:[{id:'a',enabled:true,type:'memory',title:'Primera noche',text:'Doce mesas.',date:'2019',place:'Alicante',media:[]},{id:'b',enabled:false,type:'memory',title:'Oculto',text:'No se ve',media:[]},{id:'c',enabled:true,type:'testimonial',title:'Mesa 7',text:'Todos los jueves.',author:'Marta',media:[]}]};
    const boot=async o=>{const z=await open(o);await z.page.goto(`${WEB}/`,{waitUntil:'load',timeout:60000});await z.page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});await z.page.evaluate(m=>{const v=RestaurantStudioConfig.get('modules');Object.assign(v,{memories:m});RestaurantStudioConfig.set('modules.memories.enabled',true)},MEM);await z.page.waitForFunction(()=>window.RestaurantMemoriesEngine?.state().mounted,null,{timeout:30000});return z};
    const a=await boot({}),{page}=a,preset=()=>page.evaluate(()=>RestaurantMemoriesEngine.state().preset);
    await ok('Studio · la casilla está en Recuerdos y al marcarla los mismos recuerdos cuelgan de la cuerda',async()=>{assert.equal(await preset(),'memory-stack');await page.evaluate(()=>document.querySelector('.studio-open').click());await page.waitForFunction(()=>window.RestaurantEntradaCuerda,null,{timeout:20000});await page.evaluate(()=>document.querySelector('.studio-nav [data-panel=memories]').click());const c=page.locator('[data-lc-toggle] input');await c.waitFor({timeout:10000});assert.equal(await c.isChecked(),false);const g=await page.evaluate(()=>{const l=document.querySelector('[data-lc-toggle]'),i=l.querySelector('input').getBoundingClientRect(),t=l.querySelector('span').getBoundingClientRect();return {junto:t.left-i.right,alto:Math.abs(t.top+t.height/2-i.top-i.height/2)}});assert.ok(g.junto>=0&&g.junto<24&&g.alto<8,JSON.stringify(g));await page.screenshot({path:path.join(SHOTS,`${MOTOR}-studio-casilla.png`)});
      await c.check();await page.waitForFunction(()=>RestaurantMemoriesEngine.state().preset==='house-rope'&&document.querySelectorAll('#memories .lc-photo').length===2,null,{timeout:15000});const t=(await page.locator('#memories .lc-photo').allTextContents()).join('|');assert.ok(t.includes('Primera noche')&&t.includes('2019 · Alicante')&&t.includes('Mesa 7')&&!t.includes('Oculto'),t);assert.equal(await page.evaluate(()=>RestaurantStudioConfig.get('modules.memories.preset')),'memory-stack')});
    await ok('Studio · tocar una foto abre el recuerdo de siempre',async()=>{await page.evaluate(()=>RestaurantStudioShell?.close?.());await sleep(500);await page.evaluate(()=>document.querySelector('#memories .lc-photo').click());assert.equal(await page.evaluate(()=>RestaurantMemoriesEngine.state().story),'a');await page.evaluate(()=>RestaurantMemoriesEngine.closeStory());await page.locator('#memories').scrollIntoViewIfNeeded();await sleep(1500);await shot(page,'studio-cuerda')});
    await ok('Studio · al quitarla vuelve la presentación elegida y no queda nada de la cuerda',async()=>{await page.evaluate(()=>RestaurantStudioConfig.set('modules.memories.rope',false));await page.waitForFunction(()=>RestaurantMemoriesEngine.state().preset==='memory-stack'&&!document.querySelector('.lc'),null,{timeout:10000});assert.deepEqual(a.errors,[])});await a.ctx.close();
    const b=await boot({enabled:false});await ok('dormida · con la cuerda guardada en el proyecto se ve la presentación de siempre',async()=>{await b.page.evaluate(()=>RestaurantStudioConfig.set('modules.memories.rope',true));await b.page.evaluate(()=>document.querySelector('.studio-open').click());await sleep(2000);assert.equal(await b.page.evaluate(()=>RestaurantMemoriesEngine.state().preset),'memory-stack');assert.equal(await b.page.locator('.lc,[data-lc-toggle]').count(),0);assert.ok(!b.requests.some(r=>MINE.test(r)));assert.deepEqual(b.errors,[])});await b.ctx.close();
  },
};
/* el motor de Safari no puede usar un nombre de prueba en este equipo: la web entera se prueba en Chromium */
if(!only.length)only=Object.keys(parts).filter(k=>type!=='webkit'||!['reservar','web','studio'].includes(k));
try{for(const k of only){if(!parts[k])throw new Error('parte desconocida: '+k);await parts[k]()}console.log(`OK ${pass} comprobaciones · ${MOTOR} · ${only.join(' ')}`)}finally{await browser.close();server.close()}
