exec(open('../dev/aud/parche20.py').read().split('# interruptor')[0])
sub('docs/STUDIO-ORDEN.md',("## Lo que sigue pendiente\n","""## Fase 2 · juntar (C23, 29/12, dormida con el mismo `STUDIO_ORDEN_TEST`)

- **Cada parte, sola.** «Traer tu carta», «Alérgenos», «Para montar», «Tu tienda» y «La entrada» ya no salen al fondo de «Pedido» o de «Reservas». Se tapa lo demás; no se mueve ni se borra nada. Si una parte no tiene ficha para ese local, se queda donde estaba, a la vista.
- **Nada se pierde a medias.** La prueba teclea en cada pestaña de cada grupo, se va a otras dos y vuelve. Al hacerla salió un fallo de la fase 1: al volver a «Alérgenos», lo escrito se borraba. Arreglado.
- **«Día a día» y «Clientes», a todo el ancho** en el ordenador. Tu web vuelve con «Ver mi web al lado», y el navegador lo recuerda. Para que el menú no salte, el Studio va a la izquierda y tu web a la derecha.
- **Lo de cada día, primero.** Dentro de «Pedidos» sale antes la bandeja que los cobros, y en «Reservas», el libro. Antes salía primero lo que llegaba antes de la red.
- **Contacto que no cuadra.** Dirección, teléfono y horario se escriben en dos sitios. Si no dicen lo mismo, se avisa en las dos pestañas. No se copia uno sobre otro.
- **De «Vinos» al móvil.** «Escanea tus botellas con el móvil»: un código que abre su bodega en `studio-movil.html`. Se dibuja en el navegador, sin servicios de fuera. Solo sale si ese local tiene la bodega en el móvil (`bodega-movil-status`).
- **Atajos.** Los de «Qué puede hacer tu cliente» van a la parte justa. «La hamburguesa por capas» llevaba a «Pedido» y es de «El plato por capas».

**Lo que no se ha hecho: quién ve qué.** Hoy en el Studio de ordenador solo entra el dueño: la base no deja abrir el proyecto a nadie más. Un filtro por permiso no lo vería nadie. El equipo usa el Studio del móvil, que ya enseña a cada uno lo suyo. Para abrirles el del ordenador hace falta un cambio en la base de datos, con permiso de Juan.

## Lo que sigue pendiente
"""),
("- Fase 2: «Traer tu carta», «Alérgenos» y «Para montar» se abren en su sitio, pero viven dentro de «Pedido». Se separan entonces.\n","- Entrada del equipo al Studio de ordenador (ver arriba): cambio en la base, con permiso de Juan.\n"),
("- **Quién ve qué** (punto 6 del plan) pasa a la fase 2: hoy el Studio no sabe en el navegador qué permiso tiene cada persona. El servidor sigue mandando igual que hoy.","- **Quién ve qué** (punto 6 del plan) espera a un cambio en la base de datos. Está explicado en «Fase 2». El servidor sigue mandando igual que hoy."),
("(C22, fases 0 y 1)","(C22 y C23, fases 0, 1 y 2)"))
sub('docs/PLAN-STUDIO.md',("| 2 · C23 | Las seis parejas","| 2 · C23 (hecha y dormida el 29/12, menos «quién ve qué»: necesita un cambio en la base) | Las seis parejas"))
s=open('docs/DOCUMENTO-UNICO.md',newline='').read();nl='\r\n' if '\r\n' in s else '\n'
i=s.index('| **C22** |');j=s.index(nl,i)
fila="| **C23** | **Studio fase 2: juntar. Hecha y dormida** (29/12, rama `studio/juntar`, el mismo `STUDIO_ORDEN_TEST`). Cada parte de «Pedido» sale sola en su pestaña, nada se pierde a medias, «Día a día» y «Clientes» a todo el ancho, aviso si el contacto no cuadra y paso de «Vinos» al móvil | Ver [`STUDIO-ORDEN.md`](STUDIO-ORDEN.md). Falta: que Juan lo vea. **«Quién ve qué» no se ha hecho**: hoy en el Studio de ordenador solo entra el dueño. Abrirlo al equipo pide un cambio en la base de datos, con permiso de Juan | No se pierde nada a medias al cambiar de pestaña: probado tecleando en cada grupo |"
s=s[:j]+nl+fila+s[j:];s=s.replace('Le siguen C23 (juntar parejas, usar todo el ancho y quién ve qué), C16','Le siguen C23 (abajo), C16',1);open('docs/DOCUMENTO-UNICO.md','w',newline='').write(s)
