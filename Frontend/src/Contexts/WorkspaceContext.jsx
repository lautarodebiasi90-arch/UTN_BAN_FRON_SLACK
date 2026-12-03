import React, { createContext, useContext, useEffect } from "react"
import { useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getWorkspaceById, getWorkspaceMembers } from "../services/workspaceService"
import { getChannelsByWorkspaceId } from "../services/channelService"
import { getCurrentUser } from "../services/authService"
import { getConversations } from "../services/directMessageService"

/*
Este contexto guarda a nivel de ruta los datos del workspace
determinado por el workspace_id de la url /workspace/:workspace_id

Consulta cinco apis:
- /api/auth/me                                  -> usuario autenticado
- /api/workspaces/:workspace_id                 -> datos del workspace
- /api/workspaces/:workspace_id/members         -> lista de membresias
- /api/workspaces/:workspace_id/channels        -> lista de canales
- /api/workspaces/:workspace_id/direct-messages -> resumen de conversaciones
*/

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {

    const { workspace_id } = useParams()

    const {
        loading: current_user_loading,
        response: current_user_response,
        error: current_user_error,
        sendRequest: sendCurrentUserRequest
    } = useRequest()

    const {
        loading: workspace_loading,
        response: workspace_response,
        error: workspace_error,
        sendRequest: sendWorkspaceRequest
    } = useRequest()

    const {
        loading: members_loading,
        response: members_response,
        error: members_error,
        sendRequest: sendMembersRequest
    } = useRequest()

    const {
        loading: channels_loading,
        response: channels_response,
        error: channels_error,
        sendRequest: sendChannelsRequest
    } = useRequest()

    const {
        loading: conversations_loading,
        response: conversations_response,
        error: conversations_error,
        sendRequest: sendConversationsRequest
    } = useRequest()

    /* Se usa despues de invitar o eliminar miembros */
    async function reloadMembers() {
        return await sendMembersRequest(
            () => getWorkspaceMembers(workspace_id)
        )
    }

    /* Se usa desde la pantalla luego de crear/editar/eliminar un canal */
    async function reloadChannels() {
        return await sendChannelsRequest(
            () => getChannelsByWorkspaceId(workspace_id)
        )
    }

    /* Se usa despues de enviar un mensaje directo para actualizar el resumen */
    async function reloadConversations() {
        return await sendConversationsRequest(
            () => getConversations(workspace_id)
        )
    }

    useEffect(
        () => {
            sendCurrentUserRequest(() => getCurrentUser())
            sendWorkspaceRequest(
                () => getWorkspaceById(workspace_id)
            )
            sendMembersRequest(
                () => getWorkspaceMembers(workspace_id)
            )
            sendChannelsRequest(
                () => getChannelsByWorkspaceId(workspace_id)
            )
            sendConversationsRequest(
                () => getConversations(workspace_id)
            )
        },
        [workspace_id]
    )

    return (
        <WorkspaceContext.Provider
            value={
                {
                    workspace_id,
                    current_user_loading,
                    current_user_response,
                    current_user_error,
                    workspace_loading,
                    workspace_response,
                    workspace_error,
                    members_loading,
                    members_response,
                    members_error,
                    channels_loading,
                    channels_response,
                    channels_error,
                    conversations_loading,
                    conversations_response,
                    conversations_error,
                    reloadMembers,
                    reloadChannels,
                    reloadConversations
                }
            }
        >
            {children}
        </WorkspaceContext.Provider>
    )
}

export function useWorkspaceContext() {
    return useContext(WorkspaceContext)
}
