# Backend — API tipo Slack (UTN)

Documentación del backend: alcance funcional, arquitectura, middlewares y endpoints implementados.

---

## 1. Alcance del proyecto

Este backend implementa una **API REST** para un clon simplificado de Slack. El objetivo es cubrir la base de una plataforma colaborativa:

- Registro de usuarios con contraseña hasheada y verificación de email.
- Inicio de sesión mediante JWT.
- Espacios de trabajo (workspaces) con membresías y roles (`owner`, `admin`, `user`).
- Invitaciones por email para incorporar usuarios a un workspace.
- Canales dentro de cada workspace.
- Mensajes directos entre miembros de un mismo workspace.
- Documentación interactiva de la API con Swagger UI.

**Fuera del alcance actual:** mensajería en tiempo real (WebSockets), mensajes dentro de canales, adjuntos de archivos, edición/borrado de mensajes, paginación, refresh tokens, recuperación de contraseña y búsqueda. El modelo `ChannelMessage` existe, pero no tiene rutas implementadas. También existe configuración de MySQL, pero las rutas activas usan únicamente MongoDB.

### Stack técnico

| Componente | Uso |
| --- | --- |
| Node.js (ES Modules) | Runtime |
| Express 5 | Servidor HTTP y ruteo |
| MongoDB + Mongoose | Persistencia principal |
| JWT (`jsonwebtoken`) | Sesión y tokens de verificación/invitación |
| bcrypt | Hash de contraseñas |
| Nodemailer | Envío de emails de verificación e invitación |
| Swagger UI + OpenAPI 3.0 | Documentación interactiva |
| cors, dotenv | Middlewares y configuración |

### Estructura relevante

```text
Backend/
├── src/
│   ├── main.js                  # Punto de entrada, middlewares globales y montaje de routers
│   ├── config/                  # Entorno, MongoDB, mailer y MySQL
│   ├── controllers/             # Capa HTTP (lee request y arma response)
│   ├── docs/openapi.config.js   # Especificación OpenAPI servida por Swagger
│   ├── middlewares/             # auth, workspace, errores y logger
│   ├── models/                  # Esquemas Mongoose
│   ├── repositories/            # Acceso a datos
│   ├── routes/                  # Routers de Express
│   └── utils/                   # Errores, bcrypt y utilidades del logger
├── package.json
└── README.md
```

### Puesta en marcha

```bash
cd Backend
npm install
# Crear Backend/.env tomando como base src/.env.example
npm run dev     # node --watch
# o
npm start
```

Variables principales: `MONGO_DB_URI`, `MONGO_DB_NAME`, `JWT_SECRET_KEY`, `GMAIL_USER`, `GMAIL_PASSWORD`, `URL_BACKEND`, `URL_FRONTEND` y `PORT`. Para el logger opcional se usa `LOGGER_PRIVATE_KEY`. Si `URL_FRONTEND` está definida, el link del email abre la pantalla de verificación del frontend; si no, apunta al endpoint directo del backend.

La API queda disponible en `http://localhost:<PORT>` según la variable `PORT` del `.env` (el ejemplo de `URL_BACKEND` usa `8080`). La documentación Swagger se sirve en `/api/docs` y la especificación JSON en `/api/docs.json`.

---

## 2. Convenciones de la API

### Formato de respuesta

Las respuestas exitosas y los errores controlados usan este sobre JSON:

```json
{
  "ok": true,
  "status": 200,
  "message": "Descripción del resultado",
  "data": {}
}
```

- `data` solo aparece cuando el endpoint devuelve información.
- Los errores controlados responden con el **HTTP status real** (400, 401, 403, 404, 409, etc.) y repiten el código en `status`.
- Si falla la conexión a MongoDB, el middleware de conexión responde `503` con `{ "message": "No se pudo conectar a la base de datos" }`.
- Los errores inesperados responden `500` con `{ "ok": false, "status": 500, "message": "Internal server error" }`.
- Los endpoints de documentación (`/api/docs` y `/api/docs.json`) no usan este sobre.

### Autenticación

Los endpoints protegidos esperan el header:

```http
Authorization: Bearer <auth_token>
```

El token se obtiene en `POST /api/auth/login` y contiene `id`, `name` y `email`. El `authMiddleware` valida la firma con `JWT_SECRET_KEY` y deja esos datos en `request.user`.

> El token de sesión se firma sin expiración explícita. Los tokens de verificación de email y de invitación sí expiran a los 7 días.

### Roles de workspace

| Rol | Alcance general |
| --- | --- |
| `owner` | Creador del workspace. Puede eliminarlo y administrar miembros y canales. |
| `admin` | Puede editar el workspace, administrar miembros y eliminar canales. |
| `user` | Puede consultar el workspace, listar miembros/canales, crear y editar canales, y usar mensajes directos. |

