import React, { useMemo, useState } from 'react'
import { useWorkspaceContext } from '../../../Contexts/WorkspaceContext'
import { buildPeople, formatDate, MemberAvatar } from './sectionUtils'
import './WorkspaceSections.css'

const ACTIVITY_TABS = [
    { id: 'all', label: 'Todo', icon: null },
    { id: 'dms', label: 'Mensajes directos', icon: 'dms' },
    { id: 'mentions', label: 'Menciones', icon: 'mentions' },
    { id: 'threads', label: 'Hilos de tus conversaciones', icon: 'threads' }
]

const SOURCE_FILTERS = [
    { id: 'notifications', label: 'Actividad y mensajes' },
    { id: 'channel', label: 'Canales creados' },
    { id: 'member', label: 'Miembros unidos' }
]

function DmsTabIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M11.5 11.5h2l2 1.8V5.5A1.5 1.5 0 0 0 14 4H8.5' />
            <path d='M3.5 6.5A1.5 1.5 0 0 1 5 5h6a1.5 1.5 0 0 1 1.5 1.5v4.5A1.5 1.5 0 0 1 11 12.5H6l-2.5 2V6.5Z' />
        </svg>
    )
}

function MentionsTabIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <circle cx='9' cy='9' r='2.8' />
            <path d='M11.8 6.2v3.6a1.9 1.9 0 0 0 3.7.5A6.5 6.5 0 1 0 12 14.8' />
        </svg>
    )
}

function ThreadsTabIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M3.5 4.5A1.5 1.5 0 0 1 5 3h8a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 13 13H7l-3.5 2.5v-11Z' />
            <path d='M6.5 7h5M6.5 9.5h3.5' />
        </svg>
    )
}

function UnreadBtnIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M10.5 3.5H5A1.5 1.5 0 0 0 3.5 5v8A1.5 1.5 0 0 0 5 14.5h8A1.5 1.5 0 0 0 14.5 13V7.5' />
            <path d='M6.5 8h4M6.5 11h5' />
            <circle cx='13.5' cy='4.5' r='2' fill='currentColor' stroke='none' />
        </svg>
    )
}

function FilterLinesIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' aria-hidden='true'>
            <path d='M3 5h12M5 9h8M7 13h4' />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' aria-hidden='true'>
            <circle cx='8' cy='8' r='4.8' />
            <path d='m11.7 11.7 3.3 3.3' />
        </svg>
    )
}

function SplitViewIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <rect x='2.5' y='3.5' width='13' height='11' rx='2' />
            <path d='M7 3.5v11' />
            <path d='M9.5 7h4M9.5 10h3' />
        </svg>
    )
}

function ListViewIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true'>
            <path d='M3.5 5.5h11M3.5 9h11M3.5 12.5h11' />
        </svg>
    )
}

function MoreDotsIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='currentColor' aria-hidden='true'>
            <circle cx='9' cy='4.2' r='1.2' />
            <circle cx='9' cy='9' r='1.2' />
            <circle cx='9' cy='13.8' r='1.2' />
        </svg>
    )
}

function ChevronDownIcon() {
    return (
        <svg viewBox='0 0 14 14' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='m3.5 5.2 3.5 3.6 3.5-3.6' />
        </svg>
    )
}

function GreenCheckBadge() {
    return (
        <span className='ws-activity-check-badge' aria-hidden='true'>
            <svg viewBox='0 0 24 24' fill='none' stroke='#FFFFFF' strokeWidth='3.2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='m5.5 12.5 4.2 4.2 8.8-9.2' />
            </svg>
        </span>
    )
}

function renderTabIcon(icon) {
    if (icon === 'dms') return <DmsTabIcon />
    if (icon === 'mentions') return <MentionsTabIcon />
    if (icon === 'threads') return <ThreadsTabIcon />
    return null
}

