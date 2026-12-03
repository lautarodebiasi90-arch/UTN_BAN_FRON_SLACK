export const AGENT_TABS = {
    AGENTS: 'all_agents',
    WORKFLOWS: 'workflows',
    TOOLS: 'apps'
}

export const AGENT_TAB_LABELS = {
    [AGENT_TABS.AGENTS]: 'Todos los agentes',
    [AGENT_TABS.WORKFLOWS]: 'Flujos de trabajo',
    [AGENT_TABS.TOOLS]: 'Aplicaciones'
}

export const AGENT_MODELS = [
    { id: 'fast', label: 'Rápido', hint: 'Ideal para respuestas breves y consultas simples.' },
    { id: 'balanced', label: 'Equilibrado', hint: 'Buen balance entre calidad y velocidad.' },
    { id: 'advanced', label: 'Avanzado', hint: 'Para tareas complejas y respuestas más elaboradas.' }
]

export const AGENT_ICONS = ['🤖', '📝', '🔎', '🎧', '🧭', '📊', '💡', '🛠️']

export const AGENT_STATUS_FILTERS = [
    { id: 'all', label: 'Todos' },
    { id: 'enabled', label: 'Activos' },
    { id: 'disabled', label: 'Inactivos' }
]

export const DEMO_TOOLS = [
    {
        id: 'tool-search',
        name: 'Buscar en el workspace',
        icon: '🔎',
        category: 'Búsqueda',
        description: 'Encuentra canales, personas, archivos y mensajes dentro del espacio de trabajo.',
        enabled: true
    },
    {
        id: 'tool-files',
        name: 'Leer archivos compartidos',
        icon: '📄',
        category: 'Archivos',
        description: 'Accede al contenido de documentos, canvas y listas compartidas en el workspace.',
        enabled: true
    },
    {
        id: 'tool-messages',
        name: 'Enviar mensajes',
        icon: '💬',
        category: 'Mensajería',
        description: 'Publica respuestas en canales y conversaciones directas en nombre del agente.',
        enabled: true
    },
    {
        id: 'tool-channels',
        name: 'Consultar canales',
        icon: '#',
        category: 'Canales',
        description: 'Lee el historial y los temas de los canales para responder con contexto.',
        enabled: true
    },
    {
        id: 'tool-summaries',
        name: 'Resumir conversaciones',
        icon: '📝',
        category: 'Productividad',
        description: 'Genera resúmenes con decisiones, pendientes y próximos pasos de una conversación.',
        enabled: true
    },
    {
        id: 'tool-reminders',
        name: 'Crear recordatorios',
        icon: '⏰',
        category: 'Productividad',
        description: 'Programa recordatorios y avisos para el equipo en fechas específicas.',
        enabled: true
    }
]

export const DEMO_AGENTS = [
    {
        id: 'agent-summary',
        name: 'Resumen de canales',
        icon: '📝',
        color: '#611F69',
        description: 'Resume lo que pasó en los canales y arma un parte diario para el equipo.',
        enabled: true,
        model: 'balanced',
        instructions: 'Resumí los mensajes de las últimas 24 horas, destacá decisiones y pendientes, y respondé en español rioplatense.',
        tool_ids: ['tool-channels', 'tool-summaries', 'tool-search'],
        channel: '#general',
        runs: 24,
        created_at: '2026-11-18T10:00:00Z'
    },
    {
        id: 'agent-support',
        name: 'Asistente de soporte',
        icon: '🎧',
        color: '#1264A3',
        description: 'Responde consultas frecuentes y busca documentación para destrabar al equipo.',
        enabled: true,
        model: 'fast',
        instructions: 'Respondé consultas de soporte con pasos concretos. Si no encontrás la respuesta, derivá a una persona.',
        tool_ids: ['tool-search', 'tool-files', 'tool-messages'],
        channel: '#soporte',
        runs: 41,
        created_at: '2026-11-10T15:30:00Z'
    },
    {
        id: 'agent-onboarding',
        name: 'Guía de onboarding',
        icon: '🧭',
        color: '#2BAC76',
        description: 'Acompaña a las personas nuevas con los primeros pasos dentro del workspace.',
        enabled: true,
        model: 'balanced',
        instructions: 'Explicá los procesos de incorporación, compartí enlaces útiles y respondé dudas de las personas nuevas.',
        tool_ids: ['tool-files', 'tool-search'],
        channel: '#general',
        runs: 12,
        created_at: '2026-11-02T09:15:00Z'
    },
    {
        id: 'agent-reports',
        name: 'Reportes semanales',
        icon: '📊',
        color: '#E8912D',
        description: 'Prepara el reporte de avances del equipo todos los viernes por la tarde.',
        enabled: false,
        model: 'advanced',
        instructions: 'Armá un reporte semanal con avances, bloqueos y próximos hitos. Usá un tono ejecutivo y conciso.',
        tool_ids: ['tool-summaries', 'tool-files', 'tool-reminders'],
        channel: '#proyectos',
        runs: 8,
        created_at: '2026-10-25T17:45:00Z'
    }
]

