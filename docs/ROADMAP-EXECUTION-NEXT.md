# NEXT EXECUTION

> **Actualización 12/12/2026 (noche): fases B y A cerradas.** `main` = `ca8cc75`.
> - **Fase B · consolidación: HECHA.** Integración #92 fusionada, con la CI completa en verde.
> - **Fase A · línea de motores: HECHA**, salvo lo que espera una decisión del usuario.
>   - Hecho:
>     - Class 26–47;
>     - Corte N (medios de MAREA) y Corte O (Class 44, profundidad de la home);
>     - variantes 5.1, 5.3, 5.5 y 5.7–5.13;
>     - biblioteca de imágenes DEMO (#110–#113) y 16 presets DEMO (#115);
>     - modo caja de Class 35 (#117 y #119).
>   - Pendiente de decisión: variantes 5.2 y 5.4 (coste de vídeo), 5.6 (proponerla antes) y la heladería en cubetas.
> - **Siguiente bloque canónico: Fase C · Platform Layer.** Espera al usuario: proveedor (Supabase), proyecto, región y plan, inicio de sesión y almacenamiento.
> - Luego, en orden: D, E, F, G y H, como se describen abajo. Qué necesita cada fase del usuario: `docs/FASES-C-H-QUE-HACE-FALTA.md`.
> - Balance vivo de lo que falta: `docs/CONTINUAR-2026-12-12.md`, sección «Balance 12/12/2026 (noche)».
>
> Las líneas de «Estado operativo» y «main actual» de más abajo son las del 21/09/2026; se conservan como histórico.

> **Actualización 11/12/2026: ampliación de motores por decisión del usuario.**
> Después del cierre del 21/09, el usuario abrió una línea de **motores nuevos a partir de vídeos y prompts de referencia** (Class 27 a 43). Así se cambió el orden de abajo: la Platform Layer sigue siendo canónica, pero va **después** de consolidar e integrar esa línea. El estado vivo y el detalle están en `docs/ESTADO-MOTORES-Y-PENDIENTES.md` (sección 13).
>
> **Orden vigente:**
> 1. **Fase B · consolidación:** integrar todo lo creado y validado, sin errores (PR de integración #92 `review/motores-27-30` → `main`, CI completa, pruebas en serie con red y con recursos locales, revisión visual humana) y fusionar de forma segura. Fusionar en `main` despliega Producción: sólo con el «sí» explícito del usuario.
> 2. **Fase A · cerrar la línea de motores:** profundidad de Chef, Atmósfera y Origen; variantes 5.1 a 5.13.
> 3. **Fase C · Platform Layer** (abajo), **D** Preview / Publish comercial, **E** conexiones reales de Release E, **F** Product Proof V1, **G** C2 Performance (si las métricas lo justifican) y **H** Mobile Studio Completion.
>
> Encontrado en la consolidación: el Schema Freeze v5 (#57) perdía al recargar la configuración del Scroll Traveler, los motores de experiencia y algunas extensiones. Se arregla en `fix/proyeccion-v5-recarga`.

**Estado operativo:** 21/09/2026  
**main actual:** `9fc3bc82283c68ff85b8e76015b4cf3df3ebf49b`  
**Hardening C:** cerrado y fusionado mediante PR #55.  
**Release E:** cerrada y fusionada mediante PR #56.  
**Project Model Final / Schema Freeze v5:** cerrado y fusionado mediante PR #57.

## Cerrado y verificado

- Production Hardening A — PR #53.
- Production Hardening B — PR #54.
- Production Hardening C — Mobile + Performance — PR #55.
- Release E — contrato E1–E4 implementado dentro de Intelligence — PR #56.
- Project Model Final / Schema Freeze v5 — PR #57.
- CI focalizado y revisión visual humana aprobados en las fases correspondientes.
- Vercel validado en las fases correspondientes.
- Release E no simula conexiones externas ni inventa métricas.

## Estado actual

El contrato canónico v5 está congelado y documentado en `docs/PROJECT-MODEL-FINAL-SCHEMA.md`. El cierre operativo completo está en `docs/PROJECT-STATE-CLOSEOUT-2026-09-21.md`.

## Siguiente bloque canónico: Platform Layer

1. Auth y aislamiento por cuenta.
2. Projects y selección de restaurante.
3. Cloud Project State como fuente de verdad.
4. Cloud Media y referencias estables.
5. Autosave, versiones y conflictos.
6. Continuidad PC A → PC B con el mismo proyecto y media.

## Después de Platform Layer

1. Preview / Publish comercial.
2. Conexiones server-side de Release E, sólo con proveedores, permisos, secretos y provenance aprobados.
3. Product Proof V1: segundo restaurante y continuidad cross-computer sin import/export manual.
4. C2 Performance sólo si las métricas lo justifican.
5. Mobile Studio Completion post-V1.

La edición móvil completa no bloquea V1; la web pública sí debe seguir siendo responsive.

## Línea paralela en borrador: motores desde referencias

Los motores nuevos a partir de vídeos y prompts de referencia (PR #64 a #69, todas en borrador) y la lista completa de lo pendiente están en `docs/ESTADO-MOTORES-Y-PENDIENTES.md`. No cambian el orden canónico de arriba.

> 12/12/2026: esa línea ya no está en borrador. #64 a #76 y el resto de motores (Class 27–47) están fusionados en `main` a través de #92 y de las PR posteriores.
