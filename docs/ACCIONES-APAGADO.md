# Acciones · Procedimiento de apagado y entrega de premios

[Maestro](ACCIONES-REDES.md) · [Relevo final](HANDOFF-ACCIONES-FINAL.md). Válido hoy solo en ensayo. Antes de usarlo con clientes hay que nombrar responsables y aprobarlo.

## Quién hace qué

| Papel | Tarea |
|---|---|
| Dueño o encargado | Revisar pendientes, resolver, preparar códigos y dar el visto bueno al apagado |
| Atención | Comprobar códigos y entregar en el mostrador |
| Quien administra la plataforma | Cambiar las llaves del local |

## Orden

1. **Revisar.** Studio → Publicar en redes → Acciones → «Pendientes antes de apagar». Copiar la lista de premios. No contiene nombres ni códigos.
2. **Esperar o cancelar.** Lo más limpio es parar después de la fecha de fin. Si no se puede, cancelar con motivo las acciones abiertas. Avisar antes a quien participó: la página pública dejará de verse.
3. **Parar.** Añadir `acciones-parada` a ese local en `MODULES_BY_RESTAURANT`. Para todos los locales del ensayo, `ACCIONES_PARADA_TEST=1`. El cambio de variables necesita un despliegue nuevo.
4. **Terminar.** Incorporar a quien participó a tiempo, cerrar la lista, resolver y preparar códigos. Copiar el mensaje o usar «Avisar por mensaje».
5. **Entregar.** El mostrador comprueba y confirma cada código. Si alguien no responde en plazo, pasar al suplente.
6. **Comprobar.** Pulsar «Actualizar pendientes» hasta que no quede nada.
7. **Apagar.** Quitar primero todas las llaves de Acciones y al final la parada. No borrar tablas ni archivos.

## Si hay una urgencia

Dejar encendida solo la parada. Se cierra todo lo público y sigue el acceso a premios, historial y atención. Apagar también la parada deja sin mostrador a quien tenga un código válido.

Para recuperar un premio después del apagado, activar la parada otra vez. El código anterior sirve si su plazo no ha vencido. El plazo no se alarga solo.

## Qué no hace la parada

- No retira el cupón de la carta. Se quita desde el editor de la carta y se vuelve a publicar.
- No devuelve ni cancela cobros.
- No permite jugar a quien se inscribió en una ruleta o un rasca y no había jugado. Pierde la jugada mientras dure. Por eso conviene esperar al final.
- No permite que una persona retire su foto desde la web. Tiene que pedirlo al restaurante, que la retira en Studio.
- No borra conversaciones ni fotos. Mientras dura, el borrado por plazo de [`ACCIONES-FRENO.md`](ACCIONES-FRENO.md) también se detiene.

## Comprobación después de apagar

La pestaña Acciones no aparece, los enlaces y QR de la acción indican que no está disponible, y «Publicar en redes» sigue funcionando a mano. `tests/acciones-parada.mjs` y `tests/acciones-parada-ui.mjs` ensayan este recorrido.
