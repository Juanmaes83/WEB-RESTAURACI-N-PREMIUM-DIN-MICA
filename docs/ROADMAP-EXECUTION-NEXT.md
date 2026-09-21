# NEXT EXECUTION

**Estado operativo:** 21/09/2026  
**Hardening C se fusionó en `main` mediante:** `23b4e58fa9c57aa889f663428bc704f5887229ab`.

## Cerrado y verificado

- Production Hardening A — PR #53.
- Production Hardening B — PR #54.
- Production Hardening C — Mobile + Performance — PR #55.
- CI verde sobre el HEAD aprobado.
- Vercel correcto.
- Revisión visual humana desktop y móvil completada.
- Release E no ha sido implementada.

## Siguiente ejecución oficial

1. **Release E — GEO Authority, Citations & Indexation — INVESTIGACIÓN.**
   - inventariar qué datos existen ya en Release C Intelligence;
   - revisar APIs oficiales y permisos de Google Search Console, Bing Webmaster/IndexNow y señales de crawlers;
   - evaluar proveedores, límites, costes y estabilidad;
   - definir provenance, estados UNKNOWN/NOT_CONNECTED/NOT_MEASURED y almacenamiento histórico;
   - redactar el contrato multi-vertical antes de implementar.

2. **Release E — diseño e implementación**, sólo después de cerrar la investigación y aprobar el contrato.

3. **Project Model Final / Schema Freeze.**
   - `schemaVersion`, normalización, migraciones y round-trip.

4. **Platform Layer.**
   - Auth, Projects, Cloud Project State, Cloud Media y continuidad cross-computer.

5. **Preview / Publish comercial.**
   - draft/published snapshot, publish/unpublish y rollback básico.

6. **C2 Performance adicional**, sólo si las métricas de Hardening C demuestran necesidad.

7. **Product Proof V1.**
   - segundo restaurante creado desde el producto;
   - PC A → PC B → publish sin GitHub ni import/export manual.

8. **Mobile Studio Completion**, post-V1.

**Contexto canónico:** `docs/ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md`.
