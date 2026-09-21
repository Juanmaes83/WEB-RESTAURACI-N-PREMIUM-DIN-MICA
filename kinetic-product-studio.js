/* Deep Studio companion loader.
   Kinetic's approved implementation is preserved byte-for-byte in kinetic-product-studio-core.js.
   Canonical persistence remains modules.kineticProductSelector through RestaurantStudioConfig.
   The same Studio entry point also loads the three historical Experience companions. */
(() => {
  'use strict';
  const queue=[
    ['kinetic-product-studio-core.js','kinetic-core'],
    ['circular-dish-rotator-studio.js','circular-dish-rotator'],
    ['dish-stage-studio.js','dish-stage'],
    ['cinematic-product-rail-studio.js','cinematic-product-rail']
  ];
  for(const [src,key] of queue){
    if(document.querySelector(`script[data-deep-studio="${key}"]`))continue;
    const s=document.createElement('script');s.src=src;s.dataset.deepStudio=key;s.async=false;document.body.appendChild(s);
  }
  document.documentElement.dataset.deepStudioCompanions='loading';
})();
