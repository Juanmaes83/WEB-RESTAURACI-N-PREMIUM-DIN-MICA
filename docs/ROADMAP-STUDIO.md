# Restaurant Studio · Roadmap consolidado · 17/12/2026

[Plan original](https://docs.google.com/document/d/1ivIPls2qXT_hgPzpilgNg4HEYGT1d4EaSzidJ5KOyvo/edit) · [Ensayo de dominios](DOMINIOS-ENSAYO.md) · [Relevo](RELEVO-ACTUAL.md)

Base b815aa85, PR #255. Una casilla abierta requiere contrastar implementación, pruebas y aceptación en main antes de cerrar. Puede haber código parcial. No repetir cambios de ramas activas.

## P0 · Seguridad y estabilidad
- [ ] Juanma conserva la decisión de privatizar ambos repositorios, aún públicos, rotar el bypass de Vercel y revisar la protección de contraseñas filtradas.
- [ ] Tras rotación, revisar URL de webhooks y confirmar configuración de producción sin activar comercio. No se modificaron cuentas.
- [ ] Consolidar PR abiertas por separado. Revisar 172, 173, 188, 196, 198, 199, 245–248, 252 y 255. No fusionar borradores.
- [x] Revisar restaurant_publish_preview en migraciones locales. Verifica dueño y versión con bloqueo, referencias de fotos y search_path vacío. La RPC permite authenticated y comprueba identidad dentro. Probar en sandbox antes de cambiar permisos que usa el editor.
- [ ] Mantener obligatoria la prueba del middleware antes de fusionar. Confirmar regla de rama y comprobar host ajeno, desconocido y web sin publicar.

## P1 · Marca blanca
- [x] Fase 0 en pruebas. Publicación por dominio.
- [ ] Fase 1 en #255. Tablas, RLS y reserva exclusiva probadas en PostgreSQL desechable. Migraciones registradas en Supabase de prueba. Falta repetir la carrera con dos propietarios en el entorno integrado.
- [ ] Fase 2 en #255. Alta simulada con intento persistido antes de enviar. Tras perder respuesta solo consultar. Contrastar titular, dominio, operación y referencia. No pasar a DNS hasta active. DNS, asociación y vigencia SSL comprobados por separado en simulación. Faltan transportes externos.
- [ ] Fase 3. Panel de ensayo en #255 con selección y confirmación de titular ficticio (sociedad o autónomo), buscador, contratación simulada y recuperación. Recorrido local de Studio completo probado. Checkout de prueba integrado en /api/quotes. Webhook firmado sin retorno probado con Stripe simulado. Caducidad verificada por consulta y webhook firmado en simulación. Falta prueba conectada y titular validado.
- [x] Fase 4 en simulación. Renovación anual opcional, baja al vencimiento y alertas internas de saldo y SSL.
- [ ] Programación periódica y envío de notificaciones. Impagos mensuales simulados en P2.
- [ ] Fase 5. Recorrido completo, apagado y validación visual. Panel profesional probado con datos ficticios. Calculadora interna local. Pendiente rentabilidad con costes verificados.

## P2 · Facturación
- [x] Conciliación de devoluciones de mensualidades con pago identificable en pruebas. Ver DOMINIOS-ENSAYO.md.
- [x] Notas internas, abonos parciales y totales en facturas abiertas, confirmación de baja del dominio en ensayo.
- [x] Ensayo de impagos, recuperación, prorrateos parciales y facturas anuladas sin duplicados.
- [x] Precio provisional de .es y .com aprobado. 25 €/año y alojamiento 15 €/mes. Total 205 € el primer año.
- [ ] Validar Stripe Connect en sandbox, compra pública y alta del profesional. Revisar comisión por pedido.
- [ ] Validar en Stripe la suscripción mensual y el pago inicial con IVA incluido. Revisar registros fiscales y factura. Costes, margen real y panel interno.
- [ ] Conciliación de impagos, reintentos, devoluciones y condiciones de contratación.

## P3 · Atención 24/7
- [ ] #252 y #7 integradas en #256 y [zernflow #8](https://github.com/Juanmaes83/zernflow/pull/8). Falta aceptación conjunta en Preview con las variables de firma y sincronización.
- [x] En la PR #8 de Atención se tradujeron editor de flujos, Difusiones, Secuencias, Estadísticas, Captación, Plantillas y ficha de cliente.
- [ ] Clientes con consentimiento y quejas sin duplicados probados localmente. Falta verificar el webhook externo, el reintento programado y dos restaurantes en Preview.
- [ ] Juanma gestiona WhatsApp e Instagram. Piloto con datos reales autorizados.

## P4 · Pedidos
- [ ] Franja, recogida o reparto, Club a 5 € por 100 puntos y máximo 200, Square, reservas y recordatorios.

## P5 · Studio
- [ ] Mis fotos v2, alérgenos filtrables, carta PDF, textos legales, analítica sin cookies, dominio Resend y SMTP Supabase.

## P6 · Índice de aceptación
Contrastar cada ficha con main y PR antes de desarrollarla. Adjuntar prueba, revisión de Juanma y siguiente acción antes de marcar. El índice conserva el orden original.

- [ ] 01 Edición entre dos equipos
- [ ] 02 Permisos y registro de cambios
- [ ] 03 Copia y restauración por local
- [ ] 04 Privacidad y servicios externos
- [ ] 05 Publicación pública controlada
- [ ] 06 Agotado en un toque
- [ ] 07 Carta sencilla y navegable
- [ ] 08 QR estable por carta y plato
- [ ] 09 Impresión A4 y aviso al cliente
- [ ] 10 Especiales del día y de temporada
- [ ] 11 Alérgenos y preferencias de dieta
- [ ] 12 Filtros y hoja de alérgenos
- [ ] 13 Recorrido hasta la reserva o pedido
- [ ] 14 Carta visible en buscadores
- [ ] 15 Cartelería y escaparate
- [ ] 16 Carta sonora por secciones
- [ ] 17 Idiomas y glosario gastronómico
- [ ] 18 Lectura fácil y pictogramas
- [ ] 19 Braille bajo demanda
- [ ] 20 Guía en lengua de signos
- [ ] 21 Disponibilidad y reserva de mesa
- [ ] 22 Confirmación y recordatorio
- [ ] 23 Llegada por QR y asignación
- [ ] 24 Resumen diario de sala
- [ ] 25 Lista de espera y turnos alternativos
- [ ] 26 Maridaje desde la bodega
- [ ] 27 Grupos, empresas y eventos
- [ ] 28 Encuesta posterior a la visita
- [ ] 29 Respuestas a reseñas
- [ ] 30 Recorrido de degustación y recuerdo
- [ ] 31 Identidad visual y dossier de prensa
- [ ] 32 Productores y procedencia
- [ ] 33 Fotografías desde el móvil
- [ ] 34 Campañas de temporada y redes
- [ ] 35 Menú por foto o nota de voz
- [ ] 36 Guía privada de servicio
- [ ] 37 Apertura, cierre y averías
- [ ] 38 Terraza y previsión meteorológica
- [ ] 39 Ritmo de entrada a cocina
- [ ] 40 Informe semanal del propietario
- [ ] 41 Señal o garantía de reserva
- [ ] 42 Extras antes de la visita
- [ ] 43 Bonos y tarjetas regalo
- [ ] 44 Entradas y cierre de eventos
- [ ] 45 Recogida y tienda gourmet
- [ ] 46 WhatsApp operativo oficial
- [ ] 47 Ficha de Google y reseñas
- [ ] 48 Historial y preferencias de clientes
- [ ] 49 Boletines y recuperación de turnos
- [ ] 50 Bandeja de atención unificada
- [ ] 51 Referidos, hoteles y creadores
- [ ] 52 Club y tarjeta digital
- [ ] 53 Captación por NFC y wifi
- [ ] 54 Consola para varios locales
- [ ] 55 Automatizaciones internas
- [ ] 56 Interfaz con TPV y reservas externas
- [ ] 57 Bodega, compras y mermas
- [ ] 58 Coste y rentabilidad por plato
- [ ] 59 Previsión de cubiertos y preparación
- [ ] 60 Pago en mesa, reparto y propina
- [ ] 61 Ambiente sonoro en la web
- [ ] 62 Radio, listas y avisos en sala
- [ ] 63 Mesas con vista panorámica
- [ ] 64 Asistente gastronómico y acceso de IA
- [ ] 65 Agente de voz para reservas
- [ ] 66 Registros de seguridad alimentaria
- [ ] 67 Sensores de temperatura
- [ ] 68 Turnos y registro horario
- [ ] 69 Pantalla de cocina propia
- [ ] 70 TPV y facturación propios