export const AGENT_EXCHANGE_CATALOG = [
    {
        catalog_id: 'ex-chatgpt',
        name: 'ChatGPT para Slack',
        vendor: 'OpenAI',
        icon: '🤖',
        color: '#18181B',
        description: 'Redacta respuestas, resume hilos largos y responde preguntas al instante desde cualquier canal.',
        model: 'balanced',
        channel: '#general',
        tool_ids: ['tool-search', 'tool-summaries', 'tool-messages'],
        instructions: 'Respondé de forma clara, breve y orientada a la acción dentro del canal.'
    },
    {
        catalog_id: 'ex-claude',
        name: 'Claude',
        vendor: 'Anthropic',
        icon: '💡',
        color: '#D97757',
        description: 'Analiza documentos extensos, extrae acuerdos de reuniones y colabora en borradores técnicos.',
        model: 'advanced',
        channel: '#general',
        tool_ids: ['tool-files', 'tool-summaries', 'tool-channels'],
        instructions: 'Priorizá la precisión técnica y citá los archivos del workspace cuando corresponda.'
    },
    {
        catalog_id: 'ex-linear',
        name: 'Agente de Linear',
        vendor: 'Linear',
        icon: '🛠️',
        color: '#18181B',
        description: 'Convierte mensajes del equipo en issues organizados y mantiene el estado de los sprints al día.',
        model: 'fast',
        channel: '#proyectos',
        tool_ids: ['tool-channels', 'tool-reminders', 'tool-messages'],
        instructions: 'Detectá tareas accionables y resumí prioridades y responsables.'
    },
    ...DEMO_AGENTS.map((agent) => ({
        ...agent,
        catalog_id: agent.id,
        vendor: 'Workspace'
    }))
]

export const AGENTS_STORAGE_KEY = 'utn-slack-installed-agents-v2'
export const TOOLS_STORAGE_KEY = 'utn-slack-tools-v1'

export function createId(prefix) {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return `${prefix}-${crypto.randomUUID()}`
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function getModelLabel(model_id) {
    return AGENT_MODELS.find((model) => model.id === model_id)?.label ?? 'Equilibrado'
}

export function getAgentTools(agent, tools) {
    const tool_ids = Array.isArray(agent?.tool_ids) ? agent.tool_ids : []
    return tools.filter((tool) => tool_ids.includes(tool.id))
}

export function getAgentActiveTools(agent, tools) {
    return getAgentTools(agent, tools).filter((tool) => tool.enabled)
}

export function buildAgentReply(agent, tools, message) {
    const active_tools = getAgentActiveTools(agent, tools)
    const normalized = (message ?? '').toLowerCase()

    if (active_tools.length === 0) {
        return 'Todavía no tengo herramientas habilitadas, así que no puedo consultar información del workspace. Activá alguna herramienta en mi configuración y volvé a intentarlo.'
    }

    const tool_names = active_tools.map((tool) => tool.name.toLowerCase())
    const available = tool_names.join(', ')

    if (normalized.includes('resumen') || normalized.includes('resumí') || normalized.includes('resumir')) {
        return `Estos son los puntos principales que encontré con ${available}:\n\n• Se cerraron las tareas acordadas en la última reunión.\n• Quedan dos pendientes con fecha límite esta semana.\n• El próximo paso es compartir el avance en ${agent.channel}.`
    }

    if (normalized.includes('buscar') || normalized.includes('busca') || normalized.includes('encontr')) {
        return `Busqué información sobre “${message.trim()}” usando ${available}. Encontré referencias en ${agent.channel} y en los archivos compartidos del workspace. ¿Querés que arme un resumen con los resultados?`
    }

    if (normalized.includes('archivo') || normalized.includes('documento') || normalized.includes('canvas')) {
        return `Revisé los documentos disponibles con ${available}. Hay material relacionado en Archivos y en el canvas del equipo. Puedo extraer los puntos clave si me lo pedís.`
    }

    if (normalized.includes('recordatorio') || normalized.includes('recordar') || normalized.includes('aviso')) {
        return `Listo. Con ${available} puedo programar el recordatorio y avisar en ${agent.channel}. Decime la fecha y el mensaje que querés enviar.`
    }

    if (normalized.includes('hola') || normalized.includes('buenas') || normalized.includes('ayuda')) {
        return `¡Hola! Soy ${agent.name}. Puedo ayudarte con: ${available}. Contame qué necesitás y lo reviso.`
    }

    return `Entendí tu pedido: “${message.trim()}”. Con las herramientas que tengo activas (${available}) puedo consultar el workspace y prepararte una respuesta. ¿Querés que lo haga ahora?`
}
