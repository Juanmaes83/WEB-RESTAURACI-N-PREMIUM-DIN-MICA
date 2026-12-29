# Lista para salir a vender (23/12/2026) · legal, Stripe real, nombre y dominio, WhatsApp y local piloto

> **Anexo.** Lo que falta hoy está solo en [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md).

Son los bloqueantes para vender. **Ninguno se ejecuta sin Juan:** piden datos del titular, dinero, cuentas a su nombre o Producción. Claude prepara y, con la orden de Juan, aplica la parte técnica.

En cada punto: **[J]** lo hace Juan; **[C]** lo hace Claude con la orden de Juan; **[J+C]** lo hacen los dos.

## 1. Legal y cookies (M16) · rama `feat/legal-cookies-calc` (`744b960`, sin PR)

Contenido de la rama: aviso legal, privacidad, condiciones, cookies, banner de consentimiento y calculadora. Tiene 14 archivos y la prueba `tests/legal-cookies-calc.mjs`. Todo lee una sola fuente: `legal-config.js`, que va con `IS_DRAFT: true`.

- [ ] **[J]** Los 9 datos de `legal-config.js`:
  - `BRAND_NAME` (marca definitiva) y `DOMAIN` (dominio definitivo), que dependen del punto 3;
  - `LEGAL_ENTITY` (razón social o nombre del autónomo);
  - `TAX_ID` (NIF o CIF);
  - `ADDRESS` (domicilio social);
  - `EMAIL` y `PHONE` de contacto;
  - `CITY_COURTS` (juzgados);
  - `LIABILITY_MONTHS` (marcado «validar con abogado»).
- [ ] **[J]** Que un abogado revise los textos, sobre todo privacidad, condiciones y el plazo de responsabilidad.
- [ ] **[J+C]** Comprobar que el banner declara solo las cookies que la web usa de verdad. Claude saca la lista desde el navegador y Juan la confirma.
- [ ] **[J]** El contrato de encargado del tratamiento (RGPD, artículo 28) para cada local. Food Studio trata datos de sus clientes: pedidos, reservas y club.
- [ ] **[C]** Con los datos: rellenar `legal-config.js`, poner `IS_DRAFT: false`, abrir la PR desde `main`, hacer el ensayo en Preview, pasar la auditoría de Muse y esperar el OK de Juan.

## 2. Stripe real (cobro de la cuota a los locales y cobro de los pedidos de cada local)

Estado: todo probado en modo de prueba, con P2 hecho el 23/12 (`STRIPE-FACTURACION-SAAS.md`). En Producción no hay ninguna clave real.

- [ ] **[J]** Activar la cuenta de Stripe en modo real: datos del negocio, titular, IBAN para los pagos y verificación de identidad. **Claude no introduce datos bancarios ni de identidad.**
- [ ] **[J]** Decidir el precio (M10 y la contradicción entre el catálogo de 49/99/199 € y la estimación de 19/39/69 €, ver `PROPUESTAS-DECISIONES-23-12.md`).
- [ ] **[J]** Confirmar Managed Payments. Se decidió «sí» el 16/12, pero hay que revisarlo con la cuenta real.
- [ ] **[J]** Configurar los reintentos de los impagos en el Dashboard («Manage failed payments»). Recomendación: 4 reintentos en 2 semanas y después cancelar.
- [ ] **[J]** Decidir si una devolución debe quitar el acceso. Recomendación: no.
- [ ] **[C]** Crear los productos y precios en modo real con los mismos ids (`rubik-plan-basico`, `rubik-plan-pro`, `rubik-plan-premium`).
- [ ] **[J]** Crear la clave restringida en modo real y pegarla **él mismo** en Vercel Production (`STRIPE_SECRET_KEY`). Nunca se pega en el chat.
- [ ] **[J]** Crear el endpoint de webhook en modo real y pegar su secreto en Vercel Production (`STRIPE_WEBHOOK_SECRET`).
- [ ] **[C]** Aplicar la migración de facturación en la base de Producción, **solo con la orden de Juan**.
- [ ] **[C]** Encender `BILLING_ENABLED=1` y `BILLING_ALLOW_PRODUCTION=1`, y redesplegar, también **solo con su orden**.
- [ ] **[J]** Antes de vender: avanzar en el Dashboard de prueba el reloj `clock_1UpcoO5…` un mes, para ver la renovación real.
- [ ] **[J+C]** Antes de vender: una alta de punta a punta en la Preview con el webhook de prueba.
- [ ] **[J]** Cobro de los pedidos de cada local (Stripe Connect): alta de la cuenta conectada de cada local. Hoy solo existe Casa Prueba M01, en modo de prueba.

