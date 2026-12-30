# Encargo para Codex: un arreglo en EX13

**Ya está hecho** en `experiencias/ex13-integrada`, por Claude y con permiso de Juan (30/12). No lo repitas: si sigues con EX13, trae ese cambio a tu rama.

Rama `experiencias/ex13-portada` (PR #474). Un solo cambio, en `labs/portada-noche/index.mjs`, y su prueba.

## Qué pasa

Si se toca «Estilo» y «Ver mi portada» dentro del mismo fotograma, las tres portadas en miniatura se pintan **después** de cerrar la pantalla. Quedan vivos tres lienzos con la foto del cliente, también después de `cerrar()`.

La persona no los ve y no salen del móvil. Pero la pieza promete que al cerrar no queda nada, y la prueba `cierre` falla a veces con la máquina cargada: `[3, 0]` en vez de `[0, 0]`.

## Causa

`estilo()` deja un `requestAnimationFrame(()=>pintaMinis())` pendiente. `limpiaPaso`, en `editar`, llama a `finPanel()` pero no vacía `pintaMinis`. Al llegar el fotograma, `recompon()` vuelve a llenar lienzos ya soltados.

## Arreglo probado en una copia

En `limpiaPaso` de `editar`, vaciar los dos después de soltar, como ya hace `abrePanel`:

```js
limpiaPaso=()=>{finPanel();finPanel=pintaMinis=()=>{};v.fin();D.clear()};
```

Sin el arreglo quedan 3 lienzos; con él, ninguno.

## Prueba que falta

Dentro de un mismo `evaluate`, `click()` en `#t-estilo` y en `[data-k=hacer]`. Esperar la imagen, cerrar y comprobar `[0, 0]`. Tiene que fallar sin el arreglo.

## Límites

Nada más. Sin tocar el aspecto, C11, `experiencias.*` ni otras ramas. Repetir las pruebas de las dos piezas en Chromium y WebKit, y decir el SHA.
