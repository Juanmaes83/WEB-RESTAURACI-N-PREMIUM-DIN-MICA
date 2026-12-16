/* FS09 · localizador y capacidad (modelo, sin navegador). node tests/fs09-locations.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {normalizeSites,normalizeSite,search,evaluate,isOpenAt,nextSlot,byDistance,validPostcode,localParts,serviceDay} from '../commerce/locations.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const BASE={timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:2,
  hours:WEEK([['13:00','16:00'],['20:00','23:30']]),pickup:{enabled:true}};
const at=(iso)=>new Date(iso).getTime();               /* instantes con desfase explícito */
const SITES=normalizeSites([
  {...BASE,id:'centro',name:'Lúmina Centro',lat:38.345,lon:-0.481,postcodes:['03001','03002'],
    delivery:{enabled:true,postcodes:['03001'],feeMinor:299},exceptions:[{date:'2026-12-16',closed:true}]},
  {...BASE,id:'puerto',name:'Lúmina Puerto',lat:38.339,lon:-0.476,postcodes:['03001'],capacityPerSlot:1,
    delivery:{enabled:true,postcodes:['03001'],feeMinor:349}},
  {...BASE,id:'playa',name:'Lúmina Playa',lat:38.37,lon:-0.41,postcodes:['03540'],
    delivery:{enabled:true,postcodes:['03540']}}            /* reparto sin tarifa */
]);

ok('normaliza sedes y rechaza un huso IANA inexistente',()=>{
  assert.equal(SITES.length,3);
  assert.equal(normalizeSite({id:'x',timezone:'Europa/Alicante'}).ok,false);
  assert.equal(normalizeSite({id:'x',timezone:'America/New_York'}).ok,true);
});

ok('código postal: formato y código no cubierto',()=>{
  assert.equal(validPostcode('3001'),false);assert.equal(validPostcode('99001'),false);assert.equal(validPostcode('03001'),true);
  assert.deepEqual(search(SITES,{postcode:'030',now:at('2026-12-16T12:00:00+01:00')}),{ok:false,reason:'invalid-postcode',results:[]});
  assert.equal(search(SITES,{postcode:'28001',now:at('2026-12-16T12:00:00+01:00')}).reason,'not-covered');
});

ok('dos sedes comparten código: una cerrada por excepción y otra sin plazas → no se promete reparto',()=>{
  const now=at('2026-12-16T21:00:00+01:00');
  /* Puerto: todas las franjas de 7 días ocupadas */
  const full=new Map();const p=SITES.find(s=>s.id==='puerto');
  for(let t=now;t<now+8*864e5;t+=15*60000)full.set(new Date(Math.floor(t/9e5)*9e5).toISOString(),1);
  const booked=new Map([['puerto',full]]);
  const r=search(SITES,{postcode:'03001',mode:'delivery',now,booked});
  assert.equal(r.ok,true);assert.equal(r.reason,'none-available');
  const byId=Object.fromEntries(r.results.map(x=>[x.id,x]));
  assert.equal(byId.centro.available,false);assert.equal(byId.centro.reason,'closed-today');assert.equal(byId.centro.open,false);
  assert.equal(byId.puerto.available,false);assert.equal(byId.puerto.reason,'full');
  assert.ok(r.results.every(x=>x.nextSlot===null));
  assert.ok(p);
});

ok('recogida y reparto separados; reparto sin tarifa o fuera de zona no se ofrece',()=>{
  const now=at('2026-12-17T12:00:00+01:00');
  const del=search(SITES,{postcode:'03540',mode:'delivery',now});
  assert.equal(del.results[0].available,false);assert.equal(del.results[0].reason,'no-fee');
  const pick=search(SITES,{postcode:'03540',mode:'pickup',now});
  assert.equal(pick.results[0].available,true);assert.equal(pick.results[0].feeMinor,null);
  const centro=SITES.find(s=>s.id==='centro');
  assert.equal(evaluate(centro,{postcode:'03002',mode:'delivery',now}).reason,'no-delivery-zone');
  assert.equal(evaluate(centro,{postcode:'03001',mode:'delivery',now}).feeMinor,299);
});

