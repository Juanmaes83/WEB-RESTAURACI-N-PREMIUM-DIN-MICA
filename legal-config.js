/* Única fuente de identidad legal. Sustituir placeholders solo tras validación. */
(function () {
  'use strict';
  window.RestaurantLegalConfig = Object.freeze({
    BRAND_NAME: '[MARCA_DEFINITIVA]',
    DOMAIN: '[DOMINIO_DEFINITIVO.es]',
    LEGAL_ENTITY: '[RAZON_SOCIAL]',
    TAX_ID: '[NIF_CIF]',
    ADDRESS: '[DOMICILIO_SOCIAL]',
    EMAIL: '[EMAIL_CONTACTO]',
    PHONE: '[TELEFONO_CONTACTO]',
    CITY_COURTS: '[JUZGADOS_CIUDAD]',
    LIABILITY_MONTHS: '[6 meses — validar con abogado]',
    IS_DRAFT: true
  });
})();
