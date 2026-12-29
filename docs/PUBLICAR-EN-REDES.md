# Publicar en redes (C26, piezas A, B y C) y «Publicar mi web» (C27)

29/12/2026 · **Fusionado y dormido** (#422, con el sí de Juan). Comprobado después: Producción publicada, sin errores y sin ningún módulo encendido. Sin probar en un móvil de verdad ni con cuentas reales. Lo enciende `PUBLICAR_REDES_TEST` en ensayo y la lista por local en Producción (módulo `publicar-redes`). Necesita el Studio por zonas ([`STUDIO-ORDEN.md`](STUDIO-ORDEN.md)). Lo pidió Juan el 29/12; el plan está en [`PLAN-STUDIO.md`](PLAN-STUDIO.md).

Está en **Clientes › Publicar en redes**.

## Qué hace

| Pieza | Qué puede hacer el dueño |
|---|---|
| **A · Tu material** | Subir una foto o un vídeo suyo. O cogerlo de sus fotos, de la Biblioteca o de un plato de su carta. Ponerle texto encima (sitio, fondo, letra y su firma), encuadrar, elegir el trozo del vídeo y escribir el texto de la publicación |
| **B · Botones** | Uno por red, con su medida: Instagram, Historias, Facebook, TikTok, ficha de Google, YouTube Shorts, Estado de WhatsApp y WhatsApp a un cliente. En el móvil se abre «Compartir» con el archivo dentro. En el ordenador descarga el archivo, copia el texto y abre la red |
| **C · Calendario** | Mes, semana y lista. Arrastrar una publicación a otro día, o cambiarle la fecha. «Toca hoy» arriba, con lo atrasado. Ideas de su carta y de los días señalados. Un aviso para la agenda de su teléfono |
| **C27** | El botón negro de arriba dice «Publicar mi web», para no confundirlo con las redes |

«Vídeos para tus redes» no desaparece: es la pestaña «Vídeos con tus fotos» de esta sección. Los vídeos pintados del Taller van igual. En un local sin este módulo, siguen donde estaban.

## Lo que nunca hace

- **No dice «publicada» por su cuenta.** Abrir una red no es publicar. Lo marca el dueño, red a red, y se puede quitar la marca.
- **No publica ni manda nada solo.** Nada sale del navegador hasta que el dueño lo comparte. El WhatsApp se abre con el texto puesto, y él elige a quién.
- **No inventa** horas «mejores», plazos ni prisas.
- **No hace pasar una imagen de muestra por un plato del local.** Lo que no es suyo sale con «Imagen orientativa» escrito en la imagen.

## Lo que hay que saber

- **Se guarda en ese navegador** (IndexedDB `food-studio-redes`), y cada local por separado. No está en la cuenta: lo que prepara en el ordenador no sale en su móvil. Safari puede borrar los datos de una web tras unos días sin entrar. Compartirlo entre aparatos pide una tabla nueva: **necesita el sí de Juan**.
- **Cada letra se apunta al momento** (`localStorage`, `food-studio-redes:<id>`) y pasa a la base al dejar de escribir. Si la pestaña se cierra a media palabra, al volver sigue ahí. «Guardado» solo sale cuando ya está en la base. Lo encontró el motor de Safari: antes se perdía lo último.
- **Los vídeos** salen en MP4 (H.264), hasta 60 segundos. Los crea el navegador: hace falta Chrome, Edge o Safari al día. Si no puede, lo dice y no entrega otra cosa. Si no puede con el sonido, también lo dice.
- **El largo del texto** es un aviso prudente nuestro, no un límite prometido por cada red. Antes de la pieza D hay que mirar la documentación oficial de cada una.
- **El aviso** es un archivo de agenda con alarma. No es un correo: un correo es un envío y pide el sí de Juan.

## Arreglado de paso (no está dormido)

En Safari en privado, las fotos subidas se guardaban en un sitio de reserva y no salían en «Mis archivos». Estaban, pero no se veían. Lo encontró la prueba en el motor de Safari. Arreglado en `class4-store.js`, con su prueba en `media-picker-biblioteca-e2e`.

## Falta: pieza D · Publicar solo

Pide cuentas de empresa y la autorización de cada red (J5). Escribir por WhatsApp a todos los clientes a la vez pide además el permiso de cada uno, guardado con su fecha, una forma de darse de baja y el visto bueno del abogado (V3).

## Dónde está

| Archivo | Qué es |
|---|---|
| `publicar-redes.js` | El motor: redes y medidas, fechas, guardado, dibujo del archivo y agenda |
| `publicar-redes-studio.js` | La pantalla: calendario, preparar y publicar |
| `class4-runtime-guard.js` | Lo descarga al abrir el Studio, y solo si el local lo tiene. La web pública no baja nada |
| `studio-orden-datos.js` | Su sitio en «Clientes» y sus palabras para el buscador |
| `video-platos.js`, `video-platos-sonido.js` | El creador de MP4 que ya había, reutilizado |

## Prueba

```bash
node --import ./tests/support/local-resources.mjs tests/publicar-redes-e2e.mjs
```

Partes: `datos foto calendario guardado movil idiomas video dormido`. Con `MOTOR=chrome` crea el vídeo de verdad y lo vuelve a abrir. **Ninguna prueba publica, manda ni abre una red de verdad.**

Sin probar todavía: en un iPhone y un Android de verdad, y publicando en una cuenta real.
