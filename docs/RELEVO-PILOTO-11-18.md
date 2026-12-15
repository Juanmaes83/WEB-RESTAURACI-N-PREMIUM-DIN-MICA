# Relevo · 15 diciembre 2026

Repositorio Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. main remoto 948b75e. Rama local integracion/piloto-privado, integración funcional 154df69. Paquete incremental sobre 948b75e. Desde un clon con esa revisión, verificar con git bundle verify /ruta/piloto.bundle e importar en una rama nueva con git fetch /ruta/piloto.bundle refs/heads/integracion/piloto-privado:refs/heads/revision/piloto-11-18. Revisar diferencias antes de publicar. No fusionar el conjunto directamente a main.

Incluye ramas de #177 y #180 y correcciones locales de 04 y 06, 07 y 10. Nuevas fichas 11 f888ab7, 13 dbf7bf9, 16 d0da4b2 y 18 b87231d. Ver docs/FICHA-* y docs/PRIVACIDAD-04.md. No incorpora los candidatos SQL ni las ramas #176, #178 y #179. Las cinco PR siguen en borrador. #177 integration y #180 class32 aún figuran en rojo en GitHub. No se repitió la suite completa ni se lanzaron Actions. No se publicó ni se modificaron servicios.

## Pruebas focalizadas

Node 24, Playwright 1.55, Chromium del sistema y GSAP 3.13. En serie, node tests/X.mjs y node --import ./tests/support/local-resources.mjs tests/X.mjs. QA_DIR externo para capturas. OK indica la última ejecución de cada prueba, no una certificación de la ficha.

| X | Normal | Recursos locales |
|---|---|---|
| restaurant-privacy-refusal-e2e | OK | OK |
| reading-menu-e2e | OK tras corregir | OK |
| special-hours-e2e | OK | OK |
| kitchen-review | OK | OK |
| kitchen-review-e2e | OK | OK |
| journey-e2e | OK | OK |
| reading-voice-e2e | OK voz simulada | OK voz simulada |
| large-reading-e2e | OK | OK |

## Próximos pasos por orden

01 sigue pendiente de prueba con dos equipos en la rama del conflicto. 02 necesita permisos reales y revisión de conservación. 03 necesita exportación autorizada y segundo local. 04 requiere clasificación de proveedores y aceptación. 05 no habilitada. 06 probar en Preview privada. 07 y 10 pendientes de aceptación en equipos. 08 y 09 necesitan 05. 11 requiere validación de cocina y persistencia privada autenticada. 12 depende de 09 y 11. 13 carece de confirmación de proveedor. 14 depende de 05, 15 de 09. 16 requiere voces reales y 08. Para 17 falta idioma elegido según demanda. 18 requiere revisión humana. 19 requiere formato de imprenta y 09. 20 requiere especialista y vídeo autorizado. 21 espera 05. Revisar cambios de la otra cuenta antes de continuar.
