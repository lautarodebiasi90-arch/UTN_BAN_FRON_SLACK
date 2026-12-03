/*
Capa HTTP de los mensajes directos.
Un DM siempre pertenece a un workspace y solo puede enviarse a otro miembro del mismo.
*/

import mongoose from "mongoose"
import direct_message_repository from "../repositories/directMessage.repository.js"
import member_repository from "../repositories/member.repository.js"
import ServerError from "../utils/error.util.js"

const MAX_CONTENT_LENGTH = 2000

function validateObjectId(value, message) {
    if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new ServerError(message, 400)
    }
}

function validateContent(value) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new ServerError('El contenido del mensaje es requerido', 400)
    }

    const content = value.trim()
    if (content.length > MAX_CONTENT_LENGTH) {
        throw new ServerError(`El mensaje no puede superar los ${MAX_CONTENT_LENGTH} caracteres`, 400)
    }

    return content
}

/* El destinatario debe existir como miembro del workspace actual */
async function validateReceiver(receiver_id, workspace_id, current_user_id) {
    validateObjectId(receiver_id, 'Receiver id invalido')

    if (receiver_id === current_user_id) {
        throw new ServerError('No puedes enviarte un mensaje a vos mismo', 400)
    }

    const membership = await member_repository.getMembershipByUserAndWorkspace(receiver_id, workspace_id)
    if (!membership) {
        throw new ServerError('El destinatario no es miembro de este espacio de trabajo', 404)
    }
}

function getUserSummary(populated_user) {
    return {
        id: populated_user?._id?.toString() ?? null,
        name: populated_user?.nombre ?? 'Usuario',
        email: populated_user?.email ?? ''
    }
}

/*
(Authentified) GET /api/workspaces/:workspace_id/direct-messages
    Resumen de conversaciones del usuario en este workspace
*/
export async function getConversations(request, response) {
    const current_user_id = request.user.id
    const workspace_id = request.workspace._id

    const messages = await direct_message_repository.getAllMessagesByUserAndWorkspace(
        current_user_id,
        workspace_id
    )

    const conversations_map = new Map()

    for (const message of messages) {
        const sender_id = message.id_sender?._id?.toString() ?? message.id_sender?.toString()
        const is_own_message = sender_id === current_user_id
        const counterpart = is_own_message ? message.id_receiver : message.id_sender
        const counterpart_id = counterpart?._id?.toString() ?? counterpart?.toString()

        if (!counterpart_id || conversations_map.has(counterpart_id)) {
            continue
        }

        conversations_map.set(counterpart_id, {
            ...getUserSummary(counterpart),
            last_message: message.content,
            last_message_at: message.createdAt,
            total_messages: 0
        })
    }

    const conversations = Array.from(conversations_map.values()).map((conversation) => ({
        ...conversation,
        total_messages: messages.filter((message) => {
            const sender_id = message.id_sender?._id?.toString() ?? message.id_sender?.toString()
            const receiver_id = message.id_receiver?._id?.toString() ?? message.id_receiver?.toString()
            return (
                (sender_id === current_user_id && receiver_id === conversation.id)
                || (receiver_id === current_user_id && sender_id === conversation.id)
            )
        }).length
    }))

    return response.status(200).send({
        ok: true,
        message: "Conversaciones obtenidas correctamente",
        status: 200,
        data: { conversations }
    })
}

/*
(Authentified) GET /api/workspaces/:workspace_id/direct-messages/:receiver_id
    Mensajes entre el usuario autenticado y el destinatario
*/
export async function getConversation(request, response) {
    const current_user_id = request.user.id
    const { receiver_id } = request.params
    const workspace_id = request.workspace._id

    await validateReceiver(receiver_id, workspace_id, current_user_id)

    const messages = await direct_message_repository.getConversationBetweenUsers(
        current_user_id,
        receiver_id,
        workspace_id
    )

    return response.status(200).send({
        ok: true,
        message: "Mensajes obtenidos correctamente",
        status: 200,
        data: { messages }
    })
}

/*
(Authentified) POST /api/workspaces/:workspace_id/direct-messages/:receiver_id
    Enviar un mensaje directo
*/
export async function sendDirectMessage(request, response) {
    const current_user_id = request.user.id
    const { receiver_id } = request.params
    const workspace_id = request.workspace._id

    await validateReceiver(receiver_id, workspace_id, current_user_id)

    const content = validateContent(request.body?.content)

    const message_created = await direct_message_repository.create(
        content,
        current_user_id,
        receiver_id,
        workspace_id
    )

    return response.status(201).send({
        ok: true,
        message: "Mensaje enviado correctamente",
        status: 201,
        data: { message_created }
    })
}
