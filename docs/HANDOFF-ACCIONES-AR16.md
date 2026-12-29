# Food Studio · Relevo AR16 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR15 · PR #442](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/442) · [Base 1856c1c2](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/1856c1c29f2846ff734efe44b14c3773063f60d4)

**Avance: 15 de 20 (75 %).** Revisar main, las PR de Acciones desde #425 hasta #442, sus controles y si existe una rama AR16 antes de editar. Si #442 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar15 y abrir clientes/acciones-ar16 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR16

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: R03, R06, R10, A11.

**Dónde intervenir.** Crear `server/acciones-fuentes.mjs` y adaptadores separados por proveedor. Primero `fuenteFicticia`, después la conexión aprobada. Guardar `accion_lotes` con origen, publicación, cursor, corte, recuento y errores.

**Pasos.** Definir `leerPagina({cuenta, publicacion, cursor, corte})` que devuelve `{filas, siguiente, completa, errores}`. Validar cuenta y titularidad del local. Usar permisos específicos y mantener credenciales en servidor. En límite temporal respetar la espera del proveedor. En fallo persistir cursor, marcar parcial y permitir continuar. Distinguir respuestas de comentarios principales. Si no se puede acreditar una condición, impedir que sea requisito automático.

**Prueba de aceptación.** Dos páginas con un comentario repetido conservan una sola observación. Caída en la segunda impide cerrar. Reanudar conserva el recuento. Sin autorización usar inscripción propia prevista en las bases, sin inventar datos ni cambiar las reglas de una acción activa.

## Lo que AR16 debe saber

- **Fuentes.** Una lectura automática debe acabar en `accion_observaciones`, como el CSV de AR08.
- **Métodos.** Foto, cuestionario, ruleta y rasca no admiten entradas importadas.
- **Cierre.** Un lote a medias bloquea el cierre. Mantener esa garantía.

## Entrega de AR15

**Implementada en ensayo.** [PR #442](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/442) sobre AR14. [Código 1856c1c2](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/1856c1c29f2846ff734efe44b14c3773063f60d4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630736592). Sin fusión ni migración compartida.

**Cómo probar.** En Studio, crear un sorteo con ficha pública y elegir el modo en «Juego». Hace falta `ACCIONES_JUEGO_TEST` además de las llaves de ficha y participación.

**Cuestionario.** Hasta cinco preguntas, de dos a cuatro opciones, y un mínimo de aciertos. Se corrige en el servidor y la página pública nunca recibe la respuesta correcta. Un intento por cuenta. Ni la revisión manual ni un CSV pueden saltárselo.

**Sorteo ponderado.** Una oportunidad por participar y otra por cada entrada adicional acreditada (AR14). Los pesos quedan fijos en `accion_cierres` al cerrar y forman parte de la huella de la lista. Algoritmo: `acumulado-sin-reemplazo/randomInt/v1`.

**Ruleta y rasca.** Hasta 10 000 jugadas y seis premios. Cada inscripción reserva una jugada. Se extrae sin reemplazo bajo bloqueo, con 128 bits de `node:crypto`; el sesgo es menor de 2⁻¹¹⁴. El premio pasa a la entrega de AR10. No hay cierre ni sorteo posterior. Una acción con premios concedidos no se puede cancelar.

**Lo que se dice al público.** Las jugadas y premios que queden al terminar no se usan ni se entregan, y la página lo avisa antes de participar. Los sectores de la ruleta son iguales y un texto aclara que el dibujo no indica probabilidades.

**Datos.** `accion_existencias` y `accion_jugadas`, que solo admite añadir filas.

**REA y SCULPT.** R12 `schuman94/sorteos` 01ee74f6, GPL-3.0. R15 `gleam-campaign-platform` 5187d964, sin archivo LICENSE. Se estudian el peso por entrada y la validación por paso. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** Doscientas pulsaciones en veinte conexiones reales de PostgreSQL dejan cien jugadas y una sola concesión. La interfaz cubre respuesta perdida, puntero, teclado, inglés y movimiento reducido a 320, 390 y 1200 px.

**Errores encontrados y corregidos.** Quien ganaba no podía entrar si la acción ya había cerrado. Quien no jugaba quedaba «pendiente» para siempre. Los nombres largos de la ruleta se cortaban. En el WebKit de la nube, a 320 px, el título de las preguntas desbordaba cinco píxeles; no se reprodujo en local, se sustituyó `fieldset` por un grupo equivalente y la nube pasó. Una prueba heredada del TPV fallaba cada noche entre las 23:45 y las 23:59.

**CI verificada.** Los 16 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630736592/artifacts/18189913878), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/commerce/acciones-juego.mjs) · [server/acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/server/acciones-juego.mjs) · [accion-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/accion-juego.mjs) · [studio-acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/studio-acciones-juego.mjs) · [server/acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/server/acciones-sorteo.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/supabase/candidates/acciones.sql) · [tests/acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/tests/acciones-juego.mjs) · [tests/acciones-juego-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/tests/acciones-juego-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Cuestionario [320](acciones/ar15/juego-cuestionario-320.png) · [390](acciones/ar15/juego-cuestionario-390.png) · [1200](acciones/ar15/juego-cuestionario-1200.png) · en Studio [320](acciones/ar15/juego-cuestionario-studio-320.png) · [390](acciones/ar15/juego-cuestionario-studio-390.png) · [1200](acciones/ar15/juego-cuestionario-studio-1200.png) · ruleta [320](acciones/ar15/juego-ruleta-320.png) · [390](acciones/ar15/juego-ruleta-390.png) · [1200](acciones/ar15/juego-ruleta-1200.png) · premio [320](acciones/ar15/juego-ruleta-premio-320.png) · [390](acciones/ar15/juego-ruleta-premio-390.png) · [1200](acciones/ar15/juego-ruleta-premio-1200.png) · ruleta en Studio [320](acciones/ar15/juego-ruleta-studio-320.png) · [390](acciones/ar15/juego-ruleta-studio-390.png) · [1200](acciones/ar15/juego-ruleta-studio-1200.png) · rasca en inglés [320](acciones/ar15/juego-rasca-en-320.png) · [390](acciones/ar15/juego-rasca-en-390.png) · [1200](acciones/ar15/juego-rasca-en-1200.png) · [vídeo](acciones/ar15/studio.webm).

**Pendiente para Juanma.** Revisión legal del azar inmediato. Decidir qué hacer con premios que no salgan. La ruleta y el rasca siguen apagados hasta la respuesta de la gestoría.
