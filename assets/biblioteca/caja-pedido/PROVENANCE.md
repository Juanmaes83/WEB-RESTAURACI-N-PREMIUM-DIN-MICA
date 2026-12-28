# Procedencia · La caja del pedido (28/12/2026)

72 fotogramas **propios**, hechos en 3D con Blender 5.2 (Cycles) y con código de este repo. Sin IA, sin fotos ni modelos de terceros, sin créditos gastados.

| Fotogramas | Qué se ve |
|---|---|
| `00` | La caja vacía y abierta |
| `01`–`08` | Se forra con papel |
| `09`–`32` | Se llena |
| `33`–`44` | Se cierra |
| `45`–`60` | Se abre |
| `61`–`71` | Se cierra y se la llevan. Queda la mesa |

`etiqueta.json` trae las cuatro esquinas de la etiqueta en cada fotograma, para escribir encima el nombre del local y la referencia.

La madera de la mesa es `assets/momentos/mesa.webp`, que ya estaba en el repositorio.

```
blender -b --factory-startup -P tools/caja-pedido.blender.py -- <carpeta> assets/momentos/mesa.webp 0-71 160 1200
```

Después, a 960 × 720 en WebP.
