# Registro de aprendizaje — FlowSync

Historial cronológico de checkpoints: qué se construyó, qué preguntas se hicieron, qué tarea quedó pendiente para hacer a mano, y qué resultado dio.

---

## 2026-08-24 — `add-task-due-date` (fecha de vencimiento de una tarea)

**Qué se construyó:**

- Backend: migración `due_date` (columna `date`, nullable) en `tasks`; método `isOverdueAsOf(today)` en el modelo `Task`; validadores ampliados (`createTaskValidator`, `updateTaskValidator`) con `dueDate`; `GET /api/v1/tasks/:id` nuevo; `TaskTransformer` con representación de "detalle" (`dueDate`, `isOverdue`) separada de la de lista; `store`/`update` aceptan y devuelven la fecha y el veredicto de vencida, resolviendo el "día de quien consulta" desde el query param `today`.
- Frontend: página `/tasks/:id` (`task-page.tsx`) con título/responsable/estado de solo lectura, editor de fecha (`<input type="date">`, guarda solo al cambiar el valor comprometido), señal "Vencida" explícita, y manejo de error de fecha inválida que revierte al valor previo; filas de la lista ahora enlazan a esa página.

**Preguntas de comprensión (pendiente respuesta del usuario):**

1. En `isOverdueAsOf`, la comparación usa `dueDate.startOf('day') < today.startOf('day')` en vez de comparar los `DateTime` tal cual. ¿Por qué? ¿Qué bug concreto evita eso?
2. El parámetro `today` viaja como query param desde el navegador en vez de que el backend use siempre su propio reloj (`DateTime.utc()`). ¿Qué problema resuelve mandarlo desde el cliente?
3. En `update`, el controlador hace `if ('status' in payload)` en vez de `if (payload.status)`. ¿Qué caso concreto se rompería con la segunda forma?

**Tarea para hacer a mano:**

Con el backend (`npm run dev` en `backend/`) y el frontend (`npm run dev` en `frontend/`) corriendo:

1. Crear una tarea nueva desde `/tasks`.
2. Abrirla (clic en la fila) y ponerle una fecha de vencimiento de ayer.
3. Verificar que aparece la señal "Vencida".
4. Cambiar su estado a "Hecho" (desde la lista) y volver a abrir la tarea: la fecha debe seguir ahí, pero la señal "Vencida" debe haber desaparecido.

Cómo verificar si funcionó: la señal "Vencida" es un recuadro con fondo rojo claro y texto "Vencida" bajo el estado, antes del campo de fecha. Si no aparece cuando debería (o no desaparece al marcar Hecho), es una pista de que `isOverdueAsOf` o el `today` que le llega no es el esperado.

**Dónde mirar si algo falla:**

- Error de red al abrir `/tasks/:id` o al cambiar la fecha: pestaña *Network* del navegador → la petición a `/api/v1/tasks/:id` → revisar el `status` y el cuerpo de la respuesta (`errors`).
- Error 500 o comportamiento raro del backend: terminal donde corre `npm run dev` del backend — AdonisJS imprime el stack trace ahí.
- La fecha no se guarda o no se ve: consola del navegador (errores de React) y confirmar que el valor de `today` que manda `frontend/src/lib/api.ts` (función `todayParam`) coincide con la fecha real del sistema.

**Resultado/respuesta del usuario:** _(pendiente)_
