import express from 'express'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'
import {
    getConversation,
    getConversations,
    sendDirectMessage
} from '../controllers/directMessage.controller.js'

/*
Rutas montadas en /api/workspaces/:workspace_id/direct-messages

GET /               => Resumen de conversaciones del usuario autenticado
GET /:receiver_id   => Mensajes con un miembro concreto
POST /:receiver_id  => Enviar un mensaje directo
*/
const direct_message_router = express.Router({ mergeParams: true })

direct_message_router.use(
    authMiddleware,
    workspaceMiddleware(['owner', 'admin', 'user'])
)

direct_message_router.get('/', getConversations)

direct_message_router.get('/:receiver_id', getConversation)

direct_message_router.post('/:receiver_id', sendDirectMessage)

export default direct_message_router
