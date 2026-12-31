# La web de vuestra boda · antes, durante y después

**MásPorMesa / Grupos y eventos · Propuesta para Claude · Auditoría estática del 31/12/2026**

[Guía de implementación y pruebas](WEB-VIVA-EVENTO-IMPLEMENTACION.md) · [Plan general](DOCUMENTO-UNICO.md) · [Ideas originales y evidencias](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/docs/bodas-86/docs/BODAS-86.md)

## 1. Qué podemos ofrecer

**Una web privada de la celebración que acompaña a cada invitado desde que reserva la fecha hasta que vuelve a ver los recuerdos.** La pareja comparte la dirección una vez. El restaurante la prepara en Studio. Al abrirla, la primera acción útil cambia con el día y con lo que esa persona ya hizo.

La oportunidad comercial es empaquetar el recorrido. El primer párrafo de C34 ya propone un enlace para todo. B01 describe la invitación web y B16 la página pública para vender invitaciones. Quedaba por definir quién compone la web de **cada** evento, cómo sigue siendo útil después del RSVP y cómo se pasa de un servicio a otro sin repartir todas las llaves.

**Decisión propuesta**. Convertir la invitación actual en la portada permanente del evento. Conservar su dirección, diseño, idiomas, formulario y QR. Del creador de webs del restaurante aprovechar el editor visual, la biblioteca, la forma de mostrar servicios disponibles y la navegación de vuelta. No crear un restaurante ficticio por boda ni meter el contenido privado en la publicación pública del local.

Hay tres destinos con audiencias diferentes.

| Destino | Qué resuelve | Punto de entrada |
|---|---|---|
| Web pública del local | Descubrir celebraciones, ver una boda de ejemplo, calcular presupuesto y contactar | «Celebrar algo aquí» en Servicios, hoy lleva a `tu-fiesta.html`. Añadir «Ver una boda de ejemplo» si existe demo aprobada. Nunca listar las bodas contratadas |
| Web del evento | Vivir la celebración, consultar información compartida y acceder a lo propio | `invitacion.html?r=<local>&i=<invitación>`. Los enlaces personales mantienen su credencial. La portada compartida se considera reenviable |
| Operación | Preparar, dar acceso, revisar llegadas, servir, moderar y cerrar | Studio → Fiestas y las vistas restringidas de `evento.html`. El QR de invitados no abre la puerta de gestión |

La palabra «privada» exige distinguir **por enlace** de **solo invitados identificados**. Hoy una persona con el enlace general puede leer información compartida. El modo de respuestas personales no asegura por sí solo privacidad de lectura. Antes de vender acceso restringido, implantar y ensayar el control de lectura del anexo.

## 2. Cómo se vive en una única dirección

Ejemplo ficticio de una familia. Es la historia que debe enseñar la demo con un selector de tiempo, sin tocar el reloj real ni enviar invitaciones.

| Cuando vuelve a abrir | Primera pantalla y acción | Qué encuentra al bajar |
|---|---|---|
| Se ha reservado la fecha | Foto o detalle autorizado, anfitriones, ciudad, fecha y **Guardar en calendario** | Aviso de que llegará la invitación. Sin dirección exacta, mapa, platos ni nombres de terceros |
| Recibe la invitación | Apertura elegida, fecha, lugar autorizado y **Confirmar asistencia** | Programa, guía de llegada, vestimenta, preguntas y menú. El QR general indica cómo usar el enlace familiar si hace falta |
| Ya ha confirmado | «Habéis confirmado» y **Ver el programa**. Puede modificar hasta el cierre | Su resumen y calendario. Al declinar, agradecimiento y opción de rectificar. No insistir con avisos o ventas |
| Se cierra la lista | **Cómo llegar** si hay dirección permitida o **Ver horario** | Última información práctica y contacto autorizado. Cerrar respuestas no cancela la boda |
| Llega al salón | **Ver mi mesa** con número, hito y cambio destacado si existe | Programa marcado «Ahora», ayuda humana y menú. Si no tiene asignación, indicar dónde preguntar sin ofrecer una lista de asistentes |
| Comienza la fiesta | **Hacer una foto** si la cámara está habilitada y tiene permiso. Si no, **Ver qué pasa ahora** | Mensaje de voz privado, carta o juego disponible. El invitado puede seguir comiendo sin jugar ni aceptar marketing |
| Ya se han despedido | Agradecimiento y **Ver cuándo se revelan** si existe fecha confirmada | Estado del carrete y opción de aportar dentro del plazo. Nada de miniaturas de terceros pendientes de revisión |
| Los recuerdos están listos | **Abrir el álbum** si tiene derecho y hay contenido aprobado | Libro con su acceso propio, dedicatorias, retirada de contenido y fecha de fin. Reserva o ventaja opcional al final, solo si procede |
| Termina el acceso | «Este enlace ha terminado» y ayuda neutra | Sin contenido residual, nombres, enlaces caducados ni invitación de muestra |

