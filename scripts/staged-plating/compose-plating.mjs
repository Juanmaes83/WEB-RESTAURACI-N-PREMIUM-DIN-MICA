/* CLASS 27 — builds a dish.plating object from a rendered set.

   Widths come from the render manifest (scene units at a fixed pixels-per-unit), so a
   tuna slice is sized against the plate it lands on, not by eye. Poses are authored
   composition: three per piece, in a square composition box (fractions of its side).

     node scripts/staged-plating/compose-plating.mjs lumina   → prints JSON
*/
import fs from 'node:fs';
const set=process.argv[2]||'lumina';
const man=JSON.parse(fs.readFileSync(`assets/staged-plating/${set}/manifest.json`,'utf8'));
const BOX_UNITS=28;                       // the plate (25.76u) fills ~92% of the box
const w=id=>+(man.pieces[id].units[0]/BOX_UNITS).toFixed(4);
const P=(x,y,r,s,z)=>({x,y,r,s,z});
const COMPOSITION={
  //        suspended                 decomposed               served
  // despiece: las tres piezas con etiqueta forman una columna a la derecha (su etiqueta
  // queda libre a su derecha); el resto se abre hacia la izquierda.
  'citrus-a':[P(.40,.36,-18,1.20,1), P(.62,.48,14,1.10,2),  P(.34,.61,-6,1.0,1)],
  'citrus-b':[P(.63,.50,14,1.15,1),  P(.40,.82,-10,1.00,2), P(.67,.67,8,.98,1)],
  'fish-c':  [P(.52,.55,-10,1.25,2), P(.24,.63,16,1.05,3),  P(.65,.55,14,1.02,2)],
  'fish-b':  [P(.49,.46,6,1.25,3),   P(.28,.38,4,1.10,3),   P(.54,.61,-8,1.05,4)],
  'fish-a':  [P(.51,.37,-4,1.25,4),  P(.58,.20,-14,1.10,3), P(.43,.56,-22,1.05,3)],
  'leaf-a':  [P(.59,.27,34,1.15,5),  P(.61,.77,40,1.10,4),  P(.51,.49,30,.90,5)],
  'leaf-b':  [P(.37,.53,-36,1.10,5), P(.20,.15,-30,1.00,4), P(.41,.71,-40,.88,5)]
};
const TEXT={
  lumina:{
    stages:{
      suspended:{eyebrow:'01 · El bocado',title:'Atún rojo y naranja sanguina.',body:'Lomo de atún cortado al momento, cítrico sanguino y hoja de alcaparra. Así llega el bocado antes de abrirse.'},
      decomposed:{eyebrow:'02 · Pieza a pieza',title:'Tres ingredientes. Ni uno más.',body:'Cada pieza que ves aquí es la que llega al plato.'},
      served:{eyebrow:'03 · Servido',title:'Tu mesa te espera.',body:'Bluefin / Blood Orange · €31',cta:'Reservar mesa'}
    },
    palette:{suspended:'#121110',decomposed:'#efe6d6',served:'#f5eee2'},
    labels:{'fish-a':['Atún rojo','Mediterráneo occidental'],'citrus-a':['Naranja sanguina','Cítrico de temporada'],'leaf-a':['Hoja de alcaparra','Encurtida en casa']},
    alt:{fish:'Loncha de atún rojo',citrus:'Rodaja de naranja sanguina',leaf:'Hoja de alcaparra',plate:'Plato de cerámica blanca'}
  },
  marea:{
    stages:{
      suspended:{eyebrow:'01 · Desde la lonja',title:'Salmón curado, lima y shiso.',body:'Curado en sal de Santa Pola durante doce horas. El bocado, antes de abrirse.'},
      decomposed:{eyebrow:'02 · Lo que lleva',title:'Sal, cítrico y hoja.',body:'Tres piezas, el mismo orden en el plato.'},
      served:{eyebrow:'03 · En la mesa',title:'La mesa mira al mar.',body:'Salmón curado · €19',cta:'Reservar en MAREA'}
    },
    palette:{suspended:'#081113',decomposed:'#e9e2d6',served:'#eee7dc'},
    labels:{'fish-a':['Salmón curado','Doce horas en sal'],'citrus-a':['Lima','Ralladura y zumo'],'leaf-a':['Hoja de shiso','Huerta de Dénia']},
    alt:{fish:'Loncha de salmón curado',citrus:'Rodaja de lima',leaf:'Hoja de shiso',plate:'Plato de gres oscuro'}
  }
}[set];
const plating={
  stages:TEXT.stages,palette:TEXT.palette,
  plate:{media:{src:man.pieces.plate.file,alt:TEXT.alt.plate},width:+(w('plate')*.86).toFixed(4),y:.61},
  pieces:Object.entries(COMPOSITION).map(([id,[s,d,v]])=>{
    const ing=man.pieces[id].ingredient,[label,note]=TEXT.labels[id]||['',''];
    return {id,ingredient:ing,label,note,track:id==='citrus-a',width:w(id),
      media:{src:man.pieces[id].file,alt:TEXT.alt[ing]},poses:{suspended:s,decomposed:d,served:v}};
  })
};
process.stdout.write(JSON.stringify(plating));
