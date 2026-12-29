# Food Studio · Relevo AR12 · 30/12/2026

[Maestro](ACCIONES-REDES.md) · [AR11 · PR #436](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/436) · [Base 097c3a3d](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4)

**Avance: 11 de 20 (55 %).** Revisar main, las PR de Acciones desde #425 hasta #436, sus controles y si existe una rama AR12 antes de editar. Si #436 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar11 y abrir clientes/acciones-ar12 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR12

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: | [AR12](#ar12-ampliar-a-fotos-y-voto-popular) |

**Dónde intervenir.** Crear `server/acciones-medios.mjs` y `studio-acciones-galeria.mjs`. Ampliar el SQL candidato con `accion_obras` y `accion_votos`. Mantener separada [la biblioteca del restaurante](../restaurant-media.js#L35-L54).

**Pasos.** Ensayar con imágenes propias ficticias. Flujo privado de subida con autorización temporal, validación de tamaño, formato y contenido, eliminación de metadatos y revisión de derechos antes de mostrar. Guardar solo la referencia en la entrada. Permitir retirar obra y revocar su acceso. Primera modalidad pública, un voto por cuenta verificada y acción con índice único. Mantener el premio popular separado del fallo del jurado salvo bases que fijen una ponderación.

**Prueba de aceptación.** Una obra pendiente no es descargable públicamente. Tras retirada desaparece de la galería. Dos personas en la misma wifi pueden votar. Dos envíos de la misma cuenta solo cuentan una vez. No publicar fotos reales hasta revisar derechos y retirada.

## Lo que AR12 debe saber

- **Nombre de tabla.** `accion_votos` ya es la del jurado. El voto popular necesita otra, por ejemplo `accion_apoyos`.
- **Lista fija.** `accion_cierres.elegibles` no cambia. Si una obra se retira después del cierre, el jurado y el fallo deben dejar de contarla sin reescribir el cierre.
- **Mesa.** `acciones_candidaturas` entrega la respuesta escrita. Para fotos hay que añadir un enlace temporal, sin exponer la ruta del almacén.
- **Subidas.** `uploadSigner` en server/movil.mjs y `storageSigner` en server/site.mjs ya firman subidas y lecturas. Usar un cubo propio, sin mezclarlo con la biblioteca del restaurante.
- **Pruebas.** `tests/support/acciones-studio.mjs` monta el panel con sesión simulada y mide los controles a tres anchos.

## Entrega de AR11

**Implementada en ensayo.** [PR #436](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/436) sobre AR10. [Código 097c3a3d](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52620448658). Sin fusión ni migración compartida.

**Cómo probar.** En Clientes → Publicar en redes → Acciones, crear un concurso. «Jurado y puntuación» pide criterios, pesos y personas. Tras el plazo, cerrar la lista. Cada miembro encuentra «Valorar candidaturas» al abrir Acciones. Con todos los votos aparece «Emitir el fallo».

**Configuración.** De uno a cinco criterios, con pesos enteros que suman 10, y de una a nueve personas con función en la sede. Se comprueba al activar y queda congelado en `accion_versiones`. La lista de personas sale de `staff_list`, que ya existía. En la acción se guarda el identificador, no el correo. La ficha pública muestra pesos y número de personas, no quiénes son.

**Voto.** `accion_votos` guarda notas enteras de 0 a 10, motivo y fecha. La clave primaria impide un segundo voto y un disparador impide modificarlo. Repetir el mismo voto tras perder la respuesta devuelve el guardado. Quien juzga ve la respuesta y una referencia de ocho caracteres. No ve alias, red de origen ni votos ajenos. Una persona de cocina, por ejemplo, puede ser jurado sin recibir otros permisos.

**Fallo.** Suma `peso × nota` en enteros. La media que se enseña divide por diez y por el número de jurados. En un empate gana la mayor suma del primer criterio. Si persiste y afecta a un premio o a una reserva, el servidor responde `empate` y exige orden y motivo. Guarda puntos, pesos y motivo en `accion_resoluciones` con método `jurado`, y crea los premios de AR10 en la misma transacción.

**Bloqueos.** Sin nombramiento vigente, 403. Falta un voto, `votos` con el número que falta. Sin candidaturas suficientes, `cupo_insuficiente`. Si una persona del jurado participó con su cuenta, no se puede cerrar hasta rechazar su entrada. Si alguien deja la sede y no termina, solo queda cancelar con motivo.

**Límite conocido.** No se detecta a un miembro del jurado que participe desde un perfil de una red social, porque ese perfil no está unido a su cuenta.

**Contrato.** POST /api/orders con `acciones-studio`. `candidaturas` consulta la mesa por páginas de 25. `evaluar` lleva `entrada`, `notas` y `motivo`. `fallar` admite `desempate` con `orden` y `motivo`. `ver` añade `votacion` con el avance de cada persona, nunca sus notas.

**REA y SCULPT.** A08 4dd6821f trabaja por rondas con plazo y un mínimo de votos por foto, y pausa la ronda para cambiar el jurado. De ahí sale exigir todos los votos y congelar la configuración. Su licencia es BSD de tres cláusulas. A10 b60fab2e compara candidaturas por parejas y elige la siguiente con azar. Se descarta porque el resultado no se puede explicar a un participante. Sí se adopta comprobar en el servidor qué candidatura se está votando. Es AGPL-3.0. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** Con votos (8,6) y (10,8) el resultado es 8,2. `acciones-jurado` cubre notas inválidas, permisos, restaurante ajeno, voto único, empates, falta de cupo, páginas, baja de un miembro, privacidad pública, RLS y apagado. En PostgreSQL con dos conexiones, dos votos distintos de la misma persona dejan uno, y el fallo espera a un voto en curso y lo cuenta. `acciones-jurado-ui` recorre configuración, mesa, empate y acta a 320, 390 y 1200 px, en los dos idiomas.

**Errores encontrados y corregidos.** La suma correcta de pesos salía con el color de aviso. El panel de votos mostraba el identificador del propietario en lugar de «Tú». Las pruebas de concursos anteriores activaban sin jurado y se han actualizado.

**CI verificada.** Los trece controles de GitHub y la vista previa de Vercel sobre 097c3a3d terminaron en verde. El registro confirma AR11 en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52620448658/artifacts/18187046304), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/commerce/acciones-jurado.mjs) · [server/acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/server/acciones-jurado.mjs) · [studio-acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/studio-acciones-jurado.mjs) · [commerce/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/commerce/acciones.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/server/acciones.mjs) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/studio-acciones.mjs) · [studio-acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/studio-acciones-sorteo.mjs) · [acciones-api.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/acciones-api.mjs) · [accion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/accion.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/supabase/candidates/acciones.sql) · [tests/acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/acciones-jurado.mjs) · [tests/acciones-jurado-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/acciones-jurado-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/acciones-concurrencia.mjs) · [tests/support/acciones-studio.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/support/acciones-studio.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Configurar a [320](acciones/ar11/configurar-320.png), [390](acciones/ar11/configurar-390.png) y [1200 px](acciones/ar11/configurar-1200.png) · mesa del jurado a [320](acciones/ar11/mesa-320.png), [390](acciones/ar11/mesa-390.png) y [1200 px](acciones/ar11/mesa-1200.png) · [votada en inglés](acciones/ar11/votada-en-390.png) · [faltan votos](acciones/ar11/esperando-390.png) · [empate](acciones/ar11/empate-390.png) · acta a [320](acciones/ar11/acta-320.png), [390](acciones/ar11/acta-390.png) y [1200 px](acciones/ar11/acta-1200.png) · [acta en inglés](acciones/ar11/acta-en-390.png) · [bases públicas](acciones/ar11/bases-390.png) · [vídeo de Studio](acciones/ar11/studio.webm).

**Pendiente para Juanma.** Decidir si las bases deben nombrar al jurado, si puede haber jurado externo sin cuenta de equipo y cuánto tiempo se conservan votos y motivos. Pedir a la gestoría que revise la cláusula de desempate.
