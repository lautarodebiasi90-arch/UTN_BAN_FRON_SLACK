const API_URL = import.meta.env.VITE_APP_URL_BACKEND

const CHANNELS_URL = (workspace_id) => API_URL + '/api/workspaces/' + workspace_id + '/channels'

function getAuthHeaders(with_body = false) {
    const auth_token = localStorage.getItem('auth_token')
    const headers = {
        'Authorization': `bearer ${auth_token}`
    }

    if (with_body) {
        headers['Content-Type'] = 'application/json'
    }

    return headers
}

async function parseResponse(response_http) {
    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message)
    }

    return response_body
}

export async function getChannelsByWorkspaceId(workspace_id) {
    const response_http = await fetch(
        CHANNELS_URL(workspace_id),
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    )

    return await parseResponse(response_http)
}

export async function createChannel(workspace_id, name, description) {
    const response_http = await fetch(
        CHANNELS_URL(workspace_id),
        {
            method: 'POST',
            headers: getAuthHeaders(true),
            body: JSON.stringify({ name, description })
        }
    )

    return await parseResponse(response_http)
}

export async function updateChannel(workspace_id, channel_id, name, description) {
    const response_http = await fetch(
        CHANNELS_URL(workspace_id) + '/' + channel_id,
        {
            method: 'PUT',
            headers: getAuthHeaders(true),
            body: JSON.stringify({ name, description })
        }
    )

    return await parseResponse(response_http)
}

export async function deleteChannel(workspace_id, channel_id) {
    const response_http = await fetch(
        CHANNELS_URL(workspace_id) + '/' + channel_id,
        {
            method: 'DELETE',
            headers: getAuthHeaders()
        }
    )

    return await parseResponse(response_http)
}
