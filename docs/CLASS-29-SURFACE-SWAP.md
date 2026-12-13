# CLASS 29 — Cambio de superficie

Estado: **experimento en rama** (`feature/cambio-superficie`, PR en borrador). No está en
`main` ni en Producción. Apagado por defecto (`modules.surfaceSwap.enabled:false`).

## 1. La referencia, desmontada

`Grabación 2026-12-09 212226.mp4` (archivo `archive/referencias-video-2026-12-09`), 12,4 s,
2086×1036. Un envase cilíndrico de helado, centrado y quieto.

| | Observado | Inferido → cómo se reconstruye |
|---|---|---|
| Objeto | No se mueve ni cambia de forma en toda la grabación | Un único render del envase, fijo |
| Etiqueta | Gira alrededor del cilindro; la insignia se **comprime** al llegar al borde | Textura plana enrollada en un cilindro: cada columna ve un ángulo distinto |
| Cambio de sabor | El acabado nuevo entra con una **costura vertical** entre colores (~0:07,6–0:08,8) | La costura es un ángulo θ fijo que barre la cara visible: a un lado la etiqueta vieja, al otro la nueva |
| Fondo, título, ingredientes | Cambian de color y de texto con el sabor | Se mezclan con la costura; el nombre cambia cuando la costura cruza el centro |

## 2. Frente a Class 25 (Chromatic Ingredient Wipe)

Class 25 hace pasar un ingrediente gigante por delante del héroe y cambia el producto
**detrás** de él: se intercambian dos fotos y el ingrediente esconde la costura.

Aquí no se tapa nada; el cambio sucede **en la superficie** del objeto. ¿Basta una
máscara registrada sobre un objeto fijo? Sí, y esa es la variante que se propone:

- el objeto es una máscara fija: silueta, tapa, base y luz salen de un único render;
- la novedad es la **geometría**: cada píxel de la banda sabe qué ángulo y qué altura
  del cilindro está viendo. Con eso, girar y coser son sólo muestreo.

Class 25 sigue siendo el motor para «cambio de mundo»; este motor sirve para «el mismo
envase, otra etiqueta». No comparten código: el de Class 25 no tiene ni objeto fijo ni
geometría.

## 3. Arquitectura

```
render-object.py (Blender, una vez)    build-assets.py (PIL)
  objects/tub.webp + tub.json            etiquetas PLANAS: una vuelta completa,
  objects/tin.webp + tin.json            frente en u=0,5
  (cámara ORTOGRÁFICA: proyección exacta)
            │
            ▼
modules.surfaceSwap = {enabled, eyebrow, title,
  object:{image, geometry:{width,height,pxPerUnit,elevationDeg,center,centerHeight,radius,band}},
  items:[{id,name,note,bg,ink,label}], motion:{turns, seam}}
            │
            ▼
class29-surface-swap-model.js   PURO: progreso → {giro, costura θ, activo}; surfaceAt(X,Y) → (θ,v)
class29-surface-swap-engine.js  <canvas>: tablas precalculadas por píxel de banda (θ, v, luz difusa,
                                brillo); en cada frame sólo muestrea. 3,3 ms/frame a 880×960
class29-surface-swap-studio.js  pestaña «Superficie»
```

- **Luz:** `color = texel · difusa + brillo`. La difusa y el brillo salen del render
  (luminancia de la banda en blanco, con el percentil 90 como «blanco de papel»), así
  que la etiqueta subida hereda la luz del objeto sin volver a Blender.
- **La etiqueta se sube plana** desde el Studio (Media Library). Proporción recomendada:
  la de `labelAspect` del objeto (tarrina 6,16:1 · lata 9,38:1); otra proporción se estira.
- **Dónde viven los datos:** en `modules.surfaceSwap`. Fuera de `modules`, el Project
  State descarta las claves que no conoce al guardar. Se comprobó: con `surfaceSwap` en
  la raíz, la recarga lo perdía. LÚMINA trae su contenido en
  `RestaurantDefaults.modules.surfaceSwap` (`class4-config.js`).
