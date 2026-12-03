/*
El controller es la capa HTTP: lee lo que llega en el request,
delega la logica de negocio a la capa de repositorios
y arma la response para el cliente.
*/

import mongoose from "mongoose"
import channel_repository from "../repositories/channel.repository.js"
import ServerError from "../utils/error.util.js"

const CHANNEL_NAME_MAX_LENGTH = 80
const CHANNEL_DESCRIPTION_MAX_LENGTH = 1000

/* El workspaceMiddleware ya valido el workspace y la membresia del usuario */
function getWorkspaceId(request) {
    return request.workspace?._id ?? request.params.workspace_id
}

/*
Los nombres de canal se guardan en minusculas y con guiones en lugar de espacios,
para que "Proyectos UTN" y "proyectos-utn" no puedan generar canales distintos.
*/
function normalizeChannelName(name) {
    return name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9_-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
}

function validateChannelName(value) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new ServerError('El nombre del canal es requerido', 400)
    }

    const name = normalizeChannelName(value)

    if (!name) {
        throw new ServerError('El nombre del canal no es valido', 400)
    }
    if (name.length > CHANNEL_NAME_MAX_LENGTH) {
        throw new ServerError(`El nombre del canal no puede superar los ${CHANNEL_NAME_MAX_LENGTH} caracteres`, 400)
    }

    return name
}

function validateDescription(value) {
    if (value === undefined || value === null || value === '') {
        return ''
    }
    if (typeof value !== 'string') {
        throw new ServerError('La descripcion del canal debe ser un texto', 400)
    }

    const description = value.trim()
    if (description.length > CHANNEL_DESCRIPTION_MAX_LENGTH) {
        throw new ServerError(`La descripcion no puede superar los ${CHANNEL_DESCRIPTION_MAX_LENGTH} caracteres`, 400)
    }

    return description
}

function validateChannelId(channel_id) {
    if (!mongoose.Types.ObjectId.isValid(channel_id)) {
        throw new ServerError('Channel id invalido', 400)
    }
}

/* Verifica que el canal exista y pertenezca al workspace de la URL */
async function getChannelFromWorkspace(channel_id, workspace_id) {
    validateChannelId(channel_id)

    const channel = await channel_repository.getById(channel_id)
    if (!channel || channel.fk_id_espacio_trabajo.toString() !== workspace_id.toString()) {
        throw new ServerError('Canal no encontrado', 404)
    }

    return channel
}

/* No se pueden repetir nombres de canal dentro del mismo workspace */
async function ensureNameIsAvailable(name, workspace_id, channel_id_to_exclude = null) {
    const channel_with_same_name = await channel_repository.getByNameAndWorkspaceId(name, workspace_id)

    if (
        channel_with_same_name
        && channel_with_same_name._id.toString() !== channel_id_to_exclude?.toString()
    ) {
        throw new ServerError('Ya existe un canal con ese nombre en este espacio de trabajo', 409)
    }
}

/*
(Authentified) GET /api/workspaces/:workspace_id/channels
    Traer los canales del espacio de trabajo al que se esta entrando
*/
export async function getAllChannelsByWorkspaceId(request, response) {
    const workspace_id = getWorkspaceId(request)

    const channels_obtenidos = await channel_repository.getAllChannelsByWorkspaceId(workspace_id)

    return response.status(200).send({
        ok: true,
        message: "Canales obtenidos correctamente",
        status: 200,
        data: {
            channels: channels_obtenidos
        }
    })
}

/*
(Authentified) POST /api/workspaces/:workspace_id/channels
    Crear un canal nuevo dentro del espacio de trabajo
*/
export async function createChannel(request, response) {
    const workspace_id = getWorkspaceId(request)
    const name = validateChannelName(request.body?.name)
    const description = validateDescription(request.body?.description)

    await ensureNameIsAvailable(name, workspace_id)

    const channel_created = await channel_repository.createChannel(name, description, workspace_id)

    return response.status(201).send({
        ok: true,
        message: "Canal creado correctamente",
        status: 201,
        data: {
            channel_created
        }
    })
}

/*
(Authentified) PUT /api/workspaces/:workspace_id/channels/:channel_id
    Actualizar nombre y/o descripcion de un canal
*/
export async function updateChannel(request, response) {
    const workspace_id = getWorkspaceId(request)
    const { channel_id } = request.params

    const channel_actual = await getChannelFromWorkspace(channel_id, workspace_id)

    /* PUT parcial: si no se envia un campo se conserva el valor actual */
    const name = request.body?.name === undefined
        ? channel_actual.nombre
        : validateChannelName(request.body.name)
    const description = request.body?.description === undefined
        ? channel_actual.descripcion ?? ''
        : validateDescription(request.body.description)

    await ensureNameIsAvailable(name, workspace_id, channel_id)

    const channel_updated = await channel_repository.updateById(channel_id, name, description)

    return response.status(200).send({
        ok: true,
        message: "Canal actualizado correctamente",
        status: 200,
        data: {
            channel_updated
        }
    })
}

/*
(Authentified) DELETE /api/workspaces/:workspace_id/channels/:channel_id
    Eliminar un canal del espacio de trabajo
*/
export async function deleteChannel(request, response) {
    const workspace_id = getWorkspaceId(request)
    const { channel_id } = request.params

    await getChannelFromWorkspace(channel_id, workspace_id)

    const channel_deleted = await channel_repository.deleteById(channel_id)

    return response.status(200).send({
        ok: true,
        message: "Canal eliminado correctamente",
        status: 200,
        data: {
            channel_deleted
        }
    })
}
