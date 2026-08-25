## 1. Backend: datos

- [x] 1.1 Migración `add_due_date_to_tasks_table`: columna `due_date` (fecha de calendario, nullable, sin hora) en `tasks`.
- [x] 1.2 Correr `node ace migration:run` y confirmar que `database/schema.ts` se regenera con `dueDate` en `TaskSchema`, sin editarlo a mano.

## 2. Backend: regla de vencimiento en el dominio

- [x] 2.1 En `app/models/task.ts`, método `isOverdueAsOf(today: DateTime): boolean` — `true` solo si `dueDate` existe, `dueDate.startOf('day') < today.startOf('day')`, y `status !== 'done'`.

## 3. Backend: validación

- [x] 3.1 En `app/validators/task.ts`, ampliar `createTaskValidator` con `dueDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional()`.
- [x] 3.2 Ampliar `updateTaskValidator` con `status` y `dueDate` ambos opcionales (`status` ya no obligatorio en cada `PATCH`; `dueDate` con la misma regla que en creación) — al menos uno de los dos debe seguir siendo el caso de uso real, pero el validador no fuerza combinación alguna.
- [x] 3.3 Validador (o parseo del controlador) para el query param `today` de las tres rutas: formato `YYYY-MM-DD`; si falta o es inválido, se usa la fecha UTC del servidor como respaldo documentado.

## 4. Backend: exposición de datos

- [x] 4.1 `app/transformers/task_transformer.ts`: nuevo método (o parámetro) para la representación "detalle" que añade `dueDate` e `isOverdue` (invocando `isOverdueAsOf` con el `today` resuelto) — la representación que usa el `index` de la lista no cambia, sigue sin estos dos campos.

## 5. Backend: rutas y controlador

- [x] 5.1 `app/controllers/tasks_controller.ts`: nuevo método `show` — `Task.findOrFail(params.id)` con `preload('assignee')`, resuelve `today` desde el query param, responde con la representación de detalle.
- [x] 5.2 `store`: acepta `dueDate` opcional del payload validado y lo persiste; responde con la representación de detalle (incluye `isOverdue`) usando el `today` de esa misma petición.
- [x] 5.3 `update`: aplica `status` solo si vino en el payload, `dueDate` solo si la clave vino en el payload (distingue "no tocar" de "poner `null` para quitarla"); responde con la representación de detalle.
- [x] 5.4 Registrar `GET /api/v1/tasks/:id` en `start/routes.ts`, en el mismo grupo protegido por `middleware.auth()` que las otras rutas de `tasks`.
- [x] 5.5 Arrancar el dev server o correr `node ace list:routes` para regenerar `.adonisjs/server/controllers.ts` y el registro Tuyau, y commitear ese diff generado.

## 6. Frontend: tipos y cliente de API

- [x] 6.1 En `frontend/src/lib/types.ts`: `Task` gana `dueDate: string | null` e `isOverdue: boolean`; nuevo `UpdateTaskPayload` (`status?`, `dueDate?: string | null`).
- [x] 6.2 En `frontend/src/lib/api.ts`: `getTask(id, token)`; `updateTaskStatus` se generaliza a una función que acepta también `dueDate` (o se añade una función hermana `updateTaskDueDate`) — todas mandan el query param `today` con la fecha local del navegador en formato `YYYY-MM-DD`.
- [x] 6.3 Añadir a `FIELD_LABELS`/`translate()` en `api.ts` lo necesario para traducir errores de validación del campo `dueDate`.

## 7. Frontend: pantalla de una tarea

- [x] 7.1 `frontend/src/pages/task-page.tsx`: carga la tarea al montar (`useEffect` + `getTask`), estados de carga y de error de carga; título, responsable (`assignee.fullName ?? 'Sin nombre'`) y estado en solo lectura.
- [x] 7.2 Editor de fecha con `<input type="date">`, reutilizando `Input`/`Label`; guarda al perder el foco o al cambiar, sin botón de guardar; vaciar el campo y perder el foco quita la fecha (`dueDate: null`), sin diálogo de confirmación.
- [x] 7.3 Señal de vencida (texto explícito, no solo color, reutilizando el token `destructive` ya usado por `Alert`/`Button`) visible cuando `isOverdue` es `true`; ninguna señal ni aviso cuando la tarea no tiene fecha.
- [x] 7.4 Error de fecha inválida: se muestra junto al campo (reutilizando `FieldError`) y el valor mostrado vuelve a la fecha que la tarea tenía antes del intento.

## 8. Frontend: rutas y enlace desde la lista

- [x] 8.1 Añadir la ruta `/tasks/:id` (con `TaskPage`) dentro de `ProtectedRoute` en `app-routes.tsx`.
- [x] 8.2 En `tasks-page.tsx`, envolver cada fila (o su título) en un `Link` a `/tasks/${task.id}`, sin cambiar ningún otro dato que la fila ya muestra.
