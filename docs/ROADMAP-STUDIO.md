# Restaurant Studio · Roadmap consolidado · 18/12/2026

[Plan original](https://docs.google.com/document/d/1ivIPls2qXT_hgPzpilgNg4HEYGT1d4EaSzidJ5KOyvo/edit) · [Ensayo de dominios](DOMINIOS-ENSAYO.md) · [Relevo](RELEVO-ACTUAL.md)

### Restaurant Studio · Piloto comercial

18 de diciembre de 2026 · Web main b815aa85 · 70 fichas

Aceptación técnica documentada    1/70 (1,43 %)

La 01 reúne fusión, prueba en dos equipos registrada en el relevo y repetición local. El porcentaje mide fichas cerradas con el mismo peso. El piloto aún requiere aceptación en el restaurante.

✅ Terminada y fusionada · 1

🧪 Implementada y pendiente de aceptación · 15

🟡 Parcialmente desarrollada · 23

🔴 Bloqueada · 15

⚪ Sin comenzar · 16

### Criterio de auditoría

Se conserva el plan original. Una PR o un ensayo no bastan para cerrar. Bloqueada indica una dependencia concreta, aunque exista código. Sin comenzar significa que no se localizó entrega verificable en el material revisado.

### Para vender, instalar y mantener

1. Delimitar la oferta. Empezar por una carta mantenible con publicación reversible, QR, impresión y alérgenos revisados. Aplazar automatizaciones avanzadas.

2. Instalar en pruebas. Verificar permisos (02), restauración (03), privacidad (04) y publicación (05). Preparar dos cuentas ficticias y comprobar que cada una solo ve su local.

3. Ensayar el servicio. Repetir 06 y 07. Validar 08–12 con cocina y sala. Medir una retirada en menos de un minuto y diez cambios consecutivos coherentes en web, QR e impresión. Revisar 13–15 según alcance contratado.

4. Entregar. Registrar formación, responsable de soporte, incidencias, copia y reversión. Exigir conformidad del local antes de abrir ventas.

### Decisiones de Juanma

Elegir local, responsables de sala y cocina, alcance y horario de soporte. Confirmar carta, alérgenos y derechos de imágenes. Privatizar ambos repositorios, rotar el bypass, revisar registro público y protección de contraseñas y decidir plan de Vercel antes del 23/12.

Configurar secretos solo en el entorno de prueba correspondiente. Autorizar proveedores y canales cuando proceda. Los precios provisionales ya están aprobados. No se requiere otra aprobación de precios.

### Pendientes técnicos transversales

P3 · #256 de Studio y #8 de Atención incorporan #252 y #7. Verificar firma, dos locales, retirada del consentimiento, cola y reintentos sin duplicados en Preview. Evitar duplicar ramas.

P1 · #255 simula registro, recuperación, DNS, SSL y bajas. Faltan prueba concurrente conectada, proveedores, ejecución periódica y avisos.

P2 · 25 €/año más 15 €/mes, 205 € el primer año. Validar Connect, IVA, factura, renovación, impago y devolución en Stripe de prueba. Los abonos internos no acreditan reembolsos externos.

### Seguimiento del equipo

En cada avance registrar fecha, ficha, PR y commit, prueba, resultado, incidencia, responsable y siguiente paso. Solo cerrar al acreditar criterio y fusión en main. El código de ramas abiertas sigue pendiente de integración.

18/12 · PR #258 · 50211d6. El control de PDF leyó los tres QR en 82409d9. Se corrigió el bloqueo de la carta con revisiones dañadas. Pruebas de aislamiento en Chromium con dos locales y dos anchos. Evidencias https://drive.google.com/file/d/1O3W7kVDughHFQY9LC7tKt73d9hdXP24T/view?usp=drivesdk

17/12 · PR #257. Pedidos pasó de 60/68 a 68/68 en dos ejecuciones. La bolsa captura Escape antes de la ficha. La prueba usa GSAP local, fuentes del sistema e imágenes de muestra. Pendiente comprobar recursos externos en Preview. Evidencias https://drive.google.com/file/d/1fjEb6kb-f078zn7nq8I1A5hqFKQXy78H/view?usp=drivesdk

Evidencias · https://drive.google.com/file/d/1GNxbT8_-mFRVCblGDT4DDto1axbfdX_p/view?usp=drivesdk

## P0 · Seguridad y estabilidad
- [ ] Juanma conserva la decisión de privatizar ambos repositorios, aún públicos, rotar el bypass de Vercel y revisar la protección de contraseñas filtradas.
- [ ] Tras rotación, revisar URL de webhooks y confirmar configuración de producción sin activar comercio. No se modificaron cuentas.
- [ ] Consolidar PR abiertas por separado. Revisar 172, 173, 188, 196, 198, 199, 245–248, 252, 255 y 256. No fusionar borradores.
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

18/12 · bc06e8c en #258. El editor recupera la última decisión por versión. En Chromium la carta abierta retiró los datos en menos de 25 s con transporte simulado. SQL probado en esquema aislado de Supabase con reversión verificada. [Relevo técnico](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/bc06e8c727c161fdc0431ebb4ea41b3e8fef8ccc/docs/PILOTO-CARTA-08-12.md).

## P6 · Índice de aceptación

| Ficha | Estado | Evidencia o dependencia | Responsable y siguiente paso |
|---|---|---|---|
| 01 Edición entre dos equipos | ✅ | #176 y RELEVO-ACTUAL, conflicto y copia en Chromium | Equipo · conservar prueba simultánea de precio y foto. |
| 02 Permisos y registro de cambios | 🟡 | #257 · 22/22 y ensayo SQL conectado con reversión | Equipo · validar permisos con dos sesiones de Studio. |
| 03 Copia y restauración por local | 🧪 | #178, restauración local en 5 ms | Equipo · repetir con copia del piloto y cotejar ambos locales. |
| 04 Privacidad y servicios externos | 🟡 | #177 · rechazo y acceso a dirección verificados | Juanma · revisar inventario de proveedores y licencias. |
| 05 Publicación pública controlada | 🟡 | #196 y #257 · publicación y reversión en esquema aislado | Equipo · verificar visitante, caché y reversión con sitio publicado en Preview. |
| 06 Agotado en un toque | 🧪 | #257 · 68/68 dos veces y vídeo de disponibilidad | Equipo · verificar CI y aceptar el cambio de Escape en la bolsa. |
| 07 Carta sencilla y navegable | 🧪 | Seis platos, teclado, precio y agotado correctos | Equipo · validar lector de pantalla en dispositivo. |
| 08 QR estable por carta y plato | 🧪 | #258 · QR de carta y plato leídos desde PDF | Equipo · validar lector externo y URL pública estable en Preview. |
| 09 Impresión A4 y aviso al cliente | 🧪 | #258 · Carta A4 con nombre largo, importe y QR | Juanma · revisar el aviso y la impresión física antes del piloto. |
| 10 Especiales del día y de temporada | 🧪 | Nueve casos y bloqueo manual en Studio correctos | Sala · validar cambio de turno en el local. |
| 11 Alérgenos y preferencias de dieta | 🔴 | #258 · Historial privado en PGlite y ensayo aislado de permisos en Supabase. Un cambio de versión exige otra revisión. | Juanma y cocina · validar ingredientes y alérgenos del local. |
| 12 Filtros y hoja de alérgenos | 🟡 | [#258 · Retirada sin recargar, recuperación y fallo 503](https://drive.google.com/file/d/1AY4onFV2LI4xfd2RcbWhyGMan3JB4PVq/view?usp=drivesdk) | Equipo · validar migración, sesiones reales y caché en Preview. |
| 13 Recorrido hasta la reserva o pedido | 🧪 | Prueba local separa clics, ventas y reservas confirmadas | Equipo · contrastar con el destino de reserva del piloto. |
| 14 Carta visible en buscadores | 🟡 | SEO y GEO · 9/9 pruebas de núcleo | Equipo · contrastar HTML publicado con carta y precios. |
| 15 Cartelería y escaparate | 🔴 | Faltan 09 y 10 | Sala · revisar márgenes y desaparición de ofertas caducadas. |
| 16 Carta sonora por secciones | 🧪 | #182 y #246 | Equipo · recorrer secciones con VoiceOver y TalkBack. |
| 17 Idiomas y glosario gastronómico | 🧪 | #182 y #247 | Equipo · invalidar traducción y audio al cambiar ingredientes. |
| 18 Lectura fácil y pictogramas | 🧪 | #182 y #248 | Sala · comprobar comprensión sin depender del color. |
| 19 Braille bajo demanda | ⚪ | Sin entrega localizada | Equipo · validar muestra braille con lectores. |
| 20 Guía en lengua de signos | ⚪ | Sin entrega localizada | Equipo · probar guía sin sonido con usuarios signantes. |
| 21 Disponibilidad y reserva de mesa | 🟡 | Laboratorio booking-cycle-21 | Equipo · intentar reservar la última mesa a la vez. |
| 22 Confirmación y recordatorio | 🟡 | Laboratorio avisos-22 | Equipo · cancelar y verificar que se suprime el recordatorio. |
| 23 Llegada por QR y asignación | 🟡 | Laboratorio llegadas-23 | Sala · escanear dos veces y verificar una asignación. |
| 24 Resumen diario de sala | 🟡 | Laboratorio turno-24 | Equipo · conciliar fuentes y permisos por turno. |
| 25 Lista de espera y turnos alternativos | 🟡 | Laboratorio espera-25 | Equipo · probar dos aceptaciones para una plaza. |
| 26 Maridaje desde la bodega | 🧪 | #183, apagado por defecto | Sala · retirar vino y medir aceptación de sugerencias. |
| 27 Grupos, empresas y eventos | 🔴 | Falta 09 | Equipo · verificar cantidades, disponibilidad y presupuesto. |
| 28 Encuesta posterior a la visita | 🟡 | FS17 y #256, canales de contacto | Equipo · asignar quejas sin repetición y ofrecer reseña por igual. |
| 29 Respuestas a reseñas | 🧪 | #181, review-replies-29 | Equipo · medir tiempo de respuesta y exigir aprobación. |
| 30 Recorrido de degustación y recuerdo | 🔴 | Faltan 08 y 26 | Sala · comprobar que el recuerdo conserva el recorrido original. |
| 31 Identidad visual y dossier de prensa | 🟡 | Identidad de Studio | Juanma · confirmar derechos para completar el dossier. |
| 32 Productores y procedencia | 🧪 | #184 | Sala · verificar autorizaciones y enlaces de productores. |
| 33 Fotografías desde el móvil | 🧪 | #185, photo-editor-33 | Equipo · comprobar persistencia en dos dispositivos. |
| 34 Campañas de temporada y redes | 🔴 | Faltan 10 y 31 | Equipo · retirar campaña caducada y verificar derechos. |
| 35 Menú por foto o nota de voz | ⚪ | Sin entrega localizada | Equipo · bloquear precios dudosos hasta revisión. |
| 36 Guía privada de servicio | ⚪ | Sin entrega localizada | Cocina · validar notas privadas y versión de receta. |
| 37 Apertura, cierre y averías | 🧪 | #186, tareas operativas | Sala · simular cierre incompleto y verificar alerta. |
| 38 Terraza y previsión meteorológica | ⚪ | Sin entrega localizada | Sala · diseñar alternativa ante mal tiempo. |
| 39 Ritmo de entrada a cocina | 🔴 | Faltan 21 y 24 | Cocina · impedir 14 más 3 entradas con límite 16. |
| 40 Informe semanal del propietario | 🟡 | FS16, resumen diario | Equipo · conciliar siete días con el informe semanal. |
| 41 Señal o garantía de reserva | 🔴 | Faltan 21 y 22 | Equipo · ensayar señal y devolución en Stripe de prueba. |
| 42 Extras antes de la visita | 🔴 | Faltan 24 y 41 | Sala · cotejar extras al cambiar o cancelar mesa. |
| 43 Bonos y tarjetas regalo | 🟡 | Diseño de caja regalo | Equipo · validar saldo y doble canje. |
| 44 Entradas y cierre de eventos | 🔴 | Faltan 27 y 41 | Equipo · conciliar contrato, entradas y cierre. |
| 45 Recogida y tienda gourmet | 🟡 | FS09 a FS11, pedidos | Equipo · probar franjas, reparto y agotados al pagar. |
| 46 WhatsApp operativo oficial | 🔴 | #8 de Atención, canal pendiente | Juanma · autorizar WhatsApp empresarial cuando entre en alcance. |
| 47 Ficha de Google y reseñas | 🔴 | Places sin gestión acreditada | Juanma · autorizar ficha de empresa y probar reseñas. |
| 48 Historial y preferencias de clientes | 🟡 | FS14 y #256 | Equipo · probar retirada de consentimiento y aislamiento. |
| 49 Boletines y recuperación de turnos | 🔴 | Faltan 24 y 48 | Equipo · detener envíos al llenar turno o retirar permiso. |
| 50 Bandeja de atención unificada | 🟡 | FS17, #8 y #256 | Equipo · recuperar cola y evitar respuestas duplicadas. |
| 51 Referidos, hoteles y creadores | ⚪ | Sin entrega localizada | Equipo · atribuir solo visitas comprobadas. |
| 52 Club y tarjeta digital | 🟡 | FS15 | Equipo · probar 100 puntos por 5 € y máximo 200 por pedido. |
| 53 Captación por NFC y wifi | ⚪ | Sin entrega localizada | Equipo · mantener acceso a carta al rechazar captación. |
| 54 Consola para varios locales | 🟡 | Selector de restaurantes | Equipo · comprobar aislamiento al cambiar de local. |
| 55 Automatizaciones internas | ⚪ | Automatizaciones aplazadas | Equipo · definir primer flujo y reintentos. |
| 56 Interfaz con TPV y reservas externas | 🟡 | #187, square-56-pg | Equipo · verificar conciliación y repetición de webhook en pruebas. |
| 57 Bodega, compras y mermas | 🔴 | Falta 56 | Equipo · impedir duplicar compras al repetir factura. |
| 58 Coste y rentabilidad por plato | 🔴 | Falta 57 | Cocina · contrastar coste de tres recetas. |
| 59 Previsión de cubiertos y preparación | ⚪ | Sin entrega localizada | Equipo · comparar previsión con histórico autorizado. |
| 60 Pago en mesa, reparto y propina | 🔴 | Faltan 41 y 56 | Equipo · conciliar pagos parciales y propinas. |
| 61 Ambiente sonoro en la web | 🟡 | #188 abierta | Equipo · validar permiso de audio y pausa durante locución. |
| 62 Radio, listas y avisos en sala | ⚪ | Sin entrega localizada | Juanma · decidir si interesa reproducción con licencia. |
| 63 Mesas con vista panorámica | ⚪ | Sin entrega localizada | Sala · vincular panorámica a mesa correcta. |
| 64 Asistente gastronómico y acceso de IA | 🟡 | FS19, facts-247-pg | Equipo · rechazar ingredientes desconocidos y aislar locales. |
| 65 Agente de voz para reservas | ⚪ | Sin entrega localizada | Equipo · definir derivación a una persona. |
| 66 Registros de seguridad alimentaria | ⚪ | Sin entrega localizada | Cocina · definir registro de incidencias y correcciones. |
| 67 Sensores de temperatura | ⚪ | Sin entrega localizada | Equipo · prever registro manual ante sensor averiado. |
| 68 Turnos y registro horario | ⚪ | Sin entrega localizada | Equipo · definir permisos y correcciones de fichaje. |
| 69 Pantalla de cocina propia | 🟡 | FS12, studio-kitchen-ui | Cocina · comprobar recepción y alerta por pedido. |
| 70 TPV y facturación propios | ⚪ | Estudio aplazado | Juanma · decidir viabilidad del TPV propio después del piloto. |
