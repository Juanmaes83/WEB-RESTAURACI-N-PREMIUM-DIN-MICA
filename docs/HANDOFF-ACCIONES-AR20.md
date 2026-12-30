# Food Studio · Relevo AR20 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR19 · PR #446](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/446) · [Base c2a29be8](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/c2a29be84c34463051a83de1a3aa356892956837)

**Avance: 19 de 20 (95 %).** Revisar main, las PR de Acciones desde #425 hasta #446, sus controles y si existe una rama AR20 antes de editar. Si #446 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar19 y abrir clientes/acciones-ar20 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR20

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: todos los orígenes aplicables.

**Dónde intervenir.** Crear `tests/acciones-modelo.mjs`, `tests/acciones-pg.mjs`, `tests/acciones-e2e.mjs` y `.github/workflows/acciones.yml` de forma incremental desde la primera ficha que los use. Seguir [el flujo de redes](../.github/workflows/publicar-redes.yml) y [el de sellos](../.github/workflows/sellos.yml).

**Pasos.** Una rama y PR en borrador por pieza funcional, pruebas de la pieza en esa misma entrega, sin instalar dependencias en la copia de trabajo. Cubrir apagado, local habilitado y segundo local deshabilitado. Registrar versión, pruebas, fallos y qué no se pudo comprobar. Apagar primero altas y trabajos nuevos, preservar obligaciones de premios, historial y acceso de soporte restringido. No eliminar datos ni revertir cobros al apagar la interfaz.

**Prueba de aceptación.** Al desactivar, no quedan pestañas, lecturas públicas ni trabajos nuevos. Siguen disponibles la publicación manual y el resto de Studio. El responsable dispone de un procedimiento de entrega para premios pendientes. No declarar lista para venta una pieza pendiente de validación real.

## Lo que AR20 debe saber

- **Premios.** Si se apaga `ACCIONES_TEST`, desaparece el mostrador y un código válido no se puede canjear. Hay que resolverlo.
- **Encendido.** `revisionOn` mira la variable global y no la lista del local.
- **Colas.** Ningún trabajo tiene reloj propio. Apagar la interfaz basta para que no salgan.

## Entrega de AR19

**Implementada en ensayo.** [PR #446](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/446) sobre AR18. [Código c2a29be8](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/c2a29be84c34463051a83de1a3aa356892956837) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632922491). Sin fusión ni migración compartida.

**Cómo probar.** Con `ACCIONES_ATENCION_TEST`, abrir «Conversaciones de las acciones» y escribir como un cliente inventado. En una acción con ficha, la página pública muestra «¿Tienes una duda?».

**Conversaciones.** Una por contacto y cuenta del local. Un aviso repetido no abre otra. Los estados de la red solo avanzan, aunque lleguen desordenados. El texto se muestra siempre como texto. Quien atiende otra sede no ve ni toca nada.

**Aviso de premio.** Solo a la persona ganadora vigente, por la red desde la que participó y una vez. Lleva referencia y plazo, nunca el código. Si pierde el premio mientras espera, se detiene. Quien entró por CSV o formulario no se puede avisar por aquí: se copia el mensaje, como en AR10.

**Comercial.** Exige anotar dónde y cuándo dio permiso en ese canal. Espera en una cola. La palabra BAJA o STOP, escrita sola, detiene lo que esperaba. El permiso se comprueba otra vez al salir. Contestar a su consulta sigue permitido.

**Sin conexión.** Solo se puede copiar un borrador. Con la red ficticia el estado es «Aceptado en el ensayo», nunca «Enviado».

**Preguntas desde la acción.** Llegan al buzón de contacto existente con el nombre de la acción. Se conservan 180 días, como el resto. No inscriben ni dan de alta en promociones.

**Datos.** `accion_conversaciones`, `accion_avisos` y `accion_consultas`. No se ha tocado la invitación comercial de «Clientes».

**REA y SCULPT.** A13 `whatsapp-api-examples` de70ee90: guarda los avisos sin filtrar repetidos ni comprobar a qué local pertenece la cuenta; aquí ambas cosas se exigen. Su LICENSE pertenece a Meta; tipo no comprobado. A14 `chatwoot` efb09ab1, MIT fuera de `enterprise/`: usa un bloqueo de tres segundos por contacto y admite que puede duplicar conversaciones; aquí lo impide una clave única. Sin código ajeno.

**Pruebas.** Diez avisos iguales a la vez dan una conversación. La baja y la salida de la cola compiten en dos conexiones reales de PostgreSQL. Se cubren permiso retirado, ventana vencida, envío incierto, suplente, puesto, sede y restaurante.

**Errores encontrados y corregidos.** Una respuesta podía quedarse «pendiente» sin forma de reanudarla. Se ofrecía «Reintentar» una promoción a quien había pedido la baja.

**No comprobado.** No hay dirección pública para eventos reales. Las 24 horas de la ventana y las plantillas son ficticias.

**CI verificada.** Los 8 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632922491/artifacts/18193190762), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-mensajes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/server/acciones-mensajes.mjs) · [studio-acciones-atencion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/studio-acciones-atencion.mjs) · [accion-consulta.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/accion-consulta.mjs) · [studio-inbox.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/studio-inbox.mjs) · [studio-acciones-premios.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/studio-acciones-premios.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/server/commerce-http.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/supabase/candidates/acciones.sql) · [tests/acciones-atencion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/tests/acciones-atencion.mjs) · [tests/acciones-atencion-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/tests/acciones-atencion-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Lista [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-lista-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-lista-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-lista-1200.png) · conversación [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-charla-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-charla-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-charla-1200.png) · [estados](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-mensajes-390.png) · comercial [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-comercial-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-comercial-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-comercial-1200.png) · [cola](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-cola-390.png) · aviso de premio [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-premio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-premio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-premio-1200.png) · pregunta pública [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-pregunta-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-pregunta-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-pregunta-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/studio.webm).

**Pendiente para Juanma.** Elegir canal real, plantillas y textos. Validar con gestoría la prueba del permiso comercial y la conservación de conversaciones, que hoy no caducan solas.
