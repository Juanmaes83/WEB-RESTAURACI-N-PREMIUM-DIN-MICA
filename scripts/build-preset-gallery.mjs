/* GALERÍA DE PRESETS — índice para el Studio

   Lee todos los presets del repo (presets/*.json y presets/demo/*.json) y escribe
   presets/galeria.json: lo que el Studio enseña en «Galería» para cargar uno con un clic.
   Todo sale del preset, nada se escribe a mano: nombre de la marca, módulos encendidos,
   la primera imagen local que use (portada) y cuántas imágenes de la biblioteca trae.

   Uso:   node scripts/build-preset-gallery.mjs           (escribe)
          node scripts/build-preset-gallery.mjs --check   (falla si el índice no está al día)
*/
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'presets','galeria.json');

/* el nombre de cada módulo es el de su pestaña en el Studio */
export const MODULES={
  surfaceSwap:'Superficie',processStory:'Proceso',conveyor:'Cinta',order:'Pedido',xray:'Rayos X',
  turntable:'Mesa giratoria',composer:'Arma tu plato',cellar:'Bodega',loupe:'Lupa',menuWall:'Muro',
  meter:'Medidor',relight:'Luz',reservations:'Reservas',ovenToBox:'Obrador',immersiveVisit:'Visita 2.5D',
  menuStack:'Carta apilada',splitCompare:'Comparar',uncover:'Destapar',syncedCatalog:'Carta sincronizada',
  stagedPlating:'Emplatado'
};

function images(node,acc=[]){
  if(typeof node==='string'){if(/^assets\/.+\.(webp|jpe?g|png|avif)$/i.test(node))acc.push(node);return acc}
  if(Array.isArray(node)){node.forEach(n=>images(n,acc));return acc}
  if(node&&typeof node==='object')Object.values(node).forEach(n=>images(n,acc));
  return acc;
}

export function build(root=ROOT){
  const entries=[];
  for(const dir of ['presets/demo','presets']){
    const abs=path.join(root,dir);
    for(const f of fs.readdirSync(abs).filter(f=>f.endsWith('.json')&&f!=='galeria.json').sort()){
      const j=JSON.parse(fs.readFileSync(path.join(abs,f),'utf8'));
      const c=j.config||j.project?.config||j;
      const mods=Object.entries(c.modules||{}).filter(([k,v])=>v&&v.enabled===true&&MODULES[k]).map(([k])=>k);
      /* portada: primero lo que enseñan sus módulos, después el resto (platos, hero) */
      const imgs=[...new Set([...images(mods.map(k=>c.modules[k])),...images(c)])].filter(src=>fs.existsSync(path.join(root,src)));
      const lib=imgs.filter(s=>s.startsWith('assets/biblioteca/'));
      const demo=dir==='presets/demo';
      entries.push({
        file:`${dir}/${f}`,
        id:f.replace(/\.json$/,''),
        kind:demo?'demo':'laboratorio',
        title:demo?String(c.brand?.name||j.id||f).replace(/\s*DEMO$/,'').trim()
          :`${String(c.brand?.name||'Laboratorio').trim()} · ${mods.map(k=>MODULES[k]).join(' + ')||f.replace(/\.json$/,'').split('-').slice(1).join(' ').toLowerCase()||'base'}`,
        modules:mods,
        cover:lib[0]||imgs[0]||'',
        images:lib.length
      });
    }
  }
  return {generado:'scripts/build-preset-gallery.mjs',modules:MODULES,presets:entries};
}

const text=o=>JSON.stringify(o,null,1)+'\n';
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const next=text(build());
  if(process.argv.includes('--check')){
    const now=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8').replace(/\r\n/g,'\n'):'';
    if(now!==next){console.error('presets/galeria.json no está al día: node scripts/build-preset-gallery.mjs');process.exit(1)}
    console.log('PRESET_GALLERY_FRESH');
  }else{fs.writeFileSync(OUT,next);console.log(`presets/galeria.json · ${build().presets.length} presets`)}
}
