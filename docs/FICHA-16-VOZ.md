# 16 · Lectura voluntaria

Abrir /?carta=lectura&voz=local. reading-voice.mjs, restaurant-reading.js y restaurant-reading.css. Leer carta solo usa una voz en español marcada como local por el navegador. Pausa, repetición, salto de categoría y parada. Al cerrar el diálogo o reemplazar la carta se cancela la lectura. Si no hay voz local queda disponible el texto.

tests/reading-voice-e2e.mjs superado en ambos modos con síntesis simulada, incluida la negativa a usar una voz remota. Ver 16-pausa.png. Pendiente escuchar voces reales en iOS y Android, comprobar VoiceOver y TalkBack y resolver QR/NFC con 08. Revertir el commit de 16 para retirar.
