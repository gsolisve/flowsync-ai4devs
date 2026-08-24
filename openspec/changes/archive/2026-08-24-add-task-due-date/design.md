## Context

Construye sobre la capability `tasks` ya viva (`openspec/specs/tasks/spec.md`, capability entregada por `add-task-list`): migración, modelo `Task` con `belongsTo` hacia `User`, validadores en `app/validators/task.ts`, `TaskTransformer`, `TasksController` (`index`/`store`/`update`) y las rutas `GET/POST /api/v1/tasks` + `PATCH /api/v1/tasks/:id`, todas bajo `middleware.auth()`. En el frontend: `tasks-page.tsx` con la lista, `lib/api.ts` con el cliente, y las rutas de `app-routes.tsx`.

Esa capability dejó fuera, explícitamente, la lectura individual de una tarea. FS-118 la necesita para poder "abrir la tarea", así que este change la añade — pero solo como la superficie mínima que la historia requiere, no como la pantalla de detalle completa (esa sigue pendiente de otra historia, PA-6 del PRD).

## Goals / Non-Goals

**Goals:**
- Poder fijar, cambiar y quitar la fecha de vencimiento de una tarea.
- Que el backend sea la única fuente de verdad de si una tarea está vencida, calculándolo en cada lectura según el día de quien pregunta.
- Una pantalla mínima para hacer eso desde el frontend, reusando componentes existentes.

**Non-Goals:**
- Pantalla de detalle completa de una tarea (título editable, comentarios, adjuntos, lo que sea que traiga esa historia futura).
- Ordenar o filtrar la lista por fecha, notificaciones, recordatorios, recurrencia.
- Persistir o cachear el veredicto de vencida en ninguna columna.
- Componente de calendario nuevo: se resuelve con `<input type="date">` nativo.
- Tests de cualquier tipo (explícito en el alcance pedido).

## Decisions

**`due_date` es una columna de fecha de calendario, sin hora, nullable.** SQLite no distingue `date` de `datetime`; se usa `table.date('due_date').nullable()` en la migración, y en el modelo se tipa como `DateTime | null` (Luxon, igual que el resto de columnas de fecha del proyecto) pero comparando solo por día, nunca por hora — el esquema generado decide el tipo exacto de columna al correr `node ace migration:run`, no se fuerza a mano.

**El "día de quien consulta" viaja como query param `today`, en formato `YYYY-MM-DD`.** Aplica a `GET /api/v1/tasks/:id`, y también a `POST /api/v1/tasks` y `PATCH /api/v1/tasks/:id` (para que su respuesta inmediata ya traiga `isOverdue` correcto, sin que el cliente tenga que volver a pedir la tarea). Se eligió query param sobre cabecera custom porque ya es el mecanismo que usa el resto del proyecto para pasar datos fuera del body (ninguno lo hace hoy, pero es el patrón HTTP más simple y no exige tocar CORS ni middleware). Si el cliente no lo manda, el sistema usa la fecha UTC del propio servidor como respaldo — una degradación aceptada, documentada como punto abierto más abajo, y no como comportamiento normal (el frontend de este change siempre lo manda).

**El cálculo de vencida vive en el modelo `Task`, como un método, no como una columna ni un getter mágico del transformer.** `task.isOverdueAsOf(today: DateTime): boolean` — `Boolean(this.dueDate) && this.dueDate < today.startOf('day') && this.status !== 'done'`. El transformer solo lo invoca y lo expone; así la regla vive en un único sitio (igual que pide el ticket FS-118.2 del backlog), aunque aquí no haya tests que lo verifiquen por decisión explícita de este change.

**El cliente no puede fijar `isOverdue`.** Ni `createTaskValidator` ni `updateTaskValidator` declaran ese campo en su schema de VineJS; cualquier `isOverdue` que llegue en el body simplemente no se lee. No hace falta lógica de "ignorar" explícita: al no estar en el schema, VineJS lo descarta.

