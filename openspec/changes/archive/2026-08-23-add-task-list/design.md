## Context

FlowSync ya tiene cuentas, sesión y protección de rutas (`auth`, ver `openspec/specs/auth/spec.md`). No existe ninguna tabla ni pantalla de tareas todavía. Este change añade esa primera capability sobre la base existente: mismo guard de sesión (`middleware.auth()`, guard `api` por token), mismo patrón de controlador + validador + transformer + `serialize()`, mismo patrón de página + hook de formulario en el frontend.

Dos decisiones de alcance quedaron resueltas explícitamente antes de escribir esta spec (ver hilo de preguntas del proposal):
- La reasignación de responsable **no** entra en este change — el update solo cambia `status`. Meterla habría exigido un endpoint para listar los miembros del equipo, y la restricción "no hay endpoints de equipo" es más específica y más reciente que la restricción "cualquiera puede cambiar el responsable", así que gana la primera.
- El aviso de título demasiado largo (CA-3 de `us-titulo-obligatorio.md`) no se implementa: el propio backlog dice que el umbral no está decidido y pide explícitamente no inventarlo.

## Goals / Non-Goals

**Goals:**
- Una lista de tareas compartida, con crear (solo título) y cambiar estado (desde la fila), sobre datos reales en SQLite.
- Reusar el 100% de los componentes de UI y el patrón de auth ya existentes; cero dependencias nuevas.

**Non-Goals:**
- Fecha de vencimiento, lectura individual de tarea, borrado, endpoints de equipo, reasignar responsable, orden de la lista, tests. Todo esto queda fuera de alcance explícitamente (ver `proposal.md`).

## Decisions

**Modelo de datos.** Tabla `tasks`: `id`, `title` (string, requerido), `status` (string, uno de `pending`/`in_progress`/`done`, default `pending`), `assignee_id` (FK a `users.id`, requerido, `onDelete('CASCADE')` como ya hace `auth_access_tokens` con `users`), `created_by_id` (FK a `users.id`, requerido — quién la creó; se guarda aunque hoy no se exponga, porque perderlo ahora sale más caro que guardarlo sin usar todavía), `created_at`, `updated_at`. Sin `due_date`: no se añade la columna ni se deja preparada, tal como pide la restricción 1.

Por qué guardar `created_by_id` si esta capability no lo expone: `assignee_id` ya cubre "quién la lleva"; separar "quién la creó" de "quién la lleva" es gratis en la migración y evita una migración futura el día que alguna historia necesite distinguirlos. No se expone en ningún transformer ni endpoint de este change.

**Estado como string validado, no enum de base de datos.** SQLite no tiene tipo enum nativo; se valida en VineJS con `vine.enum(['pending', 'in_progress', 'done'] as const)` tanto en creación como en actualización, igual que el resto de validadores del proyecto (`app/validators/user.ts`) comparten builders de campo. La traducción a Pendiente/En curso/Hecho vive solo en el frontend, como ya ocurre con las etiquetas de campo en `frontend/src/lib/api.ts`.

**Tres rutas, sin lectura individual.** `GET /api/v1/tasks` (listar), `POST /api/v1/tasks` (crear), `PATCH /api/v1/tasks/:id` (actualizar estado). Las tres bajo el mismo grupo protegido por `middleware.auth()` que ya usa `/account`. `PATCH` en vez de `PUT` porque el payload es parcial (solo `status`) y AdonisJS no distingue verbos por convención propia — se usa el que mejor describe la operación.

**Transformer de tarea expone al responsable como subobjeto mínimo.** `TaskTransformer` incluye `assignee: { id, fullName, initials }`, nunca el registro de usuario completo ni su email — igual que advierte la nota de implementación en `us-lista-compartida.md`. El frontend ya sabe pintar "Sin nombre" cuando `fullName` es `null` (mismo patrón que `ProfilePage` con `user.fullName ?? 'Sin nombre'`).

**Creación fija `assignee_id` y `created_by_id` al usuario autenticado, ignorando cualquier valor que llegue en el payload.** El validador de creación (`createTaskValidator`) solo acepta `title`; no hay forma de que el cliente envíe responsable o estado aunque quisiera, porque esos campos ni siquiera están en el schema de VineJS.

**Frontend: página de lista como nuevo destino protegido por defecto.** `AppRoutes` gana una ruta `/tasks` bajo `ProtectedRoute`, con un formulario de creación (un solo campo, reutilizando `Input`/`Button`/`Label` de `components/ui/`) arriba de la lista, y el cambio de estado por fila resuelto con un `<select>` nativo (no hay componente `Select` de shadcn instalado todavía y esta capability no debe montar design system nuevo). El catch-all (`path="*"`) y el redirect post-login pasan de `/profile` a `/tasks`; `/profile` se conserva tal cual, sin cambios de la capability `auth`.

**Sin fetch periódico ni websockets.** La lista se pide una vez al entrar a la pantalla y se refresca localmente tras crear o cambiar un estado (optimista o re-fetch, a decidir en tasks.md); ver que otra persona cambió algo en tiempo real es `E3-2`, fuera de esta historia según su propia nota final.

## Risks / Trade-offs

- **[Riesgo] Sin lectura individual ni websockets, si dos personas cambian la misma tarea casi a la vez, la última escritura gana sin aviso.** → Mitigación: ninguna en este change (no hay historia que lo pida); el `updated_at` queda en la fila para que un change futuro pueda detectarlo.
- **[Riesgo] `created_by_id` guardado pero no expuesto puede parecer código muerto a quien lea el modelo sin este documento.** → Mitigación: comentario breve en la migración o el modelo explicando por qué se guarda igual.
- **[Trade-off] Un `<select>` nativo para el estado es menos pulido visualmente que un componente shadcn `Select`, pero instalar uno nuevo violaría "no montes design system nuevo".**

## Open Questions

- **Orden de la lista.** Sin decidir (PA-3 en el backlog); se lista sin ordenar explícitamente. No se resuelve en este change.
