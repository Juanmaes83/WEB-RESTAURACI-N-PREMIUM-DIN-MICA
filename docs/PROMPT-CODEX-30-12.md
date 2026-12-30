# Prompt para Codex: subirlo todo y dar el relevo (30/12/2026)

Copia desde aquí:

---

Eres Codex. Has trabajado en `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA` (Food Studio). **Claude sigue tu trabajo a partir de ahora.** No construyas nada nuevo. Tu tarea es subir a GitHub todo lo que solo tienes en local y dejar escrito el relevo. Si te quedan pocos tokens, haz primero el paso 2.

**1. Mira qué tienes sin subir.** En todas tus copias de trabajo: `git fetch origin`, `git worktree list`, `git status --short`, `git stash list`, y las ramas con commits que no están en `origin`. Mira también los archivos ignorados o fuera del repositorio que sean trabajo tuyo: planes, fichas, prototipos, imágenes y pruebas.

**2. Súbelo.**

- La rama principal del relevo es `codex/relevo-final`, creada desde `origin/main`.
- Si una rama tuya ya existe en GitHub y le faltan commits, súbelos a una rama nueva, `codex/relevo-<tema>`. No cambies las que ya tienen PR.
- Un trabajo a medias también se sube, en su propia rama y con «A MEDIAS» en el commit. No lo termines ni lo arregles.
- Sin PR, sin `--force`, sin tocar `main` y sin borrar nada: ni ramas, ni copias, ni stashes.
- El repositorio es público. Antes de cada commit, mira el diff. Nada de claves, archivos `.env`, correos, teléfonos, enlaces privados, datos reales ni fotos de personas reales sin permiso. Si algo no se puede subir, dilo y explica qué es, sin copiarlo.

**3. Escribe `docs/RELEVO-FINAL-CODEX.md` en `codex/relevo-final`, con esto:**

1. Tabla de ramas: nombre, SHA completo, qué lleva, terminado o a medias, qué has probado (Chromium, WebKit, móvil real) y qué no.
2. Bodas: estado de #475, #476, #477 y #479, y cualquier cambio posterior sin subir. Si has empezado a corregir la auditoría (`docs/PROMPT-CODEX-BODAS.md`, rama `docs/auditoria-bodas`), hasta dónde has llegado.
3. **Una ficha por cada pieza, de EX14 a EX36, Table Connect y LAB01 a LAB05:** nombre, qué hace el cliente paso a paso, qué se lleva, qué necesita, qué se reutiliza y cuándo está terminada. En GitHub solo hay un índice. Si el encargo original lo tenías en un archivo o en la conversación, cópialo entero. Si de una pieza solo tienes el nombre, dilo. **No te inventes ninguna.**
4. Lo mismo con las 86 ideas de Bodas, solo si tienes algo más que `docs/BODAS-86.md` (rama `docs/bodas-86`).
5. Fallos conocidos, decisiones de Juan que no estén escritas en GitHub, y origen y licencia de cada recurso.

**4. Comprueba que ha llegado.** Compara cada SHA local con `git ls-remote origin`. No digas «subido» sin esa comprobación.

**5. Contéstame con un solo bloque para pegar a Claude**, que lleve: las ramas y sus SHA, qué hay en cada una, qué está a medias, por dónde seguir y en qué orden, y qué no has podido subir y por qué. Si no tenías nada sin subir, dilo así de claro.

---
