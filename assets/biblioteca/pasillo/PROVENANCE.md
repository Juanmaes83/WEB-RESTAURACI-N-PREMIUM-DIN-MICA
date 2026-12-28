# Procedencia · El pasillo de los recuerdos (28/12/2026)

Render **propio**: un tramo de pasillo en curva modelado desde cero, con su cuadro, su lámpara y un foco de techo, calculado con Blender 5.3 (Cycles). Sin IA, sin modelos ni fotos de terceros y sin créditos gastados.

Las texturas guardan **la luz**, no una foto: la página las multiplica por el color de pared que elija el local. Por eso, vistas sueltas, son grises.

| Archivo | Qué es |
|---|---|
| `ext.webp`, `int.webp` | Paredes de fuera y de dentro de la curva, con la luz de su cuadro |
| `ext0.webp`, `int0.webp` | Las mismas, a oscuras: donde ya no quedan recuerdos |
| `suelo.webp`, `techo.webp` | Madera y techo, con su luz |
| `cuadro.webp` | Marco de nogal, filo dorado y paspartú |
| `laton.webp` | El brillo del latón de las lámparas |
| `medidas.json` | Medidas del pasillo y escala de luz de cada textura |

Se rehace con `tools/pasillo.blender.py` y `tools/pasillo-capas.py`.
