# tasks Specification

## Purpose
TBD - created by archiving change add-task-list. Update Purpose after archive.
## Requirements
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

### Requirement: Consultar una tarea concreta
El sistema SHALL permitir consultar los datos de una tarea concreta a partir de su identificador, exigiendo sesión iniciada igual que el resto de la capability, sin comprobar si quien consulta es su responsable.

#### Scenario: Consultar una tarea existente
- **WHEN** una persona con sesión iniciada consulta una tarea que existe
- **THEN** el sistema devuelve sus datos, sin importar quién sea el responsable ni quién consulte

#### Scenario: Consultar sin sesión iniciada
- **WHEN** una petición a los datos de una tarea concreta no incluye una sesión autenticada
- **THEN** el sistema la rechaza como no autorizada

#### Scenario: Consultar una tarea que no existe
- **WHEN** se consulta una tarea cuyo identificador no corresponde a ninguna existente
- **THEN** el sistema indica que no existe, sin devolver datos de ninguna otra tarea

### Requirement: La creación admite opcionalmente una fecha de vencimiento
El sistema SHALL aceptar, al crear una tarea, una fecha de vencimiento opcional, aunque el formulario de creación de la aplicación no la pida ni la sugiera.

#### Scenario: Crear una tarea indicando también su fecha
- **WHEN** una petición para crear una tarea incluye, además del título, una fecha de vencimiento
- **THEN** el sistema crea la tarea con esa fecha

#### Scenario: El formulario de creación sigue sin ofrecer fecha
- **WHEN** una persona recorre el flujo de creación de una tarea en la aplicación
- **THEN** no se le pide ni se le sugiere una fecha de vencimiento, igual que antes de que existiera esta capability

### Requirement: Fijar, cambiar y quitar la fecha de vencimiento de una tarea existente
El sistema SHALL permitir fijar, cambiar y quitar la fecha de vencimiento de cualquier tarea existente, sin comprobar si quien lo hace es su responsable y sin pedir confirmación para quitarla.

#### Scenario: Poner una fecha a una tarea que no la tenía
- **WHEN** una persona abre una tarea sin fecha de vencimiento y le indica una
- **THEN** la tarea queda con esa fecha, reflejada de inmediato sin recargar ni volver a abrirla

#### Scenario: Quitar la fecha enviándola explícitamente vacía
- **WHEN** una persona quita la fecha de una tarea que la tenía
- **THEN** la tarea vuelve a no tener fecha, sin que se le pida confirmar la acción

#### Scenario: Cualquiera puede fijar o quitar la fecha de cualquier tarea
- **WHEN** una persona cambia la fecha de vencimiento de una tarea cuyo responsable es otra persona
- **THEN** el cambio se aplica igual que en una tarea propia, sin permiso especial ni advertencia

#### Scenario: El cambio queda guardado sin ningún paso adicional
- **WHEN** una persona pone o quita la fecha de una tarea
- **THEN** el cambio ya está guardado sin que haga falta ninguna acción extra de confirmar o guardar

### Requirement: Una fecha de vencimiento inválida se rechaza sin tocar la que hubiera
El sistema SHALL rechazar una fecha de vencimiento que no sea una fecha real o esté incompleta, explicando el problema junto al campo, y SHALL dejar intacta la fecha que la tarea tuviera antes del intento.

#### Scenario: Intentar indicar una fecha inexistente o incompleta
- **WHEN** una petición para crear o actualizar una tarea incluye una fecha de vencimiento que no es una fecha real o está incompleta
- **THEN** el sistema la rechaza, la tarea conserva la fecha que tuviera antes del intento, y el error señala el campo en lenguaje corriente

### Requirement: Se acepta una fecha de vencimiento anterior a hoy
El sistema SHALL aceptar una fecha de vencimiento anterior al día de hoy, tanto al crear como al actualizar una tarea, sin rechazarla por estar en el pasado.

#### Scenario: Poner una fecha ya pasada
- **WHEN** una persona crea o actualiza una tarea indicando una fecha de vencimiento anterior a hoy
- **THEN** el sistema la acepta sin impedirlo, y la tarea pasa a mostrarse vencida de inmediato

### Requirement: La condición de vencida se calcula en cada lectura, nunca se guarda
El sistema SHALL calcular si una tarea está vencida en el momento de leerla — nunca almacenar ese veredicto — y SHALL ignorar cualquier valor de vencida que llegue en una petición de creación o actualización.

