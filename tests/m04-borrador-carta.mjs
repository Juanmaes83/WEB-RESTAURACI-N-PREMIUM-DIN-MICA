/* M04 · del texto de la carta a un borrador revisable. node tests/m04-borrador-carta.mjs (datos ficticios) */
import assert from 'node:assert/strict';
import * as D from '../commerce/menu-draft.mjs';
import {ALLERGEN_LIST} from '../commerce/allergens.mjs';

let n=0;const t=(name,fn)=>{fn();n++;console.log('PASS',name)};
const CARTA=`ENTRANTES
Croquetas de jamón ........ 9,50 €
Ensalada de tomate - con ventresca y cebolla morada 11 €
Pimientos de padrón 7,50
PRINCIPALES:
Merluza a la romana 18,50€
  con patata panadera
Arroz negro   2l,00 €
Pescado del día   según mercado
Croquetas de jamón 9,50 €
Entrecot 24 € 22 €
-----
POSTRES
Tarta de queso 6 €`;

t('secciones, platos, descripciones y precios en céntimos',()=>{
  const p=D.parseMenuText(CARTA);
  assert.deepEqual(p.sections.map(s=>s.title),['ENTRANTES','PRINCIPALES','POSTRES']);
  const [e,pr,po]=p.sections;
  assert.deepEqual(e.items.map(i=>[i.name,i.priceMinor]),[['Croquetas de jamón',950],['Ensalada de tomate',1100],['Pimientos de padrón',750]]);
  assert.equal(e.items[1].description,'con ventresca y cebolla morada');
  assert.equal(pr.items[0].priceMinor,1850);assert.equal(pr.items[0].description,'con patata panadera');
  assert.equal(po.items[0].priceMinor,600);
});

t('nada se inventa: precio ilegible, plato del día, varios precios y repetidos quedan marcados',()=>{
  const it=Object.fromEntries(D.parseMenuText(CARTA).sections.flatMap(s=>s.items).map(i=>[i.name+(i.flags.includes('repetido')?'*':''),i]));
  const arroz=D.parseMenuText(CARTA).sections[1].items.find(i=>/Arroz/.test(i.name));
  assert.equal(arroz.priceMinor,null);assert.ok(arroz.flags.includes('precio-ilegible'));
  const pescado=D.parseMenuText(CARTA).sections[1].items.find(i=>/Pescado/.test(i.name));
  assert.ok(pescado.flags.includes('plato-del-dia'));assert.equal(pescado.priceMinor,null);
  assert.equal(pescado.name,'Pescado del día','«según mercado» va al precio; «del día» es parte del nombre');
  assert.equal(D.parseMenuText('Lubina a la espalda (s/m)').sections[0].items[0].name,'Lubina a la espalda');
  assert.equal(D.parseMenuText('Consultar').sections[0].items[0].name,'Consultar','si no queda nombre, no se vacía');
  const entrecot=D.parseMenuText(CARTA).sections[1].items.find(i=>/Entrecot/.test(i.name));
  assert.ok(entrecot.flags.includes('varios-precios'));assert.deepEqual(entrecot.prices,[2400,2200]);
  const croq=D.parseMenuText(CARTA).sections.flatMap(s=>s.items).filter(i=>/Croquetas/.test(i.name));
  assert.equal(croq.length,2);assert.ok(croq.every(i=>i.flags.includes('repetido')));
  assert.ok(it);
});

t('foto mala o vacía: el flujo lo dice y pide otra, en vez de rellenar',()=>{
  assert.equal(D.parseMenuText('').quality,'vacia');
  const bad=D.parseMenuText('Cr0quetas d3 jam\nEnsal4da t0m\nMerluz rom\nTarta 6 €');
  assert.equal(bad.quality,'mala');assert.match(bad.message,/otra foto/);
});

t('todos los alérgenos nacen «sin confirmar» y el borrador es invisible',()=>{
  const d=D.draftFromText(CARTA);
  assert.equal(d.visibility,'draft');
  assert.ok(d.sections.flatMap(s=>s.items).every(i=>i.allergensStatus==='sin-confirmar'&&i.allergens.length===0&&!i.priceConfirmed));
  const c=D.toCatalog(d);assert.ok(c.catalog.items.every(i=>i.state==='draft'));
  assert.equal(c.dishes.find(x=>/Croquetas/.test(x.name)).price,'9,50 €');
});

