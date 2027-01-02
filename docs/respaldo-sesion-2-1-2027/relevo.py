"""la tabla de lotes del relevo, desde una sola lista. uso: relevo.py 372=bbbaca3 373=…"""
import re,sys
done=dict(a.split('=') for a in sys.argv[1:]);p='docs/RELEVO-28-12.md';L=open(p,encoding='utf-8').read().split('\n')
T=[('A','Vídeo de tus platos y La Reseña en Escena',371,'VIDEO-DE-PLATOS'),('A, segunda entrega','Vídeos para redes: duración, portada y música',373,'VIDEO-DE-PLATOS'),('B','La Entrada y La Cuerda de la Casa',372,'LA-CUERDA-Y-LA-ENTRADA'),('C','Taller de Animaciones, el único sitio donde se permite el dibujo',374,'TALLER-DE-ANIMACIONES'),('D','El Libro de tu Celebración y Tu Fiesta, Antes de Pagarla',375,'CELEBRACIONES'),('E','La Pantalla del Local y Mientras Esperas',376,'SALA-Y-ESPERA'),('F1','Pregúntale a tu restaurante',377,'PREGUNTALE-A-TU-RESTAURANTE'),('F2','El carné vivo',378,'CARNE-VIVO'),('F3','La caja que se abre',379,'LA-CAJA-QUE-SE-ABRE'),('F4','El sumiller de tres preguntas',380,'EL-SUMILLER'),('F5','La rueda de los años',381,'LA-RUEDA-DE-LOS-ANOS'),('F6','El tocadiscos de las noches',382,'EL-TOCADISCOS'),('B2','La Entrada y La Cuerda: texturas nuevas',383,'LA-CUERDA-Y-LA-ENTRADA'),('G','Tu bodega desde el móvil',384,'TU-BODEGA-DESDE-EL-MOVIL'),('H','El pasillo de los recuerdos',385,'PASILLO-DE-LOS-RECUERDOS')]
done.setdefault('371','7ab8b9d');rows=[]
for k,n,pr,doc in T:
    if str(pr) in done: rows.append(f'| **{k}** · {n} | **Fusionado en `main` el 28/12** (PR {pr}, `{done[str(pr)]}`), dormido. Detalle en [`{doc}.md`]({doc}.md) | Verlo en móviles de verdad |')
    elif pr==379: rows.append(f'| **{k}** · {n} | En la PR {pr}, en borrador. Detalle en [`{doc}.md`]({doc}.md) | OK visual de Juan y todas las comprobaciones en verde |')
    else: rows.append(f'| **{k}** · {n} | En la PR {pr}, con el OK visual de Juan del 28/12 | Fusionar en verde, por orden |')
rows.append('| **I** · La hamburguesa al scroll | Imagen con el OK de Juan del 28/12. Página, Studio y pruebas en su rama. Detalle en [`LA-HAMBURGUESA-AL-SCROLL.md`](LA-HAMBURGUESA-AL-SCROLL.md) | OK visual de Juan a la página |')
isrow=lambda l:re.match(r'\| \*\*(A|B2?|C|D|E|F\d?|G|H|I|A, segunda entrega)\*\* ·',l);out=[];put=False
for l in L:
    if isrow(l):
        if not put: out+=rows;put=True
        continue
    if l.startswith('- **28/12, lote'): continue
    if l.startswith('**Lo primero en la cola:**'):
        l='**Lo primero en la cola:** fusionar los lotes B a F, una pieza a una y en verde. Juan dio el OK visual a las diez el 28/12 y decidió no esperar a Muse. Todo lo que falta está en el documento único, [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md).'
        if l in out: continue
    out.append(l)
open(p,'w',encoding='utf-8').write('\n'.join(out))