- **Carga progresiva:** OFF no descarga nada; ON carga modelo, motor y `styles-v29.css`.

### Controles del Studio

| Decisión | Control | Medido en el gate |
|---|---|---|
| Publicar | casilla | OFF no descarga motor ni CSS |
| Objeto | Tarrina / Lata (render + geometría) | la banda pasa a `[0.13, 0.80]` |
| Vueltas por cambio | 0 – 2 (0 = sólo costura) | a 0, giro 0 con la costura a mitad |
| Costura visible | casilla (canto del papel) | — |
| Por producto | nombre, texto, fondo, color de texto, **etiqueta plana** (subir / Media Library), quitar, añadir | etiqueta subida enrollada y con la luz del objeto |

### Dos restaurantes

| | LÚMINA (defaults) | MAREA (`presets/MAREA-SURFACE-SWAP.json`) |
|---|---|---|
| Objeto | tarrina de helado | lata de conserva (bordes metálicos) |
| Productos | avellana · limón y albahaca · cacao 70 % | sardinas · mejillones · bonito |
| Giro | 1 vuelta por cambio | ½ vuelta |

## 4. Verificación

```bash
node tests/class29-surface-swap-e2e.mjs      # 53/53 CLASS29_SURFACE_SWAP_PASS
node tests/record-surface-swap-video.mjs     # tests/video/surface-swap-{desktop,mobile,marea-desktop}.mp4
# regenerar medios:
blender -b -P scripts/surface-swap/render-object.py -- tub <dir>   (y tin)
python -I scripts/surface-swap/build-assets.py <dir>
```

La prueba de geometría no compara capturas a ojo:

- para un punto (θ, v) del cilindro, calcula con la cámara el píxel donde cae y el texel
  de la etiqueta plana que le corresponde;
- ajusta `píxel = texel·f + s` por mínimos cuadrados;
- la etiqueta correcta deja un residuo de **0,07–0,27 niveles** y las otras de
  **6,7–14**; el umbral está en 2.

Así se comprueba en reposo, girando, a ambos lados de la costura (a tres alturas: es
vertical), a la llegada, con una etiqueta subida y en la lata de MAREA.

Lo demás:

- silueta, tapa y base son idénticas píxel a píxel en todo el recorrido;
- ida y vuelta da los mismos píxeles;
- giro y costura son monótonos y continuos;
- reduced-motion: producto a producto, sin tránsito;
- doce cambios seguidos dejan una sola sección;
- con un solo producto la sección no se monta;
- Studio → página → Preview real → recarga; MAREA importada sin rastro de LÚMINA, y
  LÚMINA reimportada intacta;
- scroll nativo y cero errores de JS.

### Local, simulado, real

| | |
|---|---|
| Guardado local | IndexedDB `restaurant-class4` + Media Library; probado con recarga |
| Backend simulado | ninguno en esta rama |
| Servicios reales | sin despliegue (Vercel) ni Supabase |

### Regresiones

| Suite | Resultado |
|---|---|
| project-model · studio-real-preview · class19 41/41 · class25 chromatic 40/40 | PASS |
| class26 | Pasa en 4 de 5 ejecuciones en la rama; falló 1 vez. En `main`: 0 fallos en 4 |
| class20 | Ver abajo |

**class26.** La comprobación que falla es «desmontar devuelve al reposo explotado»: espera
1,5 s fijos a una animación, admite 6 px y se pasa por 1. Es sensible a la carga de CPU.
No hay datos suficientes para atribuirla a la rama ni para descartarlo.

**class20.** En `main` fallaba en la comprobación 1, porque `snapshot().modules` no
existía. Con `RestaurantDefaults.modules` definido, ya pasa las tres primeras y se queda
esperando la pestaña «Módulos». Ocurre igual con `modules={}` sin `surfaceSwap`, así que
no lo causa esta clave: el test estaba roto más allá de la comprobación 1 y no se veía.

## 5. Pendiente

- Etiquetas y envase con fotografía real (aquí son render + etiquetas dibujadas, propias).
- Envases no cilíndricos (cono, tarro con hombro): el modelo asume un cilindro recto.
- Preview desplegado.
