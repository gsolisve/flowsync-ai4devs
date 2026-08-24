## Why

Hoy una tarea no tiene fecha de vencimiento, así que nadie puede comprometerse con un plazo ni descubrir que se le pasó. FS-118 pide poder ponerla, quitarla, y ver sin cálculo mental si una tarea está vencida.

## What Changes

- Nueva columna de fecha de vencimiento en `tasks` (calendario, sin hora; opcional).
- Nueva lectura individual de una tarea (`GET /api/v1/tasks/:id`) — la superficie mínima que la historia necesita para "abrir la tarea"; no es la pantalla de detalle completa.
- La fecha de vencimiento se puede fijar, cambiar y quitar sobre una tarea existente (vía la actualización ya existente, ampliada), aceptando fechas ya pasadas sin rechazarlas, tanto al crear como al actualizar. Quitarla se hace enviándola explícitamente vacía, sin confirmación.
- Nuevo campo booleano `isOverdue` en la representación de una tarea, calculado por el backend en cada lectura (nunca persistido, nunca aceptado si lo manda el cliente): vencida solo si tiene fecha, esa fecha es anterior al día de quien consulta, y su estado no es `done`.
- El "día de quien consulta" viaja desde el cliente (para respetar husos horarios distintos); el servidor nunca decide el vencimiento por su propio reloj.
- Nueva pantalla mínima `/tasks/:id`: título, responsable y estado en solo lectura, más el editor de la fecha de vencimiento y una señal explícita cuando la tarea está vencida. **No** es la pantalla de detalle completa de una tarea (eso queda para otra historia).
- Las filas de la lista pasan a enlazar a esa pantalla; la lista en sí no cambia lo que muestra (sigue sin fecha ni marca de vencida).

## Capabilities

### New Capabilities
(ninguna)

### Modified Capabilities
- `tasks`: añade lectura individual de una tarea, fecha de vencimiento opcional (fijarla, cambiarla y quitarla, aceptando fechas pasadas), y la condición de vencida — calculada en cada lectura según el día de quien consulta, nunca almacenada ni fijable por el cliente.

## Impact

- **Backend**: migración que añade `due_date` (nullable) a `tasks`; validador de actualización ampliado para aceptar `dueDate` (nullable) además de `status`; validador de creación ampliado para aceptar `dueDate` opcional; nuevo `show` en el controlador de tareas y su ruta `GET /api/v1/tasks/:id`; lógica de vencimiento en el modelo/dominio (no en el transformer, que solo la expone); el transformer de tarea gana `dueDate` e `isOverdue` — pero solo en la respuesta de lectura individual, creación y actualización, no en la lista.
- **Frontend**: nueva página `/tasks/:id`; nuevas funciones en `lib/api.ts` (`getTask`, y ampliar `updateTaskStatus`-style call para incluir `dueDate`); filas de la lista se vuelven enlaces; nuevo control de fecha (sin componente de calendario instalado hoy — se resuelve con un `<input type="date">` nativo, sin sumar dependencias).
- **Fuera de alcance, explícito**: notificaciones, recordatorios, recurrencia, ordenar o filtrar la lista por fecha, pantalla de detalle completa de una tarea, tests de cualquier tipo, y reasignar responsable (sigue sin existir como funcionalidad; por tanto "reasignar no toca la fecha" no es un comportamiento observable en este change).
