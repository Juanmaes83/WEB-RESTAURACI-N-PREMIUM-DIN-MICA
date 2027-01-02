# Guía de servicio para el equipo (F36)

1 de enero de 2027. **Dormida** con `GUIA_SERVICIO_TEST` (módulo `guia-servicio`). Ensayo con datos ficticios: `guia-ensayo.html`.

**La promesa:** cada plato, con cómo se sirve y qué contar. Privada.

## Qué se ve

- **La mesa con todos los platos**, con su foto. Los que no tienen nada escrito salen apagados, con «Sin escribir».
- **La ficha de un plato:** cómo se sirve, qué contar y «Ojo con esto». Debajo, los alérgenos, lo que lleva y con qué va, tal como están en la carta.
- **Repasar antes del turno:** sale el plato sin la respuesta, se piensa, se ve y se pasa al siguiente. Solo entran los platos con guía.

## Quién puede qué

| Papel | Lee y repasa | Escribe | Dónde |
|---|---|---|---|
| Dueño | Sí | Sí | «Mi carta › Platos y precios» y Studio del móvil |
| Encargado | Sí | Sí | Studio del móvil |
| Editor | Sí | Sí | Studio del móvil, en «Carta» |
| Cocina y atención | Sí | No | Studio del móvil, en «Servicio» |

## Cómo está hecho

- Reglas: `commerce/guia.mjs`. Servidor: `server/guia.mjs`, por `/api/kitchen` (`guia`, `guia-guarda`), con sesión del equipo. Sin funciones nuevas de Vercel.
- Base: `supabase/candidates/restaurant_service_guide.sql` (**por aplicar**): una tabla. El navegador no llega a ella.
- No se guarda en el proyecto, porque el proyecto se publica con la web.
- Los alérgenos no se escriben aquí: salen de la carta publicada, y siempre en el idioma en que los escribió el local. Si no están, dice «Pregunta en cocina antes de contestar».
- Si dos personas escriben a la vez, la segunda ve lo que puso la primera y decide. Lo suyo no se pierde.
- Si un plato sale de la carta, su guía se conserva y vuelve con él.

## Lo que no hace

- No escribe los textos: los pone el local.
- No traduce lo que escribe el local.
- No guarda quién ha repasado ni pone notas.
- No incluye los vinos de la bodega: solo los platos de la carta.
- Hace falta conexión para abrirla.

## Pruebas

`tests/guia-pg.mjs` (reglas, base y rutas) y `tests/guia-e2e.mjs` (pantalla, medidas y Studio). Pasan en Chromium en local; Safari y Firefox van en GitHub. En un móvil de verdad no se ha probado.