#### Scenario: El veredicto se recalcula en cada consulta
- **WHEN** se consulta la misma tarea en dos momentos distintos, sin que nadie la haya modificado, pero cambiando el día de referencia entre una consulta y otra
- **THEN** el veredicto de vencida puede cambiar de una consulta a otra, porque se recalcula cada vez y no queda fijado por ningún proceso previo

#### Scenario: El cliente no puede fijar directamente si una tarea está vencida
- **WHEN** una petición para crear o actualizar una tarea incluye un valor para marcarla como vencida
- **THEN** el sistema lo ignora; la condición de vencida sigue siendo siempre la que el propio sistema calcula

### Requirement: Una tarea está vencida solo si se cumplen tres condiciones a la vez
El sistema SHALL considerar vencida una tarea únicamente cuando tiene fecha de vencimiento, esa fecha es anterior al día de referencia, y su estado no es `done`; SHALL NOT considerar vencida una tarea sin fecha, con fecha de hoy, con fecha futura, o en estado `done`, sin importar cuán antigua sea su fecha.

#### Scenario: Sin fecha nunca está vencida
- **WHEN** se consulta una tarea sin fecha de vencimiento, sin importar su antigüedad ni su estado
- **THEN** no se muestra como vencida

#### Scenario: La fecha de hoy todavía no está vencida
- **WHEN** se consulta una tarea cuya fecha de vencimiento es el día de referencia y no está en estado `done`
- **THEN** no se muestra como vencida, porque la fecha debe ser anterior, no igual

#### Scenario: Una fecha futura nunca está vencida
- **WHEN** se consulta una tarea con fecha de vencimiento posterior al día de referencia
- **THEN** no se muestra como vencida

#### Scenario: Pasar a Hecho deja de considerarla vencida
- **WHEN** una tarea vencida pasa al estado `done`
- **THEN** deja de mostrarse como vencida, y conserva su fecha de vencimiento sin ningún cambio

#### Scenario: Una tarea hecha con fecha pasada nunca está vencida
- **WHEN** se consulta una tarea en estado `done` cuya fecha de vencimiento ya pasó
- **THEN** no se muestra como vencida

#### Scenario: Aplazar la fecha resuelve el vencimiento
- **WHEN** una tarea vencida recibe una fecha de vencimiento posterior al día de referencia
- **THEN** deja de mostrarse como vencida

### Requirement: El vencimiento se resuelve según el día de quien consulta
El sistema SHALL calcular la condición de vencida usando como referencia el día de calendario que indica quien consulta, no el reloj del propio servidor, de modo que dos personas en husos horarios distintos puedan obtener veredictos distintos y ambos sean correctos.

#### Scenario: Dos personas en husos horarios distintos leen la misma tarea
- **WHEN** dos personas en husos horarios distintos consultan a la vez una tarea cuya fecha de vencimiento ya pasó para una de ellas pero todavía es hoy para la otra
- **THEN** cada una recibe el veredicto correcto según su propio día, aunque sean distintos entre sí

#### Scenario: Una tarea vence sola con el paso del tiempo
- **WHEN** una tarea con fecha de vencimiento de hoy y sin terminar se vuelve a consultar al día siguiente, sin que nadie la haya modificado
- **THEN** aparece como vencida, únicamente porque cambió el día de referencia

### Requirement: Al abrir una tarea se puede editar su fecha de vencimiento y se ve si está vencida
La aplicación SHALL ofrecer, al abrir una tarea concreta, un control para poner, cambiar o quitar su fecha de vencimiento, y SHALL comunicar con una señal explícita — no solo con color, y sin exigirle a la persona comparar fechas — cuando esa tarea está vencida.

#### Scenario: La señal de vencida es explícita
- **WHEN** una persona abre una tarea con fecha de vencimiento anterior a hoy que no está en estado `done`
- **THEN** ve una indicación explícita de que está vencida, sin tener que comparar la fecha con el día de hoy ella misma

#### Scenario: Una tarea sin fecha no recibe ningún aviso
- **WHEN** una persona abre una tarea que no tiene fecha de vencimiento
- **THEN** no ve ningún aviso, recordatorio ni señal de que le falte ese dato

#### Scenario: Una fecha inválida en el editor conserva la anterior
- **WHEN** una persona intenta indicar, en el editor de fecha, un valor que no es una fecha real o está incompleto
- **THEN** la tarea conserva la fecha que tuviera, y el problema se explica junto al propio campo en castellano

