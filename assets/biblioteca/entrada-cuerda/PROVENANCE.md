# Procedencia · La Entrada y La Cuerda de la Casa (28/12/2026)

Diez imágenes **propias**, hechas en 3D con Blender 5.2 (Cycles) y con código de este repo. Sin IA, sin fotos ni modelos de terceros, sin créditos gastados. Orden de Juan del 28/12: «tenemos Blender instalado… adelante».

| Archivo | Qué es | Cómo se rehace |
|---|---|---|
| `cuerda.webp` | Cuerda de yute de tres cabos, con pelusa. Encaja por los lados | `tools/cuerda-pinza-papel.blender.py … cuerda`, a 512 × 256 |
| `pinza.webp` | Pinza de haya con muelle | `… pinza`, a 720 de alto |
| `clavo.webp` | Cabeza de clavo | `… clavo`, a 96 × 96 |
| `papel.webp` | Papel de algodón, luz pareja, se repite sin junta | `… papel` y después `tools/papel-repetible.py` |
| `papel-kraft.webp`, `papel-negra.webp`, `papel-lino.webp`, `papel-verjurado.webp`, `papel-pergamino.webp` | Los otros cinco papeles de la entrada, con luz rasante y sin junta | `tools/papeles-entrada.blender.py` y después `tools/papel-repetible.py`, a 1024 × 1024 |
| `pared.webp` | Pared de cal. Encaja por los lados | `… pared` |

```
blender -b --factory-startup -P tools/cuerda-pinza-papel.blender.py -- <carpeta> cuerda pinza clavo papel pared
blender -b --factory-startup -P tools/papeles-entrada.blender.py -- <carpeta> kraft negra lino verjurado pergamino
```
