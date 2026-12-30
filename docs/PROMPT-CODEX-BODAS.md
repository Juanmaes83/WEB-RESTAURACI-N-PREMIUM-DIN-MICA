# Encargo para Codex: cerrar Bodas

Copia lo de abajo.

---

Repositorio `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Lee `docs/AUDITORIA-BODAS.md` en la rama `docs/auditoria-bodas`.

Trabaja en `clientes/bodas-programa` (#477) y `clientes/bodas-rsvp` (#479). No sigas con #475 ni #476: no las borres ni las cierres.

1. **#477:** añade `tests/programa-evento.mjs` y `tests/programa-evento-e2e.mjs` a `.github/workflows/celebraciones.yml`, en Chromium y Safari, con sus rutas. `node tests/reglas.mjs` debe acabar en verde.
2. **#479:** trae la #477 ya corregida. Pon «Enlaces personales» detrás de «Ver quién ha contestado». `tests/invitaciones-e2e.mjs invitado panel` debe pasar sin cambiar las pruebas que ya existían.
3. **#479:** «Crear y copiar» no puede pisar la casilla del nombre. Capturas a 320, 390 y 1280 px.
4. **#479:** ejecuta en el flujo las partes `familia` y `unidades`, también en Safari.
5. Añade una prueba para cuando el navegador no deja copiar: el enlace tiene que quedar a la vista.

No añadas funciones. No enciendas nada, no apliques SQL y no toques Producción. Las PR siguen en borrador. Entrega el SHA de cada una y di qué no has probado.
