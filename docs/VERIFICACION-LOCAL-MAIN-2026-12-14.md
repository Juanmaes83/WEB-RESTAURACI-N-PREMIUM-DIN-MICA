# Verificación local de main · 14/12/2026

SHA probado: `7c7f7c94afad5db7d0016900c49f9fd1e89efb6b`. Pruebas en serie. Los workflows que comparten un comando y modo reutilizan su resultado dentro de este SHA.

Entorno Codex Cloud. Node 24, Playwright 1.55, GSAP 3.13 y Chromium Headless Shell 156 con CA temporal y proxy. WebKit 26 donde el workflow lo requiere. El modo local usa el import oficial del repositorio. La comprobación de bibliotecas de Playwright no reconoce algunas bibliotecas Debian instaladas en el directorio de trabajo, por lo que se verificó el arranque real. No se despachó Actions ni se accedió a Supabase remoto.

«Pendiente» indica que el ejecutor todavía no registró resultados para ese workflow. Una celda con resultados puede seguir incompleta mientras la serie esté activa.

| Workflow | Común y alcance | Con red | Recursos locales |
|---|---|---|---|
| `bateria-completa` | Despacho remoto prohibido | — | — |
| `class20-modules-studio` | `node scripts/build-module-styles.mjs && git diff --exit-code styles-v20-public.css` · **PASS** | `node tests/class16-location-maps-contract.mjs` · **PASS**<br>`node tests/class17-social-reputation-contract.mjs` · **PASS**<br>`node tests/class18-whatsapp-contact-contract.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** | `node tests/class16-location-maps-contract.mjs` · **PASS**<br>`node tests/class17-social-reputation-contract.mjs` · **PASS**<br>`node tests/class18-whatsapp-contact-contract.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** |
| `class24-half-orbit` | `node --check class24-half-orbit-selector.js ↵ node --check class24-motion-governance.js ↵ node --check tests/class24-half-orbit-selector-e2e.mjs ↵ node --check tests/class24-interaction-governance-e2e.mjs ↵ node --check tests/class24-premium-transition-e2e.mjs ↵ node --check scripts/check-pizza-premium.mjs ↵ node --check scripts/class4-static-check.mjs` · **PASS**<br>`node scripts/class4-static-check.mjs ↵ node scripts/check-pizza-premium.mjs` · **PASS** | `node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **PASS** | `node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **PASS** |
| `class25-beverage` | `node --check class25-beverage-loader.js ↵ node --check class25-beverages-model.js ↵ node --check class25-beverages-review.js ↵ node --check class25-beverages-engine.js ↵ node --check class25-beverages-studio.js ↵ node --check tests/class25-beverage-e2e.mjs ↵ node --check tests/class25-helado-inventory.mjs ↵ node --check tests/capture-scroll-traveler.mjs ↵ grep -q "class25-beverage-loader.js" class24-motion-governance.js ↵ grep -q "RestaurantStudioConfig" class25-beverages-studio.js ↵ grep -q "RestaurantMedia" class25-beverage-loader.js ↵ ! grep -Eqi "from ['\"](react&#124;next&#124;zustand&#124;lenis)" class25-*.js ↵ for f in 1 2 3 4 8 11 12 13 15 17 18; do test -f "assets/half-orbit/dishes-transparent/HELADO $f.jpg"; done` · **PASS** | `node tests/class25-helado-inventory.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS**<br>`node tests/capture-scroll-traveler.mjs` · **PASS** | `node tests/class25-helado-inventory.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS**<br>`node tests/capture-scroll-traveler.mjs` · **PASS** |
| `class25-chromatic-ingredient-wipe` | `node --check class25-chromatic-ingredient-wipe.js ↵ node --check class19-motion-library.js ↵ node --check tests/class25-chromatic-ingredient-wipe-e2e.mjs` · **PASS** | `node tests/class25-chromatic-ingredient-wipe-e2e.mjs` · **FAIL (1)**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **PASS** | `node tests/class25-chromatic-ingredient-wipe-e2e.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class24-interaction-governance-e2e.mjs` · **PASS**<br>`node tests/class24-premium-transition-e2e.mjs` · **PASS** |
| `class26-anatomy` | `node --check class26-anatomy-loader.js ↵ node --check class26-anatomy-model.js ↵ node --check class26-anatomy-review.js ↵ node --check class26-anatomy-engine.js ↵ node --check class26-anatomy-studio.js ↵ node --check class4-runtime-guard.js ↵ node --check scripts/ingest-anatomy-layers.mjs ↵ node --check scripts/anatomy-prompt-kit.mjs ↵ node --check tests/class26-anatomy-e2e.mjs ↵ node --check tests/class26-anatomy-registration.mjs ↵ # Clean-port: la capacidad entra por la cadena aditiva garantizada, no por index.html. ↵ grep -q "class26-anatomy-loader.js" class4-runtime-guard.js ↵ ! grep -q "class26-anatomy-loader.js" index.html ↵ # Un solo Studio + Project State + Media Library compartidos. ↵ grep -q "RestaurantStudioConfig" class26-anatomy-studio.js ↵ grep -q "RestaurantMediaPicker" class26-anatomy-studio.js ↵ grep -q "RestaurantMedia" class26-anatomy-loader.js ↵ ! grep -Eqi "from ['\"](react&#124;next&#124;zustand&#124;lenis&#124;three)" class26-*.js ↵ ! grep -Eq "localStorage\.(getItem&#124;setItem&#124;removeItem&#124;clear)&#124;window\.localStorage" class26-*.js ↵ ! grep -Eq "indexedDB\.open&#124;caches\.open" class26-*.js ↵ ! grep -q "URL.createObjectURL" class26-*.js ↵ # Anatomy es Section Experience. Motion Library debe seguir sin Anatomy. ↵ ! grep -qi "anatom" class19-motion-library.js ↵ # El ingestor nunca toca los masters. ↵ ! grep -Eq "fs.(unlink&#124;rm&#124;rmdir&#124;writeFileSync)\(.*source" scripts/ingest-anatomy-layers.mjs` · **PASS**<br>`cp assets/anatomy/layers-manifest.json ./manifest-before.json ↵ node scripts/ingest-anatomy-layers.mjs ↵ node -e " ↵   const a=require('./manifest-before.json'), b=require('./assets/anatomy/layers-manifest.json'); ↵   const strip=m=>JSON.stringify(m.dishes.map(d=>({id:d.id,verdict:d.verdict,layers:d.layers.map(l=>({id:l.id,content:l.content,layout:l.layout}))}))); ↵   if(strip(a)!==strip(b)){console.error('el ingestor no es reproducible'); process.exit(1)} ↵   console.log('ingest reproducible'); ↵ " ↵ rm -f ./manifest-before.json ↵ git diff --quiet -- assets/anatomy/runtime &#124;&#124; { ↵   echo 'el ingestor produce assets de runtime distintos sobre los mismos masters' ↵   git diff --stat -- assets/anatomy/runtime ↵   exit 1; }` · **PASS** | `node tests/class26-anatomy-registration.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS** | `node tests/class26-anatomy-registration.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class24-half-orbit-selector-e2e.mjs` · **PASS**<br>`node tests/class25-beverage-e2e.mjs` · **PASS** |
| `class27-staged-plating` | `for f in class27-staged-plating-model.js class27-staged-plating-engine.js class27-staged-plating-studio.js class4-runtime-guard.js class4-config.js tests/class27-staged-plating-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-STAGED-PLATING.json','utf8'))"` · **PASS** | `node tests/class27-staged-plating-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** | `node tests/class27-staged-plating-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class28-synced-catalog` | `for f in class28-synced-catalog-model.js class28-synced-catalog-engine.js class28-synced-catalog-studio.js class4-runtime-guard.js tests/class28-synced-catalog-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-SYNCED-CATALOG.json','utf8'))"` · **PASS** | `node tests/class28-synced-catalog-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** | `node tests/class28-synced-catalog-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class29-surface-swap` | `for f in class29-surface-swap-model.js class29-surface-swap-engine.js class29-surface-swap-studio.js class4-runtime-guard.js class4-config.js tests/class29-surface-swap-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-SURFACE-SWAP.json','utf8'))"` · **PASS** | `node tests/class29-surface-swap-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** | `node tests/class29-surface-swap-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class30-process-story` | `for f in class30-process-story-model.js class30-process-story-engine.js class30-process-story-studio.js class4-runtime-guard.js class4-config.js tests/class30-process-story-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-PROCESS-STORY.json','utf8'))"` · **PASS** | `node tests/class30-process-story-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** | `node tests/class30-process-story-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class31-conveyor` | `for f in class31-conveyor-model.js class31-conveyor-engine.js class31-conveyor-studio.js class4-runtime-guard.js class4-config.js tests/class31-conveyor-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-CONVEYOR.json','utf8'))"` · **PASS** | `node tests/class31-conveyor-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** | `node tests/class31-conveyor-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class26-anatomy-e2e.mjs` · **PASS**<br>`node tests/class14-scroll-traveler-e2e.mjs` · **PASS** |
| `class32-order` | `for f in class32-order-model.js class32-order-engine.js class32-order-studio.js class4-runtime-guard.js class4-config.js tests/class32-order-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-ORDER.json','utf8'))"` · **PASS** | `node tests/class32-order-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** | `node tests/class32-order-e2e.mjs` · **PASS**<br>`node tests/project-model.mjs` · **PASS**<br>`node tests/class21-unified-product-detail-e2e.mjs` · **PASS**<br>`node tests/studio-real-preview-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** |
| `class33-xray` | `for f in class33-xray-model.js class33-xray-engine.js class33-xray-studio.js class4-runtime-guard.js class4-config.js tests/class33-xray-e2e.mjs; do node --check "$f"; done ↵ node -e "JSON.parse(require('fs').readFileSync('presets/MAREA-XRAY.json','utf8'))"` · **PASS** | — | — |
| `class34-turntable` | Pendiente | Pendiente | Pendiente |
| `class35-composer` | Pendiente | Pendiente | Pendiente |
| `class36-cellar` | Pendiente | Pendiente | Pendiente |
| `class37-loupe` | Pendiente | Pendiente | Pendiente |
| `class38-menu-wall` | Pendiente | Pendiente | Pendiente |
| `class39-meter` | Pendiente | Pendiente | Pendiente |
| `class4-smoke` | Pendiente | Pendiente | Pendiente |
| `class40-relight` | Pendiente | Pendiente | Pendiente |
| `class41-reservations` | Pendiente | Pendiente | Pendiente |
| `class42-oven-to-box` | Pendiente | Pendiente | Pendiente |
| `class43-immersive-visit` | Pendiente | Pendiente | Pendiente |
| `class44-home-depth` | Pendiente | Pendiente | Pendiente |
| `class45-origin-route` | Pendiente | Pendiente | Pendiente |
| `class46-split-compare` | Pendiente | Pendiente | Pendiente |
| `class47-menu-stack` | Pendiente | Pendiente | Pendiente |
| `class48-uncover` | Pendiente | Pendiente | Pendiente |
| `class49-hero-fill` | Pendiente | Pendiente | Pendiente |
| `class5-orbital` | Pendiente | Pendiente | Pendiente |
| `class50-studio-gallery` | Pendiente | Pendiente | Pendiente |
| `class51-studio-nav-groups` | Pendiente | Pendiente | Pendiente |
| `class52-oven-journey` | Pendiente | Pendiente | Pendiente |
| `class53-doner-journey` | Pendiente | Pendiente | Pendiente |
| `class6-product` | Pendiente | Pendiente | Pendiente |
| `class7-editorial-flow` | Pendiente | Pendiente | Pendiente |
| `class8-menu-orbit` | Pendiente | Pendiente | Pendiente |
| `deep-studio-companions` | Pendiente | Pendiente | Pendiente |
| `hero-cls` | Pendiente | Pendiente | Pendiente |
| `kinetic-product-selector-clean-port` | Pendiente | Pendiente | Pendiente |
| `location-maps-module` | Pendiente | Pendiente | Pendiente |
| `media-picker-biblioteca` | Pendiente | Pendiente | Pendiente |
| `mobile-first-product` | Pendiente | Pendiente | Pendiente |
| `nami-medios` | Pendiente | Pendiente | Pendiente |
| `native-product-engines` | Pendiente | Pendiente | Pendiente |
| `phase-1c-gate` | Pendiente | Pendiente | Pendiente |
| `pr-smoke` | `for f in *.js; do node --check "$f" &#124;&#124; exit 1; done ↵ node scripts/class4-static-check.mjs` · **PASS** | `node tests/pr-smoke.mjs` · **PASS** | `node tests/pr-smoke.mjs` · **PASS** |
| `presets-demo` | Pendiente | Pendiente | Pendiente |
| `project-model-schema` | Pendiente | Pendiente | Pendiente |
| `project06-circular-dish-phase2` | Pendiente | Pendiente | Pendiente |
| `project11-cinematic-product-rail` | Pendiente | Pendiente | Pendiente |
| `remote-resources` | Pendiente | Pendiente | Pendiente |
| `seo-geo-foundation` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-a` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-b` | Pendiente | Pendiente | Pendiente |
| `seo-geo-hardening-c` | Pendiente | Pendiente | Pendiente |
| `seo-geo-intelligence` | Pendiente | Pendiente | Pendiente |
| `seo-geo-release-d` | Pendiente | Pendiente | Pendiente |
| `seo-geo-release-e` | Pendiente | Pendiente | Pendiente |
| `social-reputation-module` | Pendiente | Pendiente | Pendiente |
| `studio-preview-motion-race` | Pendiente | Pendiente | Pendiente |
| `studio-real-preview` | Pendiente | Pendiente | Pendiente |
| `variante-caja-regalo` | Pendiente | Pendiente | Pendiente |
| `variante-chromatic` | Pendiente | Pendiente | Pendiente |
| `variante-cinta-colgada` | Pendiente | Pendiente | Pendiente |
| `variante-hornada` | Pendiente | Pendiente | Pendiente |
| `variante-pedido-experiencias` | Pendiente | Pendiente | Pendiente |
| `variante-pedido-pizza` | Pendiente | Pendiente | Pendiente |
| `variantes-cabeceras` | Pendiente | Pendiente | Pendiente |
| `whatsapp-contact-module` | Pendiente | Pendiente | Pendiente |
| `platform-preview (adicional)` | Pendiente | Pendiente | Pendiente |

