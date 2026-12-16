/* FS05 · menú combinado — modelo. node tests/fs05-combo.mjs (sin navegador, datos ficticios) */
import assert from 'node:assert/strict';
import * as C from '../commerce/combo.mjs';

let n=0;const t=(name,fn)=>{fn();n++;console.log('PASS',name)};
const offer=C.normalizeOffer({id:'menu-1',revision:2,baseMinor:1990,name:'Menú del día',
  groups:[
    {id:'principal',min:1,max:1,options:[{itemId:'p1',deltaMinor:0},{itemId:'p2',deltaMinor:0}]},
    {id:'lado',min:1,max:1,options:[{itemId:'patata',deltaMinor:0},{itemId:'especial',deltaMinor:200}]},
    {id:'bebida',min:1,max:1,options:[{itemId:'agua',deltaMinor:0},{itemId:'refresco',deltaMinor:0}]}
  ]});
const sel=[{groupId:'bebida',itemId:'agua'},{groupId:'principal',itemId:'p1'},{groupId:'lado',itemId:'especial'}];
const prices={p1:1500,p2:1400,patata:350,especial:600,agua:350,refresco:400};
const priceOf=id=>prices[id]??null;

t('la oferta se normaliza (ids, mínimos, máximos, opciones duplicadas)',()=>{
  const o=C.normalizeOffer({id:'Menú 1',groups:[{id:'a',min:3,max:1,options:[{itemId:'x'},{itemId:'x'}]},{id:'a',options:[{itemId:'y'}]},{id:'b',options:[]}]});
  assert.equal(o.id,'menu-1');assert.equal(o.groups.length,1);
  assert.deepEqual([o.groups[0].min,o.groups[0].max,o.groups[0].options.length],[3,3,1]);
  assert.equal(C.normalizeOffer({id:'x',groups:[]}),null);
});

t('regla de precio: 2190 una unidad, 4380 dos; ahorro 260 por unidad',()=>{
  const q1=C.quote(offer,sel,1,priceOf),q2=C.quote(offer,sel,2,priceOf);
  assert.equal(q1.unitMinor,2190);assert.equal(q2.totalMinor,4380);
  assert.equal(q1.separateMinor,2450);assert.equal(q1.savingMinor,260);assert.equal(q2.savingTotalMinor,520);
});

t('sin precio comparable o sin diferencia positiva no hay ahorro',()=>{
  assert.equal(C.quote(offer,sel,1,id=>id==='agua'?null:prices[id]).savingMinor,null);
  assert.equal(C.quote(offer,sel,1,()=>100).savingMinor,null);
});

t('mínimos y máximos por grupo; platos no elegibles',()=>{
  const e=C.selectionErrors(offer,[{groupId:'principal',itemId:'p1'},{groupId:'principal',itemId:'p2'},{groupId:'lado',itemId:'pulpo'}]);
  assert.deepEqual(e.map(x=>x.groupId+':'+x.code).sort(),['bebida:min','lado:min','lado:not-eligible','principal:max']);
  assert.equal(C.quote(offer,[],1,priceOf).ok,false);
});

t('la línea guarda oferta, revisión, cantidad y elecciones ordenadas por grupo',()=>{
  const l=C.comboLine(offer,sel,2);
  assert.deepEqual(l.choices.map(c=>c.groupId),['principal','lado','bebida']);
  assert.equal(l.type,'combo');assert.equal(l.v,1);assert.equal(l.revision,2);assert.equal(l.qty,2);
  assert.equal(l.key,'combo:menu-1@2|principal=p1|lado=especial|bebida=agua');
  assert.equal('priceMinor' in l,false,'la línea no lleva importes del navegador');
});

t('dos composiciones distintas no se fusionan; la misma sí comparte clave',()=>{
  const a=C.comboLine(offer,sel),b=C.comboLine(offer,[...sel.slice(0,2),{groupId:'lado',itemId:'patata'}]);
  assert.notEqual(a.key,b.key);
  assert.equal(C.comboLine(offer,[...sel].reverse()).key,a.key);
  const r3=C.normalizeOffer({...offer,revision:3});
  assert.notEqual(C.comboLine(r3,sel).key,a.key,'otra revisión no se mezcla con la anterior');
});

t('adaptador versionado: líneas antiguas son platos; tipos desconocidos se conservan',()=>{
  assert.equal(C.adaptLine({key:'b1',dishId:'b1',qty:1}).type,'dish');
  assert.equal(C.adaptLine({type:'combo',offerId:'menu-1',choices:[],qty:'2'}).v,1);
  assert.equal(C.adaptLine({type:'combo',v:9}).unsupported,true);
  assert.equal(C.adaptLine({type:'regalo'}).unsupported,true);
});

t('componentes para descontar existencias (unidades repetidas incluidas)',()=>{
  const o=C.normalizeOffer({id:'doble',groups:[{id:'a',min:2,max:2,options:[{itemId:'croqueta'},{itemId:'bravas'}]}]});
  assert.deepEqual(C.components(C.comboLine(o,[{groupId:'a',itemId:'croqueta'},{groupId:'a',itemId:'croqueta',variant:'x'}],3)),[{dishId:'croqueta',qty:6}]);
});

t('si se agota la bebida no entra medio menú: se proponen sustitutos del grupo',()=>{
  const left=id=>({agua:0,refresco:5})[id]??null;
  const a=C.availability(offer,sel,1,left);
  assert.equal(a.ok,false);
  assert.deepEqual(a.out,[{groupId:'bebida',itemId:'agua',alternatives:['refresco']}]);
  const sub=C.substitute(offer,sel,'bebida','agua','refresco');
  assert.equal(C.availability(offer,sub,1,left).ok,true);
  assert.deepEqual(C.substitute(offer,sel,'bebida','agua','vino'),C.orderChoices(offer,sel),'no se sustituye por algo ajeno al grupo');
  assert.equal(C.availability(offer,sel,2,id=>id==='p1'?1:null).ok,false,'dos menús necesitan dos principales');
});

t('vigencia por periodo',()=>{
  const o=C.normalizeOffer({...offer,period:{from:'2026-12-01',until:'2026-12-31'}});
  assert.equal(C.offerActive(o,'2026-12-16'),true);assert.equal(C.offerActive(o,'2027-01-01'),false);
});

console.log(`PASS FS05 · menú combinado (modelo) · ${n}/${n}`);
