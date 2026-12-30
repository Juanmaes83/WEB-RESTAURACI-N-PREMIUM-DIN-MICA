# Food Studio · Acciones · Relevo final · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [Procedimiento de apagado](ACCIONES-APAGADO.md) · [AR20 · PR #447](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/447)

**Las 20 fichas (100 %) están implementadas y ensayadas. No hay nada en producción y ninguna pieza está lista para vender.** El código está en veinte PR en borrador, encadenadas. La última, `clientes/acciones-ar20`, contiene todas.

## Qué hemos hecho

| Bloque | Qué permite | PR |
|---|---|---|
| AR01–AR06 | Crear acciones, cupón hasta el pago, anuncio, ficha pública, QR y visitas | #425 a #430 |
| AR07–AR10 | Inscribirse, revisar, sortear una vez y entregar con código | #431, #432, #434, #435 |
| AR11–AR12 | Concursos con jurado, fotos y voto popular | #436, #437 |
| AR13–AR14 | Resultados por origen e invitaciones con compra cobrada | #438, #440 |
| AR15 | Cuestionario, sorteo ponderado, ruleta y rasca | [#442](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/442) |
| AR16 | Leer comentarios por páginas | [#443](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/443) |
| AR17 | Responder una vez a quien comenta la palabra | [#444](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/444) |
| AR18 | Programar anuncios por cuenta | [#445](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/445) |
| AR19 | Conversaciones, aviso de premio y baja comercial | [#446](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/446) |
| AR20 | Parada por orden, premios pendientes y apagado | [#447](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/447) |

El maestro recoge en cada ficha las rutas, referencias, licencias, pruebas, errores corregidos y capturas. De las 33 referencias, dos (R05 y R08) devuelven 404. No se ha copiado código ajeno.

**Simulado, no real.** La red social es una fuente inventada llamada `ficticia`. No se ha leído, enviado ni publicado nada fuera. La cola de anuncios avanza al pulsar un botón, no hay reloj. Las 24 horas y 168 horas de las ventanas de mensajes también son inventadas.

## Qué falta

### Decide Juanma

1. **Revisar y fusionar.** Autorizar el orden. Ver «Primera tarea».
2. **Gestoría.** Bases de los sorteos, azar inmediato (C6 sigue apagado), premios que no salgan, retenciones y custodia del acta.
3. **Privacidad.** Derechos de imagen y menores, alias públicos y plazos para borrar fotos, votos, historial y conversaciones.
4. **Permiso comercial.** Qué prueba vale y qué textos se aprueban.
5. **Redes.** Qué cuentas se conectan. Hace falta una app de Meta aprobada y permisos separados para leer, escribir y publicar.
6. **Servicios.** Qué reloj dispara la cola, si hay coste, y si se abre una dirección pública para recibir eventos.
7. **Responsables.** Quién ejecuta la parada y quién entrega los premios.

### Falta por desarrollar, cuando haya autorización

- Adaptadores reales de Instagram y del resto de redes. Contrato en `server/acciones-fuentes.mjs`.
- Dirección pública de eventos, con `firmaValida` de `server/acciones-instagram.mjs`, dentro de una función existente.
- Reloj de la cola y borrado por plazo de fotos huérfanas y conversaciones.
- Publicación automática de vídeo. Hoy es manual.
- Migración definitiva a partir de `supabase/candidates/acciones.sql` y `acciones_qr.sql`, con revisión previa. No se han aplicado a ninguna base compartida.
- Limitar altas y mensajes frente a abuso antes de abrir la participación al público.

### No comprobado

- Ninguna red, correo, cobro ni base compartida reales.
- Las capturas de WebKit de la nube no se han mirado a la vista. Sus pruebas sí pasan.
- Carga con muchos usuarios. Solo se han probado carreras concretas con conexiones simultáneas.

## Primera tarea al continuar

`main` ha avanzado 19 commits desde la base de Acciones. Una fusión de ensayo de AR20 con `main` da **un solo conflicto, en `server/encendido.mjs`**: las dos partes añaden llaves a la misma lista. Hay que conservar las de ambas.

1. Comprobar #425 a #447, sus controles y que nadie más trabaje en ello.
2. Con autorización expresa, partir de `clientes/acciones-ar20`, incorporar `main`, resolver ese conflicto y repetir toda la batería.
3. Revisar AR20 como conjunto en Preview antes de fusionar. Fusionar de AR01 a AR20, o proponer una única PR con el resultado.
4. Mantener apagadas todas las llaves. En producción solo vale la lista de cada local.

**Aviso.** `tests/acciones-premios-ui.mjs` falla entre las 0:00 y las 9:59 de Madrid en AR10–AR17 porque espera un cero delante de la hora. Es la prueba, no el producto. Está corregido desde AR18, así que se arregla al integrar la cadena.

## Llaves

Todas necesitan `PUBLICAR_REDES_TEST` y `ACCIONES_TEST`, salvo la parada. En la lista de un local se escriben en minúsculas y sin `_TEST`, por ejemplo `acciones-ficha`.

`ACCIONES_FICHA_TEST` · `ACCIONES_PARTICIPAR_TEST` · `ACCIONES_FOTOS_TEST` · `ACCIONES_REFERIDOS_TEST` · `ACCIONES_JUEGO_TEST` · `ACCIONES_FUENTES_TEST` · `ACCIONES_MENSAJES_TEST` · `ACCIONES_PUBLICAR_TEST` · `ACCIONES_ATENCION_TEST` · `ACCIONES_PARADA_TEST`

## Reglas que siguen vigentes

Sin fusiones, producción, datos reales, cobros, envíos, servicios contratados ni migraciones compartidas sin autorización. Sin funciones nuevas de Vercel: usar `/api/orders` con `action`. RLS activado y `search_path` vacío. Sin `Math.random` para elegir ganadores. Sin secretos en el repositorio, que es público. Sin `git --force`. No lanzar Actions a mano. No ejecutar `npm install` en la copia de trabajo.

## Mensaje para la siguiente sesión

> Lee `docs/HANDOFF-ACCIONES-FINAL.md` y `docs/ACCIONES-REDES.md` en la rama `docs/acciones-redes-auditoria`. Las 20 fichas están en ensayo. No rehagas ninguna. Empieza por «Primera tarea al continuar» y pide autorización antes de fusionar.

## Entrega de AR20

**Implementada en ensayo.** [PR #447](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/447) sobre AR19. [Código f2c2b562](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632917086). Sin fusión ni migración compartida.

**Cómo probar.** Abrir «Pendientes antes de apagar» en Studio. Después activar `ACCIONES_PARADA_TEST`, o añadir `acciones-parada` a un solo local en `MODULES_BY_RESTAURANT`. El orden completo está en el [procedimiento de apagado](ACCIONES-APAGADO.md).

**Parada.** Manda sobre todas las demás llaves. Permite resolver lo terminado, incorporar a quien participó a tiempo, preparar códigos, entregar, contestar, cancelar y consultar el historial. Bloquea todo lo demás. Una operación futura queda bloqueada hasta que alguien decida lo contrario.

**Soporte restringido.** Con todas las llaves apagadas y solo la parada activa, dueño, encargado y atención llegan a los premios pendientes y a nada más.

**Apagado completo.** Sin pestaña, páginas públicas ni trabajos. Los datos quedan intactos. Un código preparado antes vuelve a servir si se reactiva la parada dentro de su plazo.

**Lo que no hace.** No retira el cupón de la carta, no devuelve cobros y no alarga el plazo de reclamación.

**REA y SCULPT.** Sin referencia externa: la ficha remite a los flujos propios de redes y sellos.

**Pruebas.** Dos locales, uno encendido y otro no, y uno en parada mientras el otro sigue. Las operaciones existentes están clasificadas una a una. El recuento de nueve tablas no cambia al apagar. La interfaz recorre revisar, parar, entregar y apagar.

**Errores encontrados y corregidos.** Al apagar desaparecía el mostrador y un ganador con código válido no podía recogerlo. Un local encendido por su lista abría la participación pública, pero Studio no dejaba revisar ni sortear. Durante la parada, el texto del premio y el aviso remitían a una página cerrada.

**CI verificada.** Los 7 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632917086/artifacts/18190684056), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-parada.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/acciones-parada.mjs) · [studio-acciones-parada.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/studio-acciones-parada.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/commerce-http.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/acciones.mjs) · [server/encendido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/encendido.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/supabase/candidates/acciones.sql) · [tests/acciones-parada.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-parada.mjs) · [tests/acciones-parada-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-parada-ui.mjs) · [tests/acciones-modelo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-modelo.mjs) · [tests/acciones-pg.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-pg.mjs) · [tests/acciones-e2e.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-e2e.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Pendientes [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-pendientes-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-pendientes-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-pendientes-1200.png) · inicio en parada [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-inicio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-inicio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-inicio-1200.png) · última entrega [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-premio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-premio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-premio-1200.png) · sin pendientes [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-vacia-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-vacia-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-vacia-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/studio.webm).

**Pendiente para Juanma.** Nombrar quién ejecuta la parada y quién entrega los premios. Aprobar el procedimiento. Decidir el orden de revisión y fusión de las PR.
