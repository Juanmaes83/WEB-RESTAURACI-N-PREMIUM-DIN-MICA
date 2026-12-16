# Ficha 10 · Estado del especial en el editor

16 de diciembre de 2026. Base a7a68908, tras #240. Revisadas las PR y el relevo. Esta corrección es exclusiva de /?especiales=ensayo. No cambia la disponibilidad ni publica nada. La prueba de medición #241 es independiente.

El panel antes calculaba el estado únicamente al guardar. Al volver al editor, un horario ya guardado podía aparecer sin estado. Cambiar la disponibilidad o llegar la hora de reposición dejaba un mensaje antiguo.

El editor recupera el estado al abrir, lo recalcula al cambiar la configuración, al volver a la página y al inicio de cada minuto. El horario usa la zona del local. Si hay una edición sin guardar, se muestra ese aviso y se conserva la entrada. La reposición sigue siendo una decisión manual de sala.

## Comprobar y continuar

Con Node 24 pasaron la sintaxis de los dos archivos y los nueve casos de `node tests/special-hours.mjs`. El ejecutable de Chromium local no está disponible. Con Playwright 1.55.0, Chromium y GSAP 3.13.0, crear qa-piloto y ejecutar `QA_DIR=qa-piloto node tests/special-hours-e2e.mjs`. La PR recoge el resultado de CI, las incidencias y el artefacto con 10-estudio.png, 10-reposicion.png y 10-especial.webm.

Juanma puede abrir Studio → Pedido, guardar un especial, recargar, agotar el plato y comprobar que el aviso no lo reactiva. Revisar la lectura del estado al cambiar de franja en la zona del local. Siguiente paso, ensayar los cambios de hora estacionales y las franjas nocturnas. La publicación 05 y la validación de cocina 11 siguen separadas.
