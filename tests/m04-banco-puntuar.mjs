/* M04 · Puntuación de una lectura contra su <carta>.esperado.json (banco SINTÉTICO de assets/m04-cartas/).
   La usan tests/m04-banco-medir.mjs (lector real, en local, con red) y tests/m04-banco-sintetico-e2e.mjs (CI, sin red).
   Mide lo que pide la ficha: platos leídos, nombres exactos (mismo slug), precios exactos (en céntimos), «según mercado»
   (precio null → marca plato-del-dia), descripciones (si el esperado las trae), secciones y platos que sobran (basura
   leída como plato). Los alérgenos NO se puntúan: nunca se infieren; se comprueba que todos nacen «sin confirmar». */
import {slug} from '../commerce/catalog.mjs';

export function score(draft,esperado){
  const got=draft.sections.flatMap(s=>s.items.map(it=>({...it,section:s.title})));
  const exp=esperado.flatMap(s=>s.platos.map(([name,price,description])=>({name,price,description,section:s.seccion})));
  let names=0,prices=0,priced=0,daily=0,dailyN=0,descs=0,descN=0,sections=0;
  const used=new Set();
  for(const e of exp){
    if(e.price===null)dailyN++;else priced++;
    if(e.description)descN++;
    const g=got.find(i=>!used.has(i)&&slug(i.name)===slug(e.name));
    if(!g)continue;used.add(g);names++;
    if(e.price===null){if(g.flags.includes('plato-del-dia'))daily++}else if(g.priceMinor===e.price)prices++;
    if(e.description&&slug(g.description)===slug(e.description))descs++;
    if(slug(g.section)===slug(e.section))sections++;
  }
  const expSections=[...new Set(esperado.map(s=>slug(s.seccion)))];
  return {platosLeidos:got.length,platosEsperados:exp.length,
    nombres:names,precios:prices,conPrecio:priced,mercado:daily,deMercado:dailyN,descripciones:descs,conDescripcion:descN,
    enSuSeccion:sections,seccionesLeidas:draft.sections.map(s=>s.title),
    seccionesExactas:expSections.filter(k=>draft.sections.some(s=>slug(s.title)===k)).length,seccionesEsperadas:expSections.length,
    sobrantes:got.filter(i=>!used.has(i)).map(i=>i.name),
    alergenosSinConfirmar:got.every(i=>i.allergensStatus==='sin-confirmar'&&i.allergens.length===0),
    calidad:draft.quality};
}

/* fila corta para la tabla del documento */
export const row=(id,s)=>({carta:id,nombres:`${s.nombres}/${s.platosEsperados}`,precios:`${s.precios}/${s.conPrecio}`,
  mercado:s.deMercado?`${s.mercado}/${s.deMercado}`:'—',descripciones:s.conDescripcion?`${s.descripciones}/${s.conDescripcion}`:'—',
  secciones:`${s.seccionesExactas}/${s.seccionesEsperadas}`,sobrantes:s.sobrantes.length,calidad:s.calidad});
