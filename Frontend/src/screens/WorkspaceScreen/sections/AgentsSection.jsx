import React, { useEffect, useMemo, useState } from 'react'
import {
    AGENT_EXCHANGE_CATALOG,
    AGENT_TAB_LABELS,
    AGENT_TABS,
    buildAgentReply,
    createId,
    getAgentActiveTools,
    getAgentTools,
    getModelLabel
} from './agentsData'
import { AgentFormModal, ConfirmDialog, ToolFormModal } from './AgentsModals'
import './WorkspaceSections.css'

function AgentExchangeGridArtwork() {
    return (
        <div className='ws-agent-showcase-grid' aria-hidden='true'>
            {/* Fila 1: OpenAI, Claude, Perplexity/P, Linear */}
            <span className='ws-showcase-tile ws-showcase-tile--white'>
                <svg viewBox='0 0 28 28' fill='none' stroke='#18181B' strokeWidth='1.7' strokeLinecap='round' strokeLinejoin='round'>
                    <circle cx='14' cy='14' r='8.5' />
                    <path d='M14 5.5v8.5l6.8 4M14 14l-6.8 4M9.5 7.2l9 5.2M18.5 7.2l-9 5.2' />
                </svg>
            </span>
            <span className='ws-showcase-tile ws-showcase-tile--claude'>
                <svg viewBox='0 0 28 28' fill='none' stroke='#FFFFFF' strokeWidth='2' strokeLinecap='round'>
                    <path d='M14 5v18M5 14h18M7.6 7.6l12.8 12.8M20.4 7.6 7.6 20.4' />
                </svg>
            </span>
            <span className='ws-showcase-tile ws-showcase-tile--green'>
                <svg viewBox='0 0 28 28' fill='none'>
                    <path d='M9 21V7h6.2a4.5 4.5 0 0 1 0 9H9' stroke='#FFFFFF' strokeWidth='3.2' strokeLinecap='round' strokeLinejoin='round' />
                </svg>
            </span>
            <span className='ws-showcase-tile ws-showcase-tile--dark'>
                <svg viewBox='0 0 28 28' fill='none'>
                    <circle cx='14' cy='14' r='8.5' fill='#FFFFFF' />
                    <path d='M7 16l9-9M8.5 19.5l11-11M12 21l9-9' stroke='#18181B' strokeWidth='2' strokeLinecap='round' />
                </svg>
            </span>

            {/* Fila 2: Apps blocks, Webflow, v0, Zoom */}
            <span className='ws-showcase-tile ws-showcase-tile--navy'>
                <svg viewBox='0 0 28 28' fill='none'>
                    <rect x='6' y='6' width='7' height='7' rx='1.5' fill='#38BDF8' />
                    <rect x='15' y='6' width='7' height='7' rx='1.5' fill='#FBBF24' />
                    <rect x='6' y='15' width='7' height='7' rx='1.5' fill='#F43F5E' />
                    <rect x='15' y='15' width='7' height='7' rx='1.5' fill='#A855F7' />
                </svg>
            </span>
            <span className='ws-showcase-tile ws-showcase-tile--black'>
                <svg viewBox='0 0 28 28' fill='none'>
                    <path d='M6 9l3.2 10 3.6-7.2 3.2 7.2L22 9' stroke='#FFFFFF' strokeWidth='2.7' strokeLinecap='round' strokeLinejoin='round' />
                </svg>
            </span>
            <span className='ws-showcase-tile ws-showcase-tile--white'>
                <svg viewBox='0 0 28 28' fill='none'>
                    <path d='M6.5 10l4 8 4-8' stroke='#18181B' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round' />
                    <rect x='16' y='10' width='6' height='8' rx='2' stroke='#18181B' strokeWidth='2.2' />
                </svg>
            </span>
            <span className='ws-showcase-tile ws-showcase-tile--zoom'>
                <svg viewBox='0 0 28 28' fill='none'>
                    <rect x='6.5' y='9.5' width='10.5' height='9' rx='2.2' fill='#FFFFFF' />
                    <path d='M18 12.2l4-2.2v8l-4-2.2v-3.6Z' fill='#FFFFFF' />
                </svg>
            </span>
        </div>
    )
}