---

## 3. Middlewares

### 3.1 Middlewares globales

Se aplican en `src/main.js` a todas las rutas, salvo las excepciones indicadas.

| Middleware | Aplicación | Función |
| --- | --- | --- |
| `cors()` | Global | Habilita peticiones desde otros orígenes. |
| `express.json()` | Global | Parsea bodies JSON. |
| `connectMongoDB` | Global, después de las rutas de documentación | Conecta/reutiliza la conexión a MongoDB antes de cada request. Si falla, responde `503`. |
| `errorHandlerMiddleware` | Global, al final | Centraliza errores. Si el error tiene `status`, responde ese HTTP status; si no, responde `500`. |
| `loggerMiddleware` | **No montado actualmente** | Está implementado, pero `main.js` no lo registra. Por lo tanto, **no alcanza ningún endpoint**. Si se montara, registraría cada request en la colección `RequestLog` y cifraría los bodies de escritura (excepto bajo `/api/auth`). |

### 3.2 Middlewares de ruta

| Middleware | Función | Errores que produce |
| --- | --- | --- |
| `authMiddleware` | Exige `Authorization: Bearer <token>`, verifica el JWT y carga `request.user = { id, name, email }`. | `400` si falta el header o está malformado; `401` si el token es inválido o expiró; `500` ante un error inesperado. |
| `workspaceMiddleware(roles)` | Lee `:workspace_id`. Si no existe en la ruta, deja pasar. Si existe: valida el ObjectId, verifica que el workspace exista, que el usuario tenga una membresía y que su rol esté dentro de `roles`. Deja el workspace en `request.workspace`. | `400` si el `workspace_id` es inválido; `404` si el workspace no existe; `403` si no hay membresía o el rol no está permitido. |
| `errorHandlerMiddleware` | Recibe los errores lanzados por controladores y middlewares. | Responde el status del `ServerError` o `500`. |

Notas de implementación:

- Si `roles` es un array vacío (`[]`), `workspaceMiddleware` solo valida existencia y membresía, sin restringir rol.
- Si la ruta no tiene `:workspace_id`, `workspaceMiddleware` no valida nada y llama a `next()`.
- El middleware **no valida el campo `activo` de la membresía**; solo verifica que la membresía exista y su rol.
- Express 5 propaga automáticamente los errores de controladores `async` al `errorHandlerMiddleware`.

---

## 4. Endpoints implementados

Abreviaturas usadas en las tablas:

- **Globales:** `cors`, `express.json`, `connectMongoDB` y `errorHandlerMiddleware`.
- **AUTH:** `authMiddleware`.
- **WS(roles):** `workspaceMiddleware(roles)`.

Orden típico para un endpoint protegido con workspace:

```text
cors → express.json → connectMongoDB → authMiddleware → workspaceMiddleware → controlador → errorHandlerMiddleware
```

Los endpoints de documentación no pasan por `connectMongoDB`.

### 4.1 Documentación

| Método | Ruta | Finalidad | Middlewares |
| --- | --- | --- | --- |
| GET | `/api/docs.json` | Devuelve la especificación OpenAPI 3.0 en JSON. | Globales sin `connectMongoDB` |
| GET | `/api/docs` | Sirve la interfaz interactiva de Swagger UI. | Globales sin `connectMongoDB` |

> Estas rutas se montan **antes** del middleware de conexión a MongoDB para que la documentación siga disponible aunque la base de datos esté caída.

---

### 4.2 Autenticación (`/api/auth`)

| Método | Ruta | Finalidad | Middlewares |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Registrar un usuario, hashear la contraseña y enviar un email con link de verificación (JWT de 7 días). | Globales |
| POST | `/api/auth/login` | Validar email/contraseña, exigir email verificado y devolver un `auth_token` JWT. | Globales |
| GET | `/api/auth/verify-email/:verify_email_token` | Verificar el email asociado al token y marcar `email_verificado: true`. | Globales |
| POST | `/api/auth/resend-verification` | Reenviar el email de verificacion a la casilla indicada (nuevo JWT de 7 dias). | Globales |
| GET | `/api/auth/me` | Devolver los datos (`id`, `name`, `email`) del usuario autenticado leídos del JWT. | Globales + AUTH |

Detalle de entradas:

- **register:** body `{ username, email, password }`. Valida presencia de los tres campos, formato de email y que el email no exista. Responde `201`.
- **login:** body `{ email, password }`. Responde `200` con `data.auth_token`. Orden de validaciones: campos → formato → usuario/contraseña (`401`) → email verificado (`403`).
- **verify-email:** path param `verify_email_token`. Responde `200`; `404` si el usuario no existe; `403` si está desactivado; `400` si ya estaba verificado.
- **resend-verification:** body `{ email }`. Valida presencia y formato del email, busca al usuario y le envía un nuevo link de verificación directamente a su casilla. Responde `200`; `404` si el usuario no existe; `403` si está desactivado; `400` si ya estaba verificado.
- **me:** no recibe body; requiere header de autorización.

