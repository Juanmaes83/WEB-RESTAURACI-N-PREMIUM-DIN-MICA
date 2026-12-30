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
const MINE=/la-(cuerda|entrada)(-studio)?\.|entrada-cuerda/;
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
    await ok('papeles · todo lo impreso se lee en los seis (4,5 a 1), y el color de la marca se ajusta hasta leerse',()=>{
      assert.deepEqual(Object.keys(E.PAPERS),['algodon','kraft','negra','lino','verjurado','pergamino']);
      for(const [k,p] of Object.entries(E.PAPERS)){for(const c of ['ink','soft','red','green'])assert.ok(E.contrast(p[c],k)>=4.5,`${k} ${c} ${E.contrast(p[c],k).toFixed(2)}`);
        for(const c of ['#d8ff4f','#c2410c','#ffffff','#000000','#7f7f7f','#1f5fd0'])assert.ok(E.contrast(E.readable(c,k),k)>=4.5,`${k} ${c}`)}
      assert.equal(E.readable('#5a1206','algodon'),'#5a1206','un color que ya se lee no se toca');assert.equal(E.readable('rojo','kraft'),E.PAPERS.kraft.ink)});
    await ok('estilo · lo que no se conoce no entra, venga del proyecto o del servidor',()=>{
      const d=E.style(null);assert.deepEqual({...d,hide:[...d.hide]},{paper:'algodon',edge:'agujeros',type:'cartel',fill:'foto',color:'tinta',logo:true,title:'',message:'',hide:[]});
      const x=E.style({paper:'constructor',edge:7,type:'mano',title:' a\n b '.repeat(40),message:{},hide:['nombre','otro'],logo:false,extra:1});assert.equal(x.paper,'algodon');assert.equal(x.edge,'agujeros');assert.equal(x.type,'mano');assert.ok(x.title.length<=48);assert.equal(x.message,'');assert.deepEqual([...x.hide],['nombre']);assert.equal(x.logo,false);assert.ok(!('extra' in x))});
    await ok('troquel · entero, las dos hojas encajan; rasgado, el borde deja de ser recto y asoma la fibra',()=>{
      for(const k of E.EDGES)for(const down of [true,false]){const a=E.strips(300,k,false,down),b=E.strips(300,k,true,down);assert.equal(a.fibreMain,'none');assert.notEqual(b.fibreMain,'none');assert.notEqual(a.main,b.main);assert.equal(E.strips(300,k,true,down).main,b.main,'siempre el mismo rasgado');assert.ok(!/NaN|undefined/.test(decodeURIComponent(b.main+b.stub+b.fibreStub)))}});
    await ok('cuerda · cede más donde cuelga el peso y se queda fija en los clavos',()=>{
      const n=41,a=C.rest(n,{}),b=C.rest(n,{10:20});assert.equal(b[0],0);assert.equal(b[n-1],0);assert.ok(a.every((v,i)=>i===0||i===n-1||v>0));
      const top=[...b].indexOf(Math.max(...b));assert.ok(top<20&&top>=10,'punto más bajo '+top);for(let i=1;i<n-1;i++)assert.ok(Math.abs((2*b[i]-b[i-1]-b[i+1])-(1+(i===10?20:0)))<1e-9)});
    await ok('cuerda · reparte las fotos sin perder ninguna',()=>{for(let c=1;c<40;c++)for(const p of [2,3]){const s=C.spans(c,p);assert.equal(s.reduce((a,b)=>a+b,0),c);assert.ok(Math.max(...s)<=p);assert.ok(Math.max(...s)-Math.min(...s)<=1)}});
    await ok('biblioteca · las diez imágenes están en el catálogo, con su huella y su procedencia',()=>{
      const fam=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/biblioteca/catalogo.json'),'utf8')).familias['entrada-cuerda'];assert.equal(fam.length,10);for(const p of Object.values(E.PAPERS))assert.ok(fam.some(x=>x.file.endsWith('/'+p.img)),p.img);
      for(const x of fam){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,x.file))).digest('hex'),x.sha256,x.id);assert.ok(fs.existsSync(path.join(ROOT,x.procedencia)));assert.ok(fs.existsSync(path.join(ROOT,x.job)))}});
  },
  async entrada(){
    for(const [name,o] of [['apagada',{enabled:false}],['con error del servidor',{fail:true}],['sin servidor',{down:true}]]){const z=await lab(o);await ok(`página de ensayo ${name} · no enseña nada`,async()=>{assert.equal(await z.page.locator('main').count(),0);assert.equal(await z.page.locator('.le,.lc').count(),0);assert.ok(!z.requests.some(r=>r.startsWith('assets/')))});await z.ctx.close()}
    const z=await lab(),{page}=z,T=()=>page.locator('.le'),pick=k=>page.click(`[data-k=${k}]`);
    await ok('entrada · día, hora, personas, nombre y referencia, y dice que la foto es orientativa',async()=>{const s=await T().innerText();for(const x of ['Casa Ficticia','21:30','4 personas','Lucía','R-7K2M','Imagen orientativa','Quedan 9 noches'])assert.ok(s.includes(x),x+' / '+s);assert.match(s,/confirmada/i)});
    await ok('nombre · la foto se queda dentro de las letras y no se sale del papel',async()=>{await sleep(2400);/* el Mac de GitHub va más lento que la animación: se espera a que acabe de verdad; si no acaba, falla */await page.waitForFunction(()=>getComputedStyle(document.querySelector('.le-full')).opacity==='0',null,{timeout:12000}).catch(()=>{});const r=await page.evaluate(()=>{const n=document.querySelector('.le-name'),w=n.firstChild,c=getComputedStyle(n);return {clip:c.webkitBackgroundClip||c.backgroundClip,img:c.backgroundImage,full:getComputedStyle(document.querySelector('.le-full')).opacity,a:w.getBoundingClientRect().toJSON(),b:n.getBoundingClientRect().toJSON()}});
      assert.match(r.clip,/^text(, text)?$/);assert.match(r.img,/sala-noche/);assert.equal(r.full,'0');assert.ok(r.a.width<=r.b.width+1&&r.a.height<=r.b.height+1&&r.a.top>=r.b.top-1,JSON.stringify(r))});
    await ok('calendario · el archivo se crea en el dispositivo y no se envía nada',async()=>{const n=z.sent.length,[d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Añadir al calendario'}).click()]);assert.match(d.suggestedFilename(),/^reserva-\d{4}-\d\d-\d\d\.ics$/);const s=fs.readFileSync(await d.path(),'utf8');assert.match(s,/BEGIN:VEVENT/);assert.equal(z.sent.length,n)});
    await ok('estados · cada uno dice lo suyo y solo «es hoy» deja cortar',async()=>{const cut=()=>page.getByRole('button',{name:'Cortar el resguardo'}).count();
      assert.equal(await cut(),0);await pick('pendiente');assert.match(await T().innerText(),/Sin confirmar[\s\S]*Todavía no es una reserva/i);assert.equal(await cut(),0);
      await pick('prueba');assert.match(await T().innerText(),/Prueba[\s\S]*no hay ninguna mesa reservada/i);await pick('pasada');assert.match(await T().innerText(),/ya pasó/);assert.equal(await page.locator('.le-acts button').count(),0);await pick('hoy');assert.equal(await cut(),1)});
    await ok('resguardo · se corta con el teclado, el foco no se pierde y se dice que no avisa a nadie',async()=>{await page.getByRole('button',{name:'Cortar el resguardo'}).focus();await page.keyboard.press('Enter');await sleep(1100);const r=await page.evaluate(()=>({cut:ecTicket.state().torn,t:getComputedStyle(document.querySelector('.le-stub')).transform,f:document.activeElement.textContent,l:document.querySelector('.le-live').textContent}));
      assert.equal(r.cut,true);assert.notEqual(r.t,'none');assert.equal(r.f,'Añadir al calendario');assert.match(r.l,/no recibe ningún aviso/);await shot(page,'entrada-cortada')});
    await ok('cumpleaños · confeti, aviso honesto y se quita solo',async()=>{const b=page.getByRole('button',{name:'Es un cumpleaños'});await b.click();assert.equal(await page.locator('.le-confetti').count(),1);assert.equal(await b.getAttribute('aria-pressed'),'true');assert.match(await page.locator('.le-live').innerText(),/solo se ve aquí/);await page.waitForFunction(()=>!document.querySelector('.le-confetti'),null,{timeout:9000});await b.click();assert.equal(await b.getAttribute('aria-pressed'),'false')});
    await ok('sin errores y sin enviar nada',()=>{assert.deepEqual(z.errors,[]);assert.ok(z.sent.every(s=>s.url.endsWith('/api/quotes')))});await z.ctx.close();
    await ok('entrada · doble toque, fallo recuperable y dos sellos de prueba',async()=>{
      const z=await lab({w:390,h:844},'?lang=en&fallo=1');
      try{
        await z.page.click('[data-k=booking]');
        const btn=z.page.getByRole('button',{name:'Tear to confirm the booking'});
        await btn.press('Enter');
        await z.page.waitForSelector('.le-live:text("It could not be confirmed")');
        assert.equal(await btn.isEnabled(),true);
        assert.equal(await z.page.locator('.le.is-cut').count(),0);
        assert.equal(await z.page.locator('.le-stamp').textContent(),'Test');
        for(const mode of ['booking','attendance']){
          await z.page.goto(LOCAL+'/entrada-cuerda.html?lang=en');
          await z.page.click('[data-k='+mode+']');
          await z.page.locator('.le-grip').dblclick();
          assert.equal(await z.page.locator('.le-stamp').textContent(),'Test');
          await z.page.waitForSelector('.le.is-cut');
          assert.equal(await z.page.locator('.le-stamp').textContent(),mode==='booking'?'Test · Confirmed':"Test · You're coming");
        }
        assert.deepEqual(z.errors,[]);
      }finally{await z.ctx.close()}
    });
    /* tirar del resguardo a lo largo del troquel; parte = cuánto del troquel se recorre */
    const haul=async(page,part)=>{const b=await page.locator('.le-stub').boundingBox(),down=await page.evaluate(()=>getComputedStyle(document.querySelector('.le-ticket')).flexDirection==='column'),x=b.x+(down?14:b.width/2),y=b.y+(down?b.height/2:14),n=10;await page.mouse.move(x,y);await page.mouse.down();for(let i=1;i<=n;i++){await page.mouse.move(x+(down?i/n*b.width*part:0),y+(down?0:i/n*b.height*part));await sleep(12)}return ()=>page.mouse.up()};
    for(const [w,where] of [[390,'en el móvil'],[1140,'en el ordenador']])await ok(`rasgar ${where} · se abre según se tira, un tirón corto vuelve y uno largo confirma, cae y descansa`,async()=>{
      const z=await lab({w,h:900},'?caso=attendance'),{page}=z,st=()=>page.evaluate(()=>ecTicket.state());await page.locator('.le').scrollIntoViewIfNeeded();
      let up=await haul(page,.15);const half=(await st()).open;assert.ok(half>.1&&half<.45,String(half));assert.notEqual(await page.evaluate(()=>getComputedStyle(document.querySelector('.le-stub')).transform),'none');await up();await page.waitForFunction(()=>ecTicket.state().open===0);assert.equal((await st()).waiting,false);assert.equal((await st()).torn,false);
      up=await haul(page,.5);assert.ok((await st()).open>.6);await up();assert.equal((await st()).waiting,true,'espera al servidor sin soltarse');assert.equal(await page.locator('.le.is-cut').count(),0);
      await page.waitForSelector('.le.is-cut');const y=[];for(let i=0;i<26;i++){y.push(await page.evaluate(()=>document.querySelector('.le-stub').getBoundingClientRect().top+scrollY));await sleep(45)}
      assert.ok(Math.max(...y)-y[0]>12,'no cae: '+y.map(Math.round));assert.ok(Math.max(...y.slice(-4))-Math.min(...y.slice(-4))<1,'no se queda quieto');assert.match(await page.locator('.le-stamp').innerText(),/prueba · vendrás/i);await shot(page,'rasgada-'+w);assert.deepEqual(z.errors,[]);await z.ctx.close()});
    await ok('rasgar · con «reducir movimiento» queda cortada sin animación',async()=>{const z=await lab({reduced:true},'?caso=booking');await z.page.getByRole('button',{name:'Cortar y confirmar la reserva'}).click();await z.page.waitForSelector('.le.is-cut');assert.equal(await z.page.evaluate(()=>document.querySelector('.le-stub').getAnimations().length),0);assert.match(await z.page.locator('.le-stamp').innerText(),/confirmada/i);await z.ctx.close()});
    await ok('estilos · los seis papeles, los tres troqueles y las tres letras se imprimen y caben',async()=>{const z=await lab({w:390,h:900,reduced:true},'?titulo=Cena%20en%20la%20terraza&mensaje=Te%20guardamos%20la%20mesa&color=marca&marca=%23d8ff4f'),{page}=z;
      for(const [p,e,t] of [['algodon','agujeros','cartel'],['kraft','rayas','clasica'],['negra','sierra','mano'],['lino','agujeros','clasica'],['verjurado','rayas','mano'],['pergamino','sierra','cartel']]){for(const k of [p,e,t])await page.click(`[data-k=${k}]`);await sleep(120);
        const r=await page.evaluate(()=>{const n=document.querySelector('.le'),m=document.querySelector('.le-main'),s=document.querySelector('.le-stub'),w=document.querySelector('.le-name span').getBoundingClientRect(),b=document.querySelector('.le-name').getBoundingClientRect(),c=getComputedStyle(document.querySelector('.le-place')).color;return {d:[n.dataset.papel,n.dataset.troquel,n.dataset.letra],bg:getComputedStyle(m).backgroundImage,mask:getComputedStyle(m).maskImage||getComputedStyle(m).webkitMaskImage,over:document.documentElement.scrollWidth-innerWidth,fit:w.width<=b.width+1,meet:Math.abs(m.getBoundingClientRect().bottom-s.getBoundingClientRect().top-12),t:n.innerText,c:c.match(/\d+/g).slice(0,3).map(Number)}});
        assert.deepEqual(r.d,[p,e,t]);assert.match(r.bg,p==='algodon'?/\/papel\.webp/:new RegExp('papel-'+p));assert.match(r.mask,/svg/);assert.ok(r.over<=0&&r.fit&&r.meet<1.5,JSON.stringify(r));assert.ok(r.t.includes('Cena en la terraza')&&r.t.includes('Te guardamos la mesa'));
        assert.ok(await page.evaluate(([c,p])=>RestaurantEntrada.contrast('#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''),p)>=4.5,[r.c,p]),'color de marca ilegible en '+p);await page.locator('.le').screenshot({path:path.join(SHOTS,`${MOTOR}-papel-${p}.png`)})}
      assert.deepEqual(z.errors,[]);await z.ctx.close()});
    await ok('idioma · los dos botones se leen sobre el fondo oscuro',async()=>{const z=await lab();const r=await z.page.$$eval('#lang .idiomas button',l=>l.map(b=>{const L=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>x/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};let n=b,g;while(n&&(g=getComputedStyle(n).backgroundColor)==='rgba(0, 0, 0, 0)')n=n.parentElement;const x=L(getComputedStyle(b).color),y=L(g||'rgb(0,0,0)');return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}));assert.ok(r.length===2&&r.every(v=>v>=4.5),r.join());await z.ctx.close()});
    await ok('idioma · al cambiar a inglés no queda nada en español, y lo confirmado sigue confirmado',async()=>{const z=await lab({w:390,h:900},'?caso=attendance'),{page}=z;await page.getByRole('button',{name:'Cortar y confirmar que voy'}).click();await page.waitForSelector('.le.is-cut');await page.click('[data-idioma=en]');await page.waitForFunction(()=>/coming/i.test(document.querySelector('.le-stamp').textContent));
      const r=await page.evaluate(()=>({t:document.querySelector('main').innerText,miss:RestaurantIdiomas.missing(),cut:!!document.querySelector('.le.is-cut'),n:document.querySelectorAll('.le').length,l:document.querySelectorAll('.lc').length,tags:[...document.querySelectorAll('.lc-tag,.lc-title')].map(x=>x.textContent).join('|'),pin:document.querySelector('.lc-release').getAttribute('aria-label')}));
      assert.deepEqual(r.miss,[]);assert.equal(r.cut,true);assert.equal(r.n,1);assert.equal(r.l,1);assert.match(r.pin,/^Release peg/);assert.ok(!/[áéíóúñ¿¡]/i.test((r.t+r.tags).replace(/Luc[íÍ]a|Español/gi,'')),(r.t+r.tags).match(/.{0,20}[áéíóúñ¿¡].{0,20}/i)?.[0]);assert.ok(r.t.includes('nights to go')||/nights to go/.test(r.t));await z.ctx.close()});
    await ok('al cambiar de ancho se vuelve a medir sin que el navegador avise de un ajuste sin entregar, y el nombre sigue cabiendo',async()=>{const z=await lab({w:900,h:900,reduced:true},'?nombre=Maximiliano'),r=await z.page.evaluate(async()=>{const A=[],n=document.querySelector('.le'),f=e=>A.push(e.message),cabe=()=>document.querySelector('.le-name span').getBoundingClientRect().width<=document.querySelector('.le-name').getBoundingClientRect().width+1,/* se mide en el siguiente dibujo, y un equipo lento tarda más: se espera a que quepa, hasta 3 s */espera=async()=>{await new Promise(r=>setTimeout(r,160));for(let t=Date.now();!cabe()&&Date.now()-t<3000;)await new Promise(r=>setTimeout(r,40))},altos=[];addEventListener('error',f);for(const w of [420,340,460,300,380]){n.style.width=w+'px';await espera();const N=document.querySelector('.le-name').getBoundingClientRect(),W=document.querySelector('.le-name span').getBoundingClientRect();altos.push([n.clientWidth,W.width<=N.width+1])}removeEventListener('error',f);return {A,altos}});assert.deepEqual(r.A,[]);assert.deepEqual(r.altos.map(x=>x[1]),[true,true,true,true,true]);assert.ok(new Set(r.altos.map(x=>x[0])).size>=4,JSON.stringify(r.altos));assert.deepEqual(z.errors,[]);await z.ctx.close()});
    for(const [w,name] of [[390,'Ana'],[320,'Maximiliano de Todos lo'],[1280,'Íñigo']]){const m=await lab({w,h:844,reduced:true},`?nombre=${encodeURIComponent(name)}`);await ok(`${w} px · «${name}» cabe entero, nada se sale y los botones son grandes`,async()=>{const r=await m.page.evaluate(()=>{const n=document.querySelector('.le-name').getBoundingClientRect(),w=document.querySelector('.le-name span').getBoundingClientRect();return {over:document.documentElement.scrollWidth-innerWidth,fit:w.width<=n.width+1,gap:n.height-w.height,b:[...document.querySelectorAll('.le-btn')].map(b=>b.getBoundingClientRect().height),k:[...document.querySelectorAll('.le-rows dd')].every(d=>d.scrollWidth<=d.clientWidth+1),anim:document.getAnimations().length}});
      assert.ok(r.over<=0,'desborda '+r.over);assert.ok(r.fit&&r.k&&(r.gap<45),JSON.stringify(r));assert.ok(r.b.every(h=>h>=44));assert.equal(r.anim,0,'con «reducir movimiento» no se anima nada')});await shot(m.page,'entrada-'+w);await m.ctx.close()}
  },
  async cuerda(){
    const z=await lab(),{page}=z;await page.locator('.lc').scrollIntoViewIfNeeded();await page.waitForFunction(()=>ecRope.state().seen&&ecRope.state().textured);const st=()=>page.evaluate(()=>ecRope.state());
    await ok('cuerda · ocho recuerdos, todos con su texto y ninguno inventado',async()=>{assert.equal((await st()).count,8);const t=await page.locator('.lc-photo').allInnerTexts();assert.equal(t.length,8);assert.ok(t[1].includes('La paella del domingo')&&t[3].includes('Volveremos'));assert.equal(await page.locator('.lc-sample').count(),7,'las siete imágenes dicen que son orientativas');assert.equal(await page.locator('.lc-pic video[poster]').count(),1)});
    await ok('cuerda · todas las fotos llegan a verse, también las del final',async()=>{await page.evaluate(()=>{const s=document.querySelector('.lc-scroll');s.scrollLeft=s.scrollWidth});await page.waitForFunction(()=>{const l=[...document.querySelectorAll('.lc-pic img')];return l.length>=5&&l.every(i=>i.complete&&i.naturalWidth>0)},null,{timeout:10000});await page.evaluate(()=>{document.querySelector('.lc-scroll').scrollLeft=0});await sleep(300)});
    await ok('cuerda · si el navegador devuelve la textura en blanco, la cuerda se ve igual y la textura vuelve',async()=>{
      const r=await page.evaluate(async()=>{
        const real=CanvasRenderingContext2D.prototype.drawImage;let blank=true,hits=0;
        /* la textura es el único lienzo pequeño que recibe otra imagen: mientras `blank`, no se pinta */
        CanvasRenderingContext2D.prototype.drawImage=function(...a){if(!this.canvas.isConnected&&this.canvas.width===this.canvas.height*2&&a.length===5&&this.canvas.height<64&&blank){hits++;return}return real.apply(this,a)};
        const wide=()=>{const c=document.querySelector('#blanca .lc-rope'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<c.width;i+=8)for(let y=0;y<c.height;y++)if(d[(y*c.width+i)*4+3]>235){n++;break}return n/Math.ceil(c.width/8)};
        const box=document.body.appendChild(Object.assign(document.createElement('div'),{id:'blanca'}));const k=RestaurantCuerda.render([{id:'x',title:'Uno',text:'Hola'},{id:'y',title:'Dos',text:'Adiós'}]);box.append(k.node);
        const until=async f=>{for(let i=0;i<100;i++){if(f())return true;await new Promise(r=>setTimeout(r,50))}return false};
        await until(()=>document.querySelector('#blanca .lc-rope')&&hits>0);await new Promise(r=>setTimeout(r,120));
        const plain=[k.state().textured,wide()];blank=false;const back=await until(()=>k.state().textured),after=wide();CanvasRenderingContext2D.prototype.drawImage=real;k.destroy();box.remove();return {plain,back,after};
      });
      assert.deepEqual([r.plain[0],r.back],[false,true],JSON.stringify(r));assert.ok(r.plain[1]>.97&&r.after>.97,JSON.stringify(r));
    });
    await ok('cuerda · cada foto cuelga de la cuerda, no a su lado',async()=>{for(const li of await page.locator('.lc-item').all()){
      await li.evaluate(n=>n.querySelector('button').scrollIntoView({block:'nearest',inline:'center'}));
      /* la cuerda se redibuja al moverse la lista: en un equipo lento tarda más de dos fotogramas. Se espera hasta tres segundos */
      const gap=()=>li.evaluate(n=>{
        const c=document.querySelector('.lc-rope'),r=c.getBoundingClientRect(),p=n.getBoundingClientRect();
        const k=c.width/r.width,x=Math.round((p.left-r.left)*k),px=c.getContext('2d').getImageData(x,0,1,c.height).data;
        const ys=[];for(let y=0;y<c.height;y++)if(px[y*4+3]>235)ys.push(y);
        return ys.length?Math.abs((ys[0]+ys.at(-1))/2/k-(p.top-r.top)):1e3;
      });
      /* cada diez intentos se vuelve a centrar la foto, por si el navegador la ha recolocado */
      let d=1e3;for(let i=0;i<30;i++){if(i&&i%10===0)await li.evaluate(n=>n.querySelector('button').scrollIntoView({block:'nearest',inline:'center'}));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));d=await gap();if(d<6)break;await sleep(100)}
      /* si falla, se dice por qué: dónde está la foto respecto al lienzo, cuánto mide el lienzo y si hay cuerda en alguna columna (28/12, solo falla en el Mac de GitHub) */
      const why=d<6?'':await li.evaluate(n=>{const c=document.querySelector('.lc-rope'),r=c.getBoundingClientRect(),p=n.getBoundingClientRect(),k=c.width/r.width,x=Math.round((p.left-r.left)*k),g=c.getContext('2d'),all=g.getImageData(0,0,c.width,c.height).data;let cols=0,first=-1,any=0;for(let i=3;i<all.length;i+=4)if(all[i])any++;for(let i=0;i<c.width;i++){for(let y=0;y<c.height;y++)if(all[(y*c.width+i)*4+3]>235){cols++;if(first<0)first=i;break}}const s=document.querySelector('.lc-scroll');return JSON.stringify({item:n.dataset.lcItem||n.querySelector('button')?.dataset?.lcItem,x,cw:c.width,ch:c.height,rect:[r.left,r.top,r.width,r.height].map(Math.round),pin:[p.left,p.top].map(v=>+v.toFixed(1)),scroll:[s.scrollLeft,s.scrollWidth,s.clientWidth],cols,first,any,canvases:document.querySelectorAll('.lc-rope').length,state:(({running,drawn,seen,textured})=>({running,drawn,seen,textured}))(ecRope.state())})});
      assert.ok(d<6,d+' '+why);
    }
    await page.evaluate(()=>document.querySelector('.lc-scroll').scrollLeft=0)});
    await ok('cuerda · soltar y volver a colgar con teclado',async()=>{
      const pin=page.locator('.lc-release').first(),photo=page.locator('.lc-photo').first();
      await pin.press('Enter');assert.ok(await pin.isHidden());assert.match(await photo.getAttribute('aria-label'),/Volver a colgar/);
      await photo.press('Enter');assert.ok(await pin.isVisible());assert.equal(await page.locator('dialog[open]').count(),0);
    });
    await ok('cuerda · la foto cae con su peso, bota, se acuesta y el aviso no la tapa; tocarla la cuelga donde estaba',async()=>{
      const pose=()=>page.evaluate(()=>ecRope.state().poses[0]),at=()=>page.evaluate(()=>document.querySelector('.lc-scroll').scrollLeft),pin=page.locator('.lc-release').first(),photo=page.locator('.lc-photo').first();await page.evaluate(()=>{document.querySelector('.lc-scroll').scrollLeft=0});await sleep(1500);const up=(await pose()).y,s0=await at();await page.evaluate(()=>{const y=window.caida=[];let vuela=false;const f=()=>{const p=ecRope.state().poses[0];if(p.free)vuela=true;if(vuela)y.push(p.y);if(!vuela||p.free)requestAnimationFrame(f);else window.caidaFin=true};requestAnimationFrame(f)});await pin.click();
      await page.waitForFunction(()=>window.caidaFin,null,{timeout:20000});const y=await page.evaluate(()=>caida);const floor=await page.evaluate(()=>ecRope.state().floor[0]),end=await pose();
      assert.ok(Math.abs(end.y-floor)<1&&end.y>up+40,JSON.stringify([up,end,floor]));const hit=y.findIndex(v=>v>=floor-1);assert.ok(hit>1,'baja poco a poco '+y.map(Math.round));assert.ok(y.some((v,k)=>k&&v<y[k-1]-.4)||hit>20,'bota '+y.map(Math.round));
      const r=await page.evaluate(()=>{const a=document.querySelector('.lc-again').getBoundingClientRect(),b=document.querySelector('.lc-photo .lc-pic').getBoundingClientRect(),t=document.querySelector('.lc-photo .lc-title').getBoundingClientRect();return {pic:a.bottom<=b.top+2,title:a.bottom<=t.top}});assert.ok(r.pic&&r.title,JSON.stringify(r));await shot(page,'cuerda-caida');
      await photo.click();await page.waitForFunction(()=>!ecRope.state().poses[0].free&&!ecRope.state().poses[0].fallen,null,{timeout:4000});await sleep(1200);const now=(await pose()).y;assert.ok(Math.abs(now-up)<14,JSON.stringify([up,now,s0,await at()]));assert.equal(await page.locator('dialog[open]').count(),0);assert.equal(await page.locator('.lc-again').count(),0)});
    await ok('cuerda · agarrar una foto la tuerce y al soltar vuelve; la cuerda sigue un poco y se para',async()=>{
      await page.evaluate(()=>{const s=document.querySelector('.lc-scroll');s.scrollLeft=0});await sleep(2200);const b=await page.locator('.lc-photo').nth(3).boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await page.mouse.move(x,y);await page.mouse.down();for(let i=1;i<=9;i++){await page.mouse.move(x-i*26,y);await sleep(10)}
      /* se mide al soltar, dentro de la página: una consulta entre el último movimiento y el soltar tarda más de 90 ms en un Mac lento, y entonces la cuerda hace bien en no seguir (30/12) */await page.evaluate(()=>addEventListener('pointerup',()=>{window.__held=[ecRope.state().angles[3],document.querySelector('.lc-scroll').scrollLeft]},{once:true,capture:true}));for(let i=10;i<=12;i++)await page.mouse.move(x-i*26,y);await page.mouse.up();const held=await page.evaluate(()=>window.__held);await sleep(420);const after=await page.evaluate(()=>document.querySelector('.lc-scroll').scrollLeft);assert.ok(Math.abs(held[0])>.05,'no se tuerce '+held[0]);assert.ok(after>held[1]+15,`sin inercia ${held[1]} → ${after}`);
      await page.waitForFunction(()=>ecRope.state().glide===0,null,{timeout:4000});await page.waitForFunction(()=>Math.abs(ecRope.state().angles[3])<.03,null,{timeout:9000});assert.equal(await page.locator('dialog[open]').count(),0);await page.evaluate(()=>{document.querySelector('.lc-scroll').scrollLeft=0});await sleep(200)});
    await ok('cuerda · al desplazarla las fotos se mecen y después se calman',async()=>{await page.waitForFunction(()=>Math.max(...ecRope.state().angles.map(Math.abs))<.02,null,{timeout:12000});/* el vaivén pasa por cero: se mira el punto más alto de un segundo y medio, no un instante */const [calma,pico]=await page.evaluate(async()=>{const m=()=>Math.max(...ecRope.state().angles.map(Math.abs)),a=m(),t=performance.now();let b=0;document.querySelector('.lc-next').click();while(performance.now()-t<1500){b=Math.max(b,m());await new Promise(requestAnimationFrame)}return [a,b]});assert.ok(pico>calma+.01,JSON.stringify([calma,pico]));await page.waitForFunction(()=>Math.max(...ecRope.state().angles.map(Math.abs))<.03,null,{timeout:12000})});
    await ok('cuerda · en un equipo que dibuja tres veces por segundo, la inercia y la calma tardan lo mismo',async()=>{
      await page.evaluate(()=>{const s=document.querySelector('.lc-scroll');s.scrollLeft=0;window.__raf=requestAnimationFrame;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),330)});await sleep(1500);
      const b=await page.locator('.lc-photo').nth(3).boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await page.mouse.move(x,y);await page.mouse.down();for(let i=1;i<=9;i++){await page.mouse.move(x-i*26,y);await sleep(10)}await page.mouse.up();
      await page.waitForFunction(()=>ecRope.state().glide===0,null,{timeout:4000,polling:100});await page.waitForFunction(()=>Math.max(...ecRope.state().angles.map(Math.abs))<.06,null,{timeout:9000,polling:100});
      await page.evaluate(()=>{window.requestAnimationFrame=__raf;document.querySelector('.lc-scroll').scrollLeft=0});await sleep(800)});
    await ok('cuerda · en calma no se redibuja en cada fotograma',async()=>{const a=await st();await sleep(1500);const b=await st();assert.equal(b.running,true);assert.ok(b.drawn-a.drawn<=12,`${b.drawn-a.drawn} dibujos en 1,5 s`)});
    await ok('cuerda · teclado: se llega a todas las fotos y la que tiene el foco se ve',async()=>{await page.locator('.lc-photo').first().focus();const been=['m1'];for(let i=0;i<24&&been.at(-1)!=='m8';i++){await page.keyboard.press(MOTOR==='webkit'?'Alt+Tab':'Tab');been.push(await page.evaluate(()=>document.activeElement?.dataset?.lcItem||''))}assert.deepEqual(been.filter(Boolean),['m1','m2','m3','m4','m5','m6','m7','m8'],been.join());await sleep(500);const r=await page.evaluate(()=>{const f=document.activeElement,b=f.getBoundingClientRect();return {i:f.dataset.lcItem,l:b.left,r:b.right,w:innerWidth}});assert.equal(r.i,'m8');assert.ok(r.l>=-20&&r.r<=r.w+20,JSON.stringify(r))});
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
    const s=await lab({reduced:true});await ok('cuerda · con «reducir movimiento» se ve igual y no se mueve',async()=>{await s.page.locator('.lc').scrollIntoViewIfNeeded();await s.page.waitForFunction(()=>ecRope.state().textured);/* al llegar las letras la cuerda se mide otra vez, y es lo correcto: se mira a partir de ahí */await s.page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});const a=await s.page.locator('.lc-item').evaluateAll(l=>l.map(x=>x.style.transform));await sleep(600);const b=await s.page.locator('.lc-item').evaluateAll(l=>l.map(x=>x.style.transform));assert.deepEqual(a,b);assert.ok(a.every(Boolean));assert.equal((await s.page.evaluate(()=>ecRope.state())).running,false)});await s.ctx.close();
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
    await ok('reservar.html · usa el papel y los textos que publicó el local, y en inglés lo dice todo en inglés',async()=>{
      const z=await go({w:390,h:844,answer:b=>b.action==='reservaTicket'?{ok:true,ticket:{ref:'R-9QX',mode:'attendance',status:'pending',ack:null,look:{style:{paper:'kraft',type:'clasica',title:'Terrace nights',hide:['referencia']},accent:'#5a1206'}}}:b.action==='reservaSlots'?{ok:true,day:b.day,firstDay:madrid(0),lastDay:madrid(30),maxParty:6,slots:[{time:'21:00',available:true}]}:mk({},'pending').answer(b)}),p=z.page;await p.waitForSelector('.le');assert.equal(await p.locator('.le').getAttribute('data-papel'),'kraft');const s=await p.locator('.le').innerText();assert.ok(s.includes('Terrace nights')&&!s.includes('R-9QX'),s);
      await p.click('[data-idioma=en]');await p.waitForFunction(()=>/Not confirmed/i.test(document.querySelector('.le')?.innerText||''));const t=await p.evaluate(()=>document.body.innerText+document.title);assert.ok(!/[áéíóúñ¿¡]/i.test(t.replace(/Español/g,'')),t);assert.deepEqual(await p.evaluate(()=>RestaurantIdiomas.missing()),[]);
      await p.getByRole('button',{name:'Request another table'}).click();await p.waitForSelector('form');await p.fill('#rv-guest','Noa');await p.click('[data-idioma=es]');await p.waitForFunction(()=>/Pedir mesa/.test(document.body.innerText));assert.equal(await p.inputValue('#rv-guest'),'Noa','cambiar de idioma no borra lo escrito');assert.equal(await p.locator('.le').count(),0);assert.deepEqual(z.errors,[]);await z.ctx.close()});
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
    const c=await boot({});await ok('Studio · sin recuerdos, la cuerda enseña un ejemplo marcado; en la web no sale',async()=>{const p=c.page;await p.evaluate(()=>{RestaurantStudioConfig.set('modules.memories.items',[]);document.querySelector('.studio-open').click()});await p.waitForFunction(()=>window.RestaurantEntradaCuerda,null,{timeout:20000});await p.evaluate(()=>document.querySelector('.studio-nav [data-panel=memories]').click());await p.locator('[data-lc-toggle] input').check();await p.waitForSelector('[data-lc-example] .lc-photo',{timeout:15000});assert.equal(await p.locator('[data-lc-example] .lc-sample').count(),2);assert.match(await p.locator('[data-lc-example]').innerText(),/no sale en tu web/);assert.equal(await p.locator('#memories .lc-photo').count(),0)});
    await ok('Studio · la entrada se personaliza en Reservas, se ve al momento, se guarda en el proyecto y habla inglés',async()=>{const p=c.page;await p.waitForFunction(()=>document.querySelector('.studio-nav [data-panel=reservations]'),null,{timeout:25000});await p.evaluate(()=>document.querySelector('.studio-nav [data-panel=reservations]').click());await p.waitForSelector('.les .le',{timeout:15000});
      for(const k of ['kraft','rayas','mano'])await p.click(`.les [data-les=${k}]`);await p.fill('.les [data-les-text=message]','Ven con hambre');await p.waitForFunction(()=>{const n=document.querySelector('.les .le');return n?.dataset.papel==='kraft'&&n.dataset.troquel==='rayas'&&n.dataset.letra==='mano'&&n.innerText.includes('Ven con hambre')});
      assert.deepEqual(await p.evaluate(()=>RestaurantStudioConfig.get('modules.entrada')),{paper:'kraft',edge:'rayas',type:'mano',message:'Ven con hambre'});assert.equal(await p.locator('.les').count(),1);assert.equal(await p.locator('.les [aria-pressed=true]').count(),5);
      await p.evaluate(()=>{document.documentElement.dataset.locale='en'});await p.waitForFunction(()=>/Your booking ticket/.test(document.querySelector('.les h4').textContent)&&/Tear to say/.test(document.querySelector('.les .le').textContent));assert.deepEqual(await p.evaluate(()=>RestaurantIdiomas.missing()),[]);await p.locator('.les').scrollIntoViewIfNeeded();await shot(p,'studio-entrada');assert.deepEqual(c.errors,[])});await c.ctx.close();
    const b=await boot({enabled:false});await ok('dormida · con la cuerda guardada en el proyecto se ve la presentación de siempre',async()=>{await b.page.evaluate(()=>RestaurantStudioConfig.set('modules.memories.rope',true));await b.page.evaluate(()=>document.querySelector('.studio-open').click());await sleep(2000);assert.equal(await b.page.evaluate(()=>RestaurantMemoriesEngine.state().preset),'memory-stack');assert.equal(await b.page.locator('.lc,[data-lc-toggle]').count(),0);assert.ok(!b.requests.some(r=>MINE.test(r)));assert.deepEqual(b.errors,[])});await b.ctx.close();
  },
};
/* el motor de Safari no puede usar un nombre de prueba en este equipo: la web entera se prueba en Chromium */
if(!only.length)only=Object.keys(parts).filter(k=>type!=='webkit'||!['reservar','web','studio'].includes(k));
try{for(const k of only){if(!parts[k])throw new Error('parte desconocida: '+k);await parts[k]()}console.log(`OK ${pass} comprobaciones · ${MOTOR} · ${only.join(' ')}`)}finally{await browser.close();server.close()}