function ActivitySection() {
    const {
        members_response,
        current_user_response,
        channels_response,
        conversations_response
    } = useWorkspaceContext()

    const [active_tab, setActiveTab] = useState('all')
    const [source_filter, setSourceFilter] = useState('notifications')
    const [unread_only, setUnreadOnly] = useState(false)
    const [view_mode, setViewMode] = useState('list')
    const [show_filter_menu, setShowFilterMenu] = useState(false)
    const [show_search, setShowSearch] = useState(false)
    const [search_query, setSearchQuery] = useState('')
    const [selected_ids, setSelectedIds] = useState([])
    const [read_ids, setReadIds] = useState([])
    const [active_event_id, setActiveEventId] = useState(null)

    const { people } = buildPeople(members_response, current_user_response)
    const channels = Array.isArray(channels_response?.data?.channels) ? channels_response.data.channels : []
    const conversations = Array.isArray(conversations_response?.data?.conversations)
        ? conversations_response.data.conversations
        : []

    const events = useMemo(
        () => {
            const channel_events = channels.map((channel) => ({
                id: `channel-${channel._id}`,
                tab: 'all',
                source: 'channel',
                type: 'channel',
                icon: '#',
                actor: null,
                action: `creó el canal #${channel.nombre}`,
                detail: channel.descripcion || 'Nuevo canal del workspace',
                date: channel.fecha_creacion,
                avatar_name: null
            }))

            const message_events = conversations.map((conversation) => ({
                id: `message-${conversation.id}`,
                tab: 'dms',
                source: 'notifications',
                type: 'message',
                icon: '✉',
                actor: conversation.name,
                action: 'te envió un mensaje directo',
                detail: conversation.last_message,
                date: conversation.last_message_at,
                avatar_name: conversation.name
            }))

            const member_events = people.map((person) => ({
                id: `member-${person.id ?? person.name}`,
                tab: 'all',
                source: 'member',
                type: 'member',
                icon: '＋',
                actor: person.name,
                action: 'se unió al workspace',
                detail: person.role ? `Rol: ${person.role}` : person.email,
                date: person.joined_at,
                avatar_name: person.name
            }))

            return [...message_events, ...channel_events, ...member_events]
                .filter((event) => event.date)
                .sort((a, b) => new Date(b.date) - new Date(a.date))
        },
        [channels, conversations, people]
    )

    const visible_events = useMemo(
        () => {
            const normalized_search = search_query.trim().toLowerCase()

            return events.filter((event) => {
                if (source_filter === 'notifications') {
                    if (event.source !== 'notifications') return false
                    if (active_tab === 'dms' && event.tab !== 'dms') return false
                    if (active_tab === 'mentions' && event.tab !== 'mentions') return false
                    if (active_tab === 'threads' && event.tab !== 'threads') return false
                } else if (event.source !== source_filter) {
                    return false
                }

                if (unread_only && read_ids.includes(event.id)) {
                    return false
                }

                if (normalized_search) {
                    const haystack = `${event.actor ?? ''} ${event.action} ${event.detail ?? ''}`.toLowerCase()
                    if (!haystack.includes(normalized_search)) return false
                }

                return true
            })
        },
        [events, source_filter, active_tab, unread_only, read_ids, search_query]
    )

    const all_selected = visible_events.length > 0 && visible_events.every((event) => selected_ids.includes(event.id))
    const selected_event = visible_events.find((event) => event.id === active_event_id) ?? visible_events[0] ?? null

    function toggleSelectAll() {
        if (visible_events.length === 0) return
        if (all_selected) {
            setSelectedIds([])
        } else {
            setSelectedIds(visible_events.map((event) => event.id))
        }
    }

    function toggleSelectOne(event_id) {
        setSelectedIds((previous) => previous.includes(event_id)
            ? previous.filter((id) => id !== event_id)
            : [...previous, event_id]
        )
    }

    function markAsRead(event_id) {
        setReadIds((previous) => previous.includes(event_id) ? previous : [...previous, event_id])
    }

    function markSelectedAsRead() {
        if (selected_ids.length === 0) return
        setReadIds((previous) => Array.from(new Set([...previous, ...selected_ids])))
        setSelectedIds([])
    }

    return (
        <div className='ws-activity'>
            <header className='ws-activity-header'>
                <h1 className='ws-activity-title'>Actividad</h1>
                <div className='ws-activity-header-actions'>
                    <div className='ws-activity-view-toggle' role='group' aria-label='Modo de vista'>
                        <button
                            type='button'
                            className={`ws-activity-view-btn ${view_mode === 'split' ? 'ws-activity-view-btn--active' : ''}`}
                            aria-label='Vista dividida'
                            title='Vista dividida'
                            onClick={() => setViewMode('split')}
                        >
                            <SplitViewIcon />
                        </button>
                        <button
                            type='button'
                            className={`ws-activity-view-btn ${view_mode === 'list' ? 'ws-activity-view-btn--active' : ''}`}
                            aria-label='Vista de lista'
                            title='Vista de lista'
                            onClick={() => setViewMode('list')}
                        >
                            <ListViewIcon />
                        </button>
                    </div>
                    <button
                        type='button'
                        className='ws-activity-more-btn'
                        aria-label='Más opciones de actividad'
                        title='Más opciones'
                        onClick={() => {
                            if (visible_events.length > 0) {
                                setReadIds((previous) => Array.from(new Set([
                                    ...previous,
                                    ...visible_events.map((event) => event.id)
                                ])))
                            }
                        }}
                    >
                        <MoreDotsIcon />
                    </button>
                </div>
            </header>

            <nav className='ws-activity-tabs' aria-label='Categorías de actividad'>
                {ACTIVITY_TABS.map((tab) => (
                    <button
                        type='button'
                        key={tab.id}
                        className={`ws-activity-tab ${active_tab === tab.id ? 'ws-activity-tab--active' : ''}`}
                        onClick={() => {
                            setActiveTab(tab.id)
                            setSourceFilter('notifications')
                        }}
                    >
                        {tab.icon && (
                            <span className='ws-activity-tab-icon'>{renderTabIcon(tab.icon)}</span>
                        )}
                        <span>{tab.label}</span>
                    </button>
                ))}
                <button
                    type='button'
                    className='ws-activity-tab-add'
                    aria-label='Agregar filtro de actividad'
                    title='Ver historial del workspace'
                    onClick={() => setShowFilterMenu((previous) => !previous)}
                >
                    +
                </button>
            </nav>

            <div className='ws-activity-toolbar'>
                <button
                    type='button'
                    className='ws-activity-tool-btn'
                    aria-label='Seleccionar elementos'
                    title={all_selected ? 'Deseleccionar todo' : 'Seleccionar todo'}
                    onClick={toggleSelectAll}
                >
                    <span className={`ws-activity-checkbox-box ${all_selected ? 'ws-activity-checkbox-box--checked' : ''}`} />
                    <span className='ws-activity-tool-chevron'><ChevronDownIcon /></span>
                </button>

                <button
                    type='button'
                    className={`ws-activity-tool-btn ${unread_only ? 'ws-activity-tool-btn--active' : ''}`}
                    onClick={() => setUnreadOnly((previous) => !previous)}
                >
                    <span className='ws-activity-tool-icon'><UnreadBtnIcon /></span>
                    <span>Sin leer</span>
                </button>

                <div className='ws-activity-filter-wrap'>
                    <button
                        type='button'
                        className={`ws-activity-tool-btn ${source_filter !== 'notifications' ? 'ws-activity-tool-btn--active' : ''}`}
                        aria-label='Filtrar origen de actividad'
                        aria-expanded={show_filter_menu}
                        onClick={() => setShowFilterMenu((previous) => !previous)}
                    >
                        <span className='ws-activity-tool-icon'><FilterLinesIcon /></span>
                        <span className='ws-activity-tool-chevron'><ChevronDownIcon /></span>
                    </button>

                    {show_filter_menu && (
                        <div className='ws-activity-filter-menu' role='menu'>
                            {SOURCE_FILTERS.map((option) => (
                                <button
                                    key={option.id}
                                    type='button'
                                    role='menuitem'
                                    className={`ws-activity-filter-option ${source_filter === option.id ? 'ws-activity-filter-option--active' : ''}`}
                                    onClick={() => {
                                        setSourceFilter(option.id)
                                        setShowFilterMenu(false)
                                    }}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    type='button'
                    className={`ws-activity-tool-btn ws-activity-tool-btn--icon ${show_search ? 'ws-activity-tool-btn--active' : ''}`}
                    aria-label='Buscar en actividad'
                    onClick={() => {
                        setShowSearch((previous) => !previous)
                        if (show_search) setSearchQuery('')
                    }}
                >
                    <span className='ws-activity-tool-icon'><SearchIcon /></span>
                </button>

                {show_search && (
                    <input
                        type='search'
                        className='ws-activity-search-input'
                        placeholder='Buscar actividad...'
                        aria-label='Buscar actividad'
                        value={search_query}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        autoFocus
                    />
                )}

                {selected_ids.length > 0 && (
                    <button
                        type='button'
                        className='ws-activity-mark-read'
                        onClick={markSelectedAsRead}
                    >
                        Marcar {selected_ids.length} como leído(s)
                    </button>
                )}
            </div>

            <div className={`ws-activity-body-wrap ${view_mode === 'split' && visible_events.length > 0 ? 'ws-activity-body-wrap--split' : ''}`}>
                {visible_events.length === 0 ? (
                    <div className='ws-activity-empty'>
                        <GreenCheckBadge />
                        <h2>Estás al día</h2>
                        <p>
                            Parece que todo está tranquilo por ahora. Cuando haya actividad nueva, la encontrarás aquí.
                        </p>
                    </div>
                ) : (
                    <>
                        <ol className='ws-activity-feed'>
                            {visible_events.map((event) => {
                                const is_read = read_ids.includes(event.id)
                                const is_selected = selected_ids.includes(event.id)
                                const is_active = selected_event?.id === event.id
                                return (
                                    <li
                                        className={`ws-activity-item ${!is_read ? 'ws-activity-item--unread' : ''} ${view_mode === 'split' && is_active ? 'ws-activity-item--active' : ''}`}
                                        key={event.id}
                                        onClick={() => {
                                            setActiveEventId(event.id)
                                            markAsRead(event.id)
                                        }}
                                    >
                                        <input
                                            type='checkbox'
                                            className='ws-activity-row-check'
                                            checked={is_selected}
                                            aria-label={`Seleccionar actividad ${event.action}`}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={() => toggleSelectOne(event.id)}
                                        />
                                        <span className={`ws-activity-avatar ws-activity-avatar--${event.type}`}>
                                            {event.avatar_name
                                                ? <MemberAvatar name={event.avatar_name} size='large' />
                                                : event.icon}
                                        </span>
                                        <div className='ws-activity-body'>
                                            <p className='ws-activity-line'>
                                                {event.actor && <strong>{event.actor}</strong>} {event.action}
                                            </p>
                                            <p className='ws-activity-detail'>{event.detail}</p>
                                        </div>
                                        <time className='ws-activity-time'>{formatDate(event.date)}</time>
                                    </li>
                                )
                            })}
                        </ol>

                        {view_mode === 'split' && selected_event && (
                            <aside className='ws-activity-split-detail'>
                                <div className='ws-activity-split-head'>
                                    <span className={`ws-activity-avatar ws-activity-avatar--${selected_event.type}`}>
                                        {selected_event.avatar_name
                                            ? <MemberAvatar name={selected_event.avatar_name} size='large' />
                                            : selected_event.icon}
                                    </span>
                                    <div>
                                        <strong>{selected_event.actor || 'Workspace'}</strong>
                                        <small>{formatDate(selected_event.date)}</small>
                                    </div>
                                </div>
                                <p className='ws-activity-split-action'>{selected_event.action}</p>
                                <p className='ws-activity-split-text'>{selected_event.detail}</p>
                            </aside>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default ActivitySection
