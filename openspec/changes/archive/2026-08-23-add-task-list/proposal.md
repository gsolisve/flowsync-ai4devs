## Why

Hoy el equipo puede iniciar sesión pero no tiene ningún sitio donde apuntar en qué está trabajando cada quien. FlowSync necesita la capability más básica de gestión de tareas — una lista compartida, crear con solo un título, y cambiar el estado desde ahí mismo — para dejar de depender de preguntarse unos a otros "¿en qué andas?".

## What Changes

- Nueva tabla `tasks` (título, estado, responsable, quién la creó) en el backend, con las migraciones correspondientes.
- Tres operaciones de API bajo `/api/v1`, todas protegidas por sesión: listar todas las tareas, crear una tarea (solo con título) y actualizar el estado de una tarea existente. No hay lectura individual, no hay borrado, no hay endpoints de equipo.
- El estado de una tarea es un conjunto cerrado de tres valores (`pending`, `in_progress`, `done`); cualquier otro valor se rechaza con 422.
- Al crear, el título es el único dato pedido; la tarea nace en `pending` con la persona autenticada como responsable, sin que se pueda elegir estado ni responsable en la creación.
- Reasignar el responsable de una tarea existente queda **fuera de alcance** de este change (ver Impact) — solo el estado es editable vía la API.
- Nueva pantalla de lista de tareas en el frontend: una fila por tarea con título, nombre del responsable (nunca su email ni id) y estado; un control de estado en la propia fila que lo cambia sin abrir la tarea; un formulario de creación con un único campo de título; un estado vacío que explica qué es la lista y ofrece crear la primera tarea.
- La lista de tareas pasa a ser la pantalla protegida por defecto de la aplicación (hoy lo es el perfil), reutilizando el guard de sesión y los componentes de `frontend/src/components/ui/` ya existentes.

## Capabilities

### New Capabilities
- `tasks`: listar, crear y cambiar el estado de las tareas de una lista compartida por todo el equipo, con responsable visible por nombre.

### Modified Capabilities
(ninguna — `auth` no cambia sus requisitos; la lista de tareas simplemente exige la misma sesión que ya exige el perfil)

## Impact

- **Backend**: nueva migración `tasks`, modelo `Task`, validadores de creación (`title`) y actualización (`status`), controlador(es) y rutas bajo `/api/v1/tasks`, transformer que expone del responsable solo `id` y `fullName`/iniciales derivadas — nunca el registro completo de usuario.
- **Frontend**: nueva página de lista de tareas, formulario de creación inline, control de cambio de estado por fila, y ajuste de rutas para que la lista de tareas sea el destino protegido por defecto.
- **Fuera de alcance, explícito**: fecha de vencimiento (no existe el campo, no se prepara), lectura individual de tarea, borrado de tareas, endpoints o vistas de equipo, reasignación de responsable, criterio de orden de la lista (se deja anotado como punto abierto, no se inventa uno), aviso de título demasiado largo (el umbral no está decidido en el backlog; solo se exige título no vacío), tests (no se monta base de pruebas en este change).
