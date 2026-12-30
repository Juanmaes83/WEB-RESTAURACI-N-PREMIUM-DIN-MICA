# Los textos legales (V4)

`legal.html` reúne aviso legal, privacidad, cookies y condiciones, en español y en inglés. **Es un borrador y está dormido:** solo se abre con `LEGAL_TEST=1`, y nunca en Producción. El contenido viene de `feat/legal-cookies-calc`, corregido con lo que la web hace de verdad.

## Qué hace

- Cada apartado empieza con una frase clara y sigue con el texto legal.
- **Los nueve datos** salen en blanco y marcados. «Poner los datos» deja escribirlos y verlos en su sitio. No se guardan ni se envían.
- **«Imprimir para el abogado»** saca los cuatro documentos seguidos, sin botones.
- **En Cookies**, cada persona ve lo que hay guardado en su teléfono y puede borrar lo suyo. Lo del panel del restaurante no se toca: ahí puede haber un borrador del Studio.

## Por qué no hay aviso de cookies

La web no mide visitas ni pone publicidad. Solo guarda lo que hace falta para lo que la persona pide. Un aviso pediría permiso para algo que no existe y taparía la carta. **El día que se añada medición o publicidad hace falta uno**, con «Rechazar» y «Aceptar» iguales. El abogado tiene que confirmar este criterio.

La lista de lo que se guarda está en `legal-textos.js` (`GUARDA`). Si alguien añade una llave nueva y no la apunta, `tests/legal.mjs` falla.

## Para publicarlo

1. Juan da los nueve datos y se escriben en `legal-datos.js`. El repositorio es público, igual que lo será la página.
2. Un abogado revisa los textos. Entonces `revisado: true`.
3. Se cambia `legalEnabled` para Producción y se enlaza desde el pie de la web.

## Dudas para el abogado

- Si basta con explicar lo guardado, sin aviso de cookies.
- Si las fotos de muestra (Amazon) y la previsión del tiempo (Noruega) necesitan permiso, porque ven la dirección de quien visita.
- El límite de responsabilidad: cuántos meses de cuota.
- Conservación: plazos concretos por tipo de dato.
- El contrato de encargo con cada restaurante (artículo 28) no está escrito.
- Qué proveedores están en uso el día de publicar, y dónde guardan los datos.

## Pruebas

`node tests/legal.mjs` · `node tests/legal-e2e.mjs` (`MOTOR=webkit` para el motor de Safari).
