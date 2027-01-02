# C47 · Rondas de mesa

2/1/2027. Rama `mesa/rondas`. **Dormida** con `RONDAS_MESA_TEST` (además hace falta `PEDIR_MESA_TEST`). El código impide encenderla en Producción sin el permiso de cada local. Cierra también B75: agrupar líneas, portavoz y límites de barra.

Sigue valiendo lo que Juan decidió el 30/12: **lo que se pide desde la mesa se paga en el móvil al pedir. No se suma a la cuenta.**

## Qué ve la mesa

1. Uno abre la ronda con su nombre. Es quien paga.
2. Los demás escanean el mismo QR y pulsan «Unirme a la ronda de Ana».
3. Cada uno elige desde su móvil. Se apunta solo y todos lo ven: la mesa desde arriba, un plato por persona, y la lista con nombres y precios.
4. Quien la abrió paga todo de una vez. Mientras paga, nadie puede cambiar nada.
5. Al cobrarse, todos leen «Ronda pedida».

Quien abrió la ronda puede sacar a alguien. Quien quiera pedir solo, puede: pedir sin ronda sigue igual.

## Qué ve el local

- **Cocina:** un solo pedido, con los platos iguales juntos y una nota: «Ronda 1 de Ana. Ana: 1 Arroz. Leo: 1 Croquetas».
- **Studio, «QR de mesa»:** qué es una ronda y cuántas bebidas de barra puede pedir cada persona en cada una. De serie, 3. Cuenta al publicar.

## Lo que decide el servidor

- **Dos rondas a la vez no se mezclan.** Cada línea es de una ronda. Nadie está en dos rondas sin pagar. Cada móvil ve solo los platos de la suya.
- **El precio**, con la carta publicada. El navegador no manda precios. Si al pagar el total ha cambiado, se avisa antes de ir al banco.
- **Si está pagada:** lo dice el pedido cobrado, no el móvil.
- **Los topes:** bebidas de barra por persona, 20 platos por persona, 50 por ronda, 12 personas por ronda y 4 rondas abiertas por mesa.
- **Lo agotado** se ve marcado y no se cobra.

## Casos raros

| Caso | Qué pasa |
|---|---|
| Se cierra la página del banco | La ronda espera. Quien paga puede seguir o volver a abrirla. A los 15 minutos se abre sola |
| Se vuelve a abrir, alguien añade algo y luego se cobra el pago viejo | Se da por pedido solo lo de ese pago. Lo añadido después sigue en el móvil de cada uno |
| Nadie toca la ronda en 3 horas | Desaparece |
| Sin conexión | Se dice, y lo elegido se guarda solo al volver |

## Privacidad

Del cliente solo se guarda el nombre que escribe. Lo ven su mesa y la cocina. La ronda se borra al abrir otra en ese local pasado un día: **si nadie abre otra, el nombre sigue guardado**. La nota del pedido se queda con el pedido. Cada móvil se reconoce con una clave al azar; a la base solo llega su huella.

## Cómo está hecho

| Pieza | Archivo |
|---|---|
| Cuentas, sin red | `commerce/ronda.mjs` |
| Servidor: `POST /api/quotes` con `action:'ronda-…'` | `server/ronda.mjs` |
| Base candidata, **sin aplicar** | `supabase/candidates/restaurant_table_rounds.sql` |
| Pantalla | `mesa-ronda.mjs`, `mesa-ronda.css`, `mesa-ronda-en.mjs`; la monta `mesa-pedir.mjs` |
| Pruebas | `tests/ronda-pg.mjs`, `tests/ronda-e2e.mjs` |

Sin funciones nuevas de Vercel. El cobro es el de «Pedir desde la mesa».

## Límites y sin comprobar

- Cada móvil pregunta cada 4 segundos mientras está en una ronda. No hay aviso instantáneo.
- Quien fotografía el QR puede ver los nombres de quienes abren rondas en esa mesa y unirse. Quien paga lo ve y puede sacarlo.
- La nota con nombres está en español.
- Las alergias se dicen al camarero.
- **Sin comprobar:** móviles de verdad, un pago real y varios móviles en la red de un local.

## Repaso de aspecto (2/1/2027, en la rama de «Tus locales»)

- En ordenador, la mesa y el pago van a un lado y lo de cada persona al otro. Antes era una columna estrecha en el centro.
- En ordenador, la barra «Ver la ronda» flota y no cruza toda la pantalla.
- En inglés, «Mesa 4» se lee «Table 4». Un nombre propio de mesa se queda como lo escribió el local.
- «€18.00» en inglés es correcto: el símbolo va delante y el decimal con punto. No se cambia.
- El nombre admite 40 letras y el campo no deja escribir más. El nombre cortado de la captura es el de la prueba, que lo intenta con más.
