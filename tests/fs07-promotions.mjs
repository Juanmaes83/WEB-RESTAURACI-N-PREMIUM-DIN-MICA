/* FS07 · promociones, desglose, sugerencias y bolsa por sede (sin navegador). node tests/fs07-promotions.mjs */
import assert from 'node:assert/strict';
import {normalizePromo,checkPromo,breakdown,memoryRedemptions,browserRedemptions,eligibleMinor,REASONS} from '../commerce/promotions.mjs';
import {suggest} from '../commerce/suggestions.mjs';
import {scopeKey,switchLoss} from '../commerce/bag-scope.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const COMBO=key=>({type:'combo',key,offerId:'menu-1',qty:1,totalMinor:2190,choices:[{itemId:'dish-01'},{itemId:'dish-04'}]});
const PROMOS=[{code:'MENU5',kind:'fixed',valueMinor:500,until:'2026-12-31'},
  {code:'VIEJO',kind:'fixed',valueMinor:300,until:'2026-01-31'},
  {code:'MIN30',kind:'percent',percent:10,minSubtotalMinor:3000},
  {code:'UNAVEZ',kind:'fixed',valueMinor:200,maxUses:1},
  {code:'SINVINO',kind:'percent',percent:50,excludeIds:['vino-1']},
  {code:'SUMA',kind:'fixed',valueMinor:100,stackable:true},
  {code:'ALICANTE',kind:'fixed',valueMinor:100,locationId:'alicante'}];
const ctx={today:'2026-12-16',locationId:'lumina'};

