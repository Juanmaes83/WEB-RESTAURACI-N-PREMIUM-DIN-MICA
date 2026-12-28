# Procedencia · Los envases para llevar (28/12/2026)

Ocho envases **propios**, hechos en 3D con Blender 5 (Cycles) y con código de este repo: caja de restaurante, de pizza, de hamburguesa, cubo asiático, caja de sushi, de curris y naan, de pastelería y bolsa de papel. Sin IA, sin modelos de terceros y sin créditos gastados.

Por cada envase, en `_fotogramas/<tipo>/` (al buscador de la biblioteca solo van el abierto y el cerrado):

| Archivo | Qué es |
|---|---|
| `00`–`20.webp` | El envase vacío, se forra y se llena |
| `21`–`44.webp` | Se cierra. Al revés, se abre |
| `NNm.webp` | Tres máscaras apiladas a media resolución: cartón por fuera, cartón por dentro y zona de impresión |
| `zonas.json` | Las cuatro esquinas del frente, la tapa y el interior en cada fotograma |

`mesa.webp` es la mesa vacía, común a todos.

El cartón sale **en blanco**, sin marcas. El color, el logotipo, los textos y el QR los pone la página.

La madera es `assets/momentos/mesa.webp` y la pizza `assets/biblioteca/internacional/pizza-napolitana.webp`. Las dos ya estaban en el repositorio.

```
python -W ignore tools/envases.blender.py <carpeta>/<tipo> <tipo> assets/biblioteca/internacional/pizza-napolitana.webp assets/momentos/mesa.webp 0-44 16 840
python3 tools/envases-capas.py <carpeta>
```

La mesa se hace igual, con el tipo `mesa` y 128 muestras.
