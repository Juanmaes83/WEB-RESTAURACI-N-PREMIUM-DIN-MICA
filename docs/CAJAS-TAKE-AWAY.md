# Cajas take away personalizables · Take-away packaging

**Encargo de Juan, 28/12/2026. Construido, dormido y pendiente de su OK visual**: ocho envases, personalización y panel del Studio. Cómo ha quedado está en «La caja que se abre». Falta el PDF para imprenta, los desayunos y elegir qué datos van en cada cara. Amplía «La caja que se abre» ([`LA-CAJA-QUE-SE-ABRE.md`](LA-CAJA-QUE-SE-ABRE.md)).

> «Las cajas deben ser de todo tipo de take away: cajas de desayunos, cajas de pizza, cajas de restaurante, cajas de comida asiática, y que puedas personalizar desde añadir logo, naming, datos comerciales, QR, diferentes colores de branding, etc.»

## De dónde partía

Una sola caja de cartón, con una etiqueta que llevaba nombre, color y referencia.

## Qué pide Juan

### 1. Tipos de caja

| Tipo | Forma | Dentro, siempre como ambiente |
|---|---|---|
| Desayunos | Caja baja con asa o ventana | Bollería envuelta, vaso con tapa, servilleta |
| Pizza | Cuadrada y plana, tapa de una pieza | Papel antigrasa. La pizza solo si el local pone su foto |
| Restaurante | La de ahora | Paquetes, tarro y cubierto |
| Comida asiática | Cubo plegado con asa de alambre, y caja bento | Palillos, salsa, paquetes |
| Más adelante | Bolsa de papel con asas, caja de hamburguesa, caja de tarta, bol con tapa | Según el tipo |

El local elige la suya en el Studio. Si no elige, sale la de restaurante.

### 2. Personalización

| Dato | De dónde sale | Regla |
|---|---|---|
| Logo | La marca publicada | Si no hay, el nombre escrito. Nunca un logo inventado |
| Nombre y lema | La marca publicada | Nombres largos se ajustan sin cortarse |
| Datos comerciales | Teléfono, dirección, web y redes publicados | Solo los que el local active. Los vacíos no salen |
| QR | A la carta, al pedido, a opinar o al club | Dirección propia del local. Debe leerse con un móvil de verdad |
| Color del cartón, interior, papel y etiqueta | Colores de marca o a elegir | El texto cambia solo a claro u oscuro para leerse |
| Acabado | Kraft, blanco o negro mate | Son materiales, no filtros encima |
| Dónde va cada cosa | Tapa, frente, lateral e interior de la tapa | Con vista previa en vivo |

Todo en español y en inglés, con la marca y los controles de la plataforma.

## Cómo hacerlo

1. **Modelos en Blender.** Partir de `tools/caja-pedido.blender.py` y sacar a parámetros la forma, la tapa y el contenido. Un modelo por tipo y los mismos 72 fotogramas, con los mismos tramos. Así `commerce/caja.mjs` no cambia.
2. **Cartón en gris neutro.** Renderizar el cartón sin color, con su luz y su sombra, y una máscara de qué es cartón. El color de marca se multiplica en la página. No hace falta un render por color.
3. **Zonas imprimibles.** Ampliar `etiqueta.json`: por cada fotograma, las cuatro esquinas de tapa, frente, lateral e interior, y si se ven. Logo, textos y QR se dibujan encima con perspectiva real. La cuenta actual usa tres esquinas; para la tapa al abrirse hacen falta las cuatro.
4. **Oclusión.** Cuando un paquete o la tapa tape una zona impresa, la máscara tiene que recortarla.
5. **Studio.** Pestaña «Cajas»: tipo, colores, qué datos salen, destino del QR, vista previa y guardar. Se guarda en `modules.packaging`, con `project-model.js`. Sin tablas nuevas.
6. **Exportar para imprenta.** Después: un PDF plano con logo, datos y QR para el fabricante. Las medidas las pone el local.

## Lo que no se salta

- La caja se sigue abriendo **solo** con el estado «listo».
- La caja no dice qué platos hay. Lo pedido está en la lista.
- Hiperrealista. Render propio, sin IA salvo permiso de Juan.
- Dormida con `CAJA_TEST` hasta la auditoría de Muse y el OK visual de Juan.

## Se da por hecho cuando

- Los cuatro tipos se ven bien en los cinco momentos: vacía, llena, cerrada, abierta y recogida.
- El QR se lee en una foto de la página y en un móvil real, en claro y en oscuro.
- Probado con nombre largo, sin logo, con logo claro y oscuro, y con colores muy claros y muy oscuros.
- 320 px, sin movimiento, español e inglés, Chromium y motor de Safari.
- Cada tipo pesa menos de 3 MB y solo se descarga el elegido.

## Orden propuesto

1. Colores, logo, datos y QR sobre la caja de restaurante.
2. Pizza.
3. Comida asiática.
4. Desayunos.
5. Panel del Studio y PDF para imprenta.