## 3. Nombre y dominio

- [ ] **[J]** La marca definitiva. Hoy conviven «Food Studio», «Restaurant Studio» (la que ve Stripe) y «Rubik» (los ids de producto).
- [ ] **[J]** Comprobar que la marca está libre en la OEPM (España) y en la EUIPO, y registrarla si se decide.
- [ ] **[J]** Comprar el dominio definitivo, a su nombre o al de la sociedad. **Claude no compra.**
- [ ] **[C]** Conectar el dominio a Vercel, con el certificado y la redirección desde `restaurant-class20-review.vercel.app`.
- [ ] **[C]** Actualizar `PUBLIC_BASE_URL`, las URL de vuelta de Stripe y los QR. Los QR impresos de la ficha 04 no cambian si apuntan al enlace dinámico.
- [ ] **[J]** El correo del dominio, para el contacto de M16 y como remitente de Resend.
- [ ] **[J]** Dominios de los locales (C09 y M21): ver la propuesta en `PROPUESTAS-DECISIONES-23-12.md`. Recomendación para el piloto: el local compra el suyo.

## 4. SIM, WhatsApp e Instagram (M12 y M19)

- [ ] **[J]** Una SIM o número propio solo para el negocio, que no esté ya en un WhatsApp personal.
- [ ] **[J]** Elegir entre la aplicación WhatsApp Business (manual, gratis) y la API Cloud de WhatsApp (necesaria para automatizar M12; exige verificar el negocio en Meta y plantillas aprobadas).
- [ ] **[J]** Verificar el negocio en Meta Business, con el mismo titular que en M16.
- [ ] **[J]** Instagram profesional, si el local piloto lo usa (M19).
- [ ] **[J]** La clave del AI Gateway, solo si M12 usa IA (opción 2 de la propuesta). La recomendación es empezar sin IA.
- [ ] **[C]** Con las cuentas: conectar un solo flujo de preguntas frecuentes en un local, con apagado en un toque (propuesta M12).

## 5. Local piloto real (M02 y fichas 01–15)

- [ ] **[J]** Elegir el local y conseguir su conformidad por escrito: alcance, duración y qué se mide (propuesta M10).
- [ ] **[J]** Firmar el contrato de encargado del tratamiento (punto 1).
- [ ] **[J]** Pedir al local de 3 a 5 fotos de su carta real, para medir M04 con `tests/m04-cartas-reales.mjs`. Las fotos se guardan fuera del repo.
- [ ] **[J]** Que la cocina del local revise los alérgenos de la carta y los firme.
- [ ] **[C]** Alta en Producción con la orden de Juan:
  - permisos (02), restauración (03), privacidad (04) y publicación controlada (05, #196);
  - una retirada en menos de un minuto;
  - diez cambios seguidos coherentes en la web, el QR y la carta impresa.
- [ ] **[J+C]** Formar al equipo del local (de 30 a 60 minutos) y dejarle una hoja de una página.
- [ ] **[J]** Soporte: responsable, horario y teléfono de urgencia.
- [ ] **[C]** Registro de incidencias y plan de reversión (05).
- [ ] **[J+C]** Prueba en dos dispositivos con sesiones reales de Studio. Es lo que le falta a #257.

## Orden recomendado

1. Punto 3, nombre y dominio (desbloquea M16).
2. Punto 1, M16.
3. Punto 5, local piloto, **sin cobrar** (opción 1 de M10).
4. Punto 2, Stripe real, cuando el piloto vaya a pasar a pago.
5. Punto 4, WhatsApp, solo si M12 entra en el piloto.
