import fs from 'node:fs';const {S,AREAS,D,PG,GR}=new Function(fs.readFileSync('datos.js','utf8')+';return {S,AREAS,D,PG,GR}')();const inv=JSON.parse(fs.readFileSync('../aud/inventario.json')),W='../../con-wt/docs/';
const c=JSON.parse(fs.readFileSync('../aud/censo1.json'));fs.writeFileSync(W+'STUDIO-CENSO-29-12.json',JSON.stringify({que:'Qué había en cada sección del Studio el 29/12/2026, en el local de ensayo y con todo encendido. Es la referencia para comprobar que el orden nuevo (C22) no pierde nada. Las secciones de negocio comparten el panel «project».',secciones:c.tabs.map(([k,n])=>({clave:k,nombre:n})),paneles:Object.fromEntries(Object.entries(c.o).map(([k,v])=>[k,{botones:v.botones,casillas:v.campos,casillasSinEtiqueta:v.sinEtiqueta,ajustes:v.ajustes}]))},null,1)+'\n');
let o=fs.readFileSync(W+'PLAN-STUDIO.md','utf8');const cab=o.slice(0,o.indexOf('## 3. Dónde va cada cosa'));let q=cab.replace('Las 58 secciones de hoy quedan en **6 zonas con 27 secciones, y una galería con los 26 efectos**. No se borra ninguna función.','Las 59 secciones de hoy quedan en **6 zonas con 28 secciones, y una galería con los 26 efectos**. No se borra ninguna función.').replace('- Nada dice qué está encendido.','- Nada dice qué está encendido.\n- Piezas grandes escondidas en «Pedido»: traer la carta con una foto, platos para montar, firma de alérgenos y la tienda.\n- Dirección, teléfono y horario se guardan en dos sitios distintos (`visit.*` y `modules.location.*`). Pueden no coincidir.').replace('Cinco parejas en una sección','Seis parejas en una sección').replace('para las 58','para las 59');
q+='## 3. Dónde va cada cosa\n';const by=k=>D.filter(d=>d[0]===k);
for(const a of AREAS){q+=`\n### ${a[1]}\n\n${a[2]}.${['dia','clientes'].includes(a[0])?' A todo el ancho. La vista previa se aparta, no se quita.':''}\n\n| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |\n|---|---|---|---|\n`;for(const s of S.filter(x=>x[1]===a[0])){const k=s[6]?.dentro?({entrada:'reservations'}[s[0]]||'order')+', una parte':s[0]==='comercial'?'sales-tools':inv.find(i=>i.tab===s[4]).k;q+=`| ${s[2]}${s[6]?.tab?` · «${s[6].tab}»`:''}${s[6]?.g!=null?` (${GR[s[6].g][0].toLowerCase()})`:''} | ${s[4]} | \`${k}\` | ${by(s[0]).map(d=>d[1]+(d[2]?` (\`${d[2]}_TEST\`)`:'')).join('; ')||'—'} |\n`}}
q+=`
### Las 54 páginas

El orden nuevo no toca ninguna.

| Grupo | Desde dónde se abren | Páginas |
|---|---|---|
${PG.map(p=>`| ${p[0]} | ${p[1]} | ${p[2].split(' ').map(x=>'`'+x+'.html`').join(', ')} |`).join('\n')}

## 4. Garantías

