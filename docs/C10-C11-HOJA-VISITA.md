# C10 y C11 · Hoja de visita de M10 (21/12/2026) — en rama, interna, sin fusionar

**Estado:** son las piedras C10 (objeciones respondidas en la misma página) y C11 (convivir con el TPV, no sustituirlo), material de M10 (fase 4, «Vender»).
- `hoja-visita.html` es **interna**: `noindex,nofollow`, sin enlaces y no enlazada desde el sitio.
- No se publica nada comercial: no hay precio decidido y lo legal (M16) no está publicado.

## Qué hace (`hoja-visita.mjs`)

- **C10 · Objeciones con su prueba.** Las 8 preguntas de la piedra, cada una con:
  - su respuesta en una o dos frases;
  - la prueba que exige y su ficha M;
  - su estado.
- **La regla está en el código:** al local solo se le enseña una respuesta **verificada en producción, con fecha**.
  - Hoy (21/12) **ninguna** lo está, así que la vista «Para el local» dice «Todavía no hay respuestas verificadas…».
  - La vista interna marca las 8 como «Por ganar».
- **C11 · «Sin cambiar lo que ya tienes».**
  - Comparativa de tres columnas: necesidad, quién la cubre hoy y qué aporta Food Studio.
  - Lo que hace el TPV se le deja («Nada: sigue en tu TPV»).
  - Lo de Food Studio **sin validar en producción** se marca y no se enseña al local.
  - Frase explícita: no hay conexiones automáticas con ningún TPV, porque hoy no existen.
- **Mapa de convivencia en blanco** para rellenar con el dueño: precios, agotados, pedidos, cobro, carta y alérgenos, club.
- **Imprimible:** la hoja impresa oculta los botones.

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):** `tests/c10-c11-hoja-visita.mjs` **7/7**. Cubre:
- las 8 objeciones con prueba;
- que ninguna se enseña sin verificación con fecha;
- **sin cifras, porcentajes ni precios** (ni 19/39/69 ni 29/49/79);
- **sin nombres de TPV ni «integración automática»** ni «el TPV no hace eso»;
- `noindex` y sin enlaces;
- las dos vistas en móvil y escritorio;
- la impresión.

**Sin probar / lo que no es:**
- **No es la página comercial M10:** es la hoja interna y la fuente de datos.
- **No hay enlaces a lo legal:** no está publicado.
- **No se ha usado en una visita real.**

**Decisión de Juan:**
1. **El texto exacto de cada respuesta.**
2. **Cuándo se marca una respuesta como verificada,** y quién lo comprueba.
3. **Precio y permanencia (C02):** sin ellos, esas dos respuestas no existen.
4. **Si la hoja se imprime para el piloto.**

## Dormida (Lote C, 22/12/2026)

- Interruptor de URL apagado por defecto: solo con `?interna=ensayo` se pinta la hoja. Sin él, «Página interna. No disponible.» y nada más.
- Sin migración, sin precios y sin llamadas a la base. Nadie enlaza a la página (la prueba lo comprueba en `index.html`).
- Queda a la vista: el archivo `hoja-visita.mjs` se puede descargar a mano con sus textos de objeciones, todos marcados «por ganar».
