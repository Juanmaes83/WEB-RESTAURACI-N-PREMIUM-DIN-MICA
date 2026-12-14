# Verificación local de main · 14/12/2026

SHA probado: `7c7f7c94afad5db7d0016900c49f9fd1e89efb6b`. Pruebas en serie. Los workflows que comparten un comando y modo reutilizan su resultado dentro de este SHA.

Entorno Codex Cloud. Node 24, Playwright 1.55, GSAP 3.13 y Chromium Headless Shell 156 con CA temporal y proxy. WebKit 26 donde el workflow lo requiere. El modo local usa el import oficial del repositorio. La comprobación de bibliotecas de Playwright no reconoce algunas bibliotecas Debian instaladas en el directorio de trabajo, por lo que se verificó el arranque real. No se despachó Actions ni se accedió a Supabase remoto.

«Pendiente» indica que el ejecutor todavía no registró resultados para ese workflow. Una celda con resultados puede seguir incompleta mientras la serie esté activa.

| Workflow | Común y alcance | Con red | Recursos locales |
|---|---|---|---|
| `bateria-completa` | Despacho remoto prohibido | — | — |
| `class20-modules-studio` | `node scripts/build-module-styles.mjs && git diff --exit-code styles-v20-public.css` · **PASS** | `node tests/class16-location-maps-contract.mjs` · **PASS**<br>`node tests/class17-social-reputation-contract.mjs` · **PASS**<br>`node tests/class18-whatsapp-contact-contract.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS**<br>`node tests/class20-modules-studio-integration-e2e.mjs` · **PASS** | `node tests/class16-location-maps-contract.mjs` · **PASS**<br>`node tests/class17-social-reputation-contract.mjs` · **PASS**<br>`node tests/class18-whatsapp-contact-contract.mjs` · **PASS**<br>`node tests/class19-motion-library-e2e.mjs` · **PASS** |
| `class24-half-orbit` | Pendiente | Pendiente | Pendiente |
| `class25-beverage` | Pendiente | Pendiente | Pendiente |
| `class25-chromatic-ingredient-wipe` | Pendiente | Pendiente | Pendiente |
| `class26-anatomy` | Pendiente | Pendiente | Pendiente |
| `class27-staged-plating` | Pendiente | Pendiente | Pendiente |
| `class28-synced-catalog` | Pendiente | Pendiente | Pendiente |
| `class29-surface-swap` | Pendiente | Pendiente | Pendiente |
| `class30-process-story` | Pendiente | Pendiente | Pendiente |
| `class31-conveyor` | Pendiente | Pendiente | Pendiente |
| `class32-order` | Pendiente | Pendiente | Pendiente |
| `class33-xray` | Pendiente | Pendiente | Pendiente |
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

- común: 2 PASS, 0 FAIL.
- red: 6 PASS, 0 FAIL.
- local: 5 PASS, 0 FAIL.

La batería manual de GitHub es un orquestador remoto. Su cobertura local corresponde a los workflows de la tabla.