### Diseño que debe entregar Claude

- **Móvil**. En la primera pantalla, imagen real o de biblioteca, título, fecha o momento, un botón principal y un enlace de ayuda. Debajo, navegación «La boda · En la fiesta · Recuerdos». Solo mostrar apartados disponibles. Un apartado futuro puede tener texto de espera autorizado sin descargar su contenido. Mantener fecha y acción visibles aunque el título sea largo o falte foto.
- **Escritorio**. Conservar la portada de la invitación y la columna de contenido. En el taller, mostrar la misma web a la izquierda y el editor a la derecha. La vista de sala se diseña para distancia, sin controles individuales.
- **Una historia continua**. Conservar la invitación como recuerdo si hay permiso y plazo. El programa pasa de previsión a «Ahora» y después a relato cronológico con fotos aprobadas. Vincular una foto a un acto solo con relación verificada o selección editorial. Sin ella, usar galería sin capítulos. No inferir asistentes por reconocimiento facial.
- **Identidad**. Heredar tipografía, colores, portada, sello, firma e idioma elegidos para la invitación. El local aparece con una firma discreta si se permite. Conservar apertura opcional y acceso directo en visitas posteriores. Respetar movimiento reducido, teclado, foco, contraste y lectura sin audio. Nada de pedir permiso de cámara al cargar.
- **Continuidad**. Leer guía, horario, mesa y RSVP en la misma página. Abrir la cámara, la grabadora y el libro en sus módulos existentes a pantalla completa con «Volver a la boda». Recuperar idioma, posición y sección sin guardar datos sensibles en la URL. Si hay una respuesta sin guardar, avisar antes de salir. Si falla un módulo, el resto sigue disponible.
- **Contenido real**. Usar material del evento con alcance registrado, después biblioteca propia y por último fondos fotográficos generados y etiquetados. Foto de pareja, sala, plato y producto comercial requieren procedencia y permiso aplicable. Ninguna foto de clientes en la demo. No hace falta producir activos nuevos para el primer corte.

## 3. Dónde se ofrece y quién la prepara

**Studio → Fiestas → [invitación] → Web del evento**. Añadir la acción a la ficha existente junto a editar y compartir. Para nuevos eventos ofrecer «Crear la web de mi celebración» al entrar al mismo taller. En eventos antiguos, «Preparar web» conserva respuestas, mesas, códigos y dirección. No convertir ni publicar automáticamente.

1. **Datos y estilo**. Recuperar título, tipo, anfitriones, fecha, zona, foto y programa. Si viene de un presupuesto, proponer vincularlo por el flujo de E3, comprobar local y vigencia. No copiar importes a la vista invitada.
2. **Tres momentos**. Mostrar columnas Antes / Durante / Después con bloques ordenables por botones y arrastre opcional. Cada fila explica quién la ve, de dónde toma datos, si está lista y qué arreglar. Ejemplo «Cámara · falta preparar el carrete · Abrir cámara de la fiesta». Cambiar el orden no concede permisos.
3. **Probar como**. Selector de instante ficticio y perfil de muestra general, familia pendiente, confirmada, sin mesa y recuerdo. Reutilizar la vista previa del taller. Nunca cargar la identidad de un invitado real en el simulador ni permitir acciones de escritura, llamadas, envíos o pagos.
4. **Revisar y publicar**. Resumir qué se verá con el QR general, qué exige enlace familiar, qué queda oculto, horas de apertura y fin, derechos y cambios desde la versión vigente. Bloquear errores críticos. Ofrecer desactivar las secciones opcionales incompletas. «Publicar web del evento» debe distinguirse de publicar la web del restaurante y de enviar un mensaje.
5. **Compartir**. Un QR general estable en papel, entrada y mesas. Un enlace individual para cada unidad que deba identificarse. Mantener aparte los accesos de organizador, cocina, puerta y revisión. Mostrar al dueño el alcance y la caducidad antes de copiar. Una nueva impresión no debe ser necesaria al cambiar de fase.
6. **En sala**. Actualizar programa, pausa de cámara, avisos y mesa desde sus controles actuales. Mostrar al dueño última actualización, incidencias y acción «Retirar web». Guardar un borrador de diseño no altera llegadas ni respuestas.
7. **Cierre**. Revisar fotos, permisos y agradecimiento. Explicar qué se revelará, a quién y hasta cuándo. Ofrecer exportaciones existentes solo al rol permitido. No convertir una dedicatoria o un RSVP en alta de club.

