## ADDED Requirements

### Requirement: Lista compartida de tareas
El sistema SHALL exponer una única lista de tareas, la misma para todas las personas del espacio, y SHALL exigir una sesión iniciada para consultarla.

#### Scenario: El contenido no depende de quién mira
- **WHEN** dos personas distintas del espacio consultan la lista sin haber tocado nada
- **THEN** el sistema les devuelve exactamente el mismo conjunto de tareas, incluidas las que ha creado o se ha asignado la otra persona

#### Scenario: Consultar la lista exige haber iniciado sesión
- **WHEN** una petición a la lista de tareas no incluye una sesión autenticada
- **THEN** el sistema la rechaza como no autorizada y no entrega ninguna tarea

#### Scenario: Consultar la lista no cambia nada
- **WHEN** se consulta la lista de tareas, sin importar cuántas veces
- **THEN** ninguna tarea cambia de título, estado ni responsable como consecuencia de esa consulta

### Requirement: Cada tarea muestra título, responsable y estado sin abrirla
La lista SHALL mostrar, para cada tarea, su título, el nombre de su responsable y su estado actual, sin que haga falta abrir la tarea para conocer esos tres datos, y SHALL NOT mostrar fecha de vencimiento ni ninguna marca de vencida.

#### Scenario: Las tres cosas están a la vista en la propia fila
- **WHEN** hay tareas en el espacio y se consulta la lista
- **THEN** cada tarea aparece con su título, el nombre de quien la lleva y su estado, visibles sin necesidad de abrir esa tarea

#### Scenario: El responsable se identifica por su nombre
- **WHEN** una fila de la lista muestra quién lleva esa tarea
- **THEN** el sistema expone el nombre de esa persona, y nunca su email ni su identificador interno

#### Scenario: Responsable sin nombre puesto
- **WHEN** la persona responsable de una tarea no tiene un nombre completo registrado
- **THEN** la lista la muestra como "Sin nombre", en vez de dejar el dato en blanco o recurrir a otro identificador

#### Scenario: La lista no adelanta vencimientos
- **WHEN** se consulta la lista de tareas
- **THEN** ninguna fila muestra una fecha ni una marca de tarea vencida, porque ese dato no existe en esta capability

### Requirement: Estado vacío cuando no hay tareas
Cuando el espacio no tiene ninguna tarea creada, la aplicación SHALL explicar qué es la lista y SHALL ofrecer crear la primera tarea, en vez de mostrar una lista vacía sin más.

#### Scenario: El espacio todavía no tiene tareas
- **WHEN** una persona abre la lista y no existe ninguna tarea en el espacio
- **THEN** la aplicación le explica para qué sirve esta pantalla y le ofrece crear la primera tarea

### Requirement: Crear una tarea pidiendo solo el título
El sistema SHALL permitir crear una tarea indicando únicamente su título, sin pedir ni sugerir responsable, estado o cualquier otro dato durante la creación.

#### Scenario: Un título basta para crear la tarea
- **WHEN** una persona con sesión iniciada envía un título y nada más
- **THEN** el sistema crea la tarea y la deja visible en la lista compartida

#### Scenario: El formulario de creación no ofrece más campos
- **WHEN** una persona recorre el flujo de creación de una tarea
- **THEN** el único dato que se le pide o sugiere es el título; no hay forma de indicar responsable, estado ni fecha en ese flujo

#### Scenario: La tarea creada se ve sin recargar
- **WHEN** una persona termina de crear una tarea
- **THEN** la ve reflejada en la lista de inmediato, sin recargar la página ni navegar a otra pantalla

### Requirement: El título es obligatorio y no puede estar en blanco
El sistema SHALL rechazar la creación de una tarea sin título o con un título compuesto únicamente por espacios, y SHALL explicar el motivo junto al campo correspondiente.

#### Scenario: Crear sin escribir ningún título
- **WHEN** una persona intenta crear una tarea sin haber escrito ningún título
- **THEN** el sistema no crea la tarea y responde con un error de validación asociado al campo de título

#### Scenario: Título compuesto solo por espacios
- **WHEN** una persona intenta crear una tarea escribiendo únicamente espacios en el título
- **THEN** el sistema lo rechaza igual que si el campo estuviera vacío, y ninguna fila sin texto llega a aparecer en la lista

### Requirement: Una tarea nueva nace pendiente y a nombre de quien la crea
Toda tarea creada SHALL nacer en el estado `pending` (Pendiente) y con la persona autenticada que la crea como responsable, sin que ninguna de esas dos cosas se elija durante la creación.

#### Scenario: Nace con quien la crea como responsable
- **WHEN** una persona crea una tarea indicando únicamente el título
- **THEN** la tarea creada tiene a esa misma persona como responsable, sin que haya seleccionado a nadie

#### Scenario: Nace en estado Pendiente
- **WHEN** una persona crea una tarea indicando únicamente el título
- **THEN** la tarea creada queda en estado `pending` (Pendiente), sin que se haya elegido el estado en ningún momento

### Requirement: El estado de una tarea es un conjunto cerrado de tres valores
El sistema SHALL representar el estado de una tarea con exactamente tres valores posibles en la API — `pending`, `in_progress` y `done` — pintados en pantalla como Pendiente, En curso y Hecho, y SHALL rechazar cualquier otro valor.

#### Scenario: No existe forma de añadir, renombrar o eliminar un estado
- **WHEN** se busca en la aplicación una manera de crear, renombrar o eliminar un estado de tarea
- **THEN** no existe ninguna; los únicos estados disponibles siguen siendo Pendiente, En curso y Hecho

#### Scenario: Un valor de estado fuera del conjunto se rechaza
- **WHEN** una petición para crear o actualizar una tarea incluye un valor de estado distinto de `pending`, `in_progress` o `done`
- **THEN** el sistema la rechaza con un error de validación y no aplica ningún cambio

### Requirement: Cambiar el estado de una tarea desde la propia lista
El sistema SHALL permitir cambiar el estado de cualquier tarea directamente desde la lista, sin abrir la tarea ni pedir confirmación, y sin distinguir si quien cambia el estado es o no la persona responsable.

#### Scenario: El cambio se hace sin salir de la lista
- **WHEN** una persona con sesión iniciada cambia el estado de una tarea desde la propia fila de la lista
- **THEN** el nuevo estado se refleja de inmediato, sin haber abierto la tarea, confirmado en ningún diálogo ni rellenado ningún otro campo

#### Scenario: Cualquiera puede cambiar el estado de cualquier tarea
- **WHEN** una persona cambia el estado de una tarea cuyo responsable es otra persona
- **THEN** el sistema aplica el cambio igual que si fuera responsable, sin pedir permiso especial ni mostrar ninguna advertencia

#### Scenario: Los únicos destinos posibles son los tres estados
- **WHEN** una persona va a cambiar el estado de una tarea desde la lista
- **THEN** los únicos estados a los que puede llevarla son Pendiente, En curso y Hecho, y al terminar la tarea queda exactamente en uno de ellos