ok('criterio de la guía: 2 menús de 2190 − 500 + entrega 299 = 4179; recogida = 3880',()=>{
  const lines=[COMBO('a'),COMBO('b')];
  const d=breakdown({lines,promos:PROMOS,codes:['menu5'],fulfilment:'delivery',deliveryFeeMinor:299,context:ctx});
  assert.equal(d.itemsMinor,4380);assert.equal(d.discountMinor,500);assert.equal(d.deliveryMinor,299);assert.equal(d.totalMinor,4179);
  const p=breakdown({lines,promos:PROMOS,codes:['MENU5'],fulfilment:'pickup',deliveryFeeMinor:299,context:ctx});
  assert.equal(p.totalMinor,3880);assert.equal(p.deliveryMinor,0);
});
ok('código caducado, aún no activo y de otro local',()=>{
  assert.equal(checkPromo(PROMOS,'viejo',{...ctx,lines:[COMBO('a')]}).reason,'expired');
  assert.equal(checkPromo([{code:'PRONTO',kind:'fixed',valueMinor:1,from:'2027-01-01'}],'PRONTO',{...ctx,lines:[COMBO('a')]}).reason,'early');
  assert.equal(checkPromo(PROMOS,'ALICANTE',{...ctx,lines:[COMBO('a')]}).reason,'location');
  assert.equal(checkPromo(PROMOS,'nada',{...ctx,lines:[COMBO('a')]}).reason,'unknown');
  for(const r of ['unknown','expired','early','location','min','used','stack','empty'])assert.ok(REASONS[r]);
});
ok('mínimo incumplido dice cuánto falta; al llegar se aplica y se recalcula',()=>{
  const r=checkPromo(PROMOS,'MIN30',{...ctx,lines:[COMBO('a')]});
  assert.equal(r.reason,'min');assert.equal(r.missingMinor,810);
  const r2=checkPromo(PROMOS,'MIN30',{...ctx,lines:[COMBO('a'),COMBO('b')]});
  assert.equal(r2.ok,true);assert.equal(r2.discountMinor,438);
});
ok('no acumulable por defecto; acumulable solo si se dice',()=>{
  const lines=[COMBO('a'),COMBO('b')];
  const d=breakdown({lines,promos:PROMOS,codes:['MENU5','MIN30'],context:ctx});
  assert.deepEqual(d.applied.map(a=>a.code),['MENU5']);assert.equal(d.rejected[0].reason,'stack');
  const d2=breakdown({lines,promos:PROMOS,codes:['SUMA','MENU5'],context:ctx});
  assert.equal(d2.rejected[0]?.reason,'stack','MENU5 no acumulable tras SUMA');
  assert.equal(checkPromo(PROMOS,'SUMA',{...ctx,lines,applied:['MENU5']}).ok,true);
});
ok('exclusiones: el descuento no toca lo excluido y nunca supera la base',()=>{
  const lines=[{dishId:'vino-1',qty:1,totalMinor:2000},{dishId:'dish-01',qty:1,totalMinor:1000}];
  const p=normalizePromo(PROMOS[4]);
  assert.equal(eligibleMinor(p,lines),1000);
  assert.equal(checkPromo(PROMOS,'SINVINO',{...ctx,lines}).discountMinor,500);
  assert.equal(checkPromo(PROMOS,'SINVINO',{...ctx,lines:[lines[0]]}).reason,'empty');
  const big=breakdown({lines:[{dishId:'x',totalMinor:300}],promos:[{code:'GRANDE',kind:'fixed',valueMinor:5000}],codes:['GRANDE'],context:ctx});
  assert.equal(big.totalMinor,0);assert.equal(big.discountMinor,300);
});
ok('doble canje: idempotente por pedido y límite de usos',()=>{
  const m=memoryRedemptions();
  assert.equal(m.redeem('unavez','REF-1',1).ok,true);
  assert.equal(m.redeem('UNAVEZ','REF-1',1).repeat,true,'el mismo pedido no gasta otro uso');
  assert.equal(m.redeem('UNAVEZ','REF-2',1).reason,'used');
  assert.equal(checkPromo(PROMOS,'UNAVEZ',{...ctx,lines:[COMBO('a')],usedCount:m.count}).reason,'used');
  const mem=new Map();const st={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
  const b=browserRedemptions(st,'k');assert.equal(b.redeem('UNAVEZ','R1',1).ok,true);
  assert.equal(browserRedemptions(st,'k').redeem('UNAVEZ','R2',1).reason,'used','persiste entre visitas');
});
ok('IVA incluido se informa sin sumarse; sin artículos no hay entrega',()=>{
  const d=breakdown({lines:[{dishId:'a',totalMinor:1100}],taxPercent:10,fulfilment:'delivery',deliveryFeeMinor:0});
  assert.equal(d.totalMinor,1100);assert.equal(d.taxIncludedMinor,100);
  assert.equal(breakdown({lines:[],fulfilment:'delivery',deliveryFeeMinor:299}).totalMinor,0);
});
ok('promociones inválidas se descartan',()=>{
  assert.equal(normalizePromo({code:'x',kind:'fixed',valueMinor:100}),null);
  assert.equal(normalizePromo({code:'OK1',kind:'fixed',valueMinor:0}),null);
  assert.equal(normalizePromo({code:'OK2',kind:'percent',percent:150}).percent,100);
});
ok('sugerencias: disponibles, fuera de la bolsa, variadas y sin hablar de alérgenos',()=>{
  const items=[{id:'p1',name:'Pizza',categoryId:'pizza',status:'available',priceMinor:1200},
    {id:'p2',name:'Pizza 2',categoryId:'pizza',status:'available',priceMinor:1300,featured:true},
    {id:'b1',name:'Agua',categoryId:'bebida',status:'available',priceMinor:200},
    {id:'b2',name:'Vino',categoryId:'bebida',status:'sold_out',priceMinor:900},
    {id:'d1',name:'Tarta',categoryId:'postre',status:'available',priceMinor:500},
    {id:'q1',name:'A consultar',categoryId:'postre',status:'ask',priceMinor:null}];
  const s=suggest(items,[{dishId:'p1',qty:1}]);
  assert.deepEqual(s.map(x=>x.id).sort(),['b1','d1','p2']);
  assert.ok(!s.some(x=>'allergens' in x||'safe' in x||/alérg|allerg/i.test(JSON.stringify(x))));
  assert.ok(!suggest(items,[{type:'combo',choices:[{itemId:'b1'}]}]).some(x=>x.id==='b1'),'lo que va en un menú tampoco se sugiere');
});
ok('bolsa por sede, moneda y versión; qué se pierde antes de cambiar',()=>{
  assert.equal(scopeKey({locationId:'Lúmina Centro',currency:'eur'}),'restaurant-order:l-mina-centro:EUR:v2');
  assert.throws(()=>scopeKey({locationId:''}));
  const target=new Map([['dish-01',{orderable:true,priceMinor:1500}],['dish-04',{orderable:false}],['dish-02',{orderable:true,priceMinor:1600}]]);
  const r=switchLoss([{dishId:'dish-01',unitMinor:1500},{dishId:'dish-02',unitMinor:1400},COMBO('a')],target);
  assert.equal(r.kept.length,1);assert.equal(r.repriced[0].to,1600);assert.deepEqual(r.lost[0].missing,['dish-04']);
  assert.equal(switchLoss([COMBO('a')],target,{currency:'EUR',targetCurrency:'GBP'}).reason,'currency');
});
console.log(`PASS FS07 · bolsa, promociones y sugerencias (modelo) · ${n}/${n}`);