function AgentDetail({ agent, tools, onUpdateAgent, onOpenAgentForm }) {
    const [instructions, setInstructions] = useState(agent.instructions ?? '')
    const [saved, set_saved] = useState(false)
    const [chat, set_chat] = useState([])
    const [input, set_input] = useState('')

    useEffect(
        () => {
            setInstructions(agent.instructions ?? '')
            set_saved(false)
        },
        [agent.instructions]
    )

    const agent_tools = getAgentTools(agent, tools)
    const active_tools = getAgentActiveTools(agent, tools)

    function saveInstructions() {
        onUpdateAgent(agent.id, { instructions: instructions.trim() })
        set_saved(true)
    }

    function toggleTool(tool_id) {
        const agent_tool_ids = Array.isArray(agent.tool_ids) ? agent.tool_ids : []
        const tool_ids = agent_tool_ids.includes(tool_id)
            ? agent_tool_ids.filter((id) => id !== tool_id)
            : [...agent_tool_ids, tool_id]

        onUpdateAgent(agent.id, { tool_ids })
    }

    function sendMessage(raw_message) {
        const text = (raw_message ?? input).trim()
        if (!text) {
            return
        }

        set_chat((previous) => [
            ...previous,
            { id: createId('msg'), role: 'user', text },
            { id: createId('msg'), role: 'agent', text: buildAgentReply(agent, tools, text) }
        ])
        onUpdateAgent(agent.id, { runs: (agent.runs ?? 0) + 1 })
        set_input('')
    }

    function handleSubmit(event) {
        event.preventDefault()
        sendMessage()
    }

    return (
        <aside className='ws-agent-detail' aria-label={`Detalle de ${agent.name}`}>
            <header className='ws-agent-detail-header'>
                <span
                    className='ws-agent-detail-emoji'
                    style={{ backgroundColor: `${agent.color}1A`, color: agent.color }}
                    aria-hidden='true'
                >
                    {agent.icon}
                </span>
                <div className='ws-agent-detail-heading'>
                    <h2>{agent.name}</h2>
                    <p>{agent.description}</p>
                </div>
                <button
                    type='button'
                    className='ws-agent-detail-edit'
                    onClick={() => onOpenAgentForm(agent)}
                >
                    Editar
                </button>
            </header>

            <dl className='ws-agent-meta'>
                <div><dt>Modelo</dt><dd>{getModelLabel(agent.model)}</dd></div>
                <div><dt>Canal</dt><dd>{agent.channel}</dd></div>
                <div><dt>Ejecuciones</dt><dd>{agent.runs}</dd></div>
                <div>
                    <dt>Herramientas</dt>
                    <dd>{active_tools.length} activa(s) de {agent_tools.length}</dd>
                </div>
            </dl>

            <section className='ws-agent-detail-block'>
                <label className='ws-field-label' htmlFor={`agent-instructions-${agent.id}`}>
                    Instrucciones
                </label>
                <textarea
                    id={`agent-instructions-${agent.id}`}
                    className='ws-agent-instructions'
                    rows={3}
                    value={instructions}
                    placeholder='Cómo tiene que responder el agente...'
                    onChange={(event) => {
                        setInstructions(event.target.value)
                        set_saved(false)
                    }}
                />
                <div className='ws-agent-instructions-footer'>
                    {saved && <span className='ws-agent-saved'>✓ Guardado</span>}
                    <button
                        type='button'
                        className='ws-agent-save-btn'
                        onClick={saveInstructions}
                        disabled={instructions.trim() === (agent.instructions ?? '').trim()}
                    >
                        Guardar
                    </button>
                </div>
            </section>

            <section className='ws-agent-detail-block'>
                <span className='ws-field-label'>Herramientas del agente</span>
                <div className='ws-agent-tool-toggles'>
                    {tools.map((tool) => (
                        <label
                            key={tool.id}
                            className={`ws-agent-tool-toggle ${!tool.enabled ? 'ws-agent-tool-toggle--disabled' : ''}`}
                        >
                            <input
                                type='checkbox'
                                checked={agent.tool_ids.includes(tool.id)}
                                onChange={() => toggleTool(tool.id)}
                            />
                            <span aria-hidden='true'>{tool.icon}</span>
                            <span>{tool.name}</span>
                        </label>
                    ))}
                </div>
            </section>

            <section className='ws-agent-detail-block ws-agent-test-block'>
                <span className='ws-field-label'>Probar agente</span>

                <div className='ws-agent-chat' aria-live='polite'>
                    {chat.length === 0 && (
                        <p className='ws-agent-chat-empty'>
                            Escribí un mensaje para ver cómo responde {agent.name}.
                        </p>
                    )}
                    {chat.map((message) => (
                        <div
                            key={message.id}
                            className={`ws-agent-chat-msg ws-agent-chat-msg--${message.role}`}
                        >
                            <span className='ws-agent-chat-avatar' aria-hidden='true'>
                                {message.role === 'user' ? 'Tú' : agent.icon}
                            </span>
                            <p>{message.text}</p>
                        </div>
                    ))}
                </div>

                <div className='ws-agent-chat-chips'>
                    <button type='button' onClick={() => sendMessage('Hacé un resumen de lo último que pasó en el canal.')}>
                        Resumir el canal
                    </button>
                    <button type='button' onClick={() => sendMessage('Buscá información sobre el último lanzamiento.')}>
                        Buscar información
                    </button>
                </div>

                <form className='ws-agent-chat-form' onSubmit={handleSubmit}>
                    <input
                        type='text'
                        value={input}
                        placeholder={`Escribile a ${agent.name}...`}
                        aria-label={`Mensaje para ${agent.name}`}
                        onChange={(event) => set_input(event.target.value)}
                    />
                    <button type='submit' disabled={!input.trim()} aria-label='Enviar mensaje'>
                        ➤
                    </button>
                </form>
                {!agent.enabled && (
                    <p className='ws-agent-chat-note'>El agente está inactivo: activalo para usarlo en canales.</p>
                )}
            </section>
        </aside>
    )
}

