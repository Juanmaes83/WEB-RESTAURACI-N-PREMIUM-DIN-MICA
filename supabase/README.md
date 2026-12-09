# Platform Layer · borradores privados y guardado versionado

Primer corte del bloque [Platform Layer](../docs/ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md). La migración prepara PostgreSQL/Supabase para guardar múltiples borradores por cuenta con el [Project Model v5](../docs/PROJECT-MODEL-FINAL-SCHEMA.md). El contrato del producto sigue siendo v5.

- Supabase Auth aporta la identidad mediante la sesión y `auth.uid()`. El servidor asigna el propietario y el UUID. Políticas RLS de lectura, creación y actualización limitadas al propietario con una cuenta autenticada no anónima. Los roles del navegador carecen de permiso para cambiar propietario o UUID, y no tienen acceso a borrado.
- Guardar requiere comparar `id` y la versión leída y enviar la versión siguiente. Un filtro que no encuentra filas o un conflicto `40001` obliga a recargar o reconciliar el borrador. El motor de base de datos rechaza los guardados obsoletos también si se omite accidentalmente el filtro de versión.
- El trigger verifica el envelope v5 y acota el tamaño a 1 MiB. La aplicación seguirá siendo responsable de validar los campos de dominio y las referencias a medios antes de guardar. La fila es la fuente de identidad, propietario, estado de borrador, revisión y timestamps.
- Los permisos de columnas y las políticas RLS se prueban juntos. Publicar, sincronizar Media, gestionar sesiones desde Studio y abrir el mismo proyecto en dos dispositivos son entregables posteriores. Este corte aún no conecta el Studio ni el despliegue existente de Vercel a una base.

## Prueba

La migración y `tests/restaurant_projects.sql` son SQL ejecutable. Ejecutar contra una base de pruebas aislada con el esquema `auth` de Supabase. `psql -v ON_ERROR_STOP=1 -f <migración> -f supabase/tests/restaurant_projects.sql` comprueba dos cuentas, dos borradores, propiedad, escrituras con revisión y denegaciones. El archivo de prueba revierte su transacción. En la revisión local se puede usar un PostgreSQL embebido con roles y funciones Auth de prueba; el gate de sesión real corresponde a la integración con un sandbox Supabase dedicado.

En la cuenta consultada no se identificó un proyecto Supabase dedicado a Restauración Premium. Las bases existentes corresponden a otros proyectos. La migración se entrega en una rama para revisión y ejecución posterior en la base de pruebas que se asigne a Restauración.

## Studio y publicaciones privadas en Preview

Usa un proyecto Supabase dedicado a Restauración y un despliegue Vercel Preview. Aplica en el sandbox las migraciones de `supabase/migrations` en orden y crea una cuenta de prueba con email y contraseña en Supabase Auth. Configura `RESTAURANT_SANDBOX_URL` con la URL HTTPS del sandbox y `RESTAURANT_SANDBOX_PUBLISHABLE_KEY` con su clave publicable `sb_publishable_…` en el ámbito **Preview** de Vercel.

1. Abre `/?cloud=1`, inicia sesión y crea LÚMINA y MAREA desde **Mis restaurantes**.
2. En cada proyecto abre Studio, selecciona un motor distinto en **Motion**, sube un archivo distinto en **Platos** o **Media** y espera la confirmación de guardado.
3. En otro equipo abre la misma URL de Preview, inicia sesión con la misma cuenta y recupera ambos proyectos desde **Mis restaurantes**. Comprueba el motor, la carta y los archivos en el visor de Studio.
4. En **Proyecto**, usa **Publicar en Preview** y abre la versión publicada. Repite con ambos restaurantes. Verifica los medios y cambia el borrador después de publicar para comprobar que la versión anterior conserva sus datos.
5. Con otra cuenta verifica que los proyectos, las publicaciones y sus medios siguen siendo privados.

La publicación guarda una copia de la revisión v5 por restaurante. La versión publicada queda disponible en lectura con la cuenta propietaria en Preview. Los archivos de Marca, Media y Platos se guardan en un bucket privado con rutas por proyecto. Cada sustitución crea un objeto nuevo para conservar los archivos de las versiones publicadas. El acceso desde otras cuentas, la publicación pública y la sincronización de medios de módulos adicionales quedan fuera de este corte.

`supabase/tests/restaurant_preview_publications.sql` comprueba la copia inmutable, los reintentos, los medios y el aislamiento por cuenta. `tests/restaurant-cloud-preview-e2e.mjs` usa Chromium y simula las respuestas de Supabase para verificar el flujo en dos contextos nuevos. La prueba local requiere `playwright@1.55.0` y `gsap@3.13.0`. Ejecuta `RESTAURANT_CHROMIUM=/usr/bin/chromium node tests/restaurant-cloud-preview-e2e.mjs` si usas Chromium del sistema.
