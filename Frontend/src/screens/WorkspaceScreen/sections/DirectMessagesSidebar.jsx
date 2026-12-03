import React, { useEffect, useRef, useState } from 'react'
import { useWorkspaceContext } from '../../../Contexts/WorkspaceContext'
import { buildPeople } from './sectionUtils'

function SlackDefaultAvatar({ size = 'medium' }) {
    return (
        <span className={`ws-dm-slack-avatar ws-dm-slack-avatar--${size}`} aria-hidden='true'>
            <svg viewBox='0 0 36 36' fill='none'>
                <rect width='36' height='36' rx='6' fill='#F2F6FA' />
                <circle cx='18' cy='13.5' r='5.8' fill='#1D9BD1' />
                <path d='M7.5 32c.8-6.1 5.1-9.6 10.5-9.6s9.7 3.5 10.5 9.6H7.5Z' fill='#1D9BD1' />
            </svg>
        </span>
    )
}

function ComposeIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M11 3.5H5A1.5 1.5 0 0 0 3.5 5v10A1.5 1.5 0 0 0 5 16.5h10a1.5 1.5 0 0 0 1.5-1.5V9' />
            <path d='M15.2 2.8a1.5 1.5 0 0 1 2.1 2.1L10.5 11.7l-2.8.7.7-2.8 6.8-6.8Z' />
        </svg>
    )
}

function SearchFilterIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true'>
            <path d='M3 5.5h5M3 9h3.5M3 12.5h4.5' />
            <circle cx='12.5' cy='10.5' r='3.5' />
            <path d='m15 13 2.5 2.5' />
        </svg>
    )
}

function DirectMessagesSidebar({ selected_peer_id, onSelectPeer }) {
    const {
        members_response,
        current_user_response,
        conversations_response,
        conversations_error
    } = useWorkspaceContext()

    const [search, setSearch] = useState('')
    const [unread_only, setUnreadOnly] = useState(false)
    const [show_title_menu, setShowTitleMenu] = useState(false)
    const search_input_ref = useRef(null)
    const title_menu_ref = useRef(null)

    useEffect(() => {
        function handleClickOutside(event) {
            if (title_menu_ref.current && !title_menu_ref.current.contains(event.target)) {
                setShowTitleMenu(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const { people, current_user } = buildPeople(members_response, current_user_response)
    const other_contacts = people.filter((person) => person.id !== current_user.id)

    const conversations = Array.isArray(conversations_response?.data?.conversations)
        ? conversations_response.data.conversations
        : []

    const conversation_by_user = new Map(
        conversations.map((conversation) => [conversation.id, conversation])
    )

    const self_entry = {
        id: current_user.id,
        name: current_user.name || 'Tú',
        is_self: true,
        preview: 'Este es tu espacio. Redacta borradores de mensajes, haz una lista de tus tareas pendientes o ten a mano enlaces y archivos.'
    }

    const peer_entries = other_contacts.map((contact) => {
        const conversation = conversation_by_user.get(contact.id)
        return {
            id: contact.id,
            name: contact.name,
            is_self: false,
            preview: conversation?.last_message || contact.email || 'Sin mensajes todavía.',
            has_unread: Boolean(conversation?.unread_count)
        }
    })

    const normalized_search = search.trim().toLowerCase()
    const visible_entries = [self_entry, ...peer_entries].filter((entry) => {
        if (unread_only && !entry.has_unread && !entry.is_self) {
            return false
        }
        if (normalized_search) {
            const haystack = `${entry.name} ${entry.preview}`.toLowerCase()
            if (!haystack.includes(normalized_search)) return false
        }
        return true
    })

    const effective_selected_id = selected_peer_id ?? current_user.id

    return (
        <div className='ws-dms-sidebar'>
            <div className='ws-dms-sidebar-header'>
                <div className='ws-dms-title-menu-wrap' ref={title_menu_ref}>
                    <button
                        type='button'
                        className='ws-dms-sidebar-title-btn'
                        aria-haspopup='menu'
                        aria-expanded={show_title_menu}
                        onClick={() => setShowTitleMenu((open) => !open)}
                    >
                        <span>Mensajes directos</span>
                        <span className='ws-dms-sidebar-chevron' aria-hidden='true'>⌄</span>
                    </button>
                    {show_title_menu && (
                        <div className='ws-dms-title-menu' role='menu'>
                            <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowTitleMenu(false)}>Administrar VIP</button>
                            <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowTitleMenu(false)}>Filtrar conversaciones</button>
                        </div>
                    )}
                </div>

                <div className='ws-dms-sidebar-controls'>
                    <label className='ws-dms-unread-toggle'>
                        <span>Sin leer</span>
                        <button
                            type='button'
                            role='switch'
                            aria-checked={unread_only}
                            aria-label='Filtrar mensajes sin leer'
                            className={`ws-dms-switch ${unread_only ? 'ws-dms-switch--on' : ''}`}
                            onClick={() => setUnreadOnly((previous) => !previous)}
                        >
                            <span className='ws-dms-switch-thumb' />
                        </button>
                    </label>
                    <button
                        type='button'
                        className='ws-dms-compose-btn'
                        aria-label='Nuevo mensaje directo'
                        title='Nuevo mensaje directo'
                        onClick={() => search_input_ref.current?.focus()}
                    >
                        <ComposeIcon />
                    </button>
                </div>
            </div>

            <div className='ws-dms-search-wrap'>
                <span className='ws-dms-search-icon'><SearchFilterIcon /></span>
                <input
                    ref={search_input_ref}
                    type='search'
                    className='ws-dms-search-input'
                    placeholder='Buscar un mensaje directo...'
                    aria-label='Buscar un mensaje directo'
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </div>

            {conversations_error && (
                <p className='ws-dms-sidebar-error'>{conversations_error}</p>
            )}

            <ul className='ws-dms-sidebar-list' aria-label='Lista de mensajes directos'>
                {visible_entries.map((entry) => {
                    const is_active = effective_selected_id === entry.id
                    return (
                        <li key={entry.id}>
                            <button
                                type='button'
                                className={`ws-dms-sidebar-item ${is_active ? 'ws-dms-sidebar-item--active' : ''}`}
                                onClick={() => onSelectPeer?.(entry.id)}
                            >
                                <span className='ws-dms-sidebar-avatar-wrap'>
                                    <SlackDefaultAvatar size='small' />
                                    <span className='ws-dms-online-dot' aria-hidden='true' />
                                </span>
                                <span className='ws-dms-sidebar-item-body'>
                                    <strong className='ws-dms-sidebar-item-name'>
                                        {entry.name} {entry.is_self && <span className='ws-dms-self-tag'>(tú)</span>}
                                    </strong>
                                    <span className='ws-dms-sidebar-item-preview'>{entry.preview}</span>
                                </span>
                            </button>
                        </li>
                    )
                })}
                {visible_entries.length === 0 && (
                    <li className='ws-dms-sidebar-empty'>No se encontraron conversaciones.</li>
                )}
            </ul>
        </div>
    )
}

export { SlackDefaultAvatar }
export default DirectMessagesSidebar
