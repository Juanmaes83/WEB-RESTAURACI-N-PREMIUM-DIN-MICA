# The Table · La mesa cobra vida

Primera propuesta de portada sobre main 3805cfd, separada de la PR #196. La escena se monta para la marca LÚMINA al aplicar la configuración y se retira al cambiar de local. La cabecera y la barra móvil mantienen el acceso directo. En ventanas de hasta 455 px de alto se conserva solo el acceso directo. El sello orbital de la portada cede su espacio a la mesa.

## Revisión visual para Juanma

1. Abrir la portada de la rama codex/the-table con el preset LÚMINA. Revisar la composición sobre la imagen del local tanto en escritorio como en teléfono.
2. Pasar por la mesa o enfocar con Tab. Comprobar la vela, los cubiertos, el reflejo y el desplazamiento de las sillas. Activar con Intro o un toque. Con movimiento reducido comprobar el acceso directo.
3. Por defecto se conserva el destino de Reservar, incluido el formulario clásico o el enlace externo configurado. Para probar el plano, usar en un perfil de prueba Studio → Reservas → «Publicar reservas con elección de mesa» en modo de demostración. No introducir datos reales.
4. Pulsar la escena y comprobar que la vista cenital se reduce sobre el plano. El vuelo es decorativo y no selecciona ni bloquea mesa. Elegir una disponible, comprobar la fotografía, cambiar a Vista 3D y cerrar. La selección de mesa y la disponibilidad corresponden a Class 41. No se conectó un proveedor de reservas.
5. Revisar el tamaño de la escena frente al logotipo y si la transición de 1,08 s resulta cómoda. Quedan pendientes de diseño The Invitation, The Experience y The Restaurant en ese orden.

## Recursos y validación

- assets/hero/lumina-table.webp es una ilustración fotográfica generada para este prototipo y optimizada a 720 px. La luz, las sillas y el movimiento de los cubiertos se componen en CSS. La transición usa Web Animations. El botón original conserva el enrutamiento del clic.
- El CDN de la foto de portada devolvió 403 desde Cloud. Solo en las grabaciones de revisión se sustituyó aquella solicitud por assets/immersive-visit/sala.webp. La página conserva su fuente original.
- Ejecutar en serie con Playwright 1.55 y GSAP 3.13 desde la raíz. Los tests del motor existente generan capturas que deben quedarse fuera de Git.

```sh
node scripts/class4-static-check.mjs
node tests/the-table-e2e.mjs
node --import ./tests/support/local-resources.mjs tests/the-table-e2e.mjs
node tests/class41-reservations-e2e.mjs
node --import ./tests/support/local-resources.mjs tests/class41-reservations-e2e.mjs
```

Durante el desarrollo se corrigió el solapamiento con el titular a 320 × 568. El primer ensayo con red de Class 41 detectó una descarga desde la carpeta de reservas estando apagado el módulo. La ilustración pertenece a la portada y se distribuye desde assets/hero independientemente del plano.

Resultado local en Chromium sobre la rama de trabajo a partir de 3805cfd. Contrato estático correcto. The Table pasó con red y recursos locales a 1440 × 850, 390 × 844, 320 × 568 y 768 × 1024, incluidos teclado, cierre, foco, modo reducido, cambio de marca y plano. Class 41 obtuvo 113/113 en ambos modos. Los vídeos externos al repo usan el piloto de disponibilidad simulada. Pendiente aprobación visual sobre la foto original y en dispositivo físico.
