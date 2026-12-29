# Procedencia · El archivo de etiquetas (29/12/2026)

Dos imágenes **propias**, hechas en 3D con Blender 5.2 (Cycles). Sin IA, sin fotos ni modelos de otros y sin créditos gastados.

| Archivo | Qué es | Cómo se rehace |
|---|---|---|
| `mesa.webp` | Mesa de nogal con un cajón de roble abierto, una copa de vino y tres corchos | `tools/archivo-etiquetas.blender.py`, pieza `mesa` |
| `frente.webp` | El frente del cajón, con portaetiquetas y tirador de latón. Va por delante de las fichas | La misma escena, pieza `frente` |

`medidas.json` dice dónde cae cada cosa en la imagen. Las fichas son texto de verdad, sobre los papeles de `entrada-cuerda`, que también son propios.

```
blender -b --factory-startup -P tools/archivo-etiquetas.blender.py -- <carpeta> 220 640 mesa,frente
python -X utf8 tools/archivo-etiquetas-capas.py <carpeta>
```
