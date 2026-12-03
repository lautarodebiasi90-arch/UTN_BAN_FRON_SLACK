import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useWorkspaceContext } from '../../Contexts/WorkspaceContext'
import { buildPeople } from './sections/sectionUtils'
import ChannelsSection from './sections/ChannelsSection'
import HomeSection from './sections/HomeSection'
import HomeSidebar from './sections/HomeSidebar'
import DirectMessagesSection from './sections/DirectMessagesSection'
import DirectMessagesSidebar from './sections/DirectMessagesSidebar'
import ActivitySection from './sections/ActivitySection'
import FilesSection from './sections/FilesSection'
import FilesSidebar from './sections/FilesSidebar'
import AgentsSection from './sections/AgentsSection'
import AgentsSidebar from './sections/AgentsSidebar'
import SlackAppSection from './sections/SlackAppSection'
import { AGENT_TABS } from './sections/agentsData'
import { DEMO_FILES, FILES_TABS } from './sections/filesData'
import useAgents from '../../hooks/useAgents'
import InvitePeopleModal from '../../Components/InvitePeopleModal/InvitePeopleModal'
import AddWorkspaceModal from '../../Components/AddWorkspaceModal/AddWorkspaceModal'
import './WorkspaceScreen.css'
import './sections/WorkspaceSections.css'

const SECTIONS = {
    CHANNELS: 'channels',
    HOME: 'home',
    DMS: 'dms',
    ACTIVITY: 'activity',
    FILES: 'files',
    AGENTS: 'agents',
    SLACK_APP: 'slack_app'
}

const INITIAL_VIEW = {
    section: SECTIONS.HOME,
    channel_id: null,
    dm_peer_id: null
}

function sameView(a, b) {
    return a.section === b.section
        && a.channel_id === b.channel_id
        && a.dm_peer_id === b.dm_peer_id
}

