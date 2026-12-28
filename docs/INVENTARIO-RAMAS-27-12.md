# Inventario de ramas · 27/12/2026

Orden de Juan del 27/12: «todo lo desarrollado debe quedar completado, subido y fusionado» e «inventaría ramas con commits únicos y clasifícalas sin fusionar a ciegas demo, legal ni M21». Main de referencia: `03cf5a9`.

**No se ha fusionado, cerrado ni borrado ninguna rama con este inventario.**

## Cómo se ha mirado

- 379 ramas en GitHub sin contar `main`. **329 ya están enteras en `main`.** Quedan **50** con commits que no están.
- «Tener commits propios» no quiere decir «falta trabajo»: muchas entraron por otra PR. Por eso se ha comparado, archivo a archivo y línea a línea, lo que añadió cada rama con lo que hay hoy en `main`.
- Única PR abierta al empezar: #338.

## 1. En marcha: se completan y se fusionan con tu OK (2)

| Rama | Qué es | Falta |
|---|---|---|
| `hero/en-studio` (#338) | «Hero de portada» en el Studio | Fusionada el 27/12 (`95e91b3`) |
| `momentos/lote-2` (#348) | Tres piezas nuevas de las 23 ideas | Fusionada el 27/12 (`482258f`) |

## 2. No se fusionan: las tres que nombra la orden (4 ramas)

| Rama | Qué es | Por qué no |
|---|---|---|
| `demo/inversores-23-12` | Preview fija de la demo, con todo encendido | Es un escaparate, no producto. Se conserva y no se borra |
| `feat/legal-cookies-calc` | Avisos legales, cookies y calculadora (M16) | Lo legal está retrasado hasta vender y no se publica en borrador |
| `feat/reservations-prepaid-pricing` | Partida de reservas prepagadas (M17) | Arrastra lo legal y toca cobros. Lo útil ya se rehízo sin lo legal ([`M17-RESERVAS-SIN-LEGAL.md`](M17-RESERVAS-SIN-LEGAL.md)) |
| `codex/dominios-01-02-ensayo` (#255, cerrada) | Dominios (M21) | Más de 350 commits por detrás, con migraciones reales y dinero. Se rehace desde `main` cuando entre M21 |

## 3. Desarrollado, útil y sin fusionar: conviene rescatarlo (5)

**27/12: rescatadas en una PR nueva, ver [`RESCATE-CODEX-27-12.md`](RESCATE-CODEX-27-12.md).** Mejoras pequeñas de Codex del 15/12. Sus PR se cerraron sin fusionar. No se fusionan esas ramas, porque son antiguas: se pasa el cambio a mano a **una PR nueva desde `main`**, con sus pruebas.

| Rama | Qué aporta que hoy no está en `main` |
|---|---|
| `codex/04-privacidad-enlaces-sociales` (#192) | Rechaza enlaces de redes y reseñas con usuario o contraseña dentro |
| `codex/04-mensajeria-privada` (#193) | El botón de WhatsApp no dice de qué página vienes, avisa de que abre otra pestaña y devuelve el foco al cerrar |
| `codex/04-titulo-mapa` (#190) | El título del mapa se adapta a su hueco y no se corta |
| `codex/03-consistencia-copia` (#191) | Al restaurar una copia, comprueba que el proyecto y la revisión coinciden |
| `codex/02-sesiones-revocacion` (#189) | El refuerzo SQL ya se recuperó. Falta comparar 3 líneas y sus comprobaciones con lo que trajo #257 |

## 4. Aplazada por decisión tuya (1)

`claude/ficha-61-ambiente-sonoro` (#188): música del local. Está hecha, pero falta música con licencia. Se conserva.

## 5. Ya cubiertas por `main`: nada que fusionar (13)

| Rama | Cómo entró |
|---|---|
| `codex/07-foco-carta-dinamica`, `codex/10-estado-especial`, `codex/13-salida-pedido-cesta` | Por la integración de las fichas 07, 10 y 13 ([`INTEGRACION-07-10-13.md`](INTEGRACION-07-10-13.md)); el código está en `main` |
| `codex/auditoria-food-studio` | Por #260 |
| `integracion/piloto-privado` | Sin commits propios: solo una mezcla de ramas ya integradas |
| `feature/orbita-de-carta` | Por #139 |
| `review/catalogo-motores` | Rama de revisión; los motores están en `main` |
| `feat/kinetic-product-selector`, `feat/kinetic-product-selector-integration-v2` | Por el «clean port»: el motor 17 está en `main` y en la biblioteca |
| `claude/busy-wright-gfpgjx`, `claude/docs-estado-2026-12-21-17978646141989` | Documentación y arreglos del 21/12, en `main` |
| `bucle/23-12-tarde-2`, `docs/fusion-343` | Notas recogidas en [`BUZON-MUSE.md`](BUZON-MUSE.md) y [`PLAN-UNIFICADO.md`](PLAN-UNIFICADO.md). Faltaba la causa de hornada: rescatada el 28/12 en [`HORNADA-23-12.md`](HORNADA-23-12.md) |

## 6. Herramientas que se dejan como están (2)

`ensayo/facturacion-23-12` (recibe el aviso de prueba de Stripe) y `preview-estable`. No tienen contenido distinto.

## 7. Historia y diagnóstico: archivar, no fusionar (24)

- **Archivo (8):** las ramas `archive/*`.
- **Clases de agosto y septiembre (10):** `class5-orbital-dance`, `class5-urban-acrobatics`, `class5-urban-v2`, `class6-final-validated`, `class7-demo-validated`, `feat/class-04-restaurant-studio`, `fix/class-04-persistence-media`, `fix/class-04-restore-class3-engine`, `feat/class25-chromatic-ingredient-wipe` y `feat/class26-anatomy-theater`. Sustituidas por las versiones de `main`.
- **Laboratorio (1):** `feat/anchor-swap-lab`, archivado sin fusionar por decisión ya escrita en [`PROJECT-02-ANCHOR-SWAP.md`](PROJECT-02-ANCHOR-SWAP.md).
- **Diagnósticos (3):** `diag/hornada-23-12`, `diag/seo-foundation-import` y `diag/studio-half-orbit`.
- **Documentos sueltos (2):** `docs/relevo-platform-60-62` y `docs/verificacion-local-main-2026-12-14`. Son notas del 14/12 ya superadas.

## Solo en el ordenador, sin subir (5)

`archive-refs-local` son vídeos de referencia (no se suben: el repo es público). `ensayo-local/196-sobre-257`, `ensayo/dormidas-22-12`, `ensayo/m04-m09-23-12` y `ensayo/m13-23-12` son guiones de ensayo; sus arreglos entraron por #196 y #310. Comparadas línea a línea el 28/12 (ver abajo).

## Revisión del 28/12 (orden de Juan: buscar lo que no se haya subido)

Main de referencia: `c605427`. Se han mirado las 36 copias de trabajo, las 258 ramas locales, el stash, las PR cerradas sin fusionar y las fotos generadas en este ordenador. **No se ha borrado nada.**

- **Trabajo sin guardar:** ninguno. Solo hay capturas, PDF de prueba y restos de depuración. El stash guarda capturas de septiembre.
- **Commits que solo están en el ordenador:** los cinco de arriba, ahora sí comparados línea a línea. Los guiones de ensayo y los arreglos de M09 están en `main`. `archive-refs-local` añade diez líneas sobre vídeos de referencia; su lista de pendientes está en [`ESTADO-MOTORES-Y-PENDIENTES.md`](ESTADO-MOTORES-Y-PENDIENTES.md).
- **Notas que faltaban:** la causa del fallo de hornada, ya rescatada. Las dos líneas de la demo del 23/12 no se rescatan: hablan de un enlace caducado y de #257 «en revisión», y #257 ya está fusionada.
- **Un hueco real:** la regla estricta de nombres de foto (#196) no estaba en `restaurant_project_roles_reviewed.up.sql`, que es la migración que se aplicaría. Aceptaba 36 guiones seguidos como nombre. Corregido en el archivo, con prueba, y esa prueba pasa a correr en el control automático. **El sandbox tiene aplicada la versión anterior;** en Producción no está ninguna de las dos.
- **Fotos generadas:** están en el repo, salvo una fallida: un vaso de agua con la cuadrícula del fondo pintada. No entra en la biblioteca porque no sirve.

## Siguiente paso propuesto

1. Cerrar #338 y el lote 2 de Momentos.
2. Una PR pequeña con el rescate del punto 3.
3. Con el OK de Juan, archivar los puntos 5 y 7. **Nada se borra sin tu OK.**