function AgentsSection({
    agents = [],
    tools = [],
    active_tab = AGENT_TABS.AGENTS,
    sidebar_search = '',
    onSelectTab,
    selected_agent_id,
    onSelectAgent,
    agent_form,
    onOpenAgentForm,
    onCloseAgentForm,
    onCreateAgent,
    onUpdateAgent,
    onDeleteAgent,
    onToggleAgent,
    onCreateTool,
    onDeleteTool,
    onToggleTool,
    notice = '',
    onChangeNotice
}) {
    const [sub_tab, setSubTab] = useState('installed')
    const [tool_form_open, set_tool_form_open] = useState(false)
    const [confirm_delete, set_confirm_delete] = useState(null)

    const normalized_search = sidebar_search.trim().toLowerCase()

    const filtered_agents = useMemo(
        () => agents.filter((agent) => {
            if (!normalized_search) return true
            const haystack = `${agent.name} ${agent.description} ${agent.channel}`.toLowerCase()
            return haystack.includes(normalized_search)
        }),
        [agents, normalized_search]
    )

    const filtered_catalog = useMemo(
        () => AGENT_EXCHANGE_CATALOG.filter((entry) => {
            if (!normalized_search) return true
            const haystack = `${entry.name} ${entry.vendor} ${entry.description}`.toLowerCase()
            return haystack.includes(normalized_search)
        }),
        [normalized_search]
    )

    const filtered_tools = useMemo(
        () => tools.filter((tool) => {
            if (!normalized_search) return true
            const haystack = `${tool.name} ${tool.description} ${tool.category}`.toLowerCase()
            return haystack.includes(normalized_search)
        }),
        [tools, normalized_search]
    )

    const selected_agent = agents.find((agent) => agent.id === selected_agent_id) ?? agents[0] ?? null
    const page_title = AGENT_TAB_LABELS[active_tab] ?? 'Todos los agentes'

    function countAgentsUsingTool(tool_id) {
        return agents.filter((agent) => (agent.tool_ids ?? []).includes(tool_id)).length
    }

    function handleInstallFromCatalog(entry) {
        const created = onCreateAgent({
            name: entry.name,
            icon: entry.icon,
            color: entry.color,
            description: entry.description,
            model: entry.model,
            instructions: entry.instructions,
            tool_ids: entry.tool_ids,
            channel: entry.channel,
            enabled: true
        })
        onSelectAgent?.(created.id)
        setSubTab('installed')
        onChangeNotice?.(`Se instaló “${entry.name}” en Agentes instalados.`)
    }

    function handleConfirmDelete() {
        if (!confirm_delete) {
            return
        }

        if (confirm_delete.type === 'agent') {
            onDeleteAgent(confirm_delete.id)
            onChangeNotice?.(`El agente “${confirm_delete.name}” se eliminó.`)
        } else {
            onDeleteTool(confirm_delete.id)
            onChangeNotice?.(`La herramienta “${confirm_delete.name}” se eliminó y se quitó de los agentes que la usaban.`)
        }

        set_confirm_delete(null)
    }

    function handleAgentSubmit(values) {
        if (agent_form?.agent) {
            onUpdateAgent(agent_form.agent.id, values)
            onChangeNotice?.(`Se actualizó el agente “${values.name}”.`)
        } else {
            const created_agent = onCreateAgent(values)
            onSelectTab?.(AGENT_TABS.AGENTS)
            setSubTab('installed')
            onSelectAgent?.(created_agent.id)
            onChangeNotice?.(`Se creó el agente “${values.name}”.`)
        }
        onCloseAgentForm?.()
    }

    function handleToolSubmit(values) {
        const created_tool = onCreateTool(values)
        set_tool_form_open(false)
        onChangeNotice?.(`Se creó la herramienta “${created_tool.name}”.`)
    }

    return (
        <div className='ws-agents-page'>
            <header className='ws-agents-page-header'>
                <h1 className='ws-agents-page-title'>{page_title}</h1>
            </header>

            {active_tab === AGENT_TABS.AGENTS && (
                <div className='ws-agents-underline-tabs' role='tablist' aria-label='Agentes'>
                    <button
                        type='button'
                        role='tab'
                        aria-selected={sub_tab === 'installed'}
                        className={`ws-agents-underline-tab ${sub_tab === 'installed' ? 'ws-agents-underline-tab--active' : ''}`}
                        onClick={() => setSubTab('installed')}
                    >
                        Agentes instalados
                    </button>
                    <button
                        type='button'
                        role='tab'
                        aria-selected={sub_tab === 'exchange'}
                        className={`ws-agents-underline-tab ${sub_tab === 'exchange' ? 'ws-agents-underline-tab--active' : ''}`}
                        onClick={() => setSubTab('exchange')}
                    >
                        AgentExchange
                    </button>
                </div>
            )}

            {active_tab === AGENT_TABS.WORKFLOWS && (
                <div className='ws-agents-underline-tabs' role='tablist' aria-label='Flujos de trabajo'>
                    <button type='button' role='tab' aria-selected='true' className='ws-agents-underline-tab ws-agents-underline-tab--active'>
                        Todos los flujos de trabajo
                    </button>
                </div>
            )}

            {active_tab === AGENT_TABS.TOOLS && (
                <div className='ws-agents-underline-tabs' role='tablist' aria-label='Aplicaciones'>
                    <button type='button' role='tab' aria-selected='true' className='ws-agents-underline-tab ws-agents-underline-tab--active'>
                        Aplicaciones y herramientas ({filtered_tools.length})
                    </button>
                </div>
            )}

            {notice && (
                <div className='ws-file-notice ws-agents-notice' role='status'>
                    <span>{notice}</span>
                    <button type='button' onClick={() => onChangeNotice?.('')} aria-label='Cerrar aviso'>
                        ×
                    </button>
                </div>
            )}

            <div className='ws-agents-page-body'>
                {active_tab === AGENT_TABS.AGENTS && sub_tab === 'installed' && (
                    filtered_agents.length === 0 ? (
                        <div className='ws-agents-slack-empty'>
                            <AgentExchangeGridArtwork />
                            <h2>Tu organización no tiene agentes aún</h2>
                            <p>
                                Explora los agentes de IA que pueden ayudarte a lograr más en Slack. Ve a AgentExchange para comenzar.
                            </p>
                            <button
                                type='button'
                                className='ws-agents-explore-btn'
                                onClick={() => setSubTab('exchange')}
                            >
                                Explorar agentes
                            </button>
                        </div>
                    ) : (
                        <div className='ws-agents-installed-wrap'>
                            <div className='ws-agents-installed-bar'>
                                <span>{filtered_agents.length} agente(s) instalado(s)</span>
                                <button
                                    type='button'
                                    className='ws-agent-primary-btn'
                                    onClick={() => onOpenAgentForm(null)}
                                >
                                    + Crear agente
                                </button>
                            </div>
                            <div className='ws-agents-layout'>
                                <div className='ws-agents-grid'>
                                    {filtered_agents.map((agent) => {
                                        const agent_tools = getAgentTools(agent, tools)
                                        const active_tools = getAgentActiveTools(agent, tools)

                                        return (
                                            <article
                                                key={agent.id}
                                                className={`ws-agent-card ${selected_agent?.id === agent.id ? 'ws-agent-card--active' : ''}`}
                                            >
                                                <button
                                                    type='button'
                                                    className='ws-agent-card-main'
                                                    onClick={() => onSelectAgent?.(agent.id)}
                                                >
                                                    <span
                                                        className='ws-agent-card-emoji'
                                                        style={{ backgroundColor: `${agent.color}1A`, color: agent.color }}
                                                        aria-hidden='true'
                                                    >
                                                        {agent.icon}
                                                    </span>
                                                    <span className='ws-agent-card-body'>
                                                        <span className='ws-agent-card-title-row'>
                                                            <strong>{agent.name}</strong>
                                                            <span className={`ws-agent-pill ${agent.enabled ? 'ws-agent-pill--on' : 'ws-agent-pill--off'}`}>
                                                                {agent.enabled ? 'Activo' : 'Inactivo'}
                                                            </span>
                                                        </span>
                                                        <span className='ws-agent-card-description'>{agent.description}</span>
                                                        <span className='ws-agent-card-meta'>
                                                            {getModelLabel(agent.model)} · {active_tools.length}/{agent_tools.length} herramientas · {agent.channel}
                                                        </span>
                                                    </span>
                                                </button>
                                                <div className='ws-agent-card-actions'>
                                                    <button
                                                        type='button'
                                                        onClick={() => onToggleAgent(agent.id)}
                                                        className={agent.enabled ? 'ws-agent-action--muted' : 'ws-agent-action--on'}
                                                    >
                                                        {agent.enabled ? 'Desactivar' : 'Activar'}
                                                    </button>
                                                    <button type='button' onClick={() => onOpenAgentForm(agent)}>
                                                        Editar
                                                    </button>
                                                    <button
                                                        type='button'
                                                        className='ws-agent-action--danger'
                                                        onClick={() => set_confirm_delete({
                                                            type: 'agent',
                                                            id: agent.id,
                                                            name: agent.name
                                                        })}
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </article>
                                        )
                                    })}
                                </div>

                                {selected_agent && (
                                    <AgentDetail
                                        key={selected_agent.id}
                                        agent={selected_agent}
                                        tools={tools}
                                        onUpdateAgent={onUpdateAgent}
                                        onOpenAgentForm={onOpenAgentForm}
                                    />
                                )}
                            </div>
                        </div>
                    )
                )}

                {active_tab === AGENT_TABS.AGENTS && sub_tab === 'exchange' && (
                    <div className='ws-agents-installed-wrap'>
                        <div className='ws-agents-installed-bar'>
                            <span>Explorá e instalá agentes de IA en tu espacio de trabajo</span>
                            <button
                                type='button'
                                className='ws-agent-primary-btn'
                                onClick={() => onOpenAgentForm(null)}
                            >
                                + Crear agente personalizado
                            </button>
                        </div>
                        <div className='ws-tools-grid'>
                            {filtered_catalog.map((entry) => {
                                const already_installed = agents.some((agent) => agent.name === entry.name)
                                return (
                                    <article key={entry.catalog_id} className='ws-tool-card'>
                                        <header className='ws-tool-card-header'>
                                            <span
                                                className='ws-tool-card-icon'
                                                style={{ backgroundColor: `${entry.color}18`, color: entry.color }}
                                                aria-hidden='true'
                                            >
                                                {entry.icon}
                                            </span>
                                            <div className='ws-tool-card-title'>
                                                <h2>{entry.name}</h2>
                                                <span>{entry.vendor}</span>
                                            </div>
                                        </header>
                                        <p className='ws-tool-card-description'>{entry.description}</p>
                                        <footer className='ws-tool-card-footer'>
                                            <span>{getModelLabel(entry.model)}</span>
                                            <button
                                                type='button'
                                                className='ws-agents-install-btn'
                                                disabled={already_installed}
                                                onClick={() => handleInstallFromCatalog(entry)}
                                            >
                                                {already_installed ? 'Instalado' : 'Instalar'}
                                            </button>
                                        </footer>
                                    </article>
                                )
                            })}
                        </div>
                    </div>
                )}

                {active_tab === AGENT_TABS.WORKFLOWS && (
                    <div className='ws-agents-slack-empty'>
                        <AgentExchangeGridArtwork />
                        <h2>Todavía no hay flujos de trabajo</h2>
                        <p>
                            Automatizá tareas repetitivas conectando mensajes de canales, formularios y recordatorios.
                        </p>
                        <button
                            type='button'
                            className='ws-agents-explore-btn'
                            onClick={() => onOpenAgentForm(null)}
                        >
                            Crear flujo con un agente
                        </button>
                    </div>
                )}

                {active_tab === AGENT_TABS.TOOLS && (
                    <div className='ws-agents-installed-wrap'>
                        <div className='ws-agents-installed-bar'>
                            <span>Administrá las herramientas disponibles para tus agentes</span>
                            <button
                                type='button'
                                className='ws-agent-primary-btn'
                                onClick={() => set_tool_form_open(true)}
                            >
                                + Crear herramienta
                            </button>
                        </div>
                        <div className='ws-tools-grid'>
                            {filtered_tools.map((tool) => {
                                const usage = countAgentsUsingTool(tool.id)
                                return (
                                    <article key={tool.id} className='ws-tool-card'>
                                        <header className='ws-tool-card-header'>
                                            <span className='ws-tool-card-icon' aria-hidden='true'>{tool.icon}</span>
                                            <div className='ws-tool-card-title'>
                                                <h2>{tool.name}</h2>
                                                <span>{tool.category}</span>
                                            </div>
                                            <button
                                                type='button'
                                                role='switch'
                                                aria-checked={tool.enabled}
                                                aria-label={`${tool.enabled ? 'Desactivar' : 'Activar'} ${tool.name}`}
                                                className={`ws-tool-switch ${tool.enabled ? 'ws-tool-switch--on' : ''}`}
                                                onClick={() => onToggleTool(tool.id)}
                                            >
                                                <span className='ws-tool-switch-thumb' />
                                            </button>
                                        </header>
                                        <p className='ws-tool-card-description'>{tool.description}</p>
                                        <footer className='ws-tool-card-footer'>
                                            <span>
                                                {usage === 0
                                                    ? 'Sin agentes asignados'
                                                    : `Usada por ${usage} agente(s)`}
                                            </span>
                                            {tool.custom && (
                                                <button
                                                    type='button'
                                                    className='ws-agent-action--danger'
                                                    onClick={() => set_confirm_delete({
                                                        type: 'tool',
                                                        id: tool.id,
                                                        name: tool.name
                                                    })}
                                                >
                                                    Eliminar
                                                </button>
                                            )}
                                        </footer>
                                    </article>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            {agent_form && (
                <AgentFormModal
                    key={agent_form.agent?.id ?? 'new-agent'}
                    agent={agent_form.agent}
                    tools={tools}
                    onClose={onCloseAgentForm}
                    onSubmit={handleAgentSubmit}
                />
            )}

            {tool_form_open && (
                <ToolFormModal
                    onClose={() => set_tool_form_open(false)}
                    onSubmit={handleToolSubmit}
                />
            )}

            {confirm_delete && (
                <ConfirmDialog
                    title={`¿Eliminar ${confirm_delete.type === 'agent' ? 'agente' : 'herramienta'}?`}
                    message={confirm_delete.type === 'agent'
                        ? `“${confirm_delete.name}” se va a eliminar definitivamente.`
                        : `“${confirm_delete.name}” se va a eliminar y se quitará de los agentes que la usan.`}
                    confirm_label='Sí, eliminar'
                    onCancel={() => set_confirm_delete(null)}
                    onConfirm={handleConfirmDelete}
                />
            )}
        </div>
    )
}

export default AgentsSection
