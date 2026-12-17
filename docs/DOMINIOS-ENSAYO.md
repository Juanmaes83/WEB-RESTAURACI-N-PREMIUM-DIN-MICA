# Dominios y alojamiento · Relevo del 17 de diciembre de 2026

Base b815aa85. Complementa DOMINIOS-HOSTING.md. Esta rama no cambia la portada, el middleware ni las funciones API. No aplicar en producción.

## Fase 1 · PostgreSQL desechable

20261217140000_domains.sql añade titulares, dominios y eventos. La clave compuesta impide mezclar un titular con otro restaurante. RLS activo. Sin permisos de cliente. El rol de servicio puede añadir y consultar eventos, sin borrarlos. No se crean funciones SQL ni se modifica el enrutado. Los importes se expresan en céntimos de euro. La migración no está aplicada en Supabase.

PGlite pasó las pruebas con las migraciones previas. Comprobados permisos, dominios inválidos, duplicados, separación de proyectos y ausencia de publicación. Antes de usar datos reales revisar retención de titulares y el bloqueo de borrado de proyectos con contratos.

## Fase 2 · Simulación parcial

server/domains/sandbox.mjs calcula precios ficticios y simula pago, registro, DNS, asociación y SSL. No consulta disponibilidad real ni usa claves. La simulación local mantiene estado en memoria. Al reiniciar pierde el historial. No demuestra idempotencia distribuida. El navegador recibe el precio de venta. No se aprueban tarifas.

En la raíz, con Node 22 y las dependencias de .github/workflows/domains.yml, ejecutar:

    node tests/domains-pg.mjs
    node tests/domains-model.mjs
    node tests/domains-ui.mjs

El HTML de prueba solo funciona con el interceptor de Playwright. No es una pantalla integrada en Studio. Se probaron dominios inválidos, ocupados y premium, y un fallo por cada paso. En Chromium se comprobó el presupuesto, error DNS y reintento a 390 y 1280 px. La primera grabación era demasiado rápida y se añadió una pausa tras cada comprobación. Ver el artefacto dominios-ensayo.

Juanma puede revisar el desglose de 25 € al año y 15 € al mes, que suma 205 € el primer año, y confirmar el mensaje tras el reintento. Todo es ficticio.

## Continuación

Conectar el simulador a una transacción persistente con autorización del dueño. Antes de cobrar, reservar el dominio de forma atómica y definir cómo liberar solicitudes abandonadas. Comprobar concurrencia, reinicio y conciliación de respuestas inciertas. Preparar adaptadores de DonDominio y Vercel con contratos verificados. En fase 3 reutilizar rutas existentes y verificar los eventos de Stripe sin duplicarlos. Mantener el servicio desactivado. No registrar dominios, contratar servicios ni desplegar. Fases 4 y 5 pendientes.
