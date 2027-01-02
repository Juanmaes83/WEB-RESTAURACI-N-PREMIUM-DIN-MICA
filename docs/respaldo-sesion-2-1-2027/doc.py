import re
p='docs/DOCUMENTO-UNICO.md';s=open(p,'rb').read().decode();nl='\r\n' if '\r\n' in s else '\n'
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
def fila(cod,nueva):
    global s
    s,n=re.subn(r'(?m)^\| '+re.escape(cod)+r' \|[^\r\n]*',lambda m:nueva,s); assert n==1,(cod,n)
r('Al día a 29/12/2026.','Al día a 30/12/2026.')
r('Hay 43 módulos que se pueden encender local a local, y todos están dormidos.','Hay 46 módulos que se pueden encender local a local, y todos están dormidos.')
r('| 43 módulos por local |','| 46 módulos por local |')
a=s.index('**Abierto ahora en GitHub:**');b=s.index('**¿Está bloqueado el proyecto?')
s=s[:a]+nl.join(['**Abierto ahora en GitHub, y en este orden (30/12):**','',
'1. **C33, confirmar asistencia.** Aprobada por Juan. Se fusiona dormida cuando todo esté en verde.',
'2. **Acciones, 20 fichas (#456).** Diseño aprobado y fusión autorizada por Juan el 30/12, dormida y detrás de la C33. Las PR #425 a #447 son sus piezas sueltas: ya van dentro.',
'3. **E1, un evento con un solo enlace.** Construida. Espera el visto bueno visual de Juan.',
'4. **C9, pedir desde la mesa.** Construida y con el visto bueno visual. Va detrás de la E1.',
'5. **Experiencias de Codex (#457 a #471).** Las doce entregadas y auditadas. Codex tiene un encargo con 16 cambios. Juan autorizó el 30/12 validarlas, subirlas e integrarlas, apagadas, cuando estén bien.','',
'**Auditoría doble.** Juan recorre todo en la Preview `review/escaparates-todo`; Claude hace la suya con Playwright. Luego se comparan y se decide qué se mejora.','',''])+s[b:]
r('Faltan cinco datos de Juan y ahora no puede darlos (29/12).','Faltan datos de Juan y ahora no puede darlos (29/12).')
fila('**C9**','| **C9** | Pedir desde la mesa (M09). **Construida y con el visto bueno visual de Juan** (30/12). Se paga en el móvil al pedir; no se suma a la cuenta | Falta su PR, detrás de la E1. Luego, tablas en la base de ensayo y cobro real (V8) | El pedido llega a cocina con su mesa |')
fila('**C30**','| **C30** | **Acciones** (AR01–AR20): promociones, sorteos y concursos. **Diseño aprobado y fusión autorizada por Juan** (30/12, #456). Ver [`AUDITORIA-ACCIONES.md`](AUDITORIA-ACCIONES.md) | Se fusiona dormida detrás de la C33, en verde. Para usarla: gestoría, bases legales y sus tablas | Todo en main, apagado, sin perder nada de ninguna parte |')
fila('**C34**','| **C34** | **Grupos y eventos — La casa llena**, en cinco lotes. **E1 construida** (30/12): un evento, un enlace y un QR, con plantillas y menú | E1: visto bueno visual de Juan. E2 a E5 necesitan su sí. Ver [`GRUPOS-Y-EVENTOS.md`](GRUPOS-Y-EVENTOS.md) | Un evento de prueba completo con un solo enlace |')
fila('**C35**','| **C35** | **Experiencias de Codex (EX01–EX12), conectadas a la carta** (decisión de Juan, 30/12). Cada una vale como juego y de verdad: lleva a platos, pizzas o menús sorpresa reales. Antes de pedir se ven el plato, el precio y los alérgenos | **Las doce entregadas y auditadas en Chromium** (30/12, #457 a #471). EX01 a EX04, sin más cambios. EX05 a EX12, con un encargo de 16 cambios en manos de Codex. Después: repetir la auditoría, integrarlas apagadas y ponerlas en el Studio. Falta Safari, un móvil real y el visto bueno visual. EX05 pide marcar cada plato (dulce o salado, caliente o frío, ligero o contundente) | Desde cada experiencia se llega a un plato publicado, una reserva o el libro, y sin callejones |')
r('| C5 a C19, dormidas | Primera venta','| Fusionar C33, Acciones, E1 y C9; integrar las doce de Codex; C29 | Primera venta')
r('Claude sigue con C5 a C19 y prepara V4 y V9 en una Preview.','Claude termina lo abierto (apartado 1), y prepara V4, V6, V9 y V14 en ensayo.')
r('4. Seguir por C5 y el resto del apartado 4.1.','4. Seguir por «Abierto ahora en GitHub» (apartado 1) y el resto del apartado 4.1.')
h=nl.join(['| Fecha | Qué | Producción después |','|---|---|---|',''])
r(h,h+'| 30/12 | #468 (`69577d8d`), C32, informe gratuito del local. Dormida y con el sí de Juan. 73 comprobaciones en verde | 11:48 UTC, versión `69577d8d`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |'+nl)
open(p,'wb').write(s.encode())
