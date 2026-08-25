## ADDED Requirements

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
