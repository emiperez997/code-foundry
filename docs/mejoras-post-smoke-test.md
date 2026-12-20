# Mejoras posteriores al smoke test

Lista viva de mejoras y defectos detectados al probar el MVP. Cada ítem se
corrige en su propia rama y PR desde `main`. Al cerrarlo se marca con el PR.

**Prioridad:** P1 bloquea la beta · P2 importante · P3 deseable.
**Tipo:** `fix` defecto · `ux` experiencia · `feat` funcionalidad · `docs` documentación.

## Pendientes

| ID  | Tipo | Prioridad | Rama sugerida              | Descripción                                                                                                                                                                                                     | Estado    |
| --- | ---- | --------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| M01 | ux   | P1        | `feat/entrega-simplificada` | Simplificar la entrega: quitar el campo commit (el hash dejó de pedirse; el profesor revisa el repositorio y se guarda la fecha de envío) y reducir el formulario a URL HTTPS del repositorio + nota opcional. Eliminar "instrucciones", "evidencia" y "explicación". Mostrar arriba la lista breve de qué se espera (rúbrica en lenguaje simple). Migración: hacer `commit` opcional, sin borrar datos; actualizar validación, pruebas y E2E. | Pendiente |
| M02 | ux   | P1        | `feat/estados-entrega-alumno` | Tres estados claros: Pendiente de revisión, Para corregir y Aprobada. Aprobada: insignia verde "Aprobada ✓", card en gris suave, comentario final visible y sin reenvío. Para corregir: recuadro destacado con "Qué cambiar" (comentario general del profesor que nombra el criterio que no cumple) y botón "Reenviar". Tono amable. | Pendiente |
| M03 | feat | P1        | `feat/correccion-rapida` | Corrección del profesor: un único comentario general que aclare el criterio que no cumple. Botón "Aprobar todo" (todos los criterios en "Cumple") con modal de confirmación y segundo modal con comentario final opcional. "Pedir cambios" exige comentario. | Pendiente |
| M04 | feat | P2        | `feat/identidad-visual`    | Nueva identidad visual: paleta propia en variables CSS de `app/globals.css`, logo y detalle del certificado. Paleta a definir (propuestas: Forja, Terminal, Confianza académica). Revisar contrastes AA y E2E.  | Pendiente |
| M05 | ux   | P2        | `feat/estilo-certificado`  | Mejorar el estilo del PDF del certificado (tipografía serif en el título, marco, sello con color de acento, firma, código de verificación). Hacerlo junto con M04. QR post-MVP. | Pendiente |
| M06 | feat | P3        | `feat/modo-oscuro`         | Las variables `.dark` existen pero no hay selector de tema. Agregar toggle (después de M04, derivado de la nueva paleta).                                                                                        | Pendiente |
| M07 | docs | P3        | `docs/etiqueta-version`    | Etiquetar `v0.1.0-beta` al terminar el smoke test (requiere aprobación).                                                                                                                                         | Pendiente |
| M08 | feat | P3        | `feat/rol-unico`           | Post-beta: un solo rol por cuenta (alumno o profesor) más administrador aparte, en vez de roles combinables. Implica cambiar modelo, permisos, panel de admin y E2E. Hoy un usuario puede tener varios roles. | Pospuesto |

## Detectados durante el smoke test

_Agregar aquí cada hallazgo con pasos para reproducirlo, resultado esperado y
resultado obtenido._

| ID  | Tipo | Prioridad | Pasos / contexto | Esperado | Obtenido | Estado |
| --- | ---- | --------- | ---------------- | -------- | -------- | ------ |
|     |      |           |                  |          |          |        |

## Completadas

| ID  | PR  | Notas |
| --- | --- | ----- |
|     |     |       |

## Flujo de trabajo

1. Registrar el hallazgo acá con ID consecutivo.
2. Agrupar por prioridad y acordar el orden.
3. Crear la rama desde `main`, corregir, agregar pruebas si hay cambio de comportamiento.
4. Validar con `pnpm typecheck`, `pnpm lint`, `pnpm test` y, si aplica, `pnpm test:e2e`.
5. Abrir PR (con `Closes #N` si hay issue), revisar, mergear y mover el ítem a "Completadas".
