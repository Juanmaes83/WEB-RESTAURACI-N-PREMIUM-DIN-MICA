# EX01 · El chef que lee tu mente

30/12/2026 · Laboratorio independiente para Food Studio. [Coordinación con Claude Code](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/456#issuecomment-8217877734). Rama `codex/chef-mentalista` desde main `a69dcc334a8cf06bc166a78d238f38064a6a11a7`.

## Probarlo

Con Node 24, desde la raíz, ejecutar `node labs/chef-mentalista/tests/server.mjs` y abrir http://127.0.0.1:4173/ . El servidor solo escucha en loopback. No hay página pública, ruta de Vercel, menú de Studio, acceso a cámara ni conexión a cuentas. Cerrar el proceso al acabar.

1. Rápido. Pensar en las gyozas sin pulsarlas. En cada grupo responder si aparecen. Cuatro respuestas revelan el plato entre 15.
2. Clásico. Pensar en el flan. Indicar su columna tres veces, comprobando la nueva posición tras cada reparto. El plato se revela entre 21.
3. Probar Volver, Revisar respuesta, cambiar idioma a mitad del juego y salir. Si las respuestas son incompatibles, se ofrece corregirlas. Una secuencia errónea pero compatible con otro plato sí puede dar ese otro plato.
4. Juanma puede revisar la legibilidad a 320 px, el orden de las fotos y si prefiere mostrar una o ambas modalidades. En pantallas bajas se desplaza la lista antes de contestar.

[Inicio](evidence/inicio-390.jpg) · [Platos](evidence/menu-390.jpg) · [Columnas](evidence/columnas-320.jpg) · [Resultado](evidence/resultado-1200.jpg) · [Partida en Chromium a velocidad reducida](evidence/partida.webm)

## Reutilización y adaptación

- Director de Orquesta, revisión `dcf4b7ac9cd3b52008667effe47b47748b7dd4da`. De [Magic Card Mentalism Retail PRO 2.34](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/magic-card-mentalism/app.js) se extraen reparto, recogida, estado y resolución de las 21 cartas. Su [ficha de procedencia](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/magic-card-mentalism/SOURCE.md) remite a Escaparates Pro.
- Del [motor ZOLTAN](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/zoltan/shared/zoltan-selection-engine.js) se reutilizan creación, validación, grupos, preguntas y revelación. Código propio reutilizado con permiso de Juanma. Se excluyen capturas, analítica, efectos de cámara y recompensas. No se presupone licencia de terceros.
- `engine.mjs` reconstruye el estado desde el historial de respuestas. En clásico comprueba además la intersección de las columnas para evitar inventar un acierto. La selección es determinista. No usarla para decidir premios, ganadores, precios, canjes o permisos.
- `menu.mjs` referencia 21 imágenes de demostración existentes en assets/biblioteca con sus PROVENANCE por familia. No son platos de un cliente. `chef.mjs` y `chef.css` presentan la experiencia con texto ES/EN, DM Serif Display local, botones de teclado, foco en cada pregunta, movimiento reducido y Shadow DOM. No hay paquetes nuevos en ejecución.

## Contrato de integración para Claude

```js
import { mountChef } from './labs/chef-mentalista/chef.mjs';
const desmontar = mountChef(contenedor, {menu, lang:'es'});
// Al salir, cambiar de restaurante o cambiar de sesión
desmontar();
```

Pasar una lista curada de 8 a 21 objetos `{id, es, en, image}` con ID de texto y nombres únicos (hasta 60 caracteres por idioma), imágenes distintas del mismo origen o HTTPS y autorizadas para el restaurante y la sede. Con 8–20 usa todos en rápido. Con 21 usa los primeros 15 en rápido y todos en clásico. Solo el servidor de ensayo inyecta ejemplos. No montar jamás con un menú de producción ausente o inválido. La aplicación anfitriona debe proporcionar los datos públicos y los permisos. Solo vive el historial de respuestas en memoria. No hay persistencia, tracking ni resultados compartidos.

### Auditoría antes de integrar

- Comparar con main vigente, #455 y #456. Conservar separado de Acciones y C25. Decidir entrada, activación por local y copia de textos con Juanma. No modificar el motor de sorteos. Si se desea un enlace al plato será una tarea posterior.
- Validar cambio de local, recursos disponibles y CSP en el Studio completo, sesiones, imágenes lentas, lector de pantalla y dispositivos físicos. El laboratorio no acredita estos puntos.
- Añadir los contratos y Playwright al workflow de integración cuando Claude lo incorpore. Este corte se limita a labs/chef-mentalista según el reparto acordado. Mantenerlo sin montar, sin fusión ni activación hasta autorización de Juanma.

## Pruebas reproducibles

Desde esta carpeta con Playwright disponible en un directorio superior y sus motores instalados. FOTOS es opcional, fuera del árbol versionado.

```sh
node --test tests/engine.test.mjs
FOTOS=/tmp/ex01-cr node tests/ui.mjs
MOTOR=webkit FOTOS=/tmp/ex01-wk node tests/ui.mjs
```

Para un Chromium local alternativo definir CHROME con su ruta. La prueba despierta un servidor efímero y comprueba que las peticiones de la página son GET locales. Playwright no se añade como dependencia del producto.

**Incidencias resueltas.** La primera comprobación bilingüe detectó un índice desplazado y preguntas incorrectas. Se sustituyeron los índices por claves de traducción. Se retiró la barra fija para evitar tapar la última fila en pantallas bajas. WebKit requirió instalar el motor de Playwright y extraer en el espacio temporal GTK4, Graphene, Cairo Script y LZO. Ningún binario se incorpora al repositorio.

**Resultado local · 30/12/2026.** Node 24, Playwright 1.62.1. Pasaron los tres contratos de motor, 182 posiciones rápidas y las 21 clásicas. Se recorrieron todas las combinaciones de respuestas de cada tamaño, incluidas las seis incompatibles de las 27 clásicas. Chromium y WebKit pasaron a 320, 390 y 1200 px, ES/EN, gyozas en rápido, flan en clásico, volver, teclado, secuencia sin solución, menú de 18, datos inválidos y desmontaje. Revisadas capturas y grabaciones de ambos motores. [Columnas en WebKit](evidence/webkit-390.jpg). Pruebas locales aisladas, sin ejecución del Studio completo ni despliegue manual.

## Revisión de carta · EX01

[Contrato común](../comun/README.md). El resultado comunica el ID adivinado. Ejecutar también node tests/conexion.mjs para verificar el tratamiento de imágenes, textos, alérgenos y pulsaciones.

Ensayo en Chromium de escritorio a 320, 390 y 1200 px, ES/EN. Evidencias actualizadas en [evidence](evidence/) con prefijo carta. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla e integración de Claude. Las pruebas históricas de WebKit corresponden a revisiones anteriores.
