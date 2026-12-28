# Procedencia · Monta tu bol (29/12/2026)

Render **propio**: cada ingrediente, cada bandeja, los botes, el bol, la caja y su tapa están modelados desde cero y calculados con Blender 5.2 (Cycles). Sin IA, sin modelos ni fotos de terceros y sin créditos gastados.

| Archivo | Qué es |
|---|---|
| `mesa.webp` | La piedra sobre la que está todo |
| `caja.webp` | La caja de cartón abierta, con su papel y el bol vacío |
| `base-<nombre>.webp` | El bol lleno, en el mismo encuadre que la caja |
| `bandeja-<nombre>.webp` | La bandeja de la que se coge. `bandeja-vacia`, para lo que no tiene foto |
| `monton-<nombre>.webp` | Lo que cae en el bol, con su sombra |
| `lluvia-<nombre>.webp` | Lo que se espolvorea, en el mismo encuadre que la caja |
| `bote-<nombre>.webp` | El bote de cada salsa |
| `tapa-0` … `tapa-15` | La tapa al cerrarse |
| `medidas.json` | Medidas en centímetros |

El arroz blanco está aclarado después del cálculo: salía gris. La salsa que cae no es una imagen: la dibuja `bol-salsa.mjs`.

Se rehace con `tools/monta-bol.blender.py` y `tools/monta-bol-capas.py`.
