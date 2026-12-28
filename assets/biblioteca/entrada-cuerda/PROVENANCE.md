# Procedencia · La Entrada y La Cuerda de la Casa (28/12/2026)

Diez imágenes **propias**, hechas en 3D con Blender 5.2 (Cycles) y con código de este repo. Sin IA, sin fotos ni modelos de terceros, sin créditos gastados. Orden de Juan del 28/12: «tenemos Blender instalado… adelante».

| Archivo | Qué es | Cómo se rehace |
|---|---|---|
| `cuerda.webp` | Cuerda de yute de tres cabos, con pelusa. Encaja por los lados | `tools/cuerda-pinza-papel.blender.py … cuerda`, a 512 × 256 |
| `pinza.webp` | Pinza de haya con muelle | `… pinza`, a 720 de alto |
| `clavo.webp` | Cabeza de clavo | `… clavo`, a 96 × 96 |
| `papel.webp`, `papel-kraft.webp`, `papel-negra.webp`, `papel-lino.webp`, `papel-verjurado.webp`, `papel-pergamino.webp` | Los seis papeles: relieve, trama y fibras calculados, con luz rasante. Se repiten sin junta | `tools/texturas-relieve.py`, a 1024 × 1024 |
| `pared.webp` | Pared de cal con pasadas de llana. Encaja por los lados | `… pared` de Blender y encima `tools/texturas-relieve.py <carpeta> <render>` |

Los papeles y la pared se rehicieron el 28/12 por la tarde: Juan no apreciaba las texturas. El contraste de cada una se mide al hacerla: el algodón pasa de 4 a 11, la cartulina negra de 2 a 10 y la pared de 6 a 11 (desviación sobre 255). `tools/papeles-entrada.blender.py` y `tools/papel-repetible.py` hacen los de antes.

```
blender -b --factory-startup -P tools/cuerda-pinza-papel.blender.py -- <carpeta> cuerda pinza clavo papel pared
blender -b --factory-startup -P tools/papeles-entrada.blender.py -- <carpeta> kraft negra lino verjurado pergamino
```
