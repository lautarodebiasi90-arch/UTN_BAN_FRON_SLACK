import express from 'express'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'
import {
    createChannel,
    deleteChannel,
    getAllChannelsByWorkspaceId,
    updateChannel
} from '../controllers/channel.controller.js'

/*
Rutas montadas en /api/workspaces/:workspace_id/channels

GET /                 => Obtener los canales del espacio de trabajo (todos los roles)
POST /                => Crear un canal (todos los roles)
PUT /:channel_id      => Actualizar un canal (todos los roles)
DELETE /:channel_id   => Eliminar un canal (owner/admin)

mergeParams permite que el router lea :workspace_id del router padre.
*/
const channel_router = express.Router({ mergeParams: true })

/* Toda consulta de canales requiere token valido */
channel_router.use(authMiddleware)

const MEMBER_ROLES = ['owner', 'admin', 'user']

channel_router.get(
    '/',
    workspaceMiddleware(MEMBER_ROLES),
    getAllChannelsByWorkspaceId
)

channel_router.post(
    '/',
    workspaceMiddleware(MEMBER_ROLES),
    createChannel
)

channel_router.put(
    '/:channel_id',
    workspaceMiddleware(MEMBER_ROLES),
    updateChannel
)

channel_router.delete(
    '/:channel_id',
    workspaceMiddleware(['owner', 'admin']),
    deleteChannel
)

export default channel_router
