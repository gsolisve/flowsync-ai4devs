# Auth

## Purpose

Permitir que una persona cree una cuenta, inicie y cierre sesión, y que la aplicación reconozca y proteja el acceso a las pantallas y datos que requieren estar autenticado.

## Requirements

### Requirement: Registro de cuenta nueva
El sistema SHALL permitir crear una cuenta a partir de un nombre completo opcional, un email y una contraseña con su confirmación, y SHALL dejar a la persona con sesión iniciada inmediatamente después del registro.

#### Scenario: Registro con datos válidos
- **WHEN** una persona envía un nombre completo (o lo deja vacío), un email no usado antes, y una contraseña de entre 8 y 32 caracteres que coincide con su confirmación
- **THEN** el sistema crea la cuenta y responde con los datos de la persona recién creada junto con un token de acceso, sin exigir un inicio de sesión aparte

#### Scenario: Registro con un email ya usado
- **WHEN** una persona intenta registrarse con un email que ya pertenece a una cuenta existente
- **THEN** el sistema rechaza la petición con un error de validación asociado al campo de email, y no crea ninguna cuenta

#### Scenario: Registro con contraseña inválida o confirmación que no coincide
- **WHEN** una persona envía una contraseña de menos de 8 o más de 32 caracteres, o una confirmación que no coincide con la contraseña
- **THEN** el sistema rechaza la petición con un error de validación asociado al campo correspondiente, y no crea ninguna cuenta

### Requirement: Inicio de sesión con credenciales
El sistema SHALL permitir iniciar sesión con email y contraseña, y SHALL rechazar cualquier combinación incorrecta sin distinguir si el problema fue el email o la contraseña.

#### Scenario: Inicio de sesión con credenciales correctas
- **WHEN** una persona envía el email y la contraseña de una cuenta existente y coinciden
- **THEN** el sistema responde con los datos de esa persona junto con un nuevo token de acceso

#### Scenario: Inicio de sesión con credenciales incorrectas
- **WHEN** una persona envía un email que no existe, o un email existente con una contraseña que no coincide
- **THEN** el sistema rechaza la petición con el mismo tipo de error genérico en ambos casos, sin revelar cuál de los dos datos fue el incorrecto, y no emite ningún token

### Requirement: Sesión persistente hasta cierre explícito
El sistema SHALL mantener un token de acceso válido indefinidamente una vez emitido, hasta que la propia sesión lo cierre.

#### Scenario: Reutilización de un token ya emitido
- **WHEN** una petición a una zona protegida incluye un token emitido por un registro o inicio de sesión anterior y ese token no ha sido cerrado
- **THEN** el sistema la trata como una petición autenticada, sin importar cuánto tiempo haya pasado desde que se emitió

### Requirement: Protección de las zonas que requieren sesión
El sistema SHALL exigir un token de acceso válido para consultar el perfil o cerrar sesión, y SHALL rechazar la petición cuando el token falta o no es válido.

#### Scenario: Acceso a una zona protegida sin token o con un token inválido
- **WHEN** una petición a la consulta de perfil o al cierre de sesión no incluye un token, o incluye uno que no corresponde a ninguna sesión activa
- **THEN** el sistema rechaza la petición como no autorizada y no entrega ningún dato de la cuenta

#### Scenario: Acceso a una zona protegida con un token válido
- **WHEN** una petición a la consulta de perfil o al cierre de sesión incluye el token de una sesión activa
- **THEN** el sistema atiende la petición como perteneciente a la persona dueña de esa sesión

### Requirement: Consulta de los datos de la cuenta propia
El sistema SHALL devolver, para una sesión autenticada, los datos de la cuenta que inició esa sesión: identificador, nombre completo, email, iniciales derivadas del nombre o del email, y fechas de alta y de última modificación.

#### Scenario: Consulta del perfil propio
- **WHEN** una sesión autenticada consulta su perfil
- **THEN** el sistema responde con los datos de esa misma cuenta, nunca los de otra

### Requirement: Cierre de sesión revoca el token usado
El sistema SHALL invalidar el token con el que se pide el cierre de sesión, de forma que deje de servir para futuras peticiones.

#### Scenario: Un token cerrado deja de ser válido
- **WHEN** una sesión cierra usando un token, y después ese mismo token se usa de nuevo en una petición a una zona protegida
- **THEN** el sistema rechaza esa petición posterior como no autorizada

