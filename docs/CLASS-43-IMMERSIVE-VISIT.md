# Class 43 · Visita inmersiva por zonas (`modules.immersiveVisit`)

Piloto de la pieza 4.12 del documento de estado (encargo en la sección 9). Rama `feature/visita-inmersiva`, sobre `feature/muro-carta` (PR #78), que ya trae el soporte de recursos locales (#77) y el preset completo de MAREA.

**Las imágenes son de DEMOSTRACIÓN** (Nano Banana 2.1, `nano_banana_2_1` en Higgsfield). No son fotos de ningún local: el aviso «Imágenes de demostración» sale en la página y en el Studio. La validación visual de un restaurante concreto necesita sus propias fotos (ficha de la sección 6.2 del estado).

## Qué hace

Es una sección opcional, justo antes de «Visita».

1. **Portada ligera.** Muestra la foto de la primera zona y el botón «Explorar el restaurante». Sólo se descarga esa foto, y sólo cuando la sección se acerca a la pantalla (a unos 700 px).
2. **Una escena por zona.** Las zonas son fachada, entrada, barra, cocina, sala, reservado, terraza, jardín y otra. El restaurante decide cuáles usa y en qué orden.
   - **Escena fija** (sólo foto): un leve desplazamiento con el puntero y un avance suave con el scroll de la página.
   - **Escena en capas**: un paquete de 2 a 4 planos registrados a la foto (fondo, intermedio, sujeto y primer plano, cada uno con su profundidad). Con el puntero, los planos cercanos se desplazan más que los lejanos. El scroll acerca la escena a su punto de interés.
3. **Paso por el portal.** Si una zona declara un hueco (la puerta de la fachada, la puerta de la cocina al fondo de la barra), «Siguiente» acerca la escena a ese hueco. La zona siguiente aparece a través de él, con una máscara que se abre (`clip-path`). Sin portal, el cambio es un fundido.
4. **Controles siempre a mano:**
   - índice de zonas, con la actual marcada (`aria-current`);
   - anterior y siguiente, con contador;
   - el botón de la escena (siguiente zona, reservar, ir a una sección o abrir un enlace) y un enlace secundario, como «Cómo llegar»;
   - **Reservar**;
   - Salir.
5. **Recorrido guiado o libre.** En el guiado se empieza por la zona inicial. En el libre, el foco va al índice para elegir la zona.
6. **Teclado:**
   - ← y → cambian de zona; Inicio y Fin van a la primera y a la última;
   - Escape sale y devuelve el foco a «Explorar»;
   - en el índice, las flechas mueven el foco entre zonas sin cambiar de escena.
7. **Móvil.** La escena es vertical (4:5) y la tarjeta y los controles van debajo. Tras tocar «Siguiente», la escena nueva se trae a la vista si había quedado por encima del borde.
8. **Movimiento reducido.** Los cambios de zona son inmediatos, sin animaciones, y las capas no se mueven.
9. **Una capa que no carga** deja la escena en su foto original, sin huecos.
10. **Zonas sin foto ni capas** (la cocina de LÚMINA en este piloto) no entran en el recorrido, ni en el índice ni en «Zona inicial».
11. **Apagado.** No hay sección, ni motor, ni estilos, ni fotos: el cargador no pide los archivos.

**Reservar.** Si el módulo Reservas (Class 41) está en la página, lo atiende él: escucha `.reserve-open` en fase de captura. Si no, hace lo mismo que el «Reservar» de la web: abre el enlace de reserva configurado (`visit.bookingUrl`) o el diálogo de reserva. Hacía falta esta parte porque la web sólo enlaza los botones `.reserve-open` que existen al arrancar.

## Observado frente a inferido

| | |
|---|---|
| **Observado** (referencia Santorini, grabación de 31,87 s, sección 9) | Hacia 0:04 las contraventanas cambian la escena. Entre 0:08 y 0:12, el giro deja ver los planos y un texto intermedio. Entre 0:14 y 0:22 aparecen la terraza y la mesa. Los planos se ven separados durante el movimiento. |
| **Inferido** (el shader, el relleno y el rendimiento del original sólo constan en la descripción del autor) | Planos registrados a la foto, con desplazamiento por profundidad y una máscara de paso entre escenas. Aquí se hace con transformaciones DOM (`translate3d` y `scale`) y `clip-path`, sin WebGL. Así no hay variante «WebGL indisponible»: la escena se ve siempre. |

## Reutilización

- **Registro de Anchor Scenes (Class 9)**: el mismo principio de registro. Las capas comparten encuadre: `object-fit: cover` con el mismo `object-position`, que es el punto de interés de la zona. En reposo componen la foto original.
- **Separación de planos de Depth Carousel (Class 8)**: profundidad por plano y sobreescalado para que no asomen bordes.
- Patrón de módulo de las Class 38 a 42:
  - modelo puro (UMD), motor y panel del Studio;
  - `refresh` con firma y `passToken`;
  - `IntersectionObserver` a 700 px;
  - carga progresiva en `class4-runtime-guard.js`;
  - medios por `RestaurantMedia.url(ref)`.
- **Studio**: `RestaurantStudioConfig.set`, Media Library compartida (`project/immersive-visit/<marca>/…`), `RestaurantMediaPicker` y `RestaurantStudioShell.close()`.
- **Reserva**: `.reserve-open` y Reservas (Class 41).
- **Lo nuevo**: el paso por el portal (WAAPI y `clip-path`), el índice de zonas, el contrato de escena y el modelo de movimiento por profundidad (`layerMotion`).

## Datos (`modules.immersiveVisit`)

```js
{
  enabled:false,              // apagado por defecto
  demoMedia:true,             // aviso «Imágenes de demostración»
  mode:'guided',              // 'guided' | 'free'
  start:'fachada',            // id de la zona inicial (si no existe, la primera)
  intensity:.6,               // fuerza del movimiento 0–1
  eyebrow,title,lead,labels,  // textos (por defecto, los del modelo)
  scenes:[{
    id:'fachada',             // estable
    zone:'fachada',           // fachada|entrada|barra|cocina|sala|privado|terraza|jardin|otra
    name,kicker,text,
    photo:{src}|{ref},        // la foto original
    layers:[{role:'fondo'|'medio'|'sujeto'|'primer',media:{src}|{ref},depth:0–1}],
    useLayers:true,           // el paquete manda cuando tiene 2 planos o más
    focus:{x,y},              // punto de interés (fracciones de la foto)
    intensity:null,           // propia de la zona (vacío = la general)
    portal:{x,y,w,h},         // hueco de paso a la zona siguiente (fracciones)
    cta:{action:'next'|'reserve'|'section'|'url'|'none',label,href},
    link:{label,href},        // enlace secundario
    enabled:true
  }]
}
```

- Como mucho 12 zonas y 4 capas por zona.
- Los ids repetidos se renombran.
- Los enlaces se sanean: sólo `https://`, `#id`, `/ruta`, `mailto:` o `tel:`.
- **LÚMINA** (`class4-config.js`): fachada (foto con portal) → sala (foto) → terraza (3 capas). La cocina está declarada sin foto, así que se omite.
- **MAREA** (`presets/MAREA-MENU-WALL.json`): otro recorrido. Es libre, con fotos fijas: barra (portal a la cocina por la puerta del fondo) → la brasa → la terraza del puerto. Tiene sus propios textos y su propia reserva.

## Studio («Visita 2.5D»)

**Ajustes generales:**
- publicar;
- antetítulo, titular y entradilla;
- recorrido guiado o libre;
- zona inicial (sólo las zonas del recorrido);
- fuerza del movimiento;
- aviso de demostración.

**Por zona:**
- zona, nombre, antetítulo y texto;
- punto de interés y fuerza propia;
- botón: acción, texto y destino;
- enlace secundario;
- foto original: subir o elegir en la Media Library;
- herramientas: «Ver en la visita ↗», «En el recorrido», ↑ / ↓ y Quitar;
- «Añadir zona».

**Avanzado, por zona:**
- usar el paquete de capas;
- las cuatro capas, cada una con su profundidad;
- el portal (centro y tamaño).

Cada tarjeta dice si la zona va en capas, con foto fija o «sin foto: no se muestra». Las fotos de demostración llevan «DEMO». Al volver a pintar el panel (subir una foto, cambiar un campo), las tarjetas abiertas siguen abiertas.

## Medios (DEMO)

Detalle completo (prompt, modelo, job, semilla, URL, sha256 y créditos) en `assets/immersive-visit/PROVENANCE.json`.

| Archivo | Marca | Origen | Peso |
|---|---|---|---|
| `fachada.webp` | LÚMINA | Nano Banana 2.1, semilla 4301 | 208 KB |
| `sala.webp` | LÚMINA | semilla 4302 | 184 KB |
| `terraza.webp` | LÚMINA | semilla 4303 (foto de respaldo) | 104 KB |
| `terraza-fondo.webp` | LÚMINA | edición de la terraza: sólo cielo y mar (semilla 4311) | 51 KB |
| `terraza-medio.webp` | LÚMINA | edición de la terraza: cielo y mar en croma, mesa quitada (semilla 4312); croma recortado en local | 133 KB |
| `terraza-mesa.webp` | LÚMINA | **recorte local** de la foto original (mate construido a mano) | 59 KB |
| `marea-barra.webp` | MAREA | semilla 4321 | 252 KB |
| `marea-cocina.webp` | MAREA | semilla 4322 | 173 KB |
| `marea-terraza.webp` | MAREA | semilla 4323 | 198 KB |

- Todo en 1920×1072. Las originales se generaron en 16:9 a 2k (2752×1536).
- La edición «sólo la mesa» (semilla 4313) salió **inutilizable**: conservó el cielo y otras mesas y quedó desplazada. Se descartó y la mesa se recortó de la foto original.
- **Créditos:** 18 en total. LÚMINA, 12: 3 escenas más 3 ediciones de capa, una descartada. MAREA, 6.

## Verificación

Prueba: `tests/class43-immersive-visit-e2e.mjs`, 54 controles.

| Modo | Resultado |
|---|---|
| Con red | **54/54** |
| Recursos locales | **54/54** |

Qué comprueba:
- **Modelo**: recorrido, capas, ids, enlaces, portal y paralaje.
- **Apagado**: ni archivos ni fotos.
- **Escritorio**:
  - posición de la sección;
  - carga por fases: nada lejos, sólo la portada al acercarse, y al entrar la zona actual más la siguiente;
  - tarjeta e índice;
  - el leve movimiento de la foto fija;
  - **el portal** (la sala aparece recortada al hueco de la puerta);
  - terraza en capas: el primer plano se mueve más que el intermedio y éste más que el fondo, y ningún plano deja ver el borde;
  - anterior y siguiente, teclado, Escape;
  - «Reservar» y «Reservar en la terraza» abren la reserva;
  - sin desbordes.
- **Capa rota** → foto original.
- **Móvil**: escena 4:5 con la tarjeta debajo, la escena nueva a la vista tras «Siguiente», botones de al menos 40 px.
- **Movimiento reducido**: sin animaciones ni desplazamientos.
- **Reposo frente a la foto original** (terraza): diferencia media 3,7/255 y 0,7 % de píxeles muy distintos. La diferencia es la silla de detrás de la mesa, que no está en ninguna capa (ver Límites).
- **Peso y fluidez** (`report.json` → `metrics`; Chromium sin GPU en el contenedor):

  | | Escena fija (fachada) | Escena en capas (terraza) |
  |---|---|---|
  | Peso | 208 KB | 243 KB (3 capas; la foto de respaldo, 104 KB, no se descarga) |
  | Fotograma, mediana | 16,7 ms | 16,7 ms |
  | Fotograma, p95 | 16,7 ms | 33,4 ms |
  | Fotogramas de más de 50 ms | 0 | 2 |

  Hay que repetir la medida en un móvil real.
- **Studio**:
  - pestaña única y etiquetas de cada zona;
  - publicar, titular y nombre de zona;
  - foto subida a la Media Library;
  - «Zona inicial» sin la cocina;
  - «Ver en la visita» abre esa zona con la foto subida;
  - **Preview real** (iframe hijo);
  - recarga tras «Guardado»;
  - **MAREA**: su recorrido libre, el foco en el índice, la barra → la cocina por la puerta y nada de LÚMINA;
  - al cambiar de marca con la visita abierta, vuelve a la portada;
  - LÚMINA reimportada intacta;
  - sin errores de JS.

**Vídeo**: `tests/video/immersive-visit-desktop.mp4` (20,8 s) y `immersive-visit-mobile.mp4` (11,5 s), generados con `tests/record-immersive-visit-video.mjs`.

```bash
node tests/class43-immersive-visit-e2e.mjs
```

```bash
node --import ./tests/support/local-resources.mjs tests/class43-immersive-visit-e2e.mjs
```

```bash
node tests/record-immersive-visit-video.mjs
```

**Cómo probarlo en la Preview:**
1. Abre Studio → «Visita 2.5D» → «Publicar».
2. Baja hasta la sección antes de «Visita» y pulsa «Explorar el restaurante».
3. «Entrar» cruza la puerta; el índice salta a la terraza, que se mueve en capas con el puntero.
4. Para MAREA, importa `presets/MAREA-MENU-WALL.json`.

## Límites y pendiente

- **Medios de demostración.** Falta validar con las fotos reales de un local: la ficha de medios va en la sección 6.2.
- **Silla de la terraza.** La silla que hay detrás de la mesa no está en ninguna capa. En reposo apenas se nota; con mucho paralaje puede verse el hueco. Con fotos reales, el paquete de capas debería prepararse con su relleno, como pide la sección 9.
- **Modelo.** Regla del documento de estado (sección 6.2, 11/12/2026): Nano Banana o Nano Banana 2 para nuevas generaciones; Nano Banana 2.1 es la actualización de la familia 2 y se usa con su nombre e ID exactos. Todas las imágenes de esta clase son `nano_banana_2_1` y así constan en `PROVENANCE.json`.
- **Ampliación** (sección 9): falta la escena de la cocina de LÚMINA con sus medios, las variantes de día y noche, un clip corto por zona, el enlace a Bodega o Bebidas y el audio opcional iniciado por el visitante. El contrato ya admite la cocina, los enlaces a secciones y las acciones; día y noche y el vídeo todavía no.
- **Three.js.** No se ha comparado: con tres planos, las transformaciones DOM bastan. Si una escena necesita oclusión real o perspectiva de varias capas, se evaluará.
