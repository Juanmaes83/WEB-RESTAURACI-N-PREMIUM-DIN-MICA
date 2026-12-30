# Mapa de integración · 30/12/2026

> **Anexo.** Qué está integrado y qué no, pieza a pieza. Lo que falta se lleva solo en [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md).

Pedido por Juan: comprobar piedras, olas, fases, bloques y ramas sueltas contra el código.

**Cómo se ha hecho.** Se han leído los planes y las listas de pendientes, y se han buscado las piezas en `main` y en la cola. De los documentos largos se han leído los apartados de pendientes, no cada línea. No se ha vuelto a ejecutar cada módulo: «dormido» quiere decir que el código está en `main` con sus pruebas y apagado.

| Señal | Significa |
|---|---|
| ✅ | En `main` y a la vista |
| 🌙 | En `main`, dormido |
| 🔶 | A medias, o en una rama |
| ⬜ | Sin construir |

## 1. Piedras

| Piedra | Estado | Qué falta |
|---|---|---|
| M01 Producción | ✅ un local de prueba | Cobro real y que la pruebe una persona no técnica |
| M02 Piloto | 🔶 | Local, papel A4 y cocina de verdad |
| M03 QR por mesa | 🌙 | Leerlo en una mesa. QR por plato: no existe |
| M04 Alta desde la foto de la carta | 🌙 | Medirla con cartas reales |
| M05 Informe de auditoría | 🌙 | Decidir si el registro de visitas va a la base |
| M06 Club que vuelve | 🌙 | Unir el código de socio a los pedidos: hoy esos socios no suman puntos |
| M07 Opiniones con caritas | 🌙 | Probarla en un local |
| M08 Mesa que pide ayuda | 🌙 | Elegir cómo avisa al camarero: hoy es un panel que se refresca cada 15 s |
| M09 Repetir pedido y estado | 🌙 | Permiso para guardar el historial, y estado separado de barra y cocina. Pedir desde la mesa: en la cola (#480) |
| M10 Comparativa y oferta | 🔶 borrador | Precio definitivo y tabla publicada |
| M11 Captación | ⬜ | Todo. Aparcada hasta después del piloto |
| M12 Atención 24/7 | 🔶 | Respuestas hechas y dormidas. Faltan las cuentas de WhatsApp e Instagram |
| M13 Configurador | 🌙 | Probarlo en un local |
| M14 Foto a vídeo | 🌙 | Probarlo en un móvil |
| M15 NFC | 🌙 | Una etiqueta y un Android de verdad |
| M16 Legal y cookies | 🔶 solo en rama | Nueve datos, abogado y rehacerla sobre `main` |
| M17 Reservas | 🌙 | Canal de avisos y texto legal |
| M18 Volver a invitar | 🌙 | Enviar de verdad, y exportar la base de clientes |
| M19 Canales de reserva | ⬜ | Todo. Pide cuentas de empresa |
| M20 Resumen semanal | 🌙 | Verlo con ventas reales |
| M21 y C09 Dominios | 🔶 | El dominio propio funciona dormido. Compra y renovación: solo en una rama cerrada |
| C01–C03 Hoja de visita | 🌙 | Precio y alcance definitivos |
| C05 Lista de espera | 🌙 | Probarla en sala |
| C06 Prepago | 🔶 | Reglas hechas, cobro simulado |
| C10–C12 Herramientas de venta | 🌙 | Cobro real y una convivencia con TPV |

**Balance:** ninguna piedra perdida. Dos sin construir (M11 y M19) y seis a medias (M02, M10, M12, M16, M21/C09 y C06).

## 2. Olas (plan de 70 fichas)

| Ola | Piezas | Estado |
|---|---|---|
| 0 | 01 a 04: conflictos, permisos, restauración y privacidad (#176 a #179) | Fusionada. Falta probar con dos equipos y dos personas |
| 1 y piloto | 06 (#180) y fichas 07, 10, 11, 13, 16–18 y 21–25 (#182) | Fusionada. Las 21 a 25 tienen su versión nueva en M17 y C05, salvo la llegada con asignación de mesa (23) |
| 3 | 26, 29, 32, 33 y 37 (#181, #183 a #186) | Fusionada. Falta medir cuatro semanas en un local |
| 4 | 56 TPV (#187) | Fusionada. Falta un TPV real |
| 5 | 61 a 65, «bajo demanda» | **No integrada.** La 61 está en su rama (#188, cerrada). La 64, en parte. 62, 63 y 65 no existen |

Las olas 0, 1, 3, 4 y 5 salen así en los documentos y en las PR. La ola 2 no aparece con ese nombre en ningún documento del repositorio.

## 3. Fases

| Fase | Estado | Qué falta |
|---|---|---|
| A · Motores | ✅ | Dos variantes con vídeo (5.2 y 5.4), aplazadas por Juan |
| B · Consolidación | ✅ | Nada |
| C · Cuentas, proyectos y nube | ✅ base hecha | Continuidad entre dos equipos, probada con personas |
| D · Publicar y volver atrás | 🔶 | La vuelta atrás está escrita y nadie la usa todavía (V6) |
| E · Buscadores e IA | 🔶 panel sin conexión | Search Console, Bing, IndexNow y citas de IA. Pide dominio |
| F · Segundo restaurante | 🔶 | MAREA existe como ejemplo, no como un segundo cliente |
| G · Rendimiento | ✅ | Repetir la medida antes de vender |
| H · Studio móvil | 🌙 | Cuenta real, iPhone y Android |

**Fases de negocio:** 1 Cierre, 🔶 · 2 Entrar en el local, 🌙 · 3 Que el cliente vuelva, 🌙 salvo franja, entrega y canje · 4 Vender, 🔶 · 5 Escaparate, 🌙.

**Fases del Studio:** de la 0 a la 6, hechas (🌙 salvo las reglas). Falta que el equipo pueda entrar en el Studio de ordenador, cada uno con lo suyo.

## 4. Bloques y lotes

| Grupo | Estado | Qué falta |
|---|---|---|
| Bloque 1 · Cerrar borradores | ✅ | Nada |
| Bloque 2 · Sumiller, rueda, tocadiscos y bodega | 🌙 | 30 botellas reales, Excel y carta de vinos. Música propia: pide migración |
| Bloque 3 · Cajas, pasillo, hamburguesa, bol, carta y casa abierta | 🌙 | Caja de desayuno y PDF de imprenta |
| Bloque 4 · Ideas abiertas | ⬜ | Hilo de Humo, Escaparate que Obedece y muro de reseñas |
| Bloque 5 · Fases | Ver apartado 3 | |
| Bloque 6 · Salir a vender | ⬜ | Solo Juan: V1 a V13 |
| Bloque 7 · Deuda y pruebas reales | 🔶 | Repositorio privado, ramas viejas y aparatos |
| Lotes A a I de Escaparates | 🌙 | Aparatos de verdad |
| 19 portadas y Carta Viva | 🌙 | Aparatos de verdad |
| Momentos, lotes 1 a 6 | 🌙 | «Marcado a Fuego» es solo vista previa: el club no cuenta visitas |
| Momentos, lote 7 | 🔶 1 de 3 | «Un Solo Mantel» es un ensayo con móviles simulados. Las otras dos no existen |
| SEO, bloques A, B y C | ✅ | Nada |

## 5. Food Studio, Acciones y experiencias

| Serie | Estado | Qué falta |
|---|---|---|
| FS01–FS18 | ✅ código | Franja, entrega y canje dentro del pago |
| FS19 Asistente | ⬜ solo contrato | Decidir si se hace |
| AR01–AR20 Acciones | 🌙 (#456) | Conexiones reales con redes, reloj de la cola, borrado por plazo, freno a abusos, gestoría |
| EX01–EX05 y EX07 | 🌙 (#473, 30/12) | Un móvil real |
| EX06, EX08, EX11 y EX12 | 🔶 en rama | Su PR, detrás de la #480 |
| EX09 y EX10 | 🔶 guardadas sin conectar | Decisión: repiten el tocadiscos |
| EX13 y Memory Maker | 🔶 en rama | Su PR, detrás de la #480 |
| EX14–EX36 | ⬜ | 23 piezas. Las construye Codex |
| Table Connect | ⬜ | El motor que une los móviles de una mesa |
| LAB01–LAB05 | ⬜ | Investigación |
| E1 Un evento, un enlace | 🔶 #478 | Verde y fusión |
| E2–E5 | ⬜ | Organizador y llegada, unir lo que hay, sorteos y cámara |
| Bodas, 86 ideas | 🔶 | 33 tenían base, 1 en ensayo y 52 no existían en el recuento del plan. #477 y #479 piden cambios |

**Las 52 de Bodas sin construir, según su plan:** 02, 03, 04, 08, 12, 13, 14, 16, 17, 18, 19, 21, 23, 24, 25, 26, 28, 30, 31, 32, 33, 34, 39, 40, 41, 42, 44, 45, 46, 47, 48, 50, 51, 52, 54, 56, 57, 58, 59, 63, 64, 65, 66, 67, 69, 70, 71, 72, 73, 83, 85 y 86. La 02, el sobre, ya está resuelta en la E1. La ficha de cada una está en la rama `docs/bodas-86`.

## 6. Las 70 fichas del plan original

Primera revisión desde el 17/12. Es una comprobación de código, no una aceptación en un local.

| Estado | Fichas |
|---|---|
| Hechas, a la vista o dormidas (36) | 01, 02, 03, 06, 07, 09, 10, 11, 12, 13, 14, 16, 17, 18, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35 (foto), 37, 40, 48, 49 (propuesta), 50, 51 (referidos), 52, 53 (NFC), 56, 60 (pagar, en la cola), 64 (respuestas) y 69 |
| A medias (12) | 04 letras de Google, 05 vuelta atrás, 08 QR por plato, 15 cartelería impresa, 22 aviso simulado, 24 cierre de turno, 31 dossier de prensa, 41 señal simulada, 45 franja y reparto, 54 consola de varios locales, 58 costes sin compras, 61 en su rama |
| Sin construir (21) | 19 braille, 20 lengua de signos, 23 llegada con asignación, 30 recuerdo de la degustación, 36 guía de servicio, 38 terraza y tiempo, 39 ritmo de cocina, 42 extras antes de venir, 43 bonos regalo, 44 entradas de eventos, 46 WhatsApp, 47 ficha de Google, 55 automatizaciones, 57 compras y mermas, 59 previsión, 62 música en sala, 63 vista desde la mesa, 65 voz, 66 seguridad alimentaria, 67 sensores, 68 fichajes |
| Descartada por ahora (1) | 70 TPV propio |

**Mitades que faltan en las hechas:** 35 nota de voz, 49 envío de boletines, 51 hoteles y creadores, 53 wifi, 60 dividir la cuenta y propina, 64 asistente con IA.

## 7. Ramas sueltas

Se han comparado las 63 referencias que no están en la punta de la cola. Se buscó código que no exista ni en `main` ni en la cola.

| Rama | Qué guarda que no está dentro | Qué hacer |
|---|---|---|
| `feat/legal-cookies-calc` | Páginas legales, aviso de cookies y calculadora | **Rescatar**, rehecha sobre `main` (V4) |
| `feat/reservations-prepaid-pricing` | Lo mismo y una página de tarifas | Material para V7. No fusionar |
| `codex/dominios-01-02-ensayo` | Compra, renovación y margen de dominios: 32 archivos | Material para M21 |
| `claude/ficha-61-ambiente-sonoro` | Sonido ambiente completo, con pruebas | Aparcada por Juan |
| `clientes/bodas-programa` y `clientes/bodas-rsvp` | Programa del día y respuesta por familia | Las corrige Codex |
| `clientes/bodas-b01` y `clientes/bodas-b02` | Primera versión, ya superada | Juan decide si se cierran |
| `codex/02-sesiones-revocacion` | Una prueba de permisos con sesiones anónimas | **Rescatar** la prueba |
| `codex/03-consistencia-copia` | Una prueba de que restaurar un local no toca a otro | **Rescatar** la prueba |
| `demo/todo-junto-27-12` y `demo/inversores-23-12` | Portada de la demo | Conservar, no se fusionan |
| `docs/bodas-86`, `docs/auditoria-bodas`, `docs/experiencias-ex01-ex12`, `docs/relevo-experiencias-ex13` y `docs/acciones-redes-auditoria` | Planes y evidencias, sin código | Conservar como anexos |
| `studio/legible` | Un prototipo sin terminar | Superado por la C16 |
| `archive/referencias-video-2026-12-09` | Vídeos de referencia | Conservar |
| Las de agosto y septiembre, `diag/*` y el resto de `archive/*` | Versiones antiguas de motores | Sin nada identificado que rescatar. Se miraron por comparación, no una a una |

**No hay ningún módulo olvidado en una rama.** Lo único valioso fuera es lo legal, la compra de dominios, el sonido ambiente y dos pruebas.