ok('próxima hora: respeta preparación y franja; si está cerrado, la del siguiente tramo',()=>{
  const puerto=SITES.find(s=>s.id==='puerto');
  const s1=nextSlot(puerto,at('2026-12-17T13:02:00+01:00'));
  assert.equal(s1.localTime,'13:30');assert.equal(s1.localDate,'2026-12-17');   /* 13:02 + 20 min = 13:22 → 13:30 */
  const s2=nextSlot(puerto,at('2026-12-17T16:30:00+01:00'));
  assert.equal(s2.localTime,'20:00');
  const s3=nextSlot(puerto,at('2026-12-17T23:20:00+01:00'));
  assert.equal(s3.localDate,'2026-12-18');assert.equal(s3.localTime,'13:00');
  const booked=new Map([[new Date(at('2026-12-17T13:30:00+01:00')).toISOString(),1]]);
  assert.equal(nextSlot(puerto,at('2026-12-17T13:02:00+01:00'),{booked}).localTime,'13:45');
});

ok('medianoche: el tramo 20:00–02:00 es del día en que empieza (y su festivo lo cierra entero)',()=>{
  const [noche]=normalizeSites([{...BASE,id:'noche',postcodes:['03001'],prepMinutes:0,
    hours:{sat:[['20:00','02:00']]},exceptions:[{date:'2026-12-26',closed:true}]}]);
  assert.equal(isOpenAt(noche,at('2026-12-20T01:30:00+01:00')),true);    /* madrugada del domingo 20 = sábado 19 */
  assert.equal(isOpenAt(noche,at('2026-12-20T02:00:00+01:00')),false);
  assert.equal(isOpenAt(noche,at('2026-12-19T19:59:00+01:00')),false);
  assert.equal(isOpenAt(noche,at('2026-12-26T21:00:00+01:00')),false);   /* sábado 26 festivo */
  assert.equal(isOpenAt(noche,at('2026-12-27T01:00:00+01:00')),false);   /* su madrugada también */
  assert.equal(nextSlot(noche,at('2026-12-20T01:40:00+01:00')).localTime,'01:45');
  assert.equal(nextSlot(noche,at('2026-12-20T01:50:00+01:00')),null);   /* siguiente sábado festivo: nada en 7 días */
});

ok('cambio de hora (marzo): 02:00–02:59 no existe y no se ofrece',()=>{
  const [s]=normalizeSites([{...BASE,id:'madrugada',postcodes:['03001'],prepMinutes:0,slotMinutes:30,hours:{sun:[['01:00','04:00']]}}]);
  const seen=[];let t=at('2026-03-29T00:59:00+01:00');
  for(let i=0;i<5;i++){const x=nextSlot(s,t);seen.push(x.localTime);t=new Date(x.start).getTime()+60000}
  assert.deepEqual(seen,['01:00','01:30','03:00','03:30','01:00']);       /* el quinto ya es el domingo siguiente */
});

ok('cambio de hora (octubre): la hora repetida da franjas distintas, cada una con su aforo',()=>{
  const [s]=normalizeSites([{...BASE,id:'madrugada',postcodes:['03001'],prepMinutes:0,slotMinutes:30,capacityPerSlot:1,hours:{sun:[['02:00','03:00']]}}]);
  const a=nextSlot(s,at('2026-10-25T01:59:00+02:00'));
  assert.equal(a.localTime,'02:00');assert.equal(a.start,'2026-10-25T00:00:00.000Z');
  const booked=new Map([[a.start,1],['2026-10-25T00:30:00.000Z',1]]);
  const b=nextSlot(s,at('2026-10-25T01:59:00+02:00'),{booked});
  assert.equal(b.localTime,'02:00');assert.equal(b.start,'2026-10-25T01:00:00.000Z');   /* 02:00 otra vez, ya en +01:00 */
  assert.equal(localParts(b.start,'Europe/Madrid').date,'2026-10-25');
});

