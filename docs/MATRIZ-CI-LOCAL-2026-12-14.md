# Matriz de validación local de la CI

Se ejecuta una comprobación a la vez. Dentro de cada rama, los workflows que comparten un comando con la misma configuración apuntan al mismo resultado. Los pasos estáticos y unitarios comunes tienen su propia columna. «Pendiente» significa que aún no hay un resultado para ese workflow. La batería manual se reproduce localmente, sin despachar trabajos.

## main · `3a4e4ce8f46a`

| Workflow | Común | Red | Recursos locales |
|---|---|---|---|
| `bateria-completa.yml` | —<br>Despacho remoto prohibido<br>Despacho remoto prohibido<br>Despacho remoto prohibido | — | — |
| `class20-modules-studio.yml` | `node scripts/build-module-styles.mjs && git diff --exit-code styles-v20-public.css` · **PASS**<br>`node tests/class16-location-maps-contract.mjs && node tests/class17-social-reputation-contract.mjs && node tests/class18-whatsapp-contact-contract.mjs` · **PASS** | `node tests/class19-motion-library-e2e.mjs` · **FAIL (1)**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **FAIL (1)**<br>`node tests/class16-location-maps-contract.mjs` · **PASS**<br>`node tests/class17-social-reputation-contract.mjs` · **PASS**<br>`node tests/class18-whatsapp-contact-contract.mjs` · **PASS** | `node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS**<br>`node tests/class16-location-maps-contract.mjs` · **PASS**<br>`node tests/class17-social-reputation-contract.mjs` · **PASS**<br>`node tests/class18-whatsapp-contact-contract.mjs` · **PASS** |
| `class24-half-orbit.yml` | `node --check class24-half-orbit-selector.js ↵ node --check class24-motion-governance.js ↵ node --check tests/class24-half-orbit-selector-e2e.mjs ↵ node --check tests/class24-interaction-governance-e2e.mjs ↵ node --check tests/class24-premium-transition-e2e.mjs ↵ node --check scripts/check-pizza-premium.mjs ↵ node --check scripts/class4-static-check.mjs` · **PASS**<br>`node scripts/class4-static-check.mjs ↵ node scripts/check-pizza-premium.mjs` · **PASS** | `node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **FAIL (1)** | `node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **PASS** |
| `class25-beverage.yml` | `node --check class25-beverage-loader.js ↵ node --check class25-beverages-model.js ↵ node --check class25-beverages-review.js ↵ node --check class25-beverages-engine.js ↵ node --check class25-beverages-studio.js ↵ node --check tests/class25-beverage-e2e.mjs ↵ node --check tests/class25-helado-inventory.mjs ↵ node --check tests/capture-scroll-traveler.mjs ↵ grep -q "class25-beverage-loader.js" class24-motion-governance.js ↵ grep -q "RestaurantStudioConfig" class25-beverages-studio.js ↵ grep -q "RestaurantMedia" class25-beverage-loader.js ↵ ! grep -Eqi "from ['\"](react&#124;next&#124;zustand&#124;lenis)" class25-*.js ↵ for f in 1 2 3 4 8 11 12 13 15 17 18; do test -f "assets/half-orbit/dishes-transparent/HELADO $f.jpg"; done` · **PASS** | `node tests/class25-helado-inventory.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **FAIL (1)**<br>`node tests/capture-scroll-traveler.mjs` · **PASS** | `node tests/class25-helado-inventory.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS**<br>`node tests/capture-scroll-traveler.mjs` · **PASS** |
| `class25-chromatic-ingredient-wipe.yml` | `node --check class25-chromatic-ingredient-wipe.js ↵ node --check class19-motion-library.js ↵ node --check tests/class25-chromatic-ingredient-wipe-e2e.mjs` · **PASS** | `node tests/class25-chromatic-ingredient-wipe-e2e.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **FAIL (1)**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **FAIL (1)** | `node tests/class25-chromatic-ingredient-wipe-e2e.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **PASS** |
| `class26-anatomy.yml` | `node --check class26-anatomy-loader.js ↵ node --check class26-anatomy-model.js ↵ node --check class26-anatomy-review.js ↵ node --check class26-anatomy-engine.js ↵ node --check class26-anatomy-studio.js ↵ node --check class4-runtime-guard.js ↵ node --check scripts/ingest-anatomy-layers.mjs ↵ node --check scripts/anatomy-prompt-kit.mjs ↵ node --check tests/class26-anatomy-e2e.mjs ↵ node --check tests/class26-anatomy-registration.mjs ↵ # Clean-port: la capacidad entra por la cadena aditiva garantizada, no por index.html. ↵ grep -q "class26-anatomy-loader.js" class4-runtime-guard.js ↵ ! grep -q "class26-anatomy-loader.js" index.html ↵ # Un solo Studio + Project State + Media Library compartidos. ↵ grep -q "RestaurantStudioConfig" class26-anatomy-studio.js ↵ grep -q "RestaurantMediaPicker" class26-anatomy-studio.js ↵ grep -q "RestaurantMedia" class26-anatomy-loader.js ↵ ! grep -Eqi "from ['\"](react&#124;next&#124;zustand&#124;lenis&#124;three)" class26-*.js ↵ ! grep -Eq "localStorage\.(getItem&#124;setItem&#124;removeItem&#124;clear)&#124;window\.localStorage" class26-*.js ↵ ! grep -Eq "indexedDB\.open&#124;caches\.open" class26-*.js ↵ ! grep -q "URL.createObjectURL" class26-*.js ↵ # Anatomy es Section Experience. Motion Library debe seguir sin Anatomy. ↵ ! grep -qi "anatom" class19-motion-library.js ↵ # El ingestor nunca toca los masters. ↵ ! grep -Eq "fs.(unlink&#124;rm&#124;rmdir&#124;writeFileSync)\(.*source" scripts/ingest-anatomy-layers.mjs` · **PASS**<br>`cp assets/anatomy/layers-manifest.json ./manifest-before.json ↵ node scripts/ingest-anatomy-layers.mjs ↵ node -e " ↵   const a=require('./manifest-before.json'), b=require('./assets/anatomy/layers-manifest.json'); ↵   const strip=m=>JSON.stringify(m.dishes.map(d=>({id:d.id,verdict:d.verdict,layers:d.layers.map(l=>({id:l.id,content:l.content,layout:l.layout}))}))); ↵   if(strip(a)!==strip(b)){console.error('el ingestor no es reproducible'); process.exit(1)} ↵   console.log('ingest reproducible'); ↵ " ↵ rm -f ./manifest-before.json ↵ git diff --quiet -- assets/anatomy/runtime &#124;&#124; { ↵   echo 'el ingestor produce assets de runtime distintos sobre los mismos masters' ↵   git diff --stat -- assets/anatomy/runtime ↵   exit 1; }` · **PASS** | `node tests/class26-anatomy-registration.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS** | `node tests/class26-anatomy-registration.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS** |
| `class27-staged-plating.yml` | `for f in class27-staged-plating-model.js class27-staged-plating-engine.js class27-staged-plating-studio.js class4-runtime-guard.js class4-config.js tests/class27-staged-plating-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-STAGED-PLATING.json','utf8'))"` · **PASS** | `node tests/class27-staged-plating-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **FAIL (1)** | `node tests/class27-staged-plating-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class28-synced-catalog.yml` | `for f in class28-synced-catalog-model.js class28-synced-catalog-engine.js class28-synced-catalog-studio.js class4-runtime-guard.js tests/class28-synced-catalog-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-SYNCED-CATALOG.json','utf8'))"` · **PASS** | `node tests/class28-synced-catalog-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **FAIL (1)** | `node tests/class28-synced-catalog-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class29-surface-swap.yml` | `for f in class29-surface-swap-model.js class29-surface-swap-engine.js class29-surface-swap-studio.js class4-runtime-guard.js class4-config.js tests/class29-surface-swap-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-SURFACE-SWAP.json','utf8'))"` · **PASS** | `node tests/class29-surface-swap-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **FAIL (1)** | `node tests/class29-surface-swap-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class30-process-story.yml` | `for f in class30-process-story-model.js class30-process-story-engine.js class30-process-story-studio.js class4-runtime-guard.js class4-config.js tests/class30-process-story-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-PROCESS-STORY.json','utf8'))"` · **PASS** | `node tests/class30-process-story-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **FAIL (1)** | `node tests/class30-process-story-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class31-conveyor.yml` | `for f in class31-conveyor-model.js class31-conveyor-engine.js class31-conveyor-studio.js class4-runtime-guard.js class4-config.js tests/class31-conveyor-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-CONVEYOR.json','utf8'))"` · **PASS** | `node tests/class31-conveyor-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **FAIL (1)** | `node tests/class31-conveyor-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class32-order.yml` | `for f in class32-order-model.js class32-order-engine.js class32-order-studio.js class4-runtime-guard.js class4-config.js tests/class32-order-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-ORDER.json','utf8'))"` · **PASS** | `node tests/class32-order-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **FAIL (1)** | `node tests/class32-order-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** |
| `class33-xray.yml` | `for f in class33-xray-model.js class33-xray-engine.js class33-xray-studio.js class4-runtime-guard.js class4-config.js tests/class33-xray-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-XRAY.json','utf8'))"` · **PASS** | `node tests/class33-xray-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **FAIL (1)** | `node tests/class33-xray-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** |
| `class34-turntable.yml` | `for f in class34-turntable-model.js class34-turntable-engine.js class34-turntable-studio.js class4-runtime-guard.js class4-config.js tests/class34-turntable-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-TURNTABLE.json','utf8'))"` · **PASS** | `node tests/class34-turntable-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **FAIL (1)** | `node tests/class34-turntable-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** |
| `class35-composer.yml` | `for f in class35-composer-model.js class35-composer-engine.js class35-composer-studio.js class4-runtime-guard.js class4-config.js tests/class35-composer-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-COMPOSER.json','utf8'))"` · **PASS** | `node tests/class35-composer-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **FAIL (1)** | `node tests/class35-composer-e2e.mjs` · **FAIL (1)**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** |
| `class36-cellar.yml` | `for f in class36-cellar-model.js class36-cellar-engine.js class36-cellar-studio.js class4-runtime-guard.js class4-config.js tests/class36-cellar-e2e.mjs tests/record-cellar-video.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-CELLAR.json','utf8'))"` · **PASS** | — | — |
| `class37-loupe.yml` | Pendiente | Pendiente | Pendiente |
| `class38-menu-wall.yml` | Pendiente | Pendiente | Pendiente |
| `class39-meter.yml` | Pendiente | Pendiente | Pendiente |
| `class4-smoke.yml` | Pendiente | Pendiente | Pendiente |
| `class40-relight.yml` | Pendiente | Pendiente | Pendiente |
| `class41-reservations.yml` | Pendiente | Pendiente | Pendiente |
| `class42-oven-to-box.yml` | Pendiente | Pendiente | Pendiente |
| `class43-immersive-visit.yml` | Pendiente | Pendiente | Pendiente |
| `class44-home-depth.yml` | Pendiente | Pendiente | Pendiente |
| `class45-origin-route.yml` | Pendiente | Pendiente | Pendiente |
| `class46-split-compare.yml` | Pendiente | Pendiente | Pendiente |
| `class47-menu-stack.yml` | Pendiente | Pendiente | Pendiente |
| `class48-uncover.yml` | Pendiente | Pendiente | Pendiente |
| `class49-hero-fill.yml` | Pendiente | Pendiente | Pendiente |
| `class5-orbital.yml` | Pendiente | Pendiente | Pendiente |
| `class50-studio-gallery.yml` | Pendiente | Pendiente | Pendiente |
| `class51-studio-nav-groups.yml` | Pendiente | Pendiente | Pendiente |
| `class52-oven-journey.yml` | Pendiente | Pendiente | Pendiente |
| `class6-product.yml` | Pendiente | Pendiente | Pendiente |
| `class7-editorial-flow.yml` | Pendiente | Pendiente | Pendiente |
| `class8-menu-orbit.yml` | Pendiente | Pendiente | Pendiente |
| `deep-studio-companions.yml` | Pendiente | Pendiente | Pendiente |
| `hero-cls.yml` | Pendiente | Pendiente | Pendiente |
| `kinetic-product-selector-clean-port.yml` | Pendiente | Pendiente | Pendiente |
| `location-maps-module.yml` | Pendiente | Pendiente | Pendiente |
| `media-picker-biblioteca.yml` | Pendiente | Pendiente | Pendiente |
| `mobile-first-product.yml` | Pendiente | Pendiente | Pendiente |
| `nami-medios.yml` | Pendiente | Pendiente | Pendiente |
| `native-product-engines.yml` | Pendiente | Pendiente | Pendiente |
| `phase-1c-gate.yml` | Pendiente | Pendiente | Pendiente |
| `pr-smoke.yml` | `for f in *.js; do node --check "$f" &#124;&#124; exit 1; done ↵ node scripts/class4-static-check.mjs` · **PASS** | `node tests/pr-smoke.mjs` · **PASS** | `node tests/pr-smoke.mjs` · **PASS** |
| `presets-demo.yml` | Pendiente | Pendiente | Pendiente |
| `project-model-schema.yml` | Pendiente | Pendiente | Pendiente |
| `project06-circular-dish-phase2.yml` | Pendiente | Pendiente | Pendiente |
| `project11-cinematic-product-rail.yml` | Pendiente | Pendiente | Pendiente |
| `remote-resources.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-foundation.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-a.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-b.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-c.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-intelligence.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-release-d.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-release-e.yml` | Pendiente | Pendiente | Pendiente |
| `social-reputation-module.yml` | Pendiente | Pendiente | Pendiente |
| `studio-preview-motion-race.yml` | Pendiente | Pendiente | Pendiente |
| `studio-real-preview.yml` | Pendiente | Pendiente | Pendiente |
| `variante-caja-regalo.yml` | Pendiente | Pendiente | Pendiente |
| `variante-chromatic.yml` | Pendiente | Pendiente | Pendiente |
| `variante-cinta-colgada.yml` | Pendiente | Pendiente | Pendiente |
| `variante-hornada.yml` | Pendiente | Pendiente | Pendiente |
| `variante-pedido-experiencias.yml` | Pendiente | Pendiente | Pendiente |
| `variante-pedido-pizza.yml` | Pendiente | Pendiente | Pendiente |
| `variantes-cabeceras.yml` | Pendiente | Pendiente | Pendiente |
| `whatsapp-contact-module.yml` | Pendiente | Pendiente | Pendiente |