---

### 4.3 Usuarios (`/api/users`)

| Método | Ruta | Finalidad | Middlewares |
| --- | --- | --- | --- |
| GET | `/api/users` | Listar todos los usuarios registrados (sin hash de contraseña). | Globales |
| GET | `/api/users/:user_id` | Obtener el detalle de un usuario por su ObjectId. | Globales |

- **GET /api/users:** no requiere autenticación.
- **GET /api/users/:user_id:** valida el formato del ObjectId (`400` si es inválido) y responde `404` si el usuario no existe.

---

### 4.4 Workspaces (`/api/workspaces`)

| Método | Ruta | Finalidad | Middlewares |
| --- | --- | --- | --- |
| POST | `/api/workspaces` | Crear un workspace y la membresía `owner` del usuario autenticado. | Globales + AUTH |
| GET | `/api/workspaces` | Listar los workspaces asociados al usuario autenticado mediante sus membresías. | Globales + AUTH + WS(`user`, `admin`, `owner`) * |
| GET | `/api/workspaces/:workspace_id` | Obtener los datos de un workspace si el usuario es miembro. | Globales + AUTH + WS(`[]`) |
| PUT | `/api/workspaces/:workspace_id` | Actualizar nombre y/o descripción del workspace. | Globales + AUTH + WS(`owner`, `admin`) |
| DELETE | `/api/workspaces/:workspace_id` | Eliminar el workspace y todas sus membresías. | Globales + AUTH + WS(`owner`) |
| GET | `/api/workspaces/:workspace_id/members` | Listar las membresías del workspace con datos de usuario poblados. | Globales + AUTH + WS(`owner`, `admin`, `user`) |
| DELETE | `/api/workspaces/:workspace_id/members/:member_id` | Eliminar una membresía del workspace. | Globales + AUTH + WS(`owner`, `admin`) |
| POST | `/api/workspaces/:workspace_id/members/invite` | Invitar por email a un usuario registrado, creando una membresía inactiva y enviando un link de aceptación. | Globales + AUTH + WS(`owner`, `admin`) |
| GET | `/api/workspaces/:workspace_id/members/accept-invite/:invitation_token` | Validar el token de invitación y marcar la membresía como aceptada (`activo: true`). | Globales + AUTH + WS(`owner`, `admin`, `user`) |

\* En `GET /api/workspaces` no hay `:workspace_id`, por lo que `workspaceMiddleware` no aplica ninguna validación: solo se exige estar autenticado.

Detalle de entradas y comportamiento:

- **POST /api/workspaces:** body `{ name, description }`. Crea el workspace y una membresía con rol `owner`. Responde `201` con `workspace_created` y `owner_membership`. No valida tipos ni longitud en el controlador; Mongoose aplica `nombre` máximo 30 y `description` máximo 200.
- **GET /api/workspaces:** no recibe body. Devuelve un resumen por membresía con `member_id`, `member_role`, `workspace_id`, `workspace_name` y `workspace_fecha_creacion`.
- **GET /api/workspaces/:workspace_id:** devuelve `workspace_selected`. Cualquier rol miembro puede consultarlo.
- **PUT /api/workspaces/:workspace_id:** body opcional `{ name, description }`; solo `owner` o `admin`.
- **DELETE /api/workspaces/:workspace_id:** solo `owner`; elimina el workspace y todas sus membresías.
- **GET .../members:** cualquier rol miembro; devuelve las membresías con `fk_id_usuario` poblado (`nombre`, `email`).
- **DELETE .../members/:member_id:** `member_id` es el id de la **membresía**, no el id del usuario. Solo `owner` o `admin`; valida el ObjectId (`400`).
- **POST .../members/invite:** body `{ email, role }`. `role` es opcional y solo admite `admin` o `user` (por defecto `user`). El usuario debe existir y no tener ya membresía. Crea la membresía con `activo: false` y envía un email con un JWT de invitación de 7 días.
- **GET .../accept-invite/:invitation_token:** valida firma y expiración del token, que corresponda al workspace de la URL, que la membresía exista y que no haya sido aceptada. Marca `activo: true`. **Requiere autenticación**, aunque el comentario original del código lo describa como “unauthentified”: el link del email por sí solo no autentica al usuario.

---

### 4.5 Canales (`/api/workspaces/:workspace_id/channels`)

Estas rutas se montan desde `workspace.router.js` con un router hijo que usa `mergeParams: true` para leer `:workspace_id`.

