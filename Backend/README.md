# Backend — Clon simplificado de Slack (UTN)

API REST del proyecto, construida con Node.js, Express, MongoDB/Mongoose y JWT. Esta documentación describe el alcance funcional del backend, la arquitectura general, los middlewares que intervienen en cada endpoint y el listado completo de rutas implementadas.

> Documentación interactiva: con el servidor levantado, Swagger UI está disponible en `GET /api/docs` y la especificación OpenAPI en `GET /api/docs.json`.

## Contenido

1. [Inicio rápido](#inicio-rápido)
2. [Alcance del proyecto](#1-alcance-del-proyecto)
3. [Stack y arquitectura](#2-stack-y-arquitectura)
4. [Middlewares](#3-middlewares)
5. [Resumen de rutas y endpoints](#4-resumen-de-rutas-y-endpoints)
6. [Detalle de endpoints](#5-detalle-de-endpoints)
7. [Observaciones de implementación](#6-observaciones-de-implementación)

---

## Inicio rápido

### Requisitos

- Node.js 18 o superior.
- Una base de datos MongoDB accesible.
- Una cuenta de Gmail con contraseña de aplicación para el envío de correos.

### Instalación

```bash
npm install
```

### Variables de entorno

Crear un archivo `.env` en la raíz de `Backend/` con, al menos, las siguientes variables:

```env
PORT=3000

MONGO_DB_URI=mongodb+srv://usuario:password@cluster.mongodb.net
MONGO_DB_NAME=nombre_de_la_base

JWT_SECRET_KEY=una_clave_secreta_larga

GMAIL_USER=correo@gmail.com
GMAIL_PASSWORD=password_de_aplicacion

URL_BACKEND=http://localhost:3000
URL_FRONTEND=http://localhost:5173
```

> `URL_FRONTEND` es opcional: si está definida, los enlaces de verificación de email apuntan al frontend; si no, apuntan directamente al endpoint del backend.
>
> Las variables `MYSQL_*` existen en `src/config/environment.config.js`, pero pertenecen a una configuración legada que la API actual no utiliza.

### Ejecución

```bash
npm run dev   # desarrollo, con --watch
npm start     # producción
```

Con el servidor levantado:

- API: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`
- Especificación OpenAPI: `http://localhost:3000/api/docs.json`

---

## 1. Alcance del proyecto

El backend implementa una API REST para un clon simplificado de Slack. El alcance actual incluye:

- **Autenticación de usuarios**
  - Registro con validación de datos y hash de contraseña con bcrypt.
  - Verificación de email mediante token JWT enviado por correo (vence en 7 días).
  - Reenvío del correo de verificación.
  - Login con emisión de un JWT de sesión (`auth_token`).
  - Consulta de los datos del usuario autenticado.

- **Usuarios**
  - Listado público de usuarios.
  - Consulta pública de un usuario por id.

- **Espacios de trabajo (workspaces)**
  - Creación de un workspace y de la membresía `owner` del creador.
  - Listado de los workspaces a los que pertenece el usuario autenticado.
  - Consulta, actualización y eliminación de un workspace.
  - Listado de miembros de un workspace.
  - Eliminación de una membresía.
  - Invitación de usuarios por email, con token JWT y vencimiento de 7 días.
  - Aceptación de la invitación.

- **Roles y permisos**
  - Roles de membresía: `owner`, `admin`, `user`.
  - Validación de pertenencia al workspace y del rol requerido por endpoint.

- **Canales**
  - Listado, creación, actualización y eliminación de canales dentro de un workspace.
  - Normalización del nombre del canal y control de duplicados.

- **Mensajes directos**
  - Resumen de conversaciones del usuario en un workspace.
  - Consulta de la conversación con otro miembro.
  - Envío de mensajes directos.

- **Transversales**
  - Documentación Swagger/OpenAPI.
  - Manejo centralizado de errores.
  - Conexión a MongoDB validada en cada request.
  - Envío de correos con Nodemailer (Gmail).
  - CORS habilitado.

### Fuera del alcance / no implementado

- Mensajes dentro de canales: existe el modelo `ChannelMessage`, pero **no hay endpoints** para crear, listar, editar o borrar mensajes de canal.
- Edición o eliminación de mensajes directos.
- Búsqueda de mensajes por texto, fecha o autor.
- Tiempo real (WebSockets/Socket.io), notificaciones push, archivos adjuntos, reacciones, hilos, etc.
- Recuperación/restablecimiento de contraseña (`forgot-password` / `reset-password`).
- Panel de administración de usuarios (desactivar, eliminar, cambiar roles globales).
- Persistencia en MySQL: existe `src/config/mysql.config.js`, pero la API funciona con MongoDB/Mongoose. La configuración de MySQL es legado y no se usa en las rutas actuales.
- Logger de requests: el middleware está implementado en `src/middlewares/logger.middleware.js`, pero **no está montado** en `src/main.js`; por lo tanto, hoy no registra ninguna consulta. Además, depende de archivos (`requestLog.model.js` y `logger-crypto.util.js`) que no forman parte del árbol actual de `src/`.

---

## 2. Stack y arquitectura

- **Runtime:** Node.js con ES Modules (`"type": "module"`).
- **Framework HTTP:** Express 5.
- **Base de datos:** MongoDB + Mongoose.
- **Autenticación:** JWT (`jsonwebtoken`).
- **Hash de contraseñas:** bcrypt.
- **Correo:** Nodemailer (Gmail).
- **Documentación:** `swagger-ui-express` + especificación OpenAPI 3.0.
- **Despliegue:** configuración de Vercel (`vercel.json`).

Flujo general de una request:

```text
Request
  -> cors()
  -> express.json()
  -> (solo /api/docs y /api/docs.json: Swagger UI / spec)
  -> middleware de conexión a MongoDB (todo lo que sigue)
  -> router correspondiente
       -> authMiddleware (si aplica)
       -> workspaceMiddleware (si aplica)
       -> handler de la ruta (controller o función inline)
  -> errorHandlerMiddleware (si se lanzó un error)
Response
```

Capas del proyecto:

- `src/main.js`: configuración de Express, middlewares globales y montaje de routers.
- `src/routes/`: definición de rutas y cadenas de middlewares.
- `src/controllers/`: capa HTTP (en varios endpoints la lógica está escrita directamente en el router).
- `src/repositories/`: acceso a datos.
- `src/models/`: esquemas de Mongoose.
- `src/middlewares/`: autenticación, validación de workspace, errores y logger.
- `src/utils/`: utilidades (bcrypt, errores, emails).
- `src/config/`: variables de entorno, MongoDB, MySQL y mailer.
- `src/docs/openapi.config.js`: especificación OpenAPI.

### Formato de respuesta

Las respuestas exitosas usan un sobre JSON:

```json
{
  "ok": true,
  "status": 200,
  "message": "Descripción del resultado",
  "data": {}
}
```

Los errores controlados (`ServerError`) responden con el HTTP status real y el mismo valor en el campo `status`:

```json
{
  "ok": false,
  "status": 403,
  "message": "No tienes permisos suficientes para hacer esta operacion"
}
```

Códigos transversales usados:

| Código | Significado |
| --- | --- |
| `400` | Datos faltantes/malformados, header de auth ausente/malformado, ObjectId inválido o token inválido. |
| `401` | JWT de sesión inválido, malformado o expirado. |
| `403` | Sin membresía, rol insuficiente o email no verificado. |
| `404` | Recurso no encontrado. |
| `409` | Conflicto de nombre de canal. |
| `500` | Error inesperado del servidor. |
| `503` | No se pudo conectar a MongoDB. |

---

## 3. Middlewares

### 3.1 Middlewares globales

Se aplican a todas las rutas, salvo las excepciones indicadas:

| Middleware | Dónde se monta | Qué hace |
| --- | --- | --- |
| `cors()` | `main.js` | Habilita CORS para todos los orígenes. |
| `express.json()` | `main.js` | Parsea bodies JSON. |
| Swagger UI / spec | `main.js`, antes de MongoDB | `GET /api/docs` y `GET /api/docs.json` quedan disponibles aunque MongoDB esté caído. |
| Conexión a MongoDB | `main.js`, después de Swagger | Ejecuta `connectMongoDB()` en cada request; si falla responde `503`. No alcanza a `/api/docs` ni `/api/docs.json`. |
| `errorHandlerMiddleware` | `main.js`, al final | Centraliza errores controlados y no controlados. Alcanza a todas las rutas que lleguen al pipeline de Express. |

### 3.2 `authMiddleware`

Archivo: `src/middlewares/auth.middleware.js`.

Responsabilidades:

1. Leer el header `Authorization: Bearer <auth_token>`.
2. Validar que el header exista y tenga el formato correcto.
3. Verificar la firma y expiración del JWT con `JWT_SECRET_KEY`.
4. Inyectar `request.user = { id, name, email }` para los siguientes middlewares/controladores.

Errores que produce:

- `400 Auth header is requered`: no se envió el header.
- `400 Auth header is malformed`: el header no contiene un token después de `Bearer`.
- `401 Auth token is invalid!`: token inválido, malformado o expirado.

### 3.3 `workspaceMiddleware(valid_roles)`

Archivo: `src/middlewares/workspace.middleware.js`.

Responsabilidades:

1. Leer `workspace_id` de los parámetros de ruta.
2. Si **no hay** `workspace_id`, deja pasar (`next()`). Esto permite usarlo en rutas como `GET /api/workspaces`, que solo necesitan autenticación.
3. Validar que `workspace_id` sea un ObjectId válido (`400 Workspace id invalido`).
4. Verificar que el workspace exista (`404 Workspace no encontrado`).
5. Verificar que el usuario autenticado tenga una membresía en ese workspace (`403 No eres miembro de este espacio de trabajo`).
6. Si `valid_roles` no está vacío, verificar que el rol de la membresía esté incluido (`403 No tienes permisos suficientes para hacer esta operacion`).
7. Inyectar `request.workspace` con el documento del workspace.

> Importante: el middleware **no valida** el campo `activo` de la membresía. Una membresía creada por invitación (`activo: false`) ya permite pasar las validaciones de pertenencia y rol.

### 3.4 Middleware de errores

Archivo: `src/middlewares/error.middleware.js`.

- Si el error tiene `status` (por ejemplo, un `ServerError`), responde con ese HTTP status y el mensaje original.
- Si no lo tiene, registra en consola y responde `500 Internal server error`.

### 3.5 Logger (implementado, no activo)

Archivo: `src/middlewares/logger.middleware.js`.

Está diseñado para registrar IP, user-agent, URL, endpoint, método, status, tiempo de ejecución y `user_id`; además cifra bodies de `POST`/`PUT`/`DELETE` y excluye todo `/api/auth`. Sin embargo:

- No está importado ni montado en `src/main.js`.
- Depende de archivos que no están presentes en `src/`.

Por lo tanto, **ningún endpoint pasa actualmente por este middleware**.

---

## 4. Resumen de rutas y endpoints

Prefijos montados en `src/main.js`:

- `/api/auth` → `auth.router.js`
- `/api/users` → `user.router.js`
- `/api/workspaces` → `workspace.router.js`

Routers anidados montados en `workspace.router.js`:

- `/api/workspaces/:workspace_id/channels` → `channels.router.js`
- `/api/workspaces/:workspace_id/direct-messages` → `directMessages.router.js`

### Tabla general

| # | Método | Ruta completa | Finalidad | Middlewares propios | Rol requerido |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | `/api/docs` | Swagger UI interactivo | — (solo globales) | Público |
| 2 | GET | `/api/docs.json` | Especificación OpenAPI en JSON | — (solo globales) | Público |
| 3 | POST | `/api/auth/register` | Registrar usuario y enviar verificación | — | Público |
| 4 | POST | `/api/auth/login` | Iniciar sesión y obtener JWT | — | Público |
| 5 | GET | `/api/auth/verify-email/:verify_email_token` | Verificar email | — | Público |
| 6 | POST | `/api/auth/resend-verification` | Reenviar email de verificación | — | Público |
| 7 | GET | `/api/auth/me` | Datos del usuario autenticado | `authMiddleware` | Autenticado |
| 8 | GET | `/api/users` | Listar todos los usuarios | — | Público |
| 9 | GET | `/api/users/:user_id` | Obtener usuario por id | — | Público |
| 10 | POST | `/api/workspaces` | Crear workspace + membresía owner | `authMiddleware` | Autenticado |
| 11 | GET | `/api/workspaces` | Listar workspaces del usuario | `authMiddleware`, `workspaceMiddleware([...])` (pasa sin `workspace_id`) | Autenticado |
| 12 | GET | `/api/workspaces/:workspace_id` | Obtener un workspace | `authMiddleware`, `workspaceMiddleware([])` | Cualquier miembro |
| 13 | PUT | `/api/workspaces/:workspace_id` | Actualizar workspace | `authMiddleware`, `workspaceMiddleware(['owner','admin'])` | `owner`, `admin` |
| 14 | DELETE | `/api/workspaces/:workspace_id` | Eliminar workspace y sus membresías | `authMiddleware`, `workspaceMiddleware(['owner'])` | `owner` |
| 15 | GET | `/api/workspaces/:workspace_id/members` | Listar miembros | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 16 | DELETE | `/api/workspaces/:workspace_id/members/:member_id` | Eliminar una membresía | `authMiddleware`, `workspaceMiddleware(['owner','admin'])` | `owner`, `admin` |
| 17 | POST | `/api/workspaces/:workspace_id/members/invite` | Invitar usuario por email | `authMiddleware`, `workspaceMiddleware(['owner','admin'])` | `owner`, `admin` |
| 18 | GET | `/api/workspaces/:workspace_id/members/accept-invite/:invitation_token` | Aceptar invitación | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 19 | GET | `/api/workspaces/:workspace_id/channels` | Listar canales | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 20 | POST | `/api/workspaces/:workspace_id/channels` | Crear canal | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 21 | PUT | `/api/workspaces/:workspace_id/channels/:channel_id` | Actualizar canal | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 22 | DELETE | `/api/workspaces/:workspace_id/channels/:channel_id` | Eliminar canal | `authMiddleware`, `workspaceMiddleware(['owner','admin'])` | `owner`, `admin` |
| 23 | GET | `/api/workspaces/:workspace_id/direct-messages` | Resumen de conversaciones | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 24 | GET | `/api/workspaces/:workspace_id/direct-messages/:receiver_id` | Conversación con un miembro | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |
| 25 | POST | `/api/workspaces/:workspace_id/direct-messages/:receiver_id` | Enviar mensaje directo | `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])` | Cualquier miembro |

> Todos los endpoints bajo `/api` (excepto `/api/docs` y `/api/docs.json`) pasan además por `cors()`, `express.json()`, el middleware de conexión a MongoDB y, ante error, por `errorHandlerMiddleware`.

---

## 5. Detalle de endpoints

### 5.1 Documentación

#### GET `/api/docs`

- **Finalidad:** sirve la interfaz interactiva de Swagger UI para explorar y probar la API.
- **Middlewares:** `cors()`, `express.json()`. No pasa por el middleware de MongoDB ni por autenticación.
- **Entrada:** ninguna.
- **Notas:** también sirve los assets estáticos de Swagger bajo subrutas de `/api/docs`.

#### GET `/api/docs.json`

- **Finalidad:** devuelve la especificación OpenAPI 3.0 en JSON, útil para Postman o generación de clientes.
- **Middlewares:** `cors()`, `express.json()`. No pasa por MongoDB ni autenticación.
- **Entrada:** ninguna.

---

### 5.2 Autenticación (`/api/auth`)

#### POST `/api/auth/register`

- **Finalidad:** registra un usuario, hashea la contraseña con bcrypt y envía un correo con un enlace de verificación.
- **Middlewares:** globales (sin `authMiddleware`).
- **Body:** `username`, `email`, `password` (obligatorios).
- **Validaciones:** presencia de los tres campos, formato de email y email no registrado previamente.
- **Respuestas principales:** `201` registro exitoso; `400` datos faltantes/email inválido/email ya usado; `500` error inesperado; `503` MongoDB no disponible.

#### POST `/api/auth/login`

- **Finalidad:** valida credenciales y devuelve un JWT de sesión (`auth_token`) para usar en `Authorization: Bearer <token>`.
- **Middlewares:** globales (sin `authMiddleware`).
- **Body:** `email`, `password` (obligatorios y de tipo string).
- **Validaciones:** formato de email, existencia del usuario, contraseña correcta y email verificado.
- **Respuestas principales:** `200` con `data.auth_token`; `400` datos inválidos; `401 Invalid email or password`; `403 Email no verificado`; `500`; `503`.

#### GET `/api/auth/verify-email/:verify_email_token`

- **Finalidad:** marca `email_verificado: true` para el usuario asociado al token recibido por correo.
- **Middlewares:** globales (sin `authMiddleware`).
- **Path param:** `verify_email_token` (JWT con expiración de 7 días).
- **Respuestas principales:** `200` verificación exitosa; `400 Ya estas verificado`; `403` usuario desactivado; `404` usuario no encontrado; `500` si el token es inválido, expiró o hay un error no controlado; `503`.

#### POST `/api/auth/resend-verification`

- **Finalidad:** genera un nuevo token de verificación y reenvía el correo a la casilla indicada.
- **Middlewares:** globales (sin `authMiddleware`).
- **Body:** `email` (obligatorio).
- **Respuestas principales:** `200` correo reenviado; `400` email faltante/inválido o ya verificado; `403` usuario desactivado; `404` usuario no encontrado; `500`; `503`.

#### GET `/api/auth/me`

- **Finalidad:** devuelve los datos del usuario autenticado leídos del JWT.
- **Middlewares:** `authMiddleware`.
- **Entrada:** header `Authorization: Bearer <auth_token>`.
- **Respuesta:** `200` con `data.user = { id, name, email }`; `400`/`401` por header o token inválido; `500`; `503`.

---

### 5.3 Usuarios (`/api/users`)

> Estos endpoints son públicos: no requieren autenticación. En todas las respuestas se excluye el hash de la contraseña.

#### GET `/api/users`

- **Finalidad:** devuelve la lista de todos los usuarios registrados.
- **Middlewares:** globales (sin autenticación).
- **Entrada:** ninguna.
- **Respuesta:** `200` con `data.users`; `500`; `503`.

#### GET `/api/users/:user_id`

- **Finalidad:** devuelve los datos de un usuario puntual.
- **Middlewares:** globales (sin autenticación).
- **Path param:** `user_id` (ObjectId de MongoDB).
- **Respuestas principales:** `200` con `data.user`; `400 Invalid user id` si el ObjectId es inválido; `404 User not found`; `503`.

---

### 5.4 Espacios de trabajo (`/api/workspaces`)

#### POST `/api/workspaces`

- **Finalidad:** crea un workspace y la membresía `owner` del usuario autenticado.
- **Middlewares:** `authMiddleware`.
- **Body:** `name` (se guarda como `nombre`) y `description`.
- **Validaciones:** el código de la ruta no valida presencia ni tipos; las restricciones efectivas las aplica el modelo (`nombre` obligatorio, máx. 30; `description` máx. 200). Si Mongoose falla, el error se traduce en `500`.
- **Respuesta:** `201` con `data.workspace_created` y `data.owner_membership`.
- **Notas:** la membresía `owner` se crea con `activo: false` por el valor por defecto del modelo `Miembro`. El `workspaceMiddleware` no valida ese campo, por lo que el creador igualmente puede operar.

#### GET `/api/workspaces`

- **Finalidad:** lista los workspaces a los que pertenece el usuario autenticado, con el rol de su membresía en cada uno.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`. Como la ruta no tiene `workspace_id`, el middleware de workspace deja pasar y en la práctica solo se exige autenticación.
- **Respuesta:** `200` con `data.workspaces`, donde cada elemento tiene `member_id`, `member_role`, `workspace_id`, `workspace_name` y `workspace_fecha_creacion`. Se descartan membresías huérfanas cuyo workspace ya no exista.

#### GET `/api/workspaces/:workspace_id`

- **Finalidad:** devuelve los datos de un workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware([])` (cualquier rol).
- **Path param:** `workspace_id`.
- **Respuestas principales:** `200` con `data.workspace_selected`; `400` id inválido; `401`; `403` sin membresía; `404` workspace no encontrado; `500`; `503`.

#### PUT `/api/workspaces/:workspace_id`

- **Finalidad:** actualiza el nombre y/o la descripción del workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin'])`.
- **Path param:** `workspace_id`.
- **Body:** `name` y/o `description`. El código mapea `name` al campo `nombre` del modelo.
- **Respuestas principales:** `200` con `data.workspace_updated`; `400` id inválido; `401`; `403` sin membresía o rol insuficiente; `404`; `500` (por ejemplo, validación de longitud de Mongoose); `503`.

#### DELETE `/api/workspaces/:workspace_id`

- **Finalidad:** elimina el workspace y todas sus membresías.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner'])`.
- **Path param:** `workspace_id`.
- **Respuestas principales:** `200` con `data.workspace_deleted`; `400` id inválido; `401`; `403` sin membresía o rol distinto de `owner`; `404`; `500`; `503`.

#### GET `/api/workspaces/:workspace_id/members`

- **Finalidad:** lista las membresías del workspace con los datos del usuario poblados (`nombre`, `email`).
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Path param:** `workspace_id`.
- **Respuesta:** `200` con `data.members`; `400`; `401`; `403`; `404`; `500`; `503`.

#### DELETE `/api/workspaces/:workspace_id/members/:member_id`

- **Finalidad:** elimina una membresía del workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin'])`.
- **Path params:** `workspace_id` y `member_id` (id de la **membresía**, no del usuario).
- **Validaciones:** formato del `member_id` (`400 Member id invalido`).
- **Respuesta:** `200` con `data.member_deleted`.
- **Nota de implementación:** se elimina la membresía por `member_id` sin verificar que pertenezca al `workspace_id` de la URL. Quien tenga rol `owner`/`admin` en un workspace podría eliminar una membresía de otro workspace si conoce su id.

#### POST `/api/workspaces/:workspace_id/members/invite`

- **Finalidad:** invita a un usuario registrado al workspace, crea una membresía inactiva y envía un correo con un enlace de aceptación.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin'])`.
- **Path param:** `workspace_id`.
- **Body:** `email` (obligatorio) y `role` opcional (`admin` o `user`; por defecto `user`; no se permite invitar como `owner`).
- **Validaciones:** el usuario invitado debe existir, no debe tener ya una membresía en el workspace y el rol debe ser válido.
- **Respuesta:** `200` con `data.member_invited`.
- **Token:** JWT con `member_id` y `workspace_id`, expiración de 7 días. El enlace apunta a `GET /api/workspaces/:workspace_id/members/accept-invite/:invitation_token`.

#### GET `/api/workspaces/:workspace_id/members/accept-invite/:invitation_token`

- **Finalidad:** acepta la invitación marcando la membresía como `activo: true`.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Path params:** `workspace_id` e `invitation_token`.
- **Validaciones:** firma y expiración del token, coincidencia con el workspace de la URL y que la invitación no haya sido aceptada previamente.
- **Respuestas principales:** `200` con `data.member_accepted`; `400` invitación inválida/expirada o ya aceptada; `401`; `403` sin membresía; `404` workspace no encontrado; `500`; `503`.
- **Nota de implementación:** aunque el comentario del router indica que la ruta sería “unauthentified”, en el código real requiere JWT de sesión y pertenecer al workspace. Como la membresía invitada se crea inactiva pero existe, el middleware la acepta.

---

### 5.5 Canales (`/api/workspaces/:workspace_id/channels`)

> El router de canales aplica `authMiddleware` a todas sus rutas y luego `workspaceMiddleware` con los roles correspondientes.

#### GET `/api/workspaces/:workspace_id/channels`

- **Finalidad:** lista los canales del workspace, ordenados por fecha de creación.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Respuesta:** `200` con `data.channels`; `400`; `401`; `403`; `404`; `500`; `503`.

#### POST `/api/workspaces/:workspace_id/channels`

- **Finalidad:** crea un canal dentro del workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Body:** `name` (obligatorio) y `description` (opcional).
- **Reglas:** el nombre se normaliza a minúsculas, los espacios se convierten en guiones y se descartan caracteres especiales; máx. 80 caracteres. La descripción admite hasta 1000 caracteres. No se permiten nombres repetidos dentro del mismo workspace (comparación sin distinguir mayúsculas).
- **Respuestas principales:** `201` con `data.channel_created`; `400` nombre inválido/descripción inválida; `401`; `403`; `404`; `409` nombre duplicado; `500`; `503`.

#### PUT `/api/workspaces/:workspace_id/channels/:channel_id`

- **Finalidad:** actualiza parcialmente el nombre y/o la descripción de un canal.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Path param:** `channel_id`.
- **Body:** `name` y/o `description`. Los campos no enviados conservan su valor actual.
- **Validaciones:** ObjectId de canal, pertenencia del canal al workspace y disponibilidad del nombre.
- **Respuestas principales:** `200` con `data.channel_updated`; `400`; `401`; `403`; `404`; `409`; `500`; `503`.

#### DELETE `/api/workspaces/:workspace_id/channels/:channel_id`

- **Finalidad:** elimina un canal del workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin'])`.
- **Path param:** `channel_id`.
- **Validaciones:** ObjectId de canal y pertenencia al workspace.
- **Respuestas principales:** `200` con `data.channel_deleted`; `400`; `401`; `403` (se requiere `owner`/`admin`); `404`; `500`; `503`.

---

### 5.6 Mensajes directos (`/api/workspaces/:workspace_id/direct-messages`)

> El router aplica `authMiddleware` y `workspaceMiddleware(['owner','admin','user'])` a todas sus rutas.

#### GET `/api/workspaces/:workspace_id/direct-messages`

- **Finalidad:** devuelve un resumen de las conversaciones del usuario autenticado en el workspace: interlocutor, último mensaje, fecha del último mensaje y cantidad total de mensajes.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Respuesta:** `200` con `data.conversations`; `400`; `401`; `403`; `404`; `500`; `503`.

#### GET `/api/workspaces/:workspace_id/direct-messages/:receiver_id`

- **Finalidad:** devuelve todos los mensajes intercambiados entre el usuario autenticado y `receiver_id` dentro del workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Path param:** `receiver_id` (ObjectId del usuario destinatario).
- **Validaciones:** ObjectId válido, destinatario distinto del emisor y destinatario miembro del workspace.
- **Respuestas principales:** `200` con `data.messages`; `400` id inválido o autoenvío; `401`; `403`; `404` workspace o destinatario no encontrado; `500`; `503`.

#### POST `/api/workspaces/:workspace_id/direct-messages/:receiver_id`

- **Finalidad:** envía y persiste un mensaje directo al destinatario dentro del workspace.
- **Middlewares:** `authMiddleware`, `workspaceMiddleware(['owner','admin','user'])`.
- **Path param:** `receiver_id`.
- **Body:** `content` (obligatorio, no vacío, máx. 2000 caracteres).
- **Validaciones:** las mismas del endpoint anterior más la validación del contenido.
- **Respuestas principales:** `201` con `data.message_created`; `400` contenido inválido/id inválido/autoenvío; `401`; `403`; `404`; `500`; `503`.

---

## 6. Observaciones de implementación

Estas notas reflejan el estado real del código y pueden ser útiles para futuras iteraciones:

1. **Logger no montado:** `logger.middleware.js` no se usa en `main.js` y sus dependencias no están en `src/`. Ningún endpoint lo ejecuta.
2. **`workspace.controller.js` no está conectado:** importa `../services/workspace.services.js`, que no existe, y las rutas de workspace implementan la lógica directamente con repositorios. Es código muerto en el estado actual.
3. **`GET /api/workspaces` y `workspaceMiddleware`:** la ruta declara roles, pero al no tener `workspace_id` el middleware no valida membresía; solo se exige autenticación.
4. **Invitaciones y `activo`:** `workspaceMiddleware` no comprueba el campo `activo` de la membresía. La membresía del `owner` creador y las membresías invitadas nacen con `activo: false`, pero igualmente permiten operar.
5. **Aceptar invitación:** el comentario del router dice “unauthentified”, pero la implementación exige `authMiddleware` y membresía en el workspace.
6. **Borrado de membresías:** `DELETE .../members/:member_id` no valida que la membresía pertenezca al workspace de la URL.
7. **`GET .../members`:** la especificación OpenAPI lo marca como “contrato previsto, hoy no se ejecuta”, pero la ruta sí está montada y es alcanzable.
8. **Mensajes de canal:** existe `ChannelMessage` en modelos, pero no hay rutas asociadas.
9. **MySQL:** `mysql.config.js` y `user.repository.js` conservan código SQL comentado; la API usa MongoDB.
10. **Endpoints públicos:** `GET /api/users` y `GET /api/users/:user_id` no requieren autenticación y exponen datos de todos los usuarios (sin contraseña). Conviene revisarlo si el sistema se expone públicamente.
