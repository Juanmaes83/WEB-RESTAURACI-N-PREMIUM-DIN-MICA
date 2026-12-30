# EX03 · El número imposible

30/12/2026 · [Guía EX01–EX12](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/docs/experiencias-ex01-ex12/docs/EXPERIENCIAS-EX01-EX12.md). Rama codex/numero-imposible sobre EX02 e799dbe6. Laboratorio local sin conexión comercial.

Desde la raíz con Node 24 ejecutar `node labs/numero-imposible/tests/server.mjs` y abrir http://127.0.0.1:4175/. Probar 001 y 932. En cada paso se puede volver o cambiar de idioma. La suma queda oculta hasta abrir el sobre. Juanma puede revisar la claridad de la resta con ceros y la explicación final.

Se adapta el [motor original Portal 1089](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/zoltan/portal-1089/app.js) de Juanma. Se conserva compute1089 con inversión, orden, resta y relleno. Se rechazan entradas mal formadas en vez de eliminar caracteres. Se reemplaza la suma fija por la suma real. EX01 aporta estilos y tipografía local, EX02 la estructura de montaje y servidor. No hay cámara, persistencia, tracking ni premios. La predicción es un truco matemático determinista.

## Auditoría de Claude

Importar mountPortal desde portal.mjs y llamar `const cerrar = mountPortal(contenedor,{lang:'es',menu,prediccion:menu[0].id})` con es o en. Ejecutar cerrar() al salir o cambiar de sede.  Revisar montaje, accesibilidad, dispositivo físico y CSP al integrarlo. Mantener sin montar y sin fusionar hasta autorización. No se modifican workflows compartidos. Adjuntar las pruebas a la CI de integración.

Desde el laboratorio con Playwright 1.62.1 disponible:

```sh
node --test tests/engine.test.mjs ../chef-mentalista/tests/engine.test.mjs
FOTOS=/tmp/ex03-cr node tests/ui.mjs
MOTOR=webkit FOTOS=/tmp/ex03-wk node tests/ui.mjs
```

Pasaron cinco pruebas de motor, incluidas las tres de EX01. 900 entradas válidas, 100 con extremos iguales y casos mal formados. Playwright en Chromium y WebKit a 320/390/1200 px, ES/EN, teclado, corrección, repetición, desmontaje y solo GET locales. WebKit superó inicialmente el límite de 5 s esperando estabilidad de un botón. La repetición con 20 s pasó sin modificar el juego. No se ha medido rendimiento en teléfono físico.

[Inicio](evidence/inicio-390.jpg) · [Resta](evidence/resta-320.jpg) · [Final](evidence/final-1200.jpg) · [WebKit](evidence/webkit-320.jpg) · [Vídeo Chromium](evidence/partida.webm). Siguiente EX04 en la guía.

## Revisión de carta · EX03

[Contrato común](../comun/README.md). modo chef exige prediccion con un ID o varios disponibles. modo menu recibe tres grupos de hasta diez platos. Cada cifra selecciona por posición proporcional. Se anuncia cualquier grupo vacío y se omite. Sin precios agregados.

Ensayo en Chromium de escritorio a 320, 390 y 1200 px, ES/EN. Evidencias actualizadas en [evidence](evidence/) con prefijo carta. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla e integración de Claude. Las pruebas históricas de WebKit corresponden a revisiones anteriores.