Hoy el dueño es el editor. El organizador tiene una vista operativa. Para que la pareja diseñe sin entrar en Studio, crear más adelante delegación revocable limitada a su evento con borrador y aprobación del dueño. No dar acceso al resto del restaurante.

## 4. Qué agrupar y en qué orden

Este mapa organiza las 86 ideas por destino principal. **Es alcance de producto**, la revisión de código está en el anexo. Las variantes comparten motores.

| Destino | Ideas B | Tratamiento |
|---|---|---|
| Portada e identidad | 01–05, 13, 15, 34, 36, 38, 60 | Un taller, varias aperturas. El quiz se salta. El estilo nunca cambia los datos |
| Guía y confirmación | 06–12, 35, 37 | Un programa y una respuesta por unidad. Recordatorios quedan fuera hasta contar con canal y autorización |
| Venta, impresión y proveedores | 14, 16, 33, 49, 50 | Venta y propuestas fuera del evento privado. Papel y NFC como soportes de la dirección, con alternativa accesible |
| Preparación y operación | 27–32, 43, 45–48, 51 | Plano, pendientes, importación, alertas, impresión y puerta en sus paneles. No enviar el plano nominal al navegador del invitado |
| Llegada y lugar propio | 26, 44, 52, 53, 61, 63 | Entrada, indicación personal y cartel con QR. La bienvenida de sala es una salida independiente |
| Cámara y álbum | 17–22, 24, 39, 40, 42, 58, 59, 66 | Un carrete con modalidades. Elegir directo o revelado diferido. La pantalla nunca elude esa decisión |
| Mensajes y recuerdo | 23, 54–57, 80, 82 | Aportar, revisar y entregar son permisos distintos. Cápsula anual y vídeo requieren retención y derechos específicos |
| Juegos, sala y música | 25, 41, 64, 65, 67–74, 79, 81 | Reutilizar sesiones, Pantalla y premios donde encajen. Compartir foto en sala y redes son decisiones independientes |
| Gastronomía | 62, 75–78 | Mostrar menú y alérgenos oficiales. Solo abrir pedido con sesión de mesa válida. No deducir barra libre, cobro ni reparto |
| Volver y contratar | 83–86 | Aniversario, cupón, recomendación y paquete. Consentimientos, costes, entrega, condiciones y cancelación antes de ofrecer |

## 5. Qué vender cuando esté probado

| Propuesta | Resultado para el cliente | Condición de salida |
|---|---|---|
| Web de la celebración | Invitación, guía, confirmación y mesa con un solo punto de entrada | Recorrido previo y llegada en un local piloto, acceso personal probado y QR físico legible |
| Fiesta compartida | Participación, fotos, voz y pantalla | Permisos, capacidad, moderación, red deficiente y dispositivos reales superados |
| Recuerdo | Álbum revelado, libro y descarga según rol | Prueba de retirada, expiración, exportación y soporte tras la fiesta |

Son agrupaciones comerciales propuestas, sin precios ni promesa de disponibilidad. La misma estructura sirve para cumpleaños, comuniones, cenas de empresa y catas cambiando textos y módulos. En eventos con menores, partir de la opción más restrictiva. Para empresa, ocultar por defecto nombres, fotos y actividad pública.

**Medir con datos agregados**. Unidades invitadas activas y respondidas, personas confirmadas y llegadas, consultas correctas de mesa, aportaciones aceptadas, aperturas del álbum y retornos atribuibles con permiso. Separar personas de unidades y móviles. No contar visitas como invitados únicos. No registrar enlaces completos, secretos, alergias ni nombres en analítica. Sin medición disponible mostrar «sin datos».

## 6. Encargo breve para Claude

> Lee este documento y [la guía técnica](WEB-VIVA-EVENTO-IMPLEMENTACION.md). Contrasta el último main con las ramas de bodas, cámara y voz. Escribe la ficha de diferencias antes de editar. Trabaja primero en el corte 1 de la guía, conservando el enlace y la invitación de siempre. Enseña la misma celebración antes, durante y después en móvil y escritorio. Prueba que una segunda familia nunca recibe datos de la primera. Mantén todo apagado por defecto. Documenta rutas, pruebas, capturas, límites y siguiente corte. No actives producción ni mandes comunicaciones.