**`dueDate` ausente vs. `dueDate: null` en la actualización distinguen "no tocar" de "quitar".** `updateTaskValidator` declara `status` y `dueDate` como opcionales; el controlador solo reasigna cada campo si `'status' in payload` / `'dueDate' in payload` es verdadero, para poder cambiar únicamente el estado, únicamente la fecha, o ambos en la misma petición. Enviar `dueDate: null` explícitamente es la forma de quitarla (pide restricción 4); omitir la clave dueDate dejar la fecha como estaba.

**La creación también acepta `dueDate` opcional, aunque el formulario no lo ofrezca.** Es la lectura más simple de la restricción 4 ("al crear y al actualizar"), y mantiene un solo `createTaskValidator` en vez de dos rutas de creación. El formulario de creación de la aplicación (`tasks-page.tsx`) no cambia: sigue sin campo de fecha, así que en la práctica nunca se envía — pero la API no lo prohíbe si algún día hace falta.

**Nueva pantalla `/tasks/:id`, no un modal.** Reutiliza el patrón de página + ruta ya existente (`ProfilePage`, `TasksPage`) en vez de instalar el componente `Dialog` de shadcn, que no está hoy en `components/ui/` — instalarlo para esto violaría "no montes design system nuevo". Solo lectura para título/responsable/estado (esta historia no toca esos campos); el editor de fecha y la señal de vencida son la única parte interactiva.

**El editor de fecha es un `<input type="date">` nativo.** Sin librería de calendario nueva. Envía el cambio en cuanto pierde el foco (`onBlur`) o cambia su valor (`onChange`), sin botón de guardar explícito (CA-16); limpiar el campo y perder el foco con el valor vacío dispara la petición que quita la fecha (`dueDate: null`), sin diálogo de confirmación (CA-15).

**La señal de vencida es un `Badge`-like inline, no solo color.** Se construye con las clases ya usadas por `Alert`/`Button` variant `destructive` (mismo token de color, mismo contraste ya validado en el resto de la interfaz) más texto explícito ("Vencida"), nunca solo un cambio de color de fondo — así se cumple el requisito de accesibilidad del ticket sin sumar un componente nuevo.

**Las filas de la lista se vuelven `<Link to={`/tasks/${task.id}`}>`.** Es el cambio mínimo para que "abrir la tarea" tenga a dónde ir; la fila en sí sigue mostrando exactamente lo mismo que antes (restricción 6), el enlace es una envoltura, no un dato nuevo en pantalla.

## Risks / Trade-offs

- **[Riesgo] Si el frontend no manda `today`, el servidor cae a su propio reloj UTC y puede desacordar con el día real de la persona.** → Mitigación: el frontend de este change siempre lo manda (se deriva de `new Date()` del navegador al construir cada petición a estos tres endpoints); queda como comportamiento de borde documentado, no resuelto con un mecanismo adicional.
- **[Riesgo] `due_date` como columna `date` en SQLite en realidad se guarda como texto; comparaciones mal hechas en el dominio (por hora en vez de por día) reintroducirían justo el bug que CA-5 existe para prevenir.** → Mitigación: comparar siempre con `.startOf('day')` de Luxon en `isOverdueAsOf`, nunca con el objeto `DateTime` crudo.
- **[Trade-off] Sin tests, el borde de CA-5 (mismo día no vence) y CA-19/CA-20 (día de quien mira, avance de medianoche) — que el propio backlog marca como el punto más peligroso de la historia — queda sin red de seguridad automática.** Decisión explícita del alcance pedido; se compensa pidiendo verificación manual de esos bordes concretos al cerrar el change.

## Open Questions

- **Fallback cuando el cliente no manda `today`.** Se resuelve con la fecha UTC del servidor por simplicidad, pero no hay una decisión de producto sobre si eso es aceptable a largo plazo o si en algún momento se debe rechazar la petición en vez de asumir un día. No se resuelve en este change.
