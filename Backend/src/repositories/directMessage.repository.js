import DirectMessage from "../models/directMessage.model.js"

const USER_FIELDS = 'nombre email'

class DirectMessageRepository {
    async create(content, sender_id, receiver_id, workspace_id) {
        return await DirectMessage.create({
            content,
            id_sender: sender_id,
            id_receiver: receiver_id,
            fk_id_espacio_trabajo: workspace_id
        })
    }

    async getConversationBetweenUsers(user_a_id, user_b_id, workspace_id) {
        return await DirectMessage
            .find({
                fk_id_espacio_trabajo: workspace_id,
                $or: [
                    { id_sender: user_a_id, id_receiver: user_b_id },
                    { id_sender: user_b_id, id_receiver: user_a_id }
                ]
            })
            .sort({ createdAt: 1 })
            .populate('id_sender', USER_FIELDS)
            .populate('id_receiver', USER_FIELDS)
    }

    /* Ultimos mensajes del usuario en este workspace, para armar el resumen de conversaciones */
    async getAllMessagesByUserAndWorkspace(user_id, workspace_id) {
        return await DirectMessage
            .find({
                fk_id_espacio_trabajo: workspace_id,
                $or: [
                    { id_sender: user_id },
                    { id_receiver: user_id }
                ]
            })
            .sort({ createdAt: -1 })
            .populate('id_sender', USER_FIELDS)
            .populate('id_receiver', USER_FIELDS)
    }
}

const direct_message_repository = new DirectMessageRepository()
export default direct_message_repository
