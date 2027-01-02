import json,subprocess,sys
R='repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA'
b=json.loads(subprocess.check_output(['gh','api',f'{R}/pulls/382']))['body'];i=b.index('## Falta')
n="""## Cambios que pidió Juan (28/12)

- Al tocar un álbum, **el disco sale de su funda y se posa en el tocadiscos**. Al tocar el álbum grande otra vez, se guarda.
- **El brazo se lleva con el ratón o con el dedo**, además del botón. Donde se suelta, baja la aguja y suena. Levantarla lo calla.
- «Abrir la noche» abre la historia (antes también la portada).
- Seis pruebas nuevas, con ratón y con toques reales en 390 y 320 px. En total, 24 en Chromium.

"""
subprocess.run(['gh','api','-X','PATCH',f'{R}/pulls/382','--input','-','--jq','.html_url'],input=json.dumps({'body':b[:i]+n+b[i:]}).encode())
