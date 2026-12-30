# Cómo te encuentran: informe gratuito de un local (C32)

**Qué es.** Una hoja para llevar a la visita: qué ve quien busca ese restaurante en Google, y si sale cuando alguien pregunta a una IA. Con tres mejoras como mucho.

**Dónde.** Studio → «Herramientas comerciales» → «Cómo te encuentran». Solo la ve quien está en `COMERCIAL_USERS`.

**Dormido** con `INFORME_LOCAL_TEST`. En Producción no se enciende: es una herramienta de Food Studio, no un módulo de un restaurante.

## Cómo funciona

1. Una persona abre la ficha del local en Google Maps y apunta lo que ve. Nada se rastrea solo.
2. Cada dato lleva **de dónde sale y qué día se miró**. Se ponen solos y se pueden cambiar.
3. Pregunta a una IA como lo haría un cliente y apunta si sale el local.
4. Lo firma y lo imprime, o lo guarda en PDF. Una hoja A4.

## Reglas

- Lo que no se ha mirado sale como «Sin mirar». No se rellena ni se supone.
- Una mejora solo aparece si el dato la pide. La persona puede quitar las que quiera.
- Sin promesas de puestos, sin cifras nuestras y sin comparar con otros locales.
- Sin firma no se imprime. Cualquier cambio quita la firma.
- No se envía nada. El borrador se queda en ese navegador.
- «Ver un ejemplo» usa Casa Prueba y lo dice en la hoja: local y datos inventados.

## No repite lo que ya había

- El **informe de la carta** (C01, `menu-audit.js`) mira los platos: precio, foto, alérgenos. Éste mira lo que pasa antes de llegar a la carta.
- **Contestar reseñas** ya está en el Studio (ficha 29), con revisión humana.

## Lo que falta

- **Pedirlo desde la portada comercial:** faltan el correo de contacto y la privacidad. Es de Juan.
- **Avisar al dueño de una reseña nueva:** necesita la conexión oficial con Google y su permiso. No se ha hecho.
- **En inglés:** las herramientas de la visita están solo en español.

## Prueba

`tests/informe-local-e2e.mjs`: reglas, puerta del servidor, pantalla, 320 px, teclado e impresión. En Chromium y en el motor de Safari (`.github/workflows/informe-local.yml`).
