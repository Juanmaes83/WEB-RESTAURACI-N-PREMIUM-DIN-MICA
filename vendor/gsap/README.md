# GSAP 3.13.0 · servido desde casa (29/12/2026)

- **Origen:** paquete `gsap@3.13.0` de npm. Cuatro archivos de `dist/`, **sin tocar**: `gsap.min.js`, `ScrollTrigger.min.js`, `Observer.min.js` y `Flip.min.js`. Son idénticos, byte a byte, a los que antes se pedían a cdn.jsdelivr.net.
- **Quién lo usa:** `index.html` y `experiences/dish-stage/`.
- **Licencia:** no es MIT. Es la licencia «Standard No Charge» de GSAP (https://gsap.com/standard-license), gratuita también en webs comerciales. No se puede quitar el aviso de la cabecera de cada archivo. Tiene un límite que hay que conocer: ver `docs/LICENCIAS-Y-ORIGEN.md`.
- **Para cambiar de versión:** copiar los cuatro archivos del paquete nuevo y poner sus huellas en `tests/remote-resources-e2e.mjs`.
