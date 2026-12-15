# 18 · Letra grande y datos explícitos

En /?carta=lectura pulsar Letra grande. restaurant-reading.js y restaurant-reading.css usan descripción breve existente, ingredientes o aviso de ausencia, precio y disponibilidad escritos y acción de desplegar con texto en vista ampliada. Ver 18-grande.png. tests/large-reading-e2e.mjs comprueba 320 px, tamaño 24 px, precio, disponibilidad, ingredientes, anchura, cierre y reversibilidad. Pendientes revisión editorial con el local, pictogramas validados y pruebas de comprensión y contraste con usuarios. Revertir el commit de 18 para retirar.

La captura reveló un salto dentro de Cerrar. Se corrigió el ancho y se añadió una comprobación de altura. En la primera pasada de 07 con red ariaSnapshot devolvió una cadena vacía durante una actualización. La carta ahora prepara el contenido fuera del DOM y no sustituye nodos idénticos. Repetición correcta con ambos modos. Vigilar intermitencia.