### Requirement: Restauración de la sesión al abrir la aplicación
La aplicación SHALL intentar restaurar automáticamente, al cargarse, una sesión de una visita anterior, sin pedir a la persona que vuelva a introducir sus credenciales si el token guardado sigue siendo válido.

#### Scenario: Hay un token guardado de una visita anterior
- **WHEN** la aplicación se carga y encuentra un token guardado en el navegador
- **THEN** muestra un estado de carga, sin contenido ni redirección, mientras comprueba ese token contra el sistema

#### Scenario: El token guardado sigue siendo válido
- **WHEN** la comprobación del token guardado confirma que corresponde a una sesión activa
- **THEN** la aplicación entra directamente a la sesión de esa persona, sin pasar por la pantalla de acceso

#### Scenario: El token guardado ya no es válido
- **WHEN** la comprobación del token guardado indica que ya no corresponde a una sesión activa
- **THEN** la aplicación descarta ese token, trata a la persona como sin sesión, y al llegar a la pantalla de acceso le explica que su sesión anterior caducó

#### Scenario: La comprobación del token no se puede completar
- **WHEN** la comprobación del token guardado falla por un problema de conexión o del servidor, sin que el sistema llegue a confirmar ni rechazar el token
- **THEN** la aplicación trata a la persona como sin sesión para esa carga y se lo explica en la pantalla de acceso, pero conserva el token guardado para volver a intentarlo en la próxima carga

### Requirement: Acceso a las pantallas según el estado de la sesión
La aplicación SHALL restringir el acceso a la pantalla de perfil a quien tenga sesión iniciada, y SHALL apartar de las pantallas de acceso y registro a quien ya la tenga.

#### Scenario: Sin sesión, se intenta ver una pantalla que la requiere
- **WHEN** una persona sin sesión iniciada intenta entrar a la pantalla de perfil
- **THEN** la aplicación la lleva a la pantalla de inicio de sesión

#### Scenario: Con sesión, se intenta ver el acceso o el registro
- **WHEN** una persona con sesión iniciada intenta entrar a la pantalla de inicio de sesión o a la de registro
- **THEN** la aplicación la lleva a la pantalla de perfil

#### Scenario: Ruta desconocida
- **WHEN** una persona visita una dirección que no corresponde a ninguna pantalla de la aplicación
- **THEN** la aplicación la lleva a la pantalla de perfil si tiene sesión, o a la de inicio de sesión si no la tiene

### Requirement: Formularios de acceso y registro con errores comprensibles
Los formularios de inicio de sesión y registro SHALL mostrar cada error de validación devuelto por el sistema junto al campo al que corresponde, cuando ese campo está presente en el formulario, y SHALL mostrar como aviso general cualquier error que no pueda asociarse a un campo visible.

#### Scenario: Un campo del formulario recibe un error propio
- **WHEN** el envío de un formulario de acceso o registro falla con un error de validación sobre un campo que el formulario muestra
- **THEN** la aplicación señala ese campo como inválido y muestra el mensaje de error junto a él

#### Scenario: El error no corresponde a ningún campo visible
- **WHEN** el envío falla con un error que no está ligado a ningún campo del formulario, o con un error de credenciales incorrectas
- **THEN** la aplicación muestra el mensaje como un aviso general en la parte superior del formulario, en vez de junto a un campo

#### Scenario: Confirmación de contraseña que no coincide, en el registro
- **WHEN** en el formulario de registro la contraseña y su confirmación no coinciden en el momento de enviar
- **THEN** la aplicación lo señala junto al campo de confirmación sin llegar a enviar la petición al sistema

### Requirement: Cierre de sesión desde la pantalla de perfil
La pantalla de perfil SHALL ofrecer una acción para cerrar sesión que, una vez iniciada, SHALL dar la sesión local por cerrada aunque el sistema no confirme el cierre.

#### Scenario: Cierre de sesión desde el botón de la pantalla de perfil
- **WHEN** una persona con sesión iniciada usa la acción de cerrar sesión en la pantalla de perfil
- **THEN** la aplicación olvida la sesión guardada en el navegador y la lleva a la pantalla de inicio de sesión, incluso si el aviso de cierre al sistema no llega a completarse