## Resultados registrados

- común: 15 PASS, 0 FAIL.
- red: 24 PASS, 1 FAIL.
- local: 25 PASS, 0 FAIL.

## Fallos registrados

- `class25-chromatic-ingredient-wipe` · red · `node tests/class25-chromatic-ingredient-wipe-e2e.mjs` · salida 1.

Class 25 falló sólo con red en la medida del tamaño del barrido cerca de la mitad. La prueba tomaba muestras a intervalos fijos de 30 ms desde Playwright. El muestreo por fotograma corrigió el fallo sin cambiar los umbrales. El barrido pasó 40/40 en ambos modos en 0107697. Las regresiones de Motion Library, Half Orbit, gobernanza, transición y humo también pasaron. [PR #172 y tabla](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/172).

La comprobación adicional de Variante cromática en #172 detectó 27/28 con recursos locales en Verter. La única repetición pasó 28/28. Una contraprueba controlada con el motor de main confirmó que un primer fotograma tardío dejaba la fase en `set` sin pintar `pour`. Se valida el arreglo por separado en `fix/verter-primer-fotograma`.

Producción en 7c7f7c9: Vercel confirmó el despliegue. Portada HTTP 200 y /api/restaurant-preview-config HTTP 404.

La batería manual de GitHub es un orquestador remoto. Su cobertura local corresponde a los workflows de la tabla.
