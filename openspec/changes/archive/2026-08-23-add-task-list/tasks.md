## 1. Backend: datos

- [x] 1.1 Migración `create_tasks_table`: `title` (string, requerido), `status` (string, requerido, default `pending`), `assignee_id` (integer, FK a `users.id`, `onDelete('CASCADE')`), `created_by_id` (integer, FK a `users.id`, `onDelete('CASCADE')`), `created_at`, `updated_at` — sin columna de fecha de vencimiento.
- [x] 1.2 Correr `node ace migration:run` y confirmar que `database/schema.ts` se regenera con la tabla `tasks`, sin editarlo a mano.
- [x] 1.3 Modelo `app/models/task.ts` extendiendo el `TaskSchema` generado, con la relación `belongsTo` hacia `User` para `assignee_id` (y `created_by_id` si hace falta para el `preload`).

## 2. Backend: validación

- [x] 2.1 `app/validators/task.ts` con `createTaskValidator` (`title: vine.string().trim().minLength(1)`, sin más campos) y `updateTaskValidator` (`status: vine.enum(['pending', 'in_progress', 'done'] as const)`, sin más campos).

## 3. Backend: exposición de datos

- [x] 3.1 `app/transformers/task_transformer.ts`: expone `id`, `title`, `status`, `createdAt`, `updatedAt` y un `assignee` anidado con solo `id`, `fullName` e `initials` (reutilizando el getter `initials` de `User`) — nunca el registro de usuario completo ni su email.

## 4. Backend: rutas y controlador

- [x] 4.1 `app/controllers/tasks_controller.ts` con `index` (lista todas las tareas, `preload('assignee')`), `store` (crea con `title` validado, `status: 'pending'`, `assigneeId`/`createdById` = usuario autenticado) y `update` (valida `status` y actualiza solo ese campo de la tarea indicada por `:id`; si el `id` no existe, 404 estándar de Lucid).
- [x] 4.2 Registrar `GET /api/v1/tasks`, `POST /api/v1/tasks` y `PATCH /api/v1/tasks/:id` en `start/routes.ts`, dentro del grupo ya protegido por `middleware.auth()` (junto a `/account`, mismo prefijo `/api/v1`).
- [x] 4.3 Arrancar el dev server o correr `node ace list:routes` para regenerar `.adonisjs/server/controllers.ts` y el registro Tuyau, y commitear ese diff generado.

## 5. Frontend: tipos y cliente de API

- [x] 5.1 En `frontend/src/lib/types.ts`: tipo `TaskStatus = 'pending' | 'in_progress' | 'done'`, tipo `Task` (`id`, `title`, `status`, `assignee: { id, fullName, initials }`, `createdAt`, `updatedAt`), y `CreateTaskPayload` (`title`).
- [x] 5.2 En `frontend/src/lib/api.ts`: `listTasks(token)`, `createTask(payload, token)`, `updateTaskStatus(id, status, token)`, siguiendo el mismo patrón `request<T>` + desenvuelto de `{ data }` que ya usan `signup`/`login`/`getProfile`.
- [x] 5.3 Añadir a `FIELD_LABELS`/`translate()` en `api.ts` lo necesario para traducir errores de validación del campo `title` (reutilizar las reglas `required`/`minLength` ya soportadas).

## 6. Frontend: pantalla de tareas

- [x] 6.1 `frontend/src/pages/tasks-page.tsx`: carga la lista al montar (`useEffect` + `listTasks`), estados de carga y de error de carga.
- [x] 6.2 Formulario de creación (un único campo `title`) en la propia página, reutilizando `Input`/`Label`/`Button` y el patrón de `useAuthForm`; al crear, añade la tarea a la lista local sin recargar ni navegar.
- [x] 6.3 Fila de tarea: título, `assignee.fullName ?? 'Sin nombre'`, y un `<select>` nativo con las tres opciones (Pendiente/En curso/Hecho) que llama a `updateTaskStatus` al cambiar y refleja el nuevo estado de inmediato — sin fecha ni marca de vencida en ninguna parte de la fila.
- [x] 6.4 Estado vacío: cuando la lista no tiene tareas, mostrar un mensaje explicativo y el mismo formulario de creación en vez de una lista en blanco.

## 7. Frontend: rutas

- [x] 7.1 Añadir la ruta `/tasks` (con `TasksPage`) dentro de `ProtectedRoute` en `app-routes.tsx`.
- [x] 7.2 Cambiar el destino de `PublicOnlyRoute` y del catch-all (`path="*"`) de `/profile` a `/tasks`, dejando `/profile` accesible tal cual sin tocar la capability `auth`.
