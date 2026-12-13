# Fases C–H: qué falta y qué hace falta del usuario (12/12/2026)

> Estado de partida: `main` con la Fase B integrada (#92, #70, #96) y la Fase A casi cerrada: Class 44 (#97), clip nocturno (#98) y Class 45 (#100) fusionados; variantes 5.5/5.9 (#99), 5.8 (#101) y 5.12 en revisión. Detalle vivo en `docs/ESTADO-MOTORES-Y-PENDIENTES.md`.

Este documento separa dos cosas: lo que se puede avanzar sin cuentas ni proveedores, y lo que espera una decisión, una cuenta o una credencial del usuario. Nada de esto se simula: si una conexión no existe, el producto muestra «sin conectar», nunca datos inventados.

## Fase C · Platform Layer (#60, #62 y #63, borradores)

**Qué hay.**
- #60 trae la base PostgreSQL/Supabase de proyectos privados: el propietario sale de la sesión, RLS por cuenta, snapshot v5 y guardado con revisión.
- La prueba local se hizo con PGlite: LÚMINA y MAREA quedan separados, y la lectura cruzada y las revisiones obsoletas se rechazan.
- #62 trae la persistencia en el Studio y las publicaciones privadas en la Preview.
- #63 es la órbita configurable y va encima.
- Las tres quedan fuera de la integración a propósito.

**Qué falta en el código.**
- Inicio de sesión en el Studio.
- Conexión a la Data API.
- Cloud Media con referencias estables.
- Autoguardado, versiones y conflictos.
- Continuidad entre dos ordenadores.

**Qué hace falta del usuario.**
1. **Proveedor.** Hay que confirmar Supabase, que es lo que asume #60. En las cuentas consultadas no hay un proyecto Supabase dedicado a Restauración.
2. **Crear el proyecto.** Puede crearlo el usuario, o puede autorizarme a crearlo desde el conector, decidiendo antes la región, el plan y el coste. Hecho eso, se aplica la migración de #60.
3. **Inicio de sesión.** Hay que elegir el método: correo con enlace mágico, Google u otro. Si es OAuth, el usuario configura las credenciales en el panel del proveedor; yo no manejo secretos.
4. **Archivos (Cloud Media).** Hay que elegir dónde se guardan: Supabase Storage o Vercel Blob.
5. **Orden de integración.** #60 → #62 → #63, o reescribir #60 y #62 sobre el `main` actual, que ha cambiado mucho desde entonces. Lo recomendable es la segunda opción.

## Fase D · Preview / Publish comercial

**Qué falta.** Publicar no puede seguir siendo una copia local: tiene que ser un estado del proyecto en la nube con su URL de Preview y su paso a producción.

**Qué hace falta del usuario.**
- Que la Fase C esté hecha, porque necesita la cuenta y el Project State en la nube.
- Una decisión sobre el destino de la publicación: un subdominio por restaurante o un dominio propio.
- El nombre y el dominio de la marca comercial.

## Fase E · conexiones reales de Release E

**Qué hay.** El contrato de Release E está cerrado (docs `SEO-GEO-RELEASE-E-*`) y el Studio muestra el estado «sin conectar».

**Qué hace falta del usuario, conexión por conexión.**
- **Google Search Console:** una propiedad verificada del dominio y la autorización OAuth de la cuenta propietaria.
- **Bing Webmaster:** el sitio verificado y la clave de la API.
- **IndexNow:** la clave publicada en el dominio. Es sencillo, pero necesita un dominio real.
- **Crawlers y citas de IA:** elegir un proveedor de registros o de analítica; por ejemplo, los registros de Vercel del dominio de producción.
- **Backend:** hace falta un servidor para guardar los secretos y el historial. Vercel Functions con Fluid Compute es la opción natural si el despliegue sigue en Vercel.

Sin un dominio en producción ninguna de estas conexiones da datos reales.

## Fase F · Product Proof V1

- Segundo restaurante, con MAREA como candidato, y continuidad entre ordenadores sin importar ni exportar a mano.
- Depende de C y D.
- Del usuario hacen falta los contenidos reales de MAREA, o la aprobación para usar material DEMO marcado como tal.

## Fase G · C2 Performance

Se puede medir sin nada del usuario. Resultado en el **anexo G** al final de este documento. Se optimiza sólo si las métricas lo justifican.

## Fase H · Mobile Studio Completion

Va después de V1. La web pública ya es adaptable. Lo que falta es que el Studio se pueda usar en el móvil. Se puede adelantar el diseño, pero conviene no construirlo antes de que C fije el modelo de guardado.

## Resumen de lo que necesito del usuario, por orden

1. Confirmar Supabase como proveedor, y quién crea el proyecto y en qué región y plan.
2. El método de inicio de sesión del Studio.
3. Dónde se guardan los archivos: Supabase Storage o Vercel Blob.
4. El dominio de producción, porque lo necesitan D y E.
5. Para E, verificar el dominio en Search Console y en Bing y autorizar las cuentas.
6. Para F, los contenidos de MAREA o la aprobación para usar material DEMO.

## Anexo G · medición de rendimiento (12/12/2026)

**Cómo se midió.**
- `tests/hardening-c-performance.mjs` sobre `main` `81e55d4`: Chromium 390×844, Chromium 1440×900 y WebKit 390×844.
- Navegador en frío y servidor local; 3 pasadas, con la mediana.
- Se compara con la línea base del 18/09 (`docs/hardening-c-baseline-2026-09-18.json`).
- Son datos de laboratorio, no Core Web Vitals de campo. Las imágenes de otro dominio no siempre dan su tamaño (9 sin medir).

| | Línea base 18/09 | Hoy (`81e55d4`) |
|---|---|---|
| Peticiones (Chromium 390) | 108 | 42 |
| JS / CSS / imágenes | 60 / 20 / 26 | 20 / 10 / 10 |
| Bytes transferidos | 2,73 MB | 0,51 MB |
| DCL (Chromium 390) | 296 ms | 165 ms |
| LCP (Chromium 390 / 1440) | 448 / 612 ms | 184 / 192 ms |
| CLS (Chromium 390 / 1440) | 0,110 / 0,032 | **0,112** / 0,032 |
| Scripts del Studio al inicio | 9 | 1 (`class5-studio-motion.js`) |
| Módulos opcionales al inicio | 4 | 0 |

**Lectura.**
- Los motores nuevos (Class 27–47) no se descargan al inicio, salvo `class44-home-depth.js`.
  - Ese archivo pesa 9,5 KB más 0,7 KB de CSS, y es lo esperado: la profundidad es ahora el estilo por defecto de Origen, Atmósfera y Chef.
  - Sus capas se piden solo cuando la sección se acerca.
- No hay errores de JavaScript ni peticiones fallidas.
- La única métrica fuera de objetivo era el **CLS en móvil, 0,112**, por encima de 0,1. Ya estaba en la línea base.
  - La causa es que el texto del hero llega por JS y el bloque crece y sube a los 161 ms.
- **Optimizado** en #103, con una regla CSS y sin JS: CLS 0,112 → 0,010 en móvil y 0,032 → 0,001 en escritorio, sin cambiar el peso ni las peticiones.

**Lo que no se optimiza ahora, y por qué.**
- **`load` de unos 1,85 s en Chromium.** Lo marcan las fotos de otro dominio (platos de 2048 px) que se siguen descargando después del primer pintado. No afecta al LCP (unos 190 ms) ni a la interacción. Con un dominio de producción, Vercel Speed Insights daría datos de campo; activarlo necesita el «sí» del usuario.
- **Fotos de plato de 2048 px** en la órbita, la Carta apilada (#102) y otros motores. Una variante de unos 800 px por plato ahorraría transferencia en móvil. Conviene hacerlo junto con Cloud Media (Fase C), que es donde vivirán las referencias estables de cada foto.
