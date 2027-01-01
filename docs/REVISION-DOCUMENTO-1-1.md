# Revisión del documento único · 1/1/2027

Encargo de Juan: poner el documento al día, **solo documentación**, contrastando el documento único, el documento madre, el código en `main`, GitHub, Vercel y Supabase. Se hizo entre las 16:20 y las 17:05 UTC, sobre `main` en `167cbc06`.

**Esta revisión no toca** código de producto, pruebas, flujos, Producción, variables ni SQL. **No se fusiona sin la auditoría de Muse y el OK de Juan.**

## Con qué se comprobó

| Fuente | Qué se miró | Límite |
|---|---|---|
| Código de `main` | `FLAGS` y `CLOSED` cargados desde `server/encendido.mjs`; cada idea y cada pieza, buscada y leída en los archivos | Leer y buscar no es probar. Una pieza con otro nombre puede haberse escapado |
| GitHub | Cabeza, última fusión y PR abiertas, una a una | — |
| Vercel | Versión de Producción, errores de 24 horas, nombres de variables y la lista de módulos del local de prueba | Enseña 100 de 158 variables |
| Supabase | Migraciones, tablas, funciones, seguridad por filas y asesor, solo lectura | No se ha contado ni leído ninguna fila |
| Documento madre | Leído entero en Google Docs. Última entrada: 30/12, 18:48 | Desde aquí no se puede editar |

## Qué se cambió

| Dónde | Antes | Ahora |
|---|---|---|
| Apartado 0 | No existía | Página de estado, con fecha y hora: PR, módulos, SQL, interruptores, pruebas reales, bloqueos, recuentos, lista cerrada, decisiones y contraste con la madre |
| Apartado 1 | 80 módulos y 65 encendidos | 81 y 66 |
| Apartado 1 | «Los módulos por local: dormidos» y lo encendido solo en la Preview | 66 encendidos en el local de prueba; lo de la Preview queda como histórico |
| Bodas, resumen | 40 hechas o casi, 21 con base y 25 sin construir | 36 hechas, 12 casi, 25 con base y 13 sin construir |
| Apartado 12, las 86 filas | Cada una con un estado escrito a su manera. B09, B10 y B11 salían como «Tiene base» | Las cuatro palabras de siempre, y qué falta en cada una. B09, B10 y B11, hechas desde la #487 |
| 4.1, 4.13, 7 y todo el 13 | Parecían el estado de hoy | Marcados como históricos, sin borrar nada, con lo que ha cambiado desde entonces |
| 4.2, 4.3, 4.4 y 4.8 | C38, C43, C45, V6, E5 y F58 como dormidas o pendientes | En `main` y encendidas en el local de prueba |
| 4.11 y 4.12 | P1, P2 y J3 pendían de la base de ensayo | Aplicadas en Producción el 31/12. De P4 sigue faltando la música propia del tocadiscos |
| C20 | Se sale 26 px a 320 | Con un enlace no válido ya no; con un local válido, sin comprobar |
| Apartado 6 | 58 módulos y «seis interruptores más» | 66, y ocho cerrados |
| Apartado 9 | La base de Producción «no se toca» | Con el permiso de Juan del 31/12, recibe tablas ya revisadas |
| Apartado 11 | Faltaba la #527 | Apuntada |
| Documento madre | «El Rincón del Brindis» no constaba en el repositorio | Apuntado en 0.11, con lo cubierto y lo que falta |
| `ENCENDIDO-POR-LOCAL.md` y `COSTE-POR-PLATO.md` | 79 módulos; costes dormido | 81; encendido en el local de prueba |

**Por qué Bodas pasa de 25 a 13 sin construir:** hoy se cuentan como base piezas que ya existen en otra parte y se pueden reutilizar, como la ruleta del club o el cuestionario de Acciones. **Con base no es hecha.** Es un cambio de criterio, no trabajo nuevo.

## Qué sigue sin verificar

1. **Aparatos de verdad:** móvil, tableta, televisión, impresora, QR en papel, NFC, micrófono, botón de compartir y lector de pantalla.
2. **Los 66 módulos en Producción con un navegador y la sesión de un dueño.** Se sabe que están nombrados y que el código los enciende; no se han recorrido allí.
3. **Las 86 ideas, una a una.** La clasificación sale de leer el código. El «Hecha cuando» de cada fila no se ha vuelto a ejecutar.
4. **58 variables de Vercel** que su lista no enseña. Parte son de la Preview de revisión, que sí se ha mirado por separado.
5. **Los 28 avisos de Supabase** sobre funciones que puede llamar un usuario con sesión: no se han revisado uno a uno ahora.
6. **C20 con un local válido.** C21 se da por abierta: un local que no existe sigue enseñando LÚMINA.
7. **Stripe real, un dominio real, un TPV real, las 30 botellas y las fotos HEIC.**
8. **Los anexos.** Solo se han corregido los dos de la tabla. Otros, como `PROMPT-CONTINUAR-31-12.md`, pueden tener cifras de su fecha. Manda el documento único.
9. **El documento madre** sigue con su estado del 18/12. Lo tiene que actualizar quien pueda editarlo.

## Lo que cambiará si entran la #528 y la #529

**Corrección de las 17:31 UTC, a petición de Juan:** las PR abiertas son 38, no 37 (faltaba contar esta). Y la #528 (F60) y la #529 (F24) están en borrador, **no aprobadas**: no se fusionan, ni se aplica su SQL, ni se encienden hasta que acaben en verde, Muse audite sus cabezas finales y Juan dé su OK expreso.

Si entran, cambian la cabeza de `main`, las PR abiertas, los módulos (83, y 68 encendidos), el SQL de F24 y B76. Se corregirán en esta misma rama.
