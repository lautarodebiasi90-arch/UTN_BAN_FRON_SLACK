import { useEffect, useState } from 'react'
import {
    AGENTS_STORAGE_KEY,
    DEMO_AGENTS,
    DEMO_TOOLS,
    TOOLS_STORAGE_KEY,
    createId
} from '../screens/WorkspaceScreen/sections/agentsData'

function readCollection(storage_key, fallback) {
    if (typeof window === 'undefined') {
        return fallback
    }
    try {
        const raw = window.localStorage.getItem(storage_key)
        if (!raw) {
            return fallback
        }
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : fallback
    }
    catch {
        return fallback
    }
}

function writeCollection(storage_key, value) {
    try {
        window.localStorage.setItem(storage_key, JSON.stringify(value))
    }
    catch {
        // Si el navegador bloquea localStorage, la sección sigue funcionando en memoria.
    }
}

/*
Estado de la sección "Agentes y herramientas".
Como todavía no hay endpoints en el backend, el CRUD se resuelve en el cliente
y se persiste en localStorage para que sobreviva a recargas de la página.
*/
function useAgents() {
    const [agents, setAgents] = useState(() => readCollection(AGENTS_STORAGE_KEY, []))
    const [tools, setTools] = useState(() => readCollection(TOOLS_STORAGE_KEY, DEMO_TOOLS))

    useEffect(() => {
        writeCollection(AGENTS_STORAGE_KEY, agents)
    }, [agents])

    useEffect(() => {
        writeCollection(TOOLS_STORAGE_KEY, tools)
    }, [tools])

    function createAgent(data) {
        const new_agent = {
            id: createId('agent'),
            name: data.name.trim(),
            icon: data.icon || '🤖',
            color: data.color || '#611F69',
            description: data.description.trim(),
            enabled: data.enabled ?? true,
            model: data.model || 'balanced',
            instructions: data.instructions || '',
            tool_ids: Array.isArray(data.tool_ids) ? data.tool_ids : [],
            channel: data.channel || '#general',
            runs: 0,
            created_at: new Date().toISOString()
        }

        setAgents((previous) => [...previous, new_agent])
        return new_agent
    }

    function updateAgent(agent_id, changes) {
        setAgents((previous) => previous.map((agent) => (
            agent.id === agent_id ? { ...agent, ...changes } : agent
        )))
    }

    function deleteAgent(agent_id) {
        setAgents((previous) => previous.filter((agent) => agent.id !== agent_id))
    }

    function toggleAgent(agent_id) {
        setAgents((previous) => previous.map((agent) => (
            agent.id === agent_id ? { ...agent, enabled: !agent.enabled } : agent
        )))
    }

    function createTool(data) {
        const new_tool = {
            id: createId('tool'),
            name: data.name.trim(),
            icon: data.icon || '🛠️',
            category: data.category || 'Personalizada',
            description: data.description.trim(),
            enabled: true,
            custom: true
        }

        setTools((previous) => [...previous, new_tool])
        return new_tool
    }

    function updateTool(tool_id, changes) {
        setTools((previous) => previous.map((tool) => (
            tool.id === tool_id ? { ...tool, ...changes } : tool
        )))
    }

    function deleteTool(tool_id) {
        setTools((previous) => previous.filter((tool) => tool.id !== tool_id))
        setAgents((previous) => previous.map((agent) => ({
            ...agent,
            tool_ids: agent.tool_ids.filter((id) => id !== tool_id)
        })))
    }

    function toggleTool(tool_id) {
        setTools((previous) => previous.map((tool) => (
            tool.id === tool_id ? { ...tool, enabled: !tool.enabled } : tool
        )))
    }

    function resetDemoData() {
        setAgents([])
        setTools(DEMO_TOOLS)
    }

    return {
        agents,
        tools,
        createAgent,
        updateAgent,
        deleteAgent,
        toggleAgent,
        createTool,
        updateTool,
        deleteTool,
        toggleTool,
        resetDemoData
    }
}

export default useAgents
