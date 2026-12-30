# EX02 · El oráculo gastronómico

30/12/2026 · Laboratorio independiente. Depende de [EX01 #457](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/457) en 501c12ae. No montar antes de integrar su menú y estilos. Sin ruta de producción, cámara, cuenta, premios o pedidos.

## Probar

Desde la raíz, con Node 24, ejecutar `node labs/oraculo/tests/server.mjs` y abrir http://127.0.0.1:4174/ . El servidor es local. Juanma puede revisar la baraja, el contraste de la elección y si interesa abrir la ficha del plato desde el resultado.

1. Elegir uno de los seis símbolos. Cambiar de carta antes de confirmar.
2. Pulsar «Descubrir mi plato». Se revela la sugerencia vinculada a esa carta al barajar.
3. Cambiar el idioma. La sugerencia se conserva. Al volver a jugar se baraja de nuevo y puede repetirse el plato.

[Inicio móvil](evidence/inicio-320.jpg) · [Escritorio](evidence/inicio-1200.jpg) · [Elección](evidence/eleccion-390.jpg) · [WebKit](evidence/webkit-320.jpg) · [Resultado](evidence/plato-390.jpg) · [Vídeo ralentizado](evidence/oraculo.webm)

## Procedencia y decisiones

Adaptación del [módulo 36 ZOLTAN Oracle Card](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/zoltan/oracle-card/app.js), código propio autorizado por Juanma. Se conserva roman, la selección por ID de chooseCard, el rango 4–12 y las fases de selección, confirmación y revelación. Se sustituye la confirmación temporizada por una acción explícita. Los seis símbolos SVG son locales y se repiten con numeración distinta si hay más cartas. Se omiten webcam, telemetría y recompensas. EX01 aporta menu.mjs, chef.css, cartas de resultado, movimiento reducido, recursos de demostración y patrón de pruebas. Los dos juegos son independientes. No se toca el motor de mentalismo.

## Contrato de integración para Claude

```js
import {mountOracle} from './labs/oraculo/oracle.mjs';
const cerrar = mountOracle(contenedor, {menu, lang:'es', onDish:id=>abrirFicha(id)});
// Al salir o cambiar de sesión o restaurante
cerrar();
```

Pasar entre 4 y 12 platos disponibles de la sede, con id, es y en únicos y no vacíos. Imágenes opcionales del mismo origen o HTTPS. Omitir onDish si no hay una ficha navegable. Solo el botón «Ver en la carta» invoca el callback con el ID, sin añadir al pedido. Solo el servidor de pruebas inyecta ejemplos. La selección aleatoria es exclusivamente lúdica, sin premios, recomendaciones nutricionales ni filtro de alérgenos. Los permisos, disponibilidad, ingredientes y ficha siguen en el anfitrión.

## Verificación y relevo

Desde esta carpeta con Playwright 1.62.1 disponible y motores instalados:

```sh
FOTOS=/tmp/oraculo-cr node tests/ui.mjs
MOTOR=webkit FOTOS=/tmp/oraculo-wk node tests/ui.mjs
```

CHROME permite indicar un binario local. Se ejecutó en Chromium y WebKit a 320, 390 y 1200 px, con movimiento reducido a 320. Pasaron los seis recorridos. Se comprobó bloqueo inicial, cambio de carta, teclado, revelación, conservación del plato al cambiar idioma, reinicio, 4–12 cartas, devolución del ID, desmontaje y rechazo de tamaños inválidos, duplicados y recursos externos. Se revisaron capturas y vídeo. Las solicitudes observadas fueron GET locales.

Claude debe auditar #457 primero. Revisar navegación a la ficha real, CSP, permisos y cambio de sede, lector de pantalla y dispositivos físicos. Incluir pruebas en la CI de integración cuando se incorpore. Mantener sin montar y sin fusionar hasta autorización de Juanma. Siguiente propuesta EX03, el número imposible de Portal 1089.

## Revisión de carta · EX02

[Contrato común](../comun/README.md). modo menu recibe tres grupos de 1–12 platos. Se elige una carta por grupo y se comunican tres IDs en orden. En modo individual se mantiene onDish como alternativa al nuevo callback.

Ensayo en Chromium de escritorio a 320, 390 y 1200 px, ES/EN. Evidencias actualizadas en [evidence](evidence/) con prefijo carta. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla e integración de Claude. Las pruebas históricas de WebKit corresponden a revisiones anteriores.