- común: 19 PASS de 19 comandos distintos registrados.

- red: 15 PASS de 28 comandos distintos registrados.

- local: 25 PASS de 28 comandos distintos registrados.

## feature/kebab-class53 · `58e9786a897c`

| Workflow | Común | Red | Recursos locales |
|---|---|---|---|
| `bateria-completa.yml` | Pendiente | Pendiente | Pendiente |
| `class20-modules-studio.yml` | Pendiente | Pendiente | Pendiente |
| `class24-half-orbit.yml` | Pendiente | Pendiente | Pendiente |
| `class25-beverage.yml` | Pendiente | Pendiente | Pendiente |
| `class25-chromatic-ingredient-wipe.yml` | Pendiente | Pendiente | Pendiente |
| `class26-anatomy.yml` | Pendiente | Pendiente | Pendiente |
| `class27-staged-plating.yml` | Pendiente | Pendiente | Pendiente |
| `class28-synced-catalog.yml` | Pendiente | Pendiente | Pendiente |
| `class29-surface-swap.yml` | Pendiente | Pendiente | Pendiente |
| `class30-process-story.yml` | Pendiente | Pendiente | Pendiente |
| `class31-conveyor.yml` | Pendiente | Pendiente | Pendiente |
| `class32-order.yml` | Pendiente | Pendiente | Pendiente |
| `class33-xray.yml` | Pendiente | Pendiente | Pendiente |
| `class34-turntable.yml` | Pendiente | Pendiente | Pendiente |
| `class35-composer.yml` | Pendiente | Pendiente | Pendiente |
| `class36-cellar.yml` | Pendiente | Pendiente | Pendiente |
| `class37-loupe.yml` | Pendiente | Pendiente | Pendiente |
| `class38-menu-wall.yml` | Pendiente | Pendiente | Pendiente |
| `class39-meter.yml` | Pendiente | Pendiente | Pendiente |
| `class4-smoke.yml` | Pendiente | Pendiente | Pendiente |
| `class40-relight.yml` | Pendiente | Pendiente | Pendiente |
| `class41-reservations.yml` | Pendiente | Pendiente | Pendiente |
| `class42-oven-to-box.yml` | Pendiente | Pendiente | Pendiente |
| `class43-immersive-visit.yml` | Pendiente | Pendiente | Pendiente |
| `class44-home-depth.yml` | Pendiente | Pendiente | Pendiente |
| `class45-origin-route.yml` | Pendiente | Pendiente | Pendiente |
| `class46-split-compare.yml` | Pendiente | Pendiente | Pendiente |
| `class47-menu-stack.yml` | Pendiente | Pendiente | Pendiente |
| `class48-uncover.yml` | Pendiente | Pendiente | Pendiente |
| `class49-hero-fill.yml` | Pendiente | Pendiente | Pendiente |
| `class5-orbital.yml` | Pendiente | Pendiente | Pendiente |
| `class50-studio-gallery.yml` | Pendiente | Pendiente | Pendiente |
| `class51-studio-nav-groups.yml` | Pendiente | Pendiente | Pendiente |
| `class52-oven-journey.yml` | Pendiente | Pendiente | Pendiente |
| `class53-doner-journey.yml` | Pendiente | Pendiente | Pendiente |
| `class6-product.yml` | Pendiente | Pendiente | Pendiente |
| `class7-editorial-flow.yml` | Pendiente | Pendiente | Pendiente |
| `class8-menu-orbit.yml` | Pendiente | Pendiente | Pendiente |
| `deep-studio-companions.yml` | Pendiente | Pendiente | Pendiente |
| `hero-cls.yml` | Pendiente | Pendiente | Pendiente |
| `kinetic-product-selector-clean-port.yml` | Pendiente | Pendiente | Pendiente |
| `location-maps-module.yml` | Pendiente | Pendiente | Pendiente |
| `media-picker-biblioteca.yml` | Pendiente | Pendiente | Pendiente |
| `mobile-first-product.yml` | Pendiente | Pendiente | Pendiente |
| `nami-medios.yml` | Pendiente | Pendiente | Pendiente |
| `native-product-engines.yml` | Pendiente | Pendiente | Pendiente |
| `phase-1c-gate.yml` | Pendiente | Pendiente | Pendiente |
| `pr-smoke.yml` | Pendiente | Pendiente | Pendiente |
| `presets-demo.yml` | Pendiente | Pendiente | Pendiente |
| `project-model-schema.yml` | Pendiente | Pendiente | Pendiente |
| `project06-circular-dish-phase2.yml` | Pendiente | Pendiente | Pendiente |
| `project11-cinematic-product-rail.yml` | Pendiente | Pendiente | Pendiente |
| `remote-resources.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-foundation.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-a.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-b.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-c.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-intelligence.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-release-d.yml` | Pendiente | Pendiente | Pendiente |
| `seo-geo-release-e.yml` | Pendiente | Pendiente | Pendiente |
| `social-reputation-module.yml` | Pendiente | Pendiente | Pendiente |
| `studio-preview-motion-race.yml` | Pendiente | Pendiente | Pendiente |
| `studio-real-preview.yml` | Pendiente | Pendiente | Pendiente |
| `variante-caja-regalo.yml` | Pendiente | Pendiente | Pendiente |
| `variante-chromatic.yml` | Pendiente | Pendiente | Pendiente |
| `variante-cinta-colgada.yml` | Pendiente | Pendiente | Pendiente |
| `variante-hornada.yml` | Pendiente | Pendiente | Pendiente |
| `variante-pedido-experiencias.yml` | Pendiente | Pendiente | Pendiente |
| `variante-pedido-pizza.yml` | Pendiente | Pendiente | Pendiente |
| `variantes-cabeceras.yml` | Pendiente | Pendiente | Pendiente |
| `whatsapp-contact-module.yml` | Pendiente | Pendiente | Pendiente |
