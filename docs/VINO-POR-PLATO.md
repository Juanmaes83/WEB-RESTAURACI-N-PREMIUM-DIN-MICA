# Un vino para cada plato del menú (B77)

Rama `bodas/b77-vino-por-pase`, 2/1/2027. **Dormida**, sin fusionar. Sin SQL: no guarda nada en la base.

## Qué es
Quien toma un menú de grupo abre el sumiller y ve **qué vino va con cada plato**, su precio, por qué, y qué beber si no quiere alcohol. La botella del plato abierto pasa delante en la bodega. Si puede elegir entre carne y pescado, toca lo suyo y cambia el vino.

Es la página del sumiller de siempre (`sumiller.html?r=<local>&pases=<menú>`), con su bodega, su letra y su «Avisar a la sala». Se llega desde la primera pregunta: «¿Vais a tomar un menú?».

## Reglas
- **Solo vinos de la bodega publicada y con existencias.** Un vino agotado no llega ni a la página. Se mira otra vez cada minuto y al volver a la pestaña: si se acaba uno, se quita, se dice cuál y sale otro.
- **Si no sabemos qué es un plato, no se inventa:** «Pregunta en la sala».
- **Lo que se comparte lleva un solo vino**, el que va bien con más platos, y se dice con cuáles.
- **Manda el dueño.** Puede elegir el vino de cada plato o decir que va sin vino. Si no toca nada, elige el sumiller con sus cuentas de siempre.
- **Qué bebida no lleva alcohol lo dice el dueño**, eligiéndola de su carta. El programa no lo deduce ni lo comprueba, y se lo avisa.
- No pide, no cobra y no guarda. Aquí no hay botón de pedir, así que un agotado no se puede pedir desde esta página.

## Dos llaves
1. `SUMILLER_TEST`, la de siempre. Nunca en Producción.
2. La casilla del dueño: Studio › Bodega › «Enseñarlo en el sumiller». **Nace apagada.** Sin ella, el servidor responde exactamente lo de antes y no se descarga nada más.

Se guarda en `modules.maridaje`. Los menús son los de «menús a tu gusto»; si «Tu fiesta» ofrece solo algunos, salen esos.

## Archivos
- `commerce/sumiller-pases.mjs`: las cuentas. `server/sumiller.mjs`: las manda con los vinos.
- `sumiller-pases.mjs`: la vista. `studio-maridaje.mjs`: el apartado del Studio.
- `commerce/sumiller.mjs`: reconoce cinco platos más (carrillera, cochinillo, lechón, rabo de toro, ceviche). Vale también para las tres preguntas.

## Pruebas
```
node tests/sumiller.mjs
node --import ./tests/support/local-resources.mjs tests/sumiller-e2e.mjs pases
node --import ./tests/support/local-resources.mjs tests/sumiller-e2e.mjs studio
```
Para verlo sin servidor: `sumiller-ensayo.html?pases`, con el sumiller encendido en el ensayo.

## Falta
- El visto bueno de Juan a su aspecto.
- Un enlace desde el presupuesto de «Tu fiesta» y desde la invitación. Esas páginas las cambian ahora la #552 y la #547: se pone cuando entren.
- Son los vinos de hoy. Para una boda dentro de seis meses, la página dice que los confirma el restaurante.
- Probarlo en un móvil de verdad.
