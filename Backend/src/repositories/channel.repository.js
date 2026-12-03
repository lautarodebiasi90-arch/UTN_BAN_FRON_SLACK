import Channel from "../models/channel.model.js"

class ChannelRepository {
    async createChannel(name, description, workspace_id) {
        const result = await Channel.create(
            {
                nombre: name,
                descripcion: description,
                fk_id_espacio_trabajo: workspace_id
            }
        )
        return result
    }

    async deleteById(channel_id) {
        const result = await Channel.findByIdAndDelete(channel_id)
        return result
    }

    async updateById(channel_id, name, description) {
        const result = await Channel.findByIdAndUpdate(
            channel_id,
            {
                nombre: name,
                descripcion: description
            },
            { new: true } //Hace que te devuelva el canal actualizado
        )
        return result
    }

    async getById(channel_id) {
        const result = await Channel.findById(channel_id)
        return result
    }

    async getAllChannelsByWorkspaceId(workspace_id) {
        const result = await Channel
            .find({ fk_id_espacio_trabajo: workspace_id })
            .sort({ fecha_creacion: 1, _id: 1 })
        return result
    }

    /* Alias conservado por compatibilidad con el nombre original (con typo) */
    async getAllChannelsByWorkpaceId(workspace_id) {
        return await this.getAllChannelsByWorkspaceId(workspace_id)
    }

    /* Busca un canal por nombre dentro de un workspace, sin distinguir mayusculas */
    async getByNameAndWorkspaceId(name, workspace_id) {
        const escaped_name = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const result = await Channel.findOne({
            fk_id_espacio_trabajo: workspace_id,
            nombre: { $regex: `^${escaped_name}$`, $options: 'i' }
        })
        return result
    }
}
const channel_repository = new ChannelRepository()
export default channel_repository