t('no se publica hasta revisar: fecha de la carta, precios, alérgenos y repetidos',()=>{
  let d=D.draftFromText(CARTA);
  const b=D.blockers(d);
  assert.ok(b.some(x=>x.code==='fecha'));assert.ok(b.some(x=>x.code==='alergenos'));assert.ok(b.some(x=>x.code==='precio'));assert.ok(b.some(x=>x.code==='repetido'));
  d={...d,menuDate:'2026-12'};
  const all=d.sections.flatMap(s=>s.items);
  const dupe=all.filter(i=>/Croquetas/.test(i.name))[1];
  d=D.review(d,dupe.id,{removed:true});
  for(const it of all){
    if(it.id===dupe.id)continue;
    if(/Arroz/.test(it.name)){
      assert.ok(D.blockers(d).some(x=>x.code==='texto'&&x.itemId===it.id),'restos del precio en el nombre: hay que corregirlo');
      d=D.review(d,it.id,{priceMinor:2100,name:'Arroz negro'});
    }
    else if(/Pescado/.test(it.name))d=D.review(d,it.id,{daily:true});
    else if(/Entrecot/.test(it.name))d=D.review(d,it.id,{priceMinor:2200});
    else d=D.review(d,it.id,{confirmPrice:true});
    d=/Tarta/.test(it.name)?D.review(d,it.id,{allergens:['lacteos','huevos','gluten']}):D.review(d,it.id,{keepAllergensUnconfirmed:true});
  }
  assert.deepEqual(D.blockers(d),[]);
  const c=D.toCatalog(d);
  assert.equal(c.dishes.length,8);assert.equal(c.dishes.find(x=>/Tarta/.test(x.name)).allergensStatus,'confirmado');
  assert.equal(c.dishes.find(x=>/Pimientos/.test(x.name)).allergensStatus,'sin-confirmar-visible');
  assert.equal(c.dishes.find(x=>/Pescado/.test(x.name)).daily,true);
});

t('una foto mala bloquea la publicación aunque todo lo demás esté revisado',()=>{
  const d={...D.draftFromText('Cr0q d3\nEns4l\nTarta 6 €'),menuDate:'2026-12'};
  assert.ok(D.blockers(d).some(x=>x.code==='foto'));
});

t('lo que devuelve un lector de fotos (banco sintético, 26/12): restos fuera, columnas, precio sin coma o en otra línea, leyenda',()=>{
  const p=D.parseMenuText(['=>. ENTRANTES =','E | Tartar de salmón 14,50 € ==','Po | con aguacate y lima A','ee Sopa de cebolla 600€','SEE —','4 Quesos 12,00 €','La Bomba 9 €',
    'Patatas bravas','a 4 5,50 € A','Tapa 3 € Ración 9 €','-— POSTRES l','4,00€ l','Flan de huevo |','Bocadillo de lomo ..... 650','Caña . eoo0oo00 2.20 | u',
    'Alérgenos: O O O','Gluten · Crustáceos · Moluscos · Pescado','5'].join('\n'));
  assert.deepEqual(p.sections.map(s=>s.title),['ENTRANTES','POSTRES']);
  const it=Object.fromEntries(p.sections.flatMap(s=>s.items).map(i=>[i.name,i]));
  assert.deepEqual(Object.keys(it),['Tartar de salmón','Sopa de cebolla','4 Quesos','La Bomba','Patatas bravas','Tapa Ración','Flan de huevo','Bocadillo de lomo','Caña']);
  assert.equal(it['Tartar de salmón'].description,'con aguacate y lima');assert.equal(it['Tartar de salmón'].priceMinor,1450);
  assert.equal(it['Sopa de cebolla'].priceMinor,600);assert.ok(it['Sopa de cebolla'].flags.includes('precio-sin-coma'),'precio sin coma: marcado para revisar');
  assert.equal(it['Patatas bravas'].priceMinor,550);assert.ok(it['Patatas bravas'].flags.includes('precio-en-otra-linea'));
  assert.deepEqual(it['Tapa Ración'].prices,[300,900],'una ración no se parte en dos platos');
  assert.equal(it['Flan de huevo'].priceMinor,400);assert.equal(it['Bocadillo de lomo'].priceMinor,650);assert.equal(it['Caña'].priceMinor,220);
  assert.ok(Object.values(it).every(i=>!/gluten|crust/i.test(i.name)),'la leyenda de alérgenos no es un plato');
  assert.ok(D.draftFromText('Gluten · Crustáceos · Moluscos\nMejillones 9 €').sections[0].items.every(i=>i.allergens.length===0&&i.allergensStatus==='sin-confirmar'),'la leyenda nunca rellena alérgenos');
  const two=D.parseMenuText('ENTRANTES CARNES\nSalmorejo 750€ Secreto ibérico 17,50 €\nAlcachofas fritas 9,00 €');
  assert.deepEqual(two.sections.map(s=>[s.title,s.items.map(i=>[i.name,i.priceMinor])]),[['ENTRANTES',[['Salmorejo',750],['Alcachofas fritas',900]]],['CARNES',[['Secreto ibérico',1750]]]]);
});

t('los alérgenos son la lista única del proyecto (commerce/allergens.mjs), la misma que M13',()=>{
  assert.equal(D.EU_ALLERGENS,ALLERGEN_LIST);assert.equal(D.EU_ALLERGENS.length,14);
});
console.log(`m04-borrador-carta: ${n}/${n} PASS`);
