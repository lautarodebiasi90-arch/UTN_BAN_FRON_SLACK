import express from 'express'
import mongoose from 'mongoose'
import workspace_repository from '../repositories/workspace.repository.js'
import member_repository from '../repositories/member.repository.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import channel_router from './channels.router.js'
import direct_message_router from './directMessages.router.js'
import ServerError from '../utils/error.util.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'

const workspace_router = express.Router()


/* 
Route /api/workspaces
    POST / => Crear espacio de trabajo y membresia de creador
    GET / => Obtener lista de espacios de trabajo asociados a un usuario (Buscamos las membresias asociadas a un cierto usuario)
    GET /:workspace_id => Obtener los datos de un cierto espacio de trabajo
*/


workspace_router.post(
    '/',
    authMiddleware,
    async (request, response) => {
        //Quien carancho quiere hacer esta operacion ?????
        console.log('[CREATE WORKSPACE]', request.user)
        const {name, description} = request.body



        const workspace_created = await workspace_repository.createWorkspace(name, description)
        const owner_membership = await member_repository.create(
            request.user.id,
            workspace_created._id,
            'owner'
        )

        return response.status(201).send(
            {
                ok: true, 
                status: 201,
                message: "Por ahora todo bien",
                data: {
                    workspace_created,
                    owner_membership
                }
            }
        )
    }
)

workspace_router.get(
    '/:workspace_id', 
    authMiddleware,
    workspaceMiddleware([]),
    async (request, response) => {
        

        return response.status(200).send({
            ok: true,
            message: "Workspace obtenido correctamente",
            status: 200,
            data: {
                workspace_selected: request.workspace
            }
        })
    }
)


/*
(owner) DELETE /api/workspace/:workspace_id => Elimina espacio de trabajo (HECHO)
*/
workspace_router.delete(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware(['owner']),
    async (request, response) => {
        await  workspace_repository.deleteById(request.workspace._id)
        await member_repository.deleteAllMembershipsByWorkspaceId(request.workspace._id)
        return response.status(200).send({
            ok: true,
            message: "Workspace eliminado correctamente",
            status: 200,
            data: {
                workspace_deleted: request.workspace
            }
        })
    }
)



/*
(owner, admin) PUT /api/workspace/:workspace_id => Actualizar nombre/descripcion del espacio de trabajo
*/
workspace_router.put(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    async (request, response) => {
        const { workspace_id } = request.params
        const { name, description } = request.body

        /*
        BUG corregido: antes se enviaba { descripcion } (en espanol) pero el campo del modelo
        es "description", por lo que la descripcion nunca se actualizaba
        */
        const workspace_updated = await workspace_repository.updateById(workspace_id, { nombre: name, description: description })
        return response.status(200).send({
            ok: true,
            message: "Workspace actualizado correctamente",
            status: 200,
            data: {
                workspace_updated
            }
        })
    }
)


/* 
Crear los endpoints 

Tarea:
- (todos) get /api/workspace/:workspace_id/members
- (owner, admin) DELETE /api/workspace/:workspace_id/members/:member_id
- (owner, admin) POST /api/workspace/:workspace_id/members/invite
    body: email (el email del usuario a invitar)
    - Revisar que el rol con el que se crea sea 'admin' o 'user'
    - Revisar que el usuario a invitar exista
    - Revisar que no este ya agregado al workspace (que tenga una membresia)
    - Crear la membresia con una propiedad 'invitacion_aceptada': false
    - Enviar un mail con un link para "aceptar invitacion" (debe tener una expiracion y debe enviar un token)
        - Ese link hara un GET hacia /api/workspace/:workspace_id/members/accept-invite/:invitation_token

- (todos) Unauthentified /api/workspace/:workspace_id/members/accept-invite/:invitation_token
    - Verifica que el invitation_token sea valido y edita la membersia para marcar que lo acepto
*/

workspace_router.use(
    '/:workspace_id/channels',
    channel_router
)

workspace_router.use(
    '/:workspace_id/direct-messages',
    direct_message_router
)

export default workspace_router


/* 
/api/workspace/:workspace_id/channels
¿
*/

/*- (todos) get /api/workspace/:workspace_id/members*/  

workspace_router.get(
    '/:workspace_id/members',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin', 'user']),
    async (request, response) => {
        const { workspace_id } = request.params
        return response.status(200).send({
            ok: true,
            message: "Miembros obtenidos correctamente",    
            status: 200,
            data: {
            members: await member_repository.getAllMembersByWorkspaceId(workspace_id)
            }
        })
    }
)

/*(owner, admin) DELETE /api/workspace/:workspace_id/members/:member_id*/

workspace_router.delete(
    '/:workspace_id/members/:member_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    async (request, response) => {
        const { workspace_id, member_id } = request.params

        /*
        Validar el formato del ObjectId ANTES de consultar la DB
        (si no, findByIdAndDelete lanza un CastError no controlado y la API responderia 500)
        */
        if (!mongoose.Types.ObjectId.isValid(member_id)) {
            throw new ServerError(
                'Member id invalido',
                400
            )
        }

        return response.status(200).send({
            ok: true,
            message: "Miembro eliminado correctamente",    
            status: 200,
            data: {
            member_deleted: await member_repository.deleteById(member_id)
            }
        })
    }
)

/*(owner, admin) POST /api/workspace/:workspace_id/members/invite
 body: email (el email del usuario a invitar)
    - Revisar que el rol con el que se crea sea 'admin' o 'user'
    - Revisar que el usuario a invitar exista
    - Revisar que no este ya agregado al workspace (que tenga una membresia)
    - Crear la membresia con una propiedad 'invitacion_aceptada': false
    - Enviar un mail con un link para "aceptar invitacion" (debe tener una expiracion y debe enviar un token)
        - Ese link hara un GET hacia /api/workspace/:workspace_id/members/accept-invite/:invitation_token
*/

workspace_router.post(
    '/:workspace_id/members/invite',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    async (request, response) => {
        const { workspace_id } = request.params
        const { email, role } = request.body
        return response.status(200).send({
            ok: true,
            message: "Miembro invitado correctamente",
            status: 200,
            data: {
                member_invited: await member_repository.inviteMember(workspace_id, email, role, {
                    inviter_name: request.user?.name,
                    workspace_name: request.workspace?.nombre
                })
            }
        })
    }
)

/*(todos) Unauthentified /api/workspace/:workspace_id/members/accept-invite/:invitation_token
    - Verifica que el invitation_token sea valido y edita la membersia para marcar que lo acepto*/

workspace_router.get(
    '/:workspace_id/members/accept-invite/:invitation_token',
    authMiddleware,
    workspaceMiddleware(['user', 'admin', 'owner']),
    async (request, response) => {
        const { workspace_id, invitation_token } = request.params
        return response.status(200).send({
            ok: true,
            message: "Invitación aceptada correctamente",
            status: 200,
            data: {
                member_accepted: await member_repository.acceptInvite(workspace_id, invitation_token)
            }
        })
    }
)

/*
(authentified) GET /api/workspace
    Traer la lista de espacios de teabajo asociadas a ese usuario
    (basicamente sus membresias)
*/

workspace_router.get(
    '/',
    authMiddleware,
    workspaceMiddleware(['user', 'admin', 'owner']),
    async (request, response) => {
        const workspaces_obtenidos = await member_repository.getAllWorkspaceByUserId(request.user.id)
        return response.status(200).send({
            ok: true,
            message: "Espacios de trabajo obtenidos correctamente",
            status: 200,
            data: {
                workspaces: workspaces_obtenidos
            }
        })
    }
)