ok('otro huso: la sede de Canarias calcula en su hora (Atlantic/Canary)',()=>{
  const [c]=normalizeSites([{...BASE,id:'canarias',timezone:'Atlantic/Canary',postcodes:['35001'],prepMinutes:0}]);
  const now=at('2026-12-17T13:00:00+01:00');                                /* 12:00 en Canarias */
  assert.equal(isOpenAt(c,now),false);assert.equal(nextSlot(c,now).localTime,'13:00');
});

ok('solo el día de servicio en curso: cerrado a última hora dice cuándo reabre; con encargos, mañana',()=>{
  const puerto=normalizeSites([{...BASE,id:'p2',postcodes:['03001']}])[0];
  const late=at('2026-12-17T23:20:00+01:00');
  const r=evaluate(puerto,{postcode:'03001',now:late});
  assert.equal(r.available,false);assert.equal(r.reason,'closed-now');assert.deepEqual(r.reopen,{localDate:'2026-12-18',localTime:'13:00'});
  const [pre]=normalizeSites([{...BASE,id:'p3',postcodes:['03001'],preorderDays:1}]);
  const e=evaluate(pre,{postcode:'03001',now:late});
  assert.equal(e.available,true);assert.equal(e.today,false);assert.equal(e.nextSlot.localTime,'13:00');
  const [fest]=normalizeSites([{...BASE,id:'f',postcodes:['03001'],exceptions:[{date:'2026-12-17',closed:true}]}]);
  const f=evaluate(fest,{postcode:'03001',now:at('2026-12-17T12:00:00+01:00')});
  assert.equal(f.reason,'closed-today');assert.equal(f.reopen.localDate,'2026-12-18');
});

ok('aforo: con todas las franjas de hoy ocupadas → «full», aunque mañana haya sitio',()=>{
  const [s]=normalizeSites([{...BASE,id:'aforo',postcodes:['03001'],capacityPerSlot:1}]);
  const now=at('2026-12-17T22:50:00+01:00');               /* quedan 23:15 (la de 23:10+ → 23:15) */
  const booked=new Map([['aforo',new Map([[new Date(at('2026-12-17T23:15:00+01:00')).toISOString(),1]])]]);
  const r=evaluate(s,{postcode:'03001',now,booked});
  assert.equal(r.reason,'full');assert.equal(r.available,false);
  assert.equal(evaluate(s,{postcode:'03001',now}).nextSlot.localTime,'23:15');
});

ok('la madrugada sigue siendo el día de servicio del tramo que empezó la noche anterior',()=>{
  const [noche]=normalizeSites([{...BASE,id:'n2',postcodes:['03001'],prepMinutes:0,hours:{sat:[['20:00','02:00']]}}]);
  assert.equal(serviceDay(noche,at('2026-12-20T01:10:00+01:00')),'2026-12-19');
  const r=evaluate(noche,{postcode:'03001',now:at('2026-12-20T01:10:00+01:00')});
  assert.equal(r.available,true);assert.equal(r.today,true);assert.equal(r.nextSlot.localTime,'01:15');assert.equal(r.nextSlot.localDate,'2026-12-20');
});

ok('geolocalización (solo si el visitante la da): orden por cercanía; sin coordenadas al final',()=>{
  const [sin]=normalizeSites([{...BASE,id:'sin-coords',postcodes:['03001']}]);
  const r=byDistance([...SITES,sin],{lat:38.3395,lon:-0.4765});
  assert.equal(r[0].site.id,'puerto');assert.equal(r.at(-1).site.id,'sin-coords');assert.equal(r.at(-1).km,Infinity);
});

console.log(`PASS FS09 · localizador y capacidad (modelo) · ${n}/${n}`);
