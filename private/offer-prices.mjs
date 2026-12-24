/* Piedras C02 · precio PROVISIONAL por plan (decisión de Juan, 21/12/2026: «por ahora, no definitivo»).
   Vive fuera de la web estática: /private/* redirige a la portada (vercel.json) y este módulo solo
   entra en la función. El servidor lo entrega con «visita-status» únicamente cuando la hoja está
   encendida (VISITA_TEST y nunca en Producción). Sin servidor, ningún archivo público lleva el precio. */
export const PRICES=Object.freeze({carta:29,pedidos:49,sala:79});