function WorkspaceScreen() {
    const {
        workspace_id,
        workspace_response,
        members_response,
        current_user_response,
        channels_response,
        channels_loading,
        channels_error,
        conversations_response,
        conversations_error,
        reloadMembers
    } = useWorkspaceContext()

    const [active_section, setActiveSection] = useState(INITIAL_VIEW.section)
    const [active_channel_id, setActiveChannelId] = useState(INITIAL_VIEW.channel_id)
    const [initial_dm_peer_id, setInitialDmPeerId] = useState(INITIAL_VIEW.dm_peer_id)
    const [show_create_channel, setShowCreateChannel] = useState(false)
    const [show_invite_modal, setShowInviteModal] = useState(false)
    const [show_add_workspace_modal, setShowAddWorkspaceModal] = useState(false)
    const [slack_unread_count, setSlackUnreadCount] = useState(1)
    const [files_tab, setFilesTab] = useState(FILES_TABS.ALL)
    const [files_starred_ids, setFilesStarredIds] = useState([])
    const [files_deleted_ids, setFilesDeletedIds] = useState([])
    const [files_selected_id, setFilesSelectedId] = useState(DEMO_FILES[0].id)
    const [files_notice, setFilesNotice] = useState('')
    const [sidebar_notice, setSidebarNotice] = useState('')
    const [sidebar_width, setSidebarWidth] = useState(null)
    const layout_ref = useRef(null)
    const drag_ref = useRef(null)

    // Estado de agentes y herramientas (persistido en el navegador).
    const {
        agents,
        tools,
        createAgent,
        updateAgent,
        deleteAgent,
        toggleAgent,
        createTool,
        deleteTool,
        toggleTool
    } = useAgents()
    const [agents_tab, setAgentsTab] = useState(AGENT_TABS.AGENTS)
    const [selected_agent_id, setSelectedAgentId] = useState(null)
    const [agent_form, setAgentForm] = useState(null)
    const [agents_notice, setAgentsNotice] = useState('')
    const [agents_search, setAgentsSearch] = useState('')

    // Historial de navegación para los botones Atrás / Adelante de la topbar.
    const history_ref = useRef({ entries: [INITIAL_VIEW], index: 0 })
    const [history_status, setHistoryStatus] = useState({ can_back: false, can_forward: false })

    // Buscador global de la topbar.
    const [search_query, setSearchQuery] = useState('')
    const [search_open, setSearchOpen] = useState(false)
    const search_ref = useRef(null)

    // Menú del botón "+" de la barra izquierda.
    const [show_create_menu, setShowCreateMenu] = useState(false)
    const create_menu_ref = useRef(null)

    // Menú del perfil.
    const [show_profile_menu, setShowProfileMenu] = useState(false)
    const profile_menu_ref = useRef(null)

    // Modo de enfoque: atenúa la interfaz para reducir distracciones.
    const [focus_mode, setFocusMode] = useState(false)
    const [show_tf_popover, setShowTfPopover] = useState(false)
    const tf_popover_ref = useRef(null)

    // Navegación lateral en pantallas chicas (drawer).
    const [mobile_nav_open, setMobileNavOpen] = useState(false)

    const workspace_data =
        workspace_response?.data?.workspace_selected ??
        workspace_response?.data?.workspace ??
        workspace_response?.data ??
        {}

    // Si el agente seleccionado ya no existe, mostramos el primero de la lista.
    const active_agent_id = agents.some((agent) => agent.id === selected_agent_id)
        ? selected_agent_id
        : agents[0]?.id ?? null

    const workspace_name =
        workspace_data.nombre ??
        workspace_data.workspace_name ??
        workspace_data.workspace_nombre ??
        'Espacio de trabajo'

    const { people, current_user } = buildPeople(members_response, current_user_response)
    const current_user_id = current_user_response?.data?.user?.id

    const channels = Array.isArray(channels_response?.data?.channels)
        ? channels_response.data.channels
        : []

    const active_channel =
        channels.find((channel) => channel._id === active_channel_id)
        ?? channels[0]
        ?? null

    const conversations = Array.isArray(conversations_response?.data?.conversations)
        ? conversations_response.data.conversations
        : []

    const search_results = useMemo(
        () => {
            const query = search_query.trim().toLowerCase()
            if (!query) {
                return []
            }

            const results = []
            const matched_dm_ids = new Set()

            channels.forEach((channel) => {
                const haystack = `${channel.nombre ?? ''} ${channel.descripcion ?? ''}`.toLowerCase()
                if (!haystack.includes(query)) {
                    return
                }
                results.push({
                    key: `channel-${channel._id}`,
                    kind: 'channel',
                    id: channel._id,
                    icon: '#',
                    title: `#${channel.nombre}`,
                    subtitle: channel.descripcion || 'Canal del workspace',
                    label: 'Canal'
                })
            })

            people.forEach((person) => {
                const haystack = `${person.name ?? ''} ${person.email ?? ''}`.toLowerCase()
                if (!haystack.includes(query)) {
                    return
                }
                matched_dm_ids.add(person.id)
                results.push({
                    key: `person-${person.id ?? person.name}`,
                    kind: 'person',
                    id: person.id,
                    icon: (person.name || 'M').charAt(0).toUpperCase(),
                    title: person.name,
                    subtitle: person.email || person.role || 'Miembro del workspace',
                    label: 'Persona'
                })
            })

            conversations.forEach((conversation) => {
                if (matched_dm_ids.has(conversation.id)) {
                    return
                }
                const haystack = `${conversation.name ?? ''} ${conversation.last_message ?? ''}`.toLowerCase()
                if (!haystack.includes(query)) {
                    return
                }
                results.push({
                    key: `conversation-${conversation.id}`,
                    kind: 'conversation',
                    id: conversation.id,
                    icon: '✉',
                    title: conversation.name,
                    subtitle: conversation.last_message || 'Conversación directa',
                    label: 'Conversación'
                })
            })

            agents.forEach((agent) => {
                const haystack = `${agent.name ?? ''} ${agent.description ?? ''} ${agent.channel ?? ''}`.toLowerCase()
                if (!haystack.includes(query)) {
                    return
                }
                results.push({
                    key: `agent-${agent.id}`,
                    kind: 'agent',
                    id: agent.id,
                    icon: agent.icon || '🤖',
                    title: agent.name,
                    subtitle: agent.description || 'Agente del workspace',
                    label: 'Agente'
                })
            })

            tools.forEach((tool) => {
                const haystack = `${tool.name ?? ''} ${tool.description ?? ''} ${tool.category ?? ''}`.toLowerCase()
                if (!haystack.includes(query)) {
                    return
                }
                results.push({
                    key: `tool-${tool.id}`,
                    kind: 'tool',
                    id: tool.id,
                    icon: tool.icon || '🛠️',
                    title: tool.name,
                    subtitle: tool.description || 'Herramienta de agentes',
                    label: 'Herramienta'
                })
            })

            DEMO_FILES.forEach((file) => {
                const haystack = `${file.name ?? ''} ${file.owner ?? ''} ${file.type ?? ''}`.toLowerCase()
                if (!haystack.includes(query)) {
                    return
                }
                results.push({
                    key: `file-${file.id}`,
                    kind: 'file',
                    id: file.id,
                    icon: '▤',
                    title: file.name,
                    subtitle: `${file.type} · ${file.owner}`,
                    label: 'Archivo'
                })
            })

            return results.slice(0, 8)
        },
        [search_query, channels, people, conversations, agents, tools]
    )

    useEffect(
        () => {
            function handleClickOutside(event) {
                if (search_ref.current && !search_ref.current.contains(event.target)) {
                    setSearchOpen(false)
                }
                if (create_menu_ref.current && !create_menu_ref.current.contains(event.target)) {
                    setShowCreateMenu(false)
                }
                if (profile_menu_ref.current && !profile_menu_ref.current.contains(event.target)) {
                    setShowProfileMenu(false)
                }
                if (tf_popover_ref.current && !tf_popover_ref.current.contains(event.target)) {
                    setShowTfPopover(false)
                }
            }

            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        },
        []
    )

    function currentView() {
        return {
            section: active_section,
            channel_id: active_channel_id,
            dm_peer_id: initial_dm_peer_id
        }
    }

    function applyView(view) {
        setActiveSection(view.section)
        setActiveChannelId(view.channel_id ?? null)
        setInitialDmPeerId(view.dm_peer_id ?? null)
    }

    function updateHistoryStatus() {
        const { entries, index } = history_ref.current
        setHistoryStatus({
            can_back: index > 0,
            can_forward: index < entries.length - 1
        })
    }

    function navigate(view) {
        const next_view = {
            section: view.section,
            // Si no se indica canal/persona, conservamos el actual.
            channel_id: view.channel_id ?? active_channel_id,
            dm_peer_id: view.dm_peer_id ?? initial_dm_peer_id
        }

        // Al navegar en móvil, cerramos el menú lateral.
        setMobileNavOpen(false)

        if (sameView(currentView(), next_view)) {
            return
        }

        const { entries, index } = history_ref.current
        const next_entries = [...entries.slice(0, index + 1), next_view]
        history_ref.current = { entries: next_entries, index: next_entries.length - 1 }
        applyView(next_view)
        updateHistoryStatus()
    }

    function goBack() {
        const { entries, index } = history_ref.current
        if (index <= 0) {
            return
        }
        const next_index = index - 1
        history_ref.current = { entries, index: next_index }
        applyView(entries[next_index])
        updateHistoryStatus()
    }

    function goForward() {
        const { entries, index } = history_ref.current
        if (index >= entries.length - 1) {
            return
        }
        const next_index = index + 1
        history_ref.current = { entries, index: next_index }
        applyView(entries[next_index])
        updateHistoryStatus()
    }

    function openChannel(channel_id) {
        navigate({ section: SECTIONS.HOME, channel_id })
    }

    function openDM(user_id) {
        navigate({ section: SECTIONS.DMS, dm_peer_id: user_id })
    }

    function openSearchResult(result) {
        if (result.kind === 'channel') {
            openChannel(result.id)
        } else if (result.kind === 'person' || result.kind === 'conversation') {
            openDM(result.id)
        } else if (result.kind === 'agent') {
            navigate({ section: SECTIONS.AGENTS })
            setAgentsTab(AGENT_TABS.AGENTS)
            setSelectedAgentId(result.id)
            setAgentsNotice('')
        } else if (result.kind === 'tool') {
            navigate({ section: SECTIONS.AGENTS })
            setAgentsTab(AGENT_TABS.TOOLS)
            setAgentsNotice('')
        } else if (result.kind === 'file') {
            navigate({ section: SECTIONS.FILES })
            setFilesTab(FILES_TABS.ALL)
            setFilesSelectedId(result.id)
        }

        setSearchQuery('')
        setSearchOpen(false)
    }

    function handleSearchKeyDown(event) {
        if (event.key === 'Escape') {
            setSearchOpen(false)
            return
        }
        if (event.key === 'Enter' && search_results.length > 0) {
            event.preventDefault()
            openSearchResult(search_results[0])
        }
    }

    function handleSplitPointerDown(event) {
        if (event.button !== 0) return
        event.preventDefault()
        const screen = event.currentTarget.closest('.workspace-screen')
        const start_width = sidebar_width ?? (active_section === SECTIONS.DMS ? 380 : 260)
        drag_ref.current = {
            start_x: event.clientX,
            start_width,
            screen_width: screen?.clientWidth ?? window.innerWidth
        }

        function onMove(e) {
            const drag = drag_ref.current
            if (!drag) return
            const next = Math.min(
                Math.max(drag.start_width + (e.clientX - drag.start_x), 200),
                Math.max(drag.screen_width - 260, 200)
            )
            setSidebarWidth(next)
        }

        function onUp() {
            drag_ref.current = null
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', onUp)
        }

        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
    }

    return (
        <div
            className={`workspace-screen ${active_section === SECTIONS.DMS ? 'workspace-screen--dms' : ''} ${focus_mode ? 'workspace-screen--focus' : ''}`}
            style={sidebar_width ? { '--ws-sidebar-width': `${sidebar_width}px` } : undefined}
        >
            <header className='ws-topbar'>
                <button
                    type='button'
                    className='ws-topbar-btn ws-topbar-burger'
                    aria-label={mobile_nav_open ? 'Cerrar navegación' : 'Abrir navegación'}
                    aria-expanded={mobile_nav_open}
                    onClick={() => setMobileNavOpen((open) => !open)}
                >
                    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                        {mobile_nav_open
                            ? <path d='m6 6 12 12M18 6 6 18' />
                            : <path d='M4 7h16M4 12h16M4 17h16' />}
                    </svg>
                </button>
                <div className='ws-topbar-nav'>
                    <button
                        type='button'
                        className='ws-topbar-btn'
                        aria-label='Atrás'
                        title='Atrás'
                        onClick={goBack}
                        disabled={!history_status.can_back}
                    >
                        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                            <path d='m14 6-6 6 6 6' />
                        </svg>
                    </button>
                    <button
                        type='button'
                        className='ws-topbar-btn'
                        aria-label='Adelante'
                        title='Adelante'
                        onClick={goForward}
                        disabled={!history_status.can_forward}
                    >
                        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                            <path d='m10 6 6 6-6 6' />
                        </svg>
                    </button>
                    <button type='button' className='ws-topbar-btn' aria-label='Historial'>
                        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                            <circle cx='12' cy='12' r='8' />
                            <path d='M12 7v5l3.5 2' />
                        </svg>
                    </button>
                </div>
                <div className='ws-search' ref={search_ref}>
                    <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                        <circle cx='11' cy='11' r='7' />
                        <line x1='16.5' y1='16.5' x2='21' y2='21' />
                    </svg>
                    <input
                        type='text'
                        className='ws-search-input'
                        placeholder='Describe lo que estás buscando'
                        aria-label='Buscar en el espacio de trabajo'
                        value={search_query}
                        onChange={(event) => {
                            setSearchQuery(event.target.value)
                            setSearchOpen(true)
                        }}
                        onFocus={() => setSearchOpen(true)}
                        onKeyDown={handleSearchKeyDown}
                    />
                    {search_open && search_query.trim() && (
                        <div className='ws-search-results' role='listbox' aria-label='Resultados de búsqueda'>
                            {search_results.length === 0 && (
                                <p className='ws-search-empty'>
                                    No encontramos resultados para “{search_query.trim()}”.
                                </p>
                            )}
                            {search_results.map((result) => (
                                <button
                                    key={result.key}
                                    type='button'
                                    className='ws-search-result'
                                    role='option'
                                    onClick={() => openSearchResult(result)}
                                >
                                    <span className='ws-search-result-icon'>{result.icon}</span>
                                    <span className='ws-search-result-body'>
                                        <strong>{result.title}</strong>
                                        <small>{result.subtitle}</small>
                                    </span>
                                    <span className='ws-search-result-kind'>{result.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div className='ws-topbar-side ws-topbar-side--right'>
                    <button type='button' className='ws-topbar-avatar' aria-label='Espacio de trabajo'>
                        <svg viewBox='0 0 24 24' aria-hidden='true'>
                            <path fill='#E01E5A' d='M5.9 13.6a2.1 2.1 0 1 1-2.1-2.1h2.1v2.1zm1.1 0a2.1 2.1 0 0 1 4.2 0v5.3a2.1 2.1 0 1 1-4.2 0v-5.3z' />
                            <path fill='#36C5F0' d='M10.4 6.9a2.1 2.1 0 1 1 2.1-2.1v2.1h-2.1zm0 1.1a2.1 2.1 0 0 1 0 4.2H5.2a2.1 2.1 0 1 1 0-4.2h5.2z' />
                            <path fill='#2EB67D' d='M17.1 10.4a2.1 2.1 0 1 1 2.1 2.1h-2.1v-2.1zm-1.1 0a2.1 2.1 0 0 1-4.2 0V5.2a2.1 2.1 0 1 1 4.2 0v5.2z' />
                            <path fill='#ECB22E' d='M12.6 17.1a2.1 2.1 0 1 1-2.1 2.1v-2.1h2.1zm0-1.1a2.1 2.1 0 0 1 0-4.2h5.2a2.1 2.1 0 1 1 0 4.2h-5.2z' />
                        </svg>
                    </button>
                </div>
                <div className='ws-topbar-help'>
                    <button type='button' className='ws-topbar-help-btn' aria-label='Ayuda' title='Ayuda'>
                        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                            <circle cx='12' cy='12' r='9' />
                            <path d='M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8' />
                            <circle cx='12' cy='16.6' r='0.7' fill='currentColor' stroke='none' />
                        </svg>
                    </button>
                </div>
            </header>

            {mobile_nav_open && (
                <button
                    type='button'
                    className='ws-mobile-overlay'
                    aria-label='Cerrar navegación'
                    onClick={() => setMobileNavOpen(false)}
                />
            )}

            <div className='ws-layout' ref={layout_ref}>
                <nav className='ws-rail' aria-label='Navegación principal'>
                    <div className='ws-rail-logo-wrap' ref={tf_popover_ref}>
                        <button
                            type='button'
                            className='ws-rail-logo ws-rail-logo-btn'
                            aria-haspopup='dialog'
                            aria-expanded={show_tf_popover}
                            onClick={() => setShowTfPopover((open) => !open)}
                        >
                            TF
                        </button>
                        {show_tf_popover && (
                            <div className='ws-tf-popover' role='tooltip'>
                                <p className='ws-tf-popover-title'>Trabajo final</p>
                                <div className='ws-create-menu-sep' role='separator' />
                                <p className='ws-tf-popover-strong'>Nunca te pierdas una notificación</p>
                                <p className='ws-tf-popover-text'>
                                    Conseguí la <span className='ws-workspace-menu-link'>aplicación de Slack</span> para ver notificaciones de tus otros espacios de trabajo
                                </p>
                                <div className='ws-create-menu-sep' role='separator' />
                                <button
                                    type='button'
                                    className='ws-tf-popover-footer ws-tf-popover-action'
                                    onClick={() => {
                                        setShowTfPopover(false)
                                        setShowAddWorkspaceModal(true)
                                    }}
                                >
                                    <span className='ws-tf-popover-add' aria-hidden='true'>+</span>
                                    <span>Agregar un espacio de trabajo</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className='ws-rail-items'>
                        <button type='button' className='ws-rail-item'>
                            <span className='ws-rail-icon'>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                                    <rect x='4' y='5' width='16' height='14' rx='4' />
                                    <circle cx='9' cy='11' r='1' fill='currentColor' stroke='none' />
                                    <circle cx='15' cy='11' r='1' fill='currentColor' stroke='none' />
                                    <path d='M9 15c1.8 1.4 4.2 1.4 6 0' />
                                    <path d='M12 5V2.5' />
                                </svg>
                            </span>
                            <span className='ws-rail-label'>Slackbot</span>
                        </button>

                        <button
                            type='button'
                            className={`ws-rail-item ${active_section === SECTIONS.HOME || active_section === SECTIONS.CHANNELS || active_section === SECTIONS.SLACK_APP ? 'ws-rail-item--active' : ''}`}
                            onClick={() => navigate({ section: SECTIONS.HOME })}
                        >
                            <span className='ws-rail-icon'>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                                    <path d='M3 11.5 12 4l9 7.5' />
                                    <path d='M5.5 10.5V20h13v-9.5' />
                                    <path d='M10 20v-5h4v5' />
                                </svg>
                            </span>
                            <span className='ws-rail-label'>Inicio</span>
                        </button>

                        <button
                            type='button'
                            className={`ws-rail-item ${active_section === SECTIONS.DMS ? 'ws-rail-item--active' : ''}`}
                            onClick={() => navigate({ section: SECTIONS.DMS })}
                        >
                            <span className='ws-rail-icon'>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                                    <path d='M4 5.5h16v11H9l-5 4v-15Z' />
                                    <path d='M8 10h8M8 13h5' />
                                </svg>
                                {conversations.length > 0 && (
                                    <span className='ws-rail-badge'>{conversations.length}</span>
                                )}
                            </span>
                            <span className='ws-rail-label'>Mensajes<br />directos</span>
                        </button>

                        <button
                            type='button'
                            className={`ws-rail-item ${active_section === SECTIONS.ACTIVITY ? 'ws-rail-item--active' : ''}`}
                            onClick={() => navigate({ section: SECTIONS.ACTIVITY })}
                        >
                            <span className='ws-rail-icon'>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                                    <path d='M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z' />
                                    <path d='M10 20a2 2 0 0 0 4 0' />
                                </svg>
                            </span>
                            <span className='ws-rail-label'>Actividad</span>
                        </button>

                        <button
                            type='button'
                            className={`ws-rail-item ${active_section === SECTIONS.FILES ? 'ws-rail-item--active' : ''}`}
                            onClick={() => navigate({ section: SECTIONS.FILES })}
                        >
                            <span className='ws-rail-icon'>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
                                    <path d='M7 3h7l4 4v14H7V3Z' />
                                    <path d='M14 3v4h4' />
                                    <path d='M4 7h7l4 4v10H4V7Z' />
                                </svg>
                            </span>
                            <span className='ws-rail-label'>Archivos</span>
                        </button>

                        <button
                            type='button'
                            className={`ws-rail-item ${active_section === SECTIONS.AGENTS ? 'ws-rail-item--active' : ''}`}
                            onClick={() => {
                                navigate({ section: SECTIONS.AGENTS })
                                setAgentsNotice('')
                            }}
                        >
                            <span className='ws-rail-icon'>
                                <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
                                    <circle cx='6' cy='6' r='1.5' /><circle cx='12' cy='6' r='1.5' /><circle cx='18' cy='6' r='1.5' />
                                    <circle cx='6' cy='12' r='1.5' /><circle cx='12' cy='12' r='1.5' /><circle cx='18' cy='12' r='1.5' />
                                    <circle cx='6' cy='18' r='1.5' /><circle cx='12' cy='18' r='1.5' /><circle cx='18' cy='18' r='1.5' />
                                </svg>
                            </span>
                            <span className='ws-rail-label'>Agentes y<br />herramientas</span>
                        </button>
                    </div>

                    <div className='ws-rail-bottom'>
                        <div className='ws-rail-create' ref={create_menu_ref}>
                            <button
                                type='button'
                                className='ws-rail-round'
                                aria-label='Agregar'
                                aria-haspopup='menu'
                                aria-expanded={show_create_menu}
                                onClick={() => setShowCreateMenu((open) => !open)}
                            >
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                                    <path d='M12 5v14M5 12h14' />
                                </svg>
                            </button>
                            {show_create_menu && (
                                <div className='ws-create-menu' role='menu' aria-label='Crear'>
                                    <p className='ws-create-menu-title'>Crear</p>
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            navigate({ section: SECTIONS.DMS })
                                        }}
                                    >
                                        <span className='ws-create-menu-icon ws-create-menu-icon--violet' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <path d='M4 5.5h16v11H9l-5 4v-15Z' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Mensaje</strong>
                                            <small>Iniciá una conversación en un mensaje directo</small>
                                        </span>
                                    </button>
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            navigate({ section: SECTIONS.HOME })
                                            setShowCreateChannel(true)
                                        }}
                                    >
                                        <span className='ws-create-menu-icon ws-create-menu-icon--gray' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <path d='M4 8h16M4 12h10M4 16h7' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Canal</strong>
                                            <small>Iniciá una conversación grupal por tema</small>
                                        </span>
                                    </button>
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            setSidebarNotice('Las juntas de video o audio todavía no están disponibles en esta versión.')
                                        }}
                                    >
                                        <span className='ws-create-menu-icon ws-create-menu-icon--green' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <path d='M15 10l4-2v8l-4-2v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1Z' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Junta</strong>
                                            <small>Iniciá una conversación de video o de audio</small>
                                        </span>
                                    </button>
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            setSidebarNotice('Canvas todavía no está disponible en esta versión.')
                                        }}
                                    >
                                        <span className='ws-create-menu-icon ws-create-menu-icon--blue' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <rect x='4' y='4' width='16' height='16' rx='2' />
                                                <path d='M8 8h8M8 12h8M8 16h5' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Canvas</strong>
                                            <small>Creá y compartí contenido</small>
                                        </span>
                                    </button>
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            setSidebarNotice('Las listas todavía no están disponibles en esta versión.')
                                        }}
                                    >
                                        <span className='ws-create-menu-icon ws-create-menu-icon--yellow' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <path d='M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Lista</strong>
                                            <small>Controlá y administrá proyectos</small>
                                        </span>
                                    </button>
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            setSidebarNotice('Los flujos de trabajo todavía no están disponibles en esta versión.')
                                        }}
                                    >
                                        <span className='ws-create-menu-icon ws-create-menu-icon--pink' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <path d='M7 7h4v4H7zM13 13h4v4h-4zM11 9h4a2 2 0 0 1 2 2v2' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Flujo de trabajo</strong>
                                            <small>Automatizá tareas diarias</small>
                                        </span>
                                    </button>
                                    <div className='ws-create-menu-sep' role='separator' />
                                    <button
                                        type='button'
                                        className='ws-create-menu-item'
                                        role='menuitem'
                                        onClick={() => {
                                            setShowCreateMenu(false)
                                            setShowInviteModal(true)
                                        }}
                                    >
                                        <span className='ws-create-menu-icon' aria-hidden='true'>
                                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
                                                <circle cx='9' cy='8' r='3' />
                                                <path d='M3 19a6 6 0 0 1 12 0M16 11h6M19 8v6' />
                                            </svg>
                                        </span>
                                        <span className='ws-create-menu-text'>
                                            <strong>Invitar personas</strong>
                                        </span>
                                    </button>
                                </div>
                            )}
                        </div>
                        <button
                            type='button'
                            className={`ws-rail-round ${focus_mode ? 'ws-rail-round--active' : ''}`}
                            aria-label='Modo de enfoque'
                            aria-pressed={focus_mode}
                            title={focus_mode ? 'Desactivar modo de enfoque' : 'Activar modo de enfoque'}
                            onClick={() => setFocusMode((active) => !active)}
                        >
                            <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
                                <path d='M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z' />
                            </svg>
                        </button>
                        <div className='ws-rail-create' ref={profile_menu_ref}>
                            <button
                                type='button'
                                className='ws-rail-profile'
                                aria-label='Perfil'
                                aria-haspopup='menu'
                                aria-expanded={show_profile_menu}
                                onClick={() => setShowProfileMenu((open) => !open)}
                            >
                                <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
                                    <circle cx='12' cy='9' r='3.5' />
                                    <path d='M5.5 20a6.5 6.5 0 0 1 13 0Z' />
                                </svg>
                                <span className='ws-rail-profile-badge' aria-hidden='true' />
                            </button>
                            {show_profile_menu && (
                                <div className='ws-create-menu ws-profile-menu' role='menu' aria-label='Perfil'>
                                    <div className='ws-profile-menu-header'>
                                        <strong>{current_user.name || 'Usuario'}</strong>
                                        <span><span className='ws-profile-status-dot' aria-hidden='true' />Disponible</span>
                                    </div>
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Actualiza tu estado</button>
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Cambiar a ausente</button>
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Notificaciones</button>
                                    <div className='ws-create-menu-sep' role='separator' />
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Perfil</button>
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Preferencias</button>
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Ajustes de la cuenta</button>
                                    <div className='ws-create-menu-sep' role='separator' />
                                    <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowProfileMenu(false)}>Cerrar sesión de trabajo</button>
                                </div>
                            )}
                        </div>
                    </div>
                </nav>

                {active_section !== SECTIONS.ACTIVITY && (
                    <>
                        <aside className={`ws-sidebar ${active_section === SECTIONS.FILES || active_section === SECTIONS.AGENTS || active_section === SECTIONS.DMS ? 'ws-sidebar--files' : ''} ${active_section === SECTIONS.DMS ? 'ws-sidebar--dms' : ''} ${mobile_nav_open ? 'ws-sidebar--open' : ''}`}>
                            {active_section === SECTIONS.FILES ? (
                                <FilesSidebar
                                    active_tab={files_tab}
                                    onSelectTab={setFilesTab}
                                    starred_ids={files_starred_ids}
                                    deleted_ids={files_deleted_ids}
                                    onSelectStarredFile={(file_id) => {
                                        setFilesTab(FILES_TABS.STARRED)
                                        setFilesSelectedId(file_id)
                                    }}
                                    onOpenUpload={() => setFilesNotice('La subida real de archivos todavía no está disponible en esta versión.')}
                                    onOpenSettings={() => setFilesNotice('Los permisos y preferencias de archivos se configuran desde el administrador del workspace.')}
                                />
                            ) : active_section === SECTIONS.AGENTS ? (
                                <AgentsSidebar
                                    active_tab={agents_tab}
                                    search_query={agents_search}
                                    onChangeSearch={setAgentsSearch}
                                    onSelectTab={(tab) => {
                                        setAgentsTab(tab)
                                        setAgentsNotice('')
                                    }}
                                    onCreateAgent={() => {
                                        navigate({ section: SECTIONS.AGENTS })
                                        setAgentsNotice('')
                                        setAgentForm({ agent: null })
                                    }}
                                />
                            ) : active_section === SECTIONS.DMS ? (
                                <DirectMessagesSidebar
                                    selected_peer_id={initial_dm_peer_id}
                                    onSelectPeer={(peer_id) => navigate({ section: SECTIONS.DMS, dm_peer_id: peer_id })}
                                />
                            ) : (
                                <HomeSidebar
                                    workspace_name={workspace_name}
                                    channels={channels}
                                    channels_loading={channels_loading}
                                    channels_error={channels_error}
                                    active_channel_id={active_channel?._id ?? null}
                                    is_slack_app_active={active_section === SECTIONS.SLACK_APP}
                                    slack_unread_count={slack_unread_count}
                                    onOpenChannel={openChannel}
                                    onOpenCreateChannel={() => {
                                        navigate({ section: SECTIONS.HOME })
                                        setShowCreateChannel(true)
                                    }}
                                    people={people}
                                    current_user={current_user}
                                    conversations_error={conversations_error}
                                    onOpenDM={openDM}
                                    onOpenInvite={() => setShowInviteModal(true)}
                                    onOpenActivity={() => navigate({ section: SECTIONS.ACTIVITY })}
                                    onOpenSlackApp={() => {
                                        setSlackUnreadCount(0)
                                        navigate({ section: SECTIONS.SLACK_APP })
                                    }}
                                    onShowTrialInfo={() => setSidebarNotice('Plan de prueba del espacio de trabajo activo.')}
                                />
                            )}
                        </aside>

                        <div className='ws-splitter' aria-label='Controlar corte violeta y blanco'>
                            <div
                                className='ws-splitter-handle'
                                role='separator'
                                aria-orientation='vertical'
                                aria-label='Mover corte violeta y blanco'
                                title='Arrastrar para mover'
                                onPointerDown={handleSplitPointerDown}
                            >
                                <span className='ws-splitter-grip' aria-hidden='true' />
                            </div>
                        </div>
                    </>
                )}

                <main className='ws-main'>
                    {sidebar_notice && active_section !== SECTIONS.FILES && (
                        <div className='ws-file-notice ws-dm-notice' role='status'>
                            <span>{sidebar_notice}</span>
                            <button type='button' onClick={() => setSidebarNotice('')} aria-label='Cerrar aviso'>×</button>
                        </div>
                    )}
                    {(active_section === SECTIONS.CHANNELS || active_section === SECTIONS.HOME) && (
                        <HomeSection
                            active_channel_id={active_channel?._id ?? null}
                            show_create_channel={show_create_channel}
                            onOpenCreateChannel={() => setShowCreateChannel(true)}
                            onCloseCreateChannel={() => setShowCreateChannel(false)}
                            onChannelCreated={(channel) => navigate({ section: SECTIONS.HOME, channel_id: channel._id })}
                            onOpenInvite={() => setShowInviteModal(true)}
                            onNavigate={(section) => navigate({ section })}
                        />
                    )}
                    {active_section === SECTIONS.SLACK_APP && (
                        <SlackAppSection onOpenInvite={() => setShowInviteModal(true)} />
                    )}
                    {active_section === SECTIONS.DMS && (
                        <DirectMessagesSection
                            initial_peer_id={initial_dm_peer_id}
                            onSelectPeer={(peer_id) => navigate({ section: SECTIONS.DMS, dm_peer_id: peer_id })}
                        />
                    )}
                    {active_section === SECTIONS.ACTIVITY && <ActivitySection />}
                    {active_section === SECTIONS.FILES && (
                        <FilesSection
                            active_tab={files_tab}
                            onSelectTab={setFilesTab}
                            starred_ids={files_starred_ids}
                            onChangeStarredIds={setFilesStarredIds}
                            deleted_ids={files_deleted_ids}
                            onChangeDeletedIds={setFilesDeletedIds}
                            selected_file_id={files_selected_id}
                            onSelectFile={setFilesSelectedId}
                            notice={files_notice}
                            onChangeNotice={setFilesNotice}
                        />
                    )}
                    {active_section === SECTIONS.AGENTS && (
                        <AgentsSection
                            agents={agents}
                            tools={tools}
                            active_tab={agents_tab}
                            sidebar_search={agents_search}
                            onSelectTab={(tab) => {
                                setAgentsTab(tab)
                                setAgentsNotice('')
                            }}
                            selected_agent_id={active_agent_id}
                            onSelectAgent={setSelectedAgentId}
                            agent_form={agent_form}
                            onOpenAgentForm={(agent) => setAgentForm({ agent: agent ?? null })}
                            onCloseAgentForm={() => setAgentForm(null)}
                            onCreateAgent={createAgent}
                            onUpdateAgent={updateAgent}
                            onDeleteAgent={deleteAgent}
                            onToggleAgent={toggleAgent}
                            onCreateTool={createTool}
                            onDeleteTool={deleteTool}
                            onToggleTool={toggleTool}
                            notice={agents_notice}
                            onChangeNotice={setAgentsNotice}
                        />
                    )}
                </main>
            </div>

            {show_invite_modal && (
                <InvitePeopleModal
                    workspace_id={workspace_id ?? workspace_data._id ?? workspace_data.id}
                    workspace_name={workspace_name}
                    channels={channels}
                    onClose={() => setShowInviteModal(false)}
                    onInvited={() => reloadMembers?.()}
                />
            )}

            {show_add_workspace_modal && (
                <AddWorkspaceModal
                    current_workspace_id={workspace_id ?? workspace_data._id ?? workspace_data.id}
                    onClose={() => setShowAddWorkspaceModal(false)}
                />
            )}
        </div>
    )
}

export default WorkspaceScreen
