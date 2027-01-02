from PIL import Image,ImageDraw
A='assets/';B=A+'biblioteca/'
L="""hoy home-comercial/mano-movil-mesa.webp
accesos home-comercial/panel-portada.webp
pedidos caja-pedido/60.webp
reservas @reservations/marea/sala.webp
sala home-comercial/mano-movil-mesa-vertical.webp
fiestas @reservations/marea/reservado.webp
turnos casa-abierta/cocina-dia.webp
clientela momentos-volver/barra-pase.webp
mensajes @reservations/lumina/barra.webp
videos home-comercial/panel-platos.webp
platos home-comercial/panel-carta-viva.webp
extras momentos-oficio/tortilla-barra.webp
bebidas bebidas-cocteles/negroni.webp
vinos bodega/botella-tinto.webp
envases envases/mesa.webp
marca @m04-cartas/carta-papel-luz.webp
textos @m04-cartas/carta-letra-a-mano.webp
fotos tapas/ensaladilla-rusa.webp
contacto @reservations/marea/terraza.webp
productores home-comercial/escena-huerta.webp
recuerdos tocadiscos/base.webp
mapa @reservations/lumina/terraza.webp
google home-comercial/escena-mercado.webp
equipo katana-viva/barra-omakase-maestro.webp
ejemplos home-comercial/escena-catedral.webp
alt1 momentos-oficio/barra-hoy.webp
alt2 momentos-oficio/barra-1958-focos-v1.webp
alt3 momentos-oficio/cocina-brasa.webp
alt4 @heroes-wow/miniaturas/libro-abuela.webp
alt5 pasillo/cuadro.webp
alt6 @m04-cartas/carta-mercado-alergenos.webp
alt7 @momentos/pizarra.webp
alt8 casa-abierta/reservado-noche.webp
alt9 entrada-cuerda/papel-kraft.webp
alt10 home-comercial/escena-banquete.webp""".split('\n')
W=Image.new('RGB',(7*230,5*185),'white');d=ImageDraw.Draw(W)
for n,l in enumerate(L):
    k,p=l.split(' ',1);p=A+p[1:] if p[0]=='@' else B+p
    try:i=Image.open(p).convert('RGBA');s=i.size;i.thumbnail((220,160));W.paste(i,((n%7)*230,(n//7)*185),i)
    except Exception as e:s=str(e)[:20]
    d.text(((n%7)*230+4,(n//7)*185+164),f'{k} {s}',fill='black')
W.save('../dev/plan/hoja.png')