Contado el 29/12 abriendo el Studio sección por sección: 2.575 botones, 2.556 casillas y 594 ajustes. Está en [\`STUDIO-CENSO-29-12.json\`](STUDIO-CENSO-29-12.json). No incluye «Herramientas comerciales» ni «Tu tienda», que no estaban abiertas: se cuentan en la fase 0.

1. **Se mueve, no se reescribe.** Cada sección conserva su \`data-panel\`, su código y sus campos.
2. **La barra \`.studio-nav\` sigue en la página.** 48 archivos dependen de ella y muchos se colocan delante de «Proyecto». El menú nuevo la maneja; no la sustituye.
3. **No cambia ningún dato guardado.** Lo hecho con un menú se abre igual con el otro.
4. **Dormido y con vuelta atrás.** Un interruptor por local.
5. **Lo que llegue sin zona sale en «Sin colocar»** y la prueba da rojo.
6. Partes de una sección en sitios distintos (\`order\`, \`project\`): se filtran, como ya hace \`accesos-studio.js\` con \`data-negocio\`. No se copian.

**Para poder fusionar:**

| Prueba | Qué la pone en rojo |
|---|---|
| El censo, antes y después | Que falte un botón, una casilla o un ajuste, o que una sección salga dos veces |
| Las 119 pruebas que ya usan el menú (99 en GitHub, 20 a mano) | Que falle una que hoy pasa. No se retocan para que pasen |
| Los trabajos de verdad, con el menú de hoy y con el nuevo | Que uno no se termine o deje un dato distinto |
| Las 54 páginas, antes y después | Un error nuevo o un enlace roto |
| Direcciones directas: \`?herramientas=1\`, \`?review=…\`, \`?tienda=…\`, \`?cloud=1\` | Que alguna no llegue a su sitio |
| Móvil, teclado, español e inglés, Chromium y motor de Safari | Menos de 44 px, algo cortado o sin traducir |

**Trabajos que se recorren enteros:** entrar y recuperar la contraseña; cambiar un plato y verlo; publicar y volver atrás; descargar y traer una copia; dos personas a la vez; pedido, cobro de prueba y cocina; reserva y espera; QR de mesa y avisos; club, puntos y sellos; carta desde una foto; vinos desde el móvil; fotos en todos los aparatos; equipo; cambiar de restaurante; encender y quitar un efecto.

**Repetidos de hoy:** dirección, teléfono y horario en \`visit.*\` y \`modules.location.*\` (datos distintos: se juntan en dos pestañas y se avisa si no coinciden). Nueve ajustes salen también en \`seo-geo\` (mismo dato: se quedan y se dice).

## 5. Cómo es cada sección por dentro

1. **Dónde estoy:** nombre, frase, imagen y si está en tu web.
2. **Lo que más se usa,** a la vista y con un solo botón principal.
3. **Lo demás,** plegado en «Más opciones», con su nombre.
4. **Ver en tu web,** siempre igual y en el mismo sitio.

- **Imágenes:** de nuestra biblioteca y que digan de qué va la sección. Si una foto no aclara, un dibujo. Sin relleno.
- **Botones:** «Ver en tu web» (hoy hay 29 formas), «Probar», «Deshacer», «Rehacer», «Descargar una copia», «Elegir una foto», «Quitar» (se recupera) y «Borrar» (pregunta antes). Flechas y aspas, a 44 px y con nombre.
- **Navegación:** se ve la zona; el botón de atrás vuelve a la sección anterior; cada sección tiene su dirección; al entrar sigues donde estabas; avisa si hay algo sin guardar; teclado y 320 px.

## 6. Quién ve qué

Lo que cada uno puede tocar lo sigue mandando el servidor ([\`FS08-IDENTIDAD-EQUIPO.md\`](FS08-IDENTIDAD-EQUIPO.md)). Esto es solo lo que enseña el menú.

| Persona | Ve |
|---|---|
| Dueño | Todo |
| Responsable | Todo, menos el plan y sus pagos |
| Quien prepara la carta | Mi carta, Mi web y Efectos. No publica |
| Sala | Día a día y Clientes |
| Cocina | Solo Pedidos |

## 7. Fases

Cada una va dormida, con pruebas y con capturas de antes y después. La siguiente no empieza hasta que Juan vea la anterior.

| Fase | Qué | Terminada cuando |
|---|---|---|
| 0 · C22 | La foto de antes: el censo y la prueba que lo compara | Se pasa dos veces y sale igual |
| 1 · C22 | Orden y nombres: zonas, Inicio, galería de efectos, imágenes, estado «en tu web», fuera el cursor de adorno | Las 59 a 3 pulsaciones o menos, el censo cuadra y no hay jerga en menús ni títulos |
| 2 · C23 | Las seis parejas y las piezas de «Pedido», con pestañas. Día a día y Clientes a todo el ancho | No se pierde nada a medias al cambiar de pestaña |
| 3 · C16 | Letra legible. Prototipo en \`studio/legible\`: de 6.421 textos pequeños a 66 | Cero por debajo de 12 px y de 4,5 de contraste |
| 4 · C24 | Textos por dentro: ayudas, avisos, botones y las 80 casillas sin etiqueta | Alguien de fuera lo entiende sin preguntar |
| 5 · C17 y C19 | Tu marca en todas partes y manual A4 | Se distinguen tres locales sin leer el nombre |
| 6 · C18 | Habilidad propia con todas las reglas y prueba automática | Una pieza sin zona, con jerga o con letra pequeña no pasa |

## 8. Lo que decide Juan

1. El reparto en 6 zonas.
2. «Vinos» en Mi carta. Recomendado: sí.
3. «Vídeos para tus redes» en Clientes. Es la más dudosa.
4. ¿Ocultar los efectos que no van con el tipo de local? Recomendado: no; primero los que le van bien.

**Prueba antes de construir:** 14 encargos en una maqueta que se pulsa. Si alguien de un restaurante acierta 12 de 14, el orden vale. Si no, se cambia la maqueta.

**Sin probar todavía:** con gente de un restaurante, y en móvil, tableta y caja de verdad.
`;fs.writeFileSync(W+'PLAN-STUDIO.md',q)