| Método | Ruta | Finalidad | Middlewares |
| --- | --- | --- | --- |
| GET | `/api/workspaces/:workspace_id/channels` | Listar los canales del workspace. | Globales + AUTH + WS(`owner`, `admin`, `user`) |
| POST | `/api/workspaces/:workspace_id/channels` | Crear un canal dentro del workspace. | Globales + AUTH + WS(`owner`, `admin`, `user`) |
| PUT | `/api/workspaces/:workspace_id/channels/:channel_id` | Actualizar nombre y/o descripción de un canal. | Globales + AUTH + WS(`owner`, `admin`, `user`) |
| DELETE | `/api/workspaces/:workspace_id/channels/:channel_id` | Eliminar un canal del workspace. | Globales + AUTH + WS(`owner`, `admin`) |

Detalle de entradas y comportamiento:

- **GET:** devuelve los canales ordenados por fecha de creación.
- **POST:** body `{ name, description }`. `name` es obligatorio; se normaliza a minúsculas, los espacios se convierten en guiones y se descartan caracteres especiales. Máximo 80 caracteres. `description` es opcional, máximo 1000 caracteres. No se permite repetir nombre dentro del mismo workspace (`409`).
- **PUT:** actualización parcial; los campos omitidos conservan su valor. Valida que el canal exista y pertenezca al workspace de la URL (`404` si no).
- **DELETE:** valida que el canal exista y pertenezca al workspace; solo `owner` o `admin`.

---

### 4.6 Mensajes directos (`/api/workspaces/:workspace_id/direct-messages`)

Todas las rutas exigen autenticación y membresía en el workspace (cualquier rol).

| Método | Ruta | Finalidad | Middlewares |
| --- | --- | --- | --- |
| GET | `/api/workspaces/:workspace_id/direct-messages` | Obtener el resumen de conversaciones del usuario autenticado en el workspace. | Globales + AUTH + WS(`owner`, `admin`, `user`) |
| GET | `/api/workspaces/:workspace_id/direct-messages/:receiver_id` | Obtener los mensajes entre el usuario autenticado y un destinatario. | Globales + AUTH + WS(`owner`, `admin`, `user`) |
| POST | `/api/workspaces/:workspace_id/direct-messages/:receiver_id` | Enviar un mensaje directo al destinatario. | Globales + AUTH + WS(`owner`, `admin`, `user`) |

Detalle de entradas y comportamiento:

- **GET resumen:** devuelve una entrada por cada interlocutor con `id`, `name`, `email`, `last_message`, `last_message_at` y `total_messages`.
- **GET conversación:** `receiver_id` debe ser un ObjectId válido y ser miembro del workspace (`404` si no). No se permite consultar la conversación con uno mismo (`400`).
- **POST:** body `{ content }`, obligatorio y de máximo 2000 caracteres. El destinatario debe ser miembro del workspace y distinto del emisor. Responde `201` con `message_created`.

---

## 5. Resumen de permisos por rol

| Acción | `owner` | `admin` | `user` |
| --- | :---: | :---: | :---: |
| Ver workspace y listar miembros | Sí | Sí | Sí |
| Listar canales | Sí | Sí | Sí |
| Crear/editar canales | Sí | Sí | Sí |
| Eliminar canales | Sí | Sí | No |
| Editar workspace | Sí | Sí | No |
| Eliminar workspace | Sí | No | No |
| Invitar/eliminar miembros | Sí | Sí | No |
| Usar mensajes directos | Sí | Sí | Sí |

---

## 6. Observaciones sobre la implementación

- `loggerMiddleware` está desarrollado pero **no registrado** en `main.js`; actualmente no registra ninguna consulta.
- `src/controllers/workspace.controller.js` contiene una versión alternativa basada en `services`, pero el archivo `services/workspace.services.js` no existe y ese controlador no está montado en las rutas activas. Las rutas de workspace funcionan con lógica inline y repositorios.
- `workspaceMiddleware` no comprueba `activo` en la membresía. Esto permite que un invitado con membresía inactiva pase las validaciones de pertenencia (necesario para poder aceptar la invitación).
- El endpoint de aceptar invitación exige `authMiddleware`, por lo que el usuario debe iniciar sesión antes de abrir/consumir el link del email.
- El endpoint `GET /api/workspaces` invoca `workspaceMiddleware(['user', 'admin', 'owner'])`, pero al no existir `:workspace_id` el middleware no aplica restricciones.
- `GET /api/users` y `GET /api/users/:user_id` son públicos en la implementación actual. Si el proyecto evoluciona, conviene protegerlos o limitar los datos expuestos.
- No hay endpoints para mensajes de canal; solo existe el modelo `ChannelMessage`.
