# EX04 · El cuadrado mágico

30/12/2026 · Laboratorio independiente sobre EX03 #460. Pendiente de auditoría de Claude. Sin activación comercial.

El visitante elige un entero. Puede comprobar cada una de las cuatro filas, cuatro columnas y dos diagonales con su operación visible, recorrerlas con «Otra suma», cambiar de idioma y empezar de nuevo.

## Contrato y procedencia

Adaptación autorizada por el propietario de [ZOLTAN #37](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/zoltan/brand-magic-square/app.js). engine.mjs reutiliza createBrandMagicSquare, getMagicSquareChecks y validateMagicSquare. build exige 16 valores positivos distintos y diez sumas iguales al objetivo. Con 33 se repite el 12. Con 34 se obtienen los números del 1 al 16. Limitamos a 9999 por legibilidad móvil. Se rechazan ceros iniciales y entradas inválidas sin corregirlas en silencio.

square.mjs monta la interfaz ES/EN en un contenedor vacío con mountSquare(host, {lang:'es'}). Ejecutar la función devuelta al salir. square.css reutiliza los estilos de EX01. Conservar rutas relativas y fuente local. Sin registro, envío de números, cámara, premios ni cambios en pedidos.

## Reproducción desde labs/cuadrado-magico

Node y Playwright con sus navegadores instalados en el entorno aislado. Ejecutar por separado.

```sh
node --test tests/engine.test.mjs ../numero-imposible/tests/engine.test.mjs
node tests/ui.mjs
MOTOR=webkit node tests/ui.mjs
node tests/server.mjs
```

Abrir http://127.0.0.1:4176/ para revisión manual. FOTOS permite guardar capturas y vídeo en un directorio temporal al ejecutar tests/ui.mjs.

Pasaron cuatro pruebas de motor con EX03, incluidos los 9966 objetivos y 99660 sumas de EX04. Seis recorridos correctos en Chromium y WebKit a 320, 390 y 1200 px. Revisadas capturas y fotogramas del vídeo.

[Inicio](evidence/inicio-390.jpg) · [Fila](evidence/fila-320.jpg) · [Diagonal](evidence/diagonal-1200.jpg) · [9999](evidence/max-320.jpg) · [WebKit](evidence/webkit-390.jpg) · [Vídeo Chromium](evidence/partida.webm)

Juanma puede revisar la lectura de 9999 en móvil y el ritmo al avanzar. Claude debe auditar el montaje, la salida, el foco y la carga de recursos dentro de Studio con la función desactivada por defecto. Pendiente prueba en teléfono físico. Consultar la guía de #459 para EX05. Sin autorización de fusión.

## Revisión de carta · EX04

[Contrato común](../comun/README.md). modo menu requiere cuatro grupos de cuatro platos distintos. Las diez líneas devuelven un plato por grupo en orden. El modo numérico sigue disponible sin carta. Ejecutar node tests/menus.mjs para repetir los tres modos de menú de EX02–04.

Ensayo en Chromium de escritorio a 320, 390 y 1200 px, ES/EN. Evidencias actualizadas en [evidence](evidence/) con prefijo carta. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla e integración de Claude. Las pruebas históricas de WebKit corresponden a revisiones anteriores.

En móvil F/C/D indican fila, columna y diagonal (R/C/D en inglés). El nombre accesible es completo. Pulsar una celda recorre sus líneas. El resumen conserva grupo, nombre entero y alérgenos.
