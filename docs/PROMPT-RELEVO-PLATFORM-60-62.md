# Relevo de Platform Layer · PR #60 y #62

## Lo que debe hacer Juanma en la nueva cuenta de ChatGPT/Codex

1. Conectar GitHub a la cuenta nueva y dar acceso al repositorio privado `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`.
2. Conectar y autorizar **Supabase** y **Vercel** en el espacio de trabajo que usará Codex. En Supabase, elegir la organización del sandbox de Restauración. En Vercel, elegir el equipo y proyecto `restaurant-class20-review` y comprobar que el acceso incluye Preview. Si una integración no está disponible en esa cuenta, completar personalmente la autenticación oficial del servicio o del CLI en el entorno de ejecución. Guardar credenciales en la configuración segura del entorno. No pegarlas en el chat.
3. Si ya hay un proyecto Supabase dedicado a Restauración, indicar su **nombre o URL de panel**. Si no existe, confirmar que se puede crear uno dedicado en el plan gratuito y en qué organización. No usar `rubik-preview`, producción ni una base de otro producto.
4. Tener disponible un segundo equipo para la comprobación final. Codex hará primero la prueba con perfiles independientes y explicará el recorrido manual que quede pendiente.

## Prompt para copiar

> Continúa el cierre de Platform Layer del repositorio privado `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Responde en español. Lee este documento desde la rama `docs/relevo-platform-60-62` y comprueba los HEAD remotos de main y de los PR #60 y #62. He autorizado revisar, probar y preparar el sandbox de Supabase y Vercel Preview. No lances GitHub Actions, no cambies producción, no uses rubik-preview y no fusiones sin mi autorización específica. Usa los conectores Supabase y Vercel si están disponibles y el CLI oficial con la sesión autorizada como alternativa. Avanza hasta el primer bloqueo que necesite mi intervención y pídeme sólo la acción concreta. No solicites credenciales por chat.
>
> #60 prepara los borradores privados y el control de revisiones. #62 se apoya en #60 y añade guardado de Studio, medios privados y publicación versionada en Preview. Valida primero sus revisiones y el estado del sandbox. Si el entorno dedicado está autorizado, aplica las migraciones en orden y ejecuta sus suites SQL. Configura únicamente en Vercel Preview `RESTAURANT_SANDBOX_URL` y `RESTAURANT_SANDBOX_PUBLISHABLE_KEY` con la URL HTTPS y la clave publicable del sandbox. Comprueba qué SHA se desplegó. Usa dos cuentas sintéticas y dos perfiles para probar guardado y recuperación de LÚMINA y MAREA, imágenes distintas, publicación privada, conservación de la versión publicada tras editar y denegación de acceso a la segunda cuenta. Confirma la prueba entre equipos cuando sea posible. Deja constancia de resultados, SHA, URL del Preview y cualquier paso pendiente. Si hay un fallo real, corrige su causa y vuelve a probar sin debilitar aserciones.

## Estado guardado al 14/12/2026

| Revisión comprobada | SHA |
|---|---|
| main | `eac361bbf982b958ce69bb4ab582eb7676a7f50e` |
| #60, `feature/platform-private-project-drafts` | `137f17da4649af4c9c456cdb50819f748a18a6e1` |
| #62, `feature/platform-studio-preview` | `dc52e42df384bea9c58e86eeb2a089198c6c2122` |

- Ambos PR seguían en borrador. Los dos se integraron localmente con main sin conflictos. Pasaron PGlite 0.6.3, el contrato de Project Model, el contrato estático y la generación de Preview. En #62 pasaron ocho ejecuciones de navegador, incluyendo la prueba con API simulada y las regresiones de Studio con y sin recursos locales.
- Se levantó un Supabase real **local** con Docker. Pasaron las dos migraciones y sus suites SQL en su PostgreSQL real. El navegador usó Auth, PostgREST y Storage reales del sandbox local. Un perfil guardó LÚMINA y MAREA. Otro perfil recuperó ambos con sus imágenes y abrió las publicaciones privadas. La segunda cuenta no vio proyectos ni pudo abrir sus enlaces privados. El endpoint de configuración de Vercel se sustituyó en la prueba local por una respuesta de Playwright.
- Falta Supabase **remoto** dedicado, Vercel **Preview** conectado a dicho sandbox y la validación real entre equipos. Al cierre, esta cuenta no tenía sesión de los CLI ni herramientas de esos conectores en el chat. No se modificaron proyectos remotos ni producción.
- Los repos `Juanmaes83/supabase` y `Juanmaes83/cli-SUPABASE` son código fuente de la plataforma y su CLI. El acceso a esos repos es independiente del acceso a un proyecto Supabase alojado.

## Reproducir sólo si cambia el código o hace falta diagnosticar

- Trabaja en una copia de #62. Sigue `supabase/README.md`. El runner [supabase-local-e2e.mjs](platform-layer/supabase-local-e2e.mjs) se ejecuta con el directorio de trabajo puesto en esa copia. Requiere Playwright 1.55, GSAP 3.13, Chromium funcional, Docker y el CLI oficial de Supabase. Se comprobó con Chromium Headless Shell de Debian 156.
- Arranca una instancia Supabase local dedicada con las dos migraciones y ejecuta `supabase/tests/restaurant_projects.sql` y `supabase/tests/restaurant_preview_publications.sql` contra su PostgreSQL de pruebas. Si hay poco espacio en Docker, desactiva en el config local los servicios ajenos a la prueba, como Studio, Realtime, correo, Edge y Analytics, manteniendo Auth, Storage, PostgREST y la API.
- Ejecuta el runner con `API_URL`, `ANON_KEY` (o `PUBLISHABLE_KEY`) y `SERVICE_ROLE_KEY` obtenidos de `supabase status -o env` **del sandbox local**, sin imprimir sus valores. Usa `RESTAURANT_CHROMIUM` para indicar el binario si hace falta. El runner sólo admite una API de loopback y crea dos cuentas sintéticas con la credencial administrativa local.
- En Codex Cloud, el CLI marcó Auth como no saludable porque el chequeo interno de localhost recibió 403 vía proxy. Se usó `supabase start --ignore-health-check` para ese sandbox y se verificó la operación real de Auth, Storage y PostgREST con el recorrido completo. Si reaparece, confirma la causa antes de aplicar ese ajuste local. No guardes perfiles, credenciales ni salidas de `supabase status` en Git.
