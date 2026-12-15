# Continuidad · Restaurant Studio

Juanma y ChatGPT trabajan sobre el mismo producto. Claude Code u otra IA debe revisar esta bitácora, main y las PR abiertas antes de tocar una ficha. Usar una rama propia y coordinar cambios coincidentes. No guardar credenciales ni datos de clientes.

## Protocolo de relevo

1. Revisar la rama codex/ola-0-continuidad y la última entrada. Continuar por la primera ficha pendiente con requisitos satisfechos.
2. Registrar en cada entrega la ficha, archivos, prueba reproducible, resultado, limitaciones, revisión visual y siguiente acción. Un bloqueo se anota y se pasa a la siguiente tarea independiente.
3. No equiparar dos contextos simulados con dos máquinas reales. No publicar ni fusionar con comprobaciones ausentes, pendientes o fallidas. Mantener el trabajo en la PR para que otra cuenta pueda retomarlo.

## 15 de diciembre de 2026 · Inicio

Base main 948b75e. Las PR abiertas 172 y 173 afectan a Chromatic. Ficha 01 en curso. El adaptador de Preview usa control optimista por versión, pero la edición simultánea necesita una prueba de conflicto con imagen y precio. La clonación por CLI falló por certificado. Se leen archivos en GitHub con la revisión fijada. Próximo paso: reproducir el caso en Chromium con el código de Preview y un servidor simulado.
