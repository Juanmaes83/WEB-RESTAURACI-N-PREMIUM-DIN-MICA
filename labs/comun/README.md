# Conexión con la carta

El anfitrión pasa opciones al montar y ejecuta la función de cierre al cambiar de local. Si faltan platos se lanza un error antes de insertar la interfaz. Cada grupo contiene títulos es/en e items con identificadores de la carta o entradas con id. El menú es la fuente de disponibilidad, imágenes, precios y alérgenos.

```js
const options = {
  lang:'es', brand:'Casa Alba',
  menu:[{id:'p1',es:'Pizza',en:'Pizza',image:'/pizza.webp',
         price:'14,50 €',allergens:['gluten'],available:true}],
  actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],
  onAction:({experience,action,ids})=>abrirFicha(ids)
};
```

La muestra ilustra una entrada. Completar el mínimo propio de cada juego. Se apartan fichas incompletas, agotadas o duplicadas. Solo se admiten fotos del origen o HTTPS. Precio opcional ya formateado. Un valor nulo de alérgenos pide consultar al equipo, una lista vacía indica que la casa no declara ninguno. Nunca garantiza seguridad alimentaria.

Sin callback o sin acciones no hay botones comerciales. Hasta dos acciones. Un error permite reintentar. El anfitrión debe volver a validar disponibilidad y permisos antes de cualquier operación. En el laboratorio solo se comunica la selección. Sin altas, pagos ni reservas.

## Comprobación previa
Usar revisarCarta(menu,{min:8,max:21,experience:'EX01'}) con los límites de la modalidad. Devuelve platos, apartados con index/id/motivo, avisos y puedeMontar según cantidad. Verificar por separado grupos, predicciones y confirmaciones de cada modalidad. EX05 avisa por debajo de seis fichas etiquetadas. Se permiten nombres largos, imágenes repetidas y fichas sin imagen. Los alérgenos admiten texto o pares {es,en}.

## Referencia opcional
Si el anfitrión pasa options.ref, los avisos conservan esa referencia junto a experience, action e ids. Sin referencia se conserva el formato anterior. En EX12 se genera ref con tipo evento e id del evento. Las acciones independientes de la carta envían ids vacío. El anfitrión debe verificar la referencia y los permisos antes de actuar.
