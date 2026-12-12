# Class 48 · Destapar (`modules.uncover`)

Motor 4.13 de `docs/ESTADO-MOTORES-Y-PENDIENTES.md`, nacido de la referencia PLEAT (sección 3.4). El plato llega **tapado** (campana, cocotte, taza con tapa, seiro, caja lacada); al tocarlo, o al llegar con el scroll, la tapa sube con vapor y aparece el plato. Después el visitante **coge una pieza** con un utensilio (pinzas, palillos) y ve su ficha y, si hay foto, **cómo es por dentro**. Un contador «Recién destapado · mm:ss» empieza al destapar. Apagado por defecto.

## Observado (referencia PLEAT) frente a deducido (nuestra versión)

| Observado en PLEAT | Nuestra versión |
|---|---|
| Cestas de bambú apiladas; al abrir una, sale vapor y aparecen los dim sum | Pila vertical de recipientes (horizontal en móvil); cada uno se destapa por separado, con vapor dibujado en canvas |
| Unos palillos siguen al cursor y cogen una pieza | Utensilio opcional por marca (pinzas en LÚMINA, palillos en NAMI) que sigue al ratón y va hasta la pieza; con el dedo va directo |
| La pieza se abre y enseña el relleno | Lupa sobre la foto destapada o, si la pieza tiene foto «por dentro», esa foto (presa rosada, gamba en la natilla) |
| Contador de frescura | «Recién destapado · mm:ss», tope 99:59, se reinicia al volver a tapar |
| Contenido de dim sum | **No se copia**: ninguno de nuestros restaurantes tiene dim sum. Se adapta a platos de sus cartas |

## Arquitectura

- `class48-uncover-model.js`: modelo puro (UMD), sin DOM. Normaliza, decide si un plato está completo (tres fotos), textos en dos idiomas, caja de la tapa, punta del utensilio, contador y datos de pedido.
- `class48-uncover-engine.js` (`window.RestaurantUncover`): monta `section#uncover` antes de «Visita». Estados `closed → opening → open → closing`. La tapa es una capa PNG recortada **de la propia foto tapada**, que sube y se desvanece (WAAPI) mientras la foto destapada aparece debajo: las dos fotos no necesitan coincidir píxel a píxel.
- `class48-uncover-studio.js`: panel «Destapar» del Studio: publicar, textos es/en, disparador (toque o scroll), vapor (color, cantidad), contador, utensilio y, por plato, plato de la carta, recipiente, historia, tres medios (subir o Media Library, `project/uncover/<marca>`), caja de la tapa, origen del vapor y piezas (nombre, texto, posición, foto de dentro).
- `styles-v48.css`; carga progresiva desde `class4-runtime-guard.js` sólo si `modules.uncover.enabled===true`. Apagado no se descarga nada (comprobado en la prueba).
- Pedido (Class 32): precio y «Añadir al pedido» del plato de la carta enlazado (`dishId`). Sin Pedido, lo explica y no añade.
- Movimiento reducido: destapar inmediato, sin vapor, nube ni utensilio.

## Datos

```js
modules.uncover = {
  enabled:false, demoMedia:true, trigger:'tap'|'scroll', fresh:true,
  steam:{on:true,color:'#f4efe6',amount:1},
  utensil:{media, tip:{x,y}, width},           // opcional
  eyebrow,title,lead, labels, i18n:{en:{…}},
  dishes:[{ id, dishId, name, vessel, story, en:{…}, accent,
            media:{closed, open, lid}, lid:{x,y,w,h}, steam:{x,y,w},
            pieces:[{id, name, text, x, y, inside, en:{…}}] }]
}
```

## Restaurantes y niveles de servicio

- **LÚMINA** (valores por defecto, apagado): lubina bajo campana de plata, presa ibérica en cocotte de hierro (con foto por dentro) y alcachofa bajo campana de cobre martillado. Pinzas.
- **NAMI** (`presets/NAMI-DESTAPAR.json`, publicado): chawanmushi en taza con tapa (gamba por dentro), lubina en seiro de hinoki y berenjena en caja lacada. Palillos. Pedido en modo **simulado**.
- Niveles: local (sin Pedido: lo explica), simulado (NAMI) y real (los del módulo Pedido).

## Medios

22 imágenes WebP en `assets/uncover/` (548 KB), **DEMO**, generadas con Nano Banana 2 (Higgsfield `nano_banana_flash`); procedencia completa en `assets/uncover/PROVENANCE.json` (job, prompt, URL, sha256 del PNG y del WebP, posproceso). Las seis tapas no son generaciones nuevas: se recortan de la foto tapada (diferencia con la destapada, limitada por la silueta del recipiente). Gasto: **27 créditos** de los 50 aprobados (18 trabajos; dos descartados: una tapa con una marca comercial grabada y una campana de cristal que dejaba ver el plato al levantarla).

## Pruebas

- `tests/class48-uncover-e2e.mjs`: 63 comprobaciones (modelo y medios; LÚMINA en escritorio con Studio, destapar, piezas, utensilio, lupa, foto de dentro, Pedido apagado y encendido, teclado, inglés, scroll, despublicar; movimiento reducido; NAMI a 390 con el preset importado). Capturas en `tests/screenshots/class48-uncover/`.
- `.github/workflows/class48-uncover.yml`: sintaxis, e2e en los dos modos y regresiones (Pedido, Obrador, Rayos X, Project State, Preview real del Studio).
- Vídeo de evidencia (grabación local del navegador, **no** vídeo generado): `node tests/record-uncover-video.mjs` → `tests/video/uncover-desktop.mp4`, `uncover-mobile.mp4`.

## Límites conocidos

- Las fotos tapada y destapada son dos generaciones distintas: el plato bajo la campana no es idéntico al destapado. El fundido lo disimula, pero en una foto real convendría hacer las dos tomas sin mover la cámara.
- La caja de la tapa se ajusta a mano en el Studio (x, y, ancho, alto). No hay herramienta de recorte en el navegador: la tapa recortada se sube como PNG/WebP con transparencia.
