import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const checks=[];const check=(name,ok)=>{checks.push([name,!!ok]);console.log(`${ok?'PASS':'FAIL'} ${name}`)};
const loader=read('kinetic-product-studio.js');
const circular=read('circular-dish-rotator-studio.js');
const stage=read('dish-stage-studio.js');
const rail=read('cinematic-product-rail-studio.js');
check('approved Kinetic core preserved behind loader',loader.includes('kinetic-product-studio-core.js'));
for(const [name,file,src] of [['Circular','circular-dish-rotator-studio.js',circular],['Dish Stage','dish-stage-studio.js',stage],['Cinematic Rail','cinematic-product-rail-studio.js',rail]]){
  check(`${name} companion is loaded`,loader.includes(file));
  check(`${name} exposes Personalizar`,src.includes("b.textContent='Personalizar'"));
  check(`${name} has no localStorage`,!src.includes('localStorage'));
  check(`${name} uses canonical Studio config`,src.includes('RestaurantStudioConfig'));
}
check('Circular writes existing pizzaSliceOrbit namespace',circular.includes('pizzaSliceOrbit.brand')&&circular.includes('circularDishRotator.media'));
check('Dish Stage writes dishes[] + dishStage',stage.includes("set?.('dishes'")&&stage.includes('dishStage'));
check('Cinematic Rail writes dishes[] + depthCarousel',rail.includes("set?.('dishes'")&&rail.includes('depthCarousel'));
const motion=read('class19-motion-library.js');
check('Motion catalogue remains 18',motion.includes("{n:'18',id:'chromatic-ingredient-wipe'")&&!motion.includes("{n:'19'"));
const failed=checks.filter(([,ok])=>!ok);console.log(`\n${checks.length-failed.length}/${checks.length} checks passed`);if(failed.length)process.exit(1);console.log('DEEP_STUDIO_COMPANIONS_PASS');
