# Las letras, servidas desde casa (V4)

Hasta el 30/12/2026, cada visita pedía las letras a Google, y Google recibía la dirección de esa persona. Ahora están en `assets/fuentes`. **Ninguna página de la web pide nada a Google para escribir, salvo una experiencia que queda pendiente** (abajo).

- **La web se ve igual.** Son los mismos archivos, con los mismos pesos. Comparado antes y después en ocho pantallas: los textos miden lo mismo.
- **Cada letra lleva su licencia** (`OFL.txt`). Todas permiten guardarlas y usarlas en una web comercial.
- **Se guardan un año en el teléfono**, como hacía Google. Si un archivo cambia, cambia su nombre (`vercel.json`).
- **De las letras japonesas de Katana solo está la parte latina.** Un plato escrito en japonés sale con la letra del teléfono.

## Añadir una letra

Una línea en `HOJAS`, dentro de `scripts/letras-en-casa.py`; ejecutar `python3 -I scripts/letras-en-casa.py`, y enlazar `assets/fuentes/css/<nombre>.css`.

## Pruebas

- `node tests/letras-en-casa.mjs` (`MOTOR=webkit` para el motor de Safari): abre todas las páginas y falla si una pide letras fuera.
- Las demás pruebas siguen usando una hoja vacía, para que las medidas no cambien de una máquina a otra (`tests/support/local-resources.mjs`). Con `LETRAS=1` usan las de verdad.

## Lo que sigue saliendo fuera

- **El carril de platos** (`experiences/cinematic-product-rail`) aún pide sus letras a Google. Una guarda antigua, `project11-cinematic-product-rail.yml`, no deja cambiarlo junto a otros archivos. Cambiar esa guarda lo decide Juan; después son dos líneas.
- Las fotos de muestra de LÚMINA (cloudfront). Está en [`PRIVACIDAD-04.md`](PRIVACIDAD-04.md).
