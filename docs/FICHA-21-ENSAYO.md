# 21 · Contrato de reservas

tests/booking-cycle-21.mjs contra tests/support/reservations-mock-server.mjs en bucle local. Pasó en Node con y sin el módulo de recursos locales. Dos solicitudes concurrentes, una única retención. Una confirmación repetida conserva la referencia. La mesa ocupada queda independiente en otro restaurante y vuelve a estar disponible al cancelar o caducar. La caducidad usa duración cero. No hay conexión real ni garantía de concurrencia distribuida. Falta 05, servidor autorizado y prueba entre dispositivos. Revertir el commit retira solo la prueba.
