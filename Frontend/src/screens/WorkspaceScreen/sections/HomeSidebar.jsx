import React, { useEffect, useRef, useState } from 'react'
import { SlackDefaultAvatar } from './DirectMessagesSidebar'

function GearIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <circle cx='10' cy='10' r='2.5' />
            <path d='M16.2 12.2a1.3 1.3 0 0 0 .26 1.43l.05.05a1.58 1.58 0 1 1-2.23 2.23l-.05-.05a1.3 1.3 0 0 0-1.43-.26 1.3 1.3 0 0 0-.79 1.19v.14a1.58 1.58 0 1 1-3.16 0v-.07a1.3 1.3 0 0 0-.85-1.19 1.3 1.3 0 0 0-1.43.26l-.05.05a1.58 1.58 0 1 1-2.23-2.23l.05-.05a1.3 1.3 0 0 0 .26-1.43 1.3 1.3 0 0 0-1.19-.79h-.14a1.58 1.58 0 1 1 0-3.16h.07a1.3 1.3 0 0 0 1.19-.85 1.3 1.3 0 0 0-.26-1.43l-.05-.05a1.58 1.58 0 1 1 2.23-2.23l.05.05a1.3 1.3 0 0 0 1.43.26h.06a1.3 1.3 0 0 0 .79-1.19v-.14a1.58 1.58 0 1 1 3.16 0v.07a1.3 1.3 0 0 0 .79 1.19 1.3 1.3 0 0 0 1.43-.26l.05-.05a1.58 1.58 0 1 1 2.23 2.23l-.05.05a1.3 1.3 0 0 0-.26 1.43v.06a1.3 1.3 0 0 0 1.19.79h.14a1.58 1.58 0 1 1 0 3.16h-.07a1.3 1.3 0 0 0-1.19.79Z' />
        </svg>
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

function HourglassIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M5.5 3h9M5.5 17h9' />
            <path d='M6.5 3v3.5c0 1.8 3.5 3.5 3.5 3.5s3.5-1.7 3.5-3.5V3' />
            <path d='M6.5 17v-3.5c0-1.8 3.5-3.5 3.5-3.5s3.5 1.7 3.5 3.5V17' />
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

function HeadsetIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M4 11V10a6 6 0 0 1 12 0v1' />
            <rect x='3' y='11' width='3' height='5' rx='1.5' />
            <rect x='14' y='11' width='3' height='5' rx='1.5' />
        </svg>
    )
}

function DirectoryIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <rect x='3.5' y='3' width='13' height='14' rx='2' />
            <circle cx='10' cy='8.2' r='2' />
            <path d='M6.8 13.8c.5-1.7 1.8-2.4 3.2-2.4s2.7.7 3.2 2.4' />
        </svg>
    )
}

function StarOutlineIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='m10 2.5 2.3 4.7 5.2.75-3.75 3.65.9 5.15L10 14.3l-4.65 2.45.9-5.15L2.5 7.95l5.2-.75L10 2.5Z' />
        </svg>
    )
}

function SlackMarkIcon() {
    return (
        <svg viewBox='0 0 20 20' aria-hidden='true'>
            <path fill='#E01E5A' d='M5 11.4a1.7 1.7 0 1 1-1.7-1.7H5v1.7zm.8 0a1.7 1.7 0 0 1 3.4 0v4.3a1.7 1.7 0 1 1-3.4 0v-4.3z' />
            <path fill='#36C5F0' d='M8.6 5.9a1.7 1.7 0 1 1 1.7-1.7v1.7H8.6zm0 .9a1.7 1.7 0 0 1 0 3.4H4.3a1.7 1.7 0 1 1 0-3.4h4.3z' />
            <path fill='#2EB67D' d='M14.1 8.6a1.7 1.7 0 1 1 1.7 1.7h-1.7V8.6zm-.9 0a1.7 1.7 0 0 1-3.4 0V4.3a1.7 1.7 0 1 1 3.4 0v4.3z' />
            <path fill='#ECB22E' d='M10.5 14.1a1.7 1.7 0 1 1-1.7 1.7v-1.7h1.7zm0-.9a1.7 1.7 0 0 1 0-3.4h4.3a1.7 1.7 0 1 1 0 3.4h-4.3z' />
        </svg>
    )
}

function HomeSidebar({
    workspace_name,
    channels = [],
    channels_loading,
    channels_error,
    active_channel_id,
    is_slack_app_active = false,
    slack_unread_count = 1,
    onOpenChannel,
    onOpenCreateChannel,
    people = [],
    current_user,
    conversations_error,
    onOpenDM,
    onOpenInvite,
    onOpenActivity,
    onOpenSlackApp,
    onShowTrialInfo
}) {
    const [search, setSearch] = useState('')
    const [show_workspace_menu, setShowWorkspaceMenu] = useState(false)
    const search_ref = useRef(null)
    const workspace_menu_ref = useRef(null)

    useEffect(() => {
        function handleClickOutside(event) {
            if (workspace_menu_ref.current && !workspace_menu_ref.current.contains(event.target)) {
                setShowWorkspaceMenu(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const normalized_search = search.trim().toLowerCase()
    const visible_channels = normalized_search
        ? channels.filter((channel) => (channel.nombre || '').toLowerCase().includes(normalized_search))
        : channels

    const other_people = people.filter((person) => person.id !== current_user.id)
    const visible_people = normalized_search
        ? other_people.filter((person) => (person.name || '').toLowerCase().includes(normalized_search))
        : other_people

    const effective_channel_id = active_channel_id ?? channels[0]?._id ?? null

    return (
        <div className='ws-home-sidebar'>
            <div className='ws-home-sidebar-header'>
                <div className='ws-workspace-menu-wrap' ref={workspace_menu_ref}>
                    <button
                        type='button'
                        className='ws-home-sidebar-workspace'
                        aria-haspopup='menu'
                        aria-expanded={show_workspace_menu}
                        onClick={() => setShowWorkspaceMenu((open) => !open)}
                    >
                        <span>{workspace_name}</span>
                        <span className='ws-home-sidebar-chevron' aria-hidden='true'>⌄</span>
                    </button>
                    {show_workspace_menu && (
                        <div className='ws-workspace-menu' role='menu' aria-label='Espacio de trabajo'>
                            <div className='ws-workspace-menu-head'>
                                <span className='ws-workspace-menu-logo' aria-hidden='true'>TF</span>
                                <strong>{workspace_name}</strong>
                            </div>
                            <div className='ws-create-menu-sep' role='separator' />
                            <div className='ws-workspace-menu-info'>
                                <p>Tu espacio de trabajo actualmente está en la versión de prueba de Pro de Slack. <button type='button' className='ws-workspace-menu-link' onClick={() => setShowWorkspaceMenu(false)}>Más información</button></p>
                            </div>
                            <div className='ws-create-menu-sep' role='separator' />
                            <div className='ws-workspace-menu-info'>
                                <p><span className='ws-workspace-menu-rocket' aria-hidden='true'>🚀</span> Tu prueba de Pro terminará el 29 de diciembre. <button type='button' className='ws-workspace-menu-link' onClick={() => setShowWorkspaceMenu(false)}>Ascender de plan ahora</button></p>
                            </div>
                            <div className='ws-create-menu-sep' role='separator' />
                            <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowWorkspaceMenu(false)}>Invitar a personas al trabajo</button>
                            <div className='ws-create-menu-sep' role='separator' />
                            <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowWorkspaceMenu(false)}>Preferencias</button>
                            <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowWorkspaceMenu(false)}>Herramientas y ajustes</button>
                            <div className='ws-create-menu-sep' role='separator' />
                            <button type='button' className='ws-profile-menu-item ws-workspace-menu-item-icon' role='menuitem' onClick={() => setShowWorkspaceMenu(false)}>
                                <span className='ws-workspace-menu-item-glyph' aria-hidden='true'>
                                    <svg viewBox='0 0 20 20'><path fill='#E01E5A' d='M5 11.4a1.7 1.7 0 1 1-1.7-1.7H5v1.7zm.8 0a1.7 1.7 0 0 1 3.4 0v4.3a1.7 1.7 0 1 1-3.4 0v-4.3z'/><path fill='#36C5F0' d='M8.6 5.9a1.7 1.7 0 1 1 1.7-1.7v1.7H8.6zm0 .9a1.7 1.7 0 0 1 0 3.4H4.3a1.7 1.7 0 1 1 0-3.4h4.3z'/><path fill='#2EB67D' d='M14.1 8.6a1.7 1.7 0 1 1 1.7 1.7h-1.7V8.6zm-.9 0a1.7 1.7 0 0 1-3.4 0V4.3a1.7 1.7 0 1 1 3.4 0v4.3z'/><path fill='#ECB22E' d='M10.5 14.1a1.7 1.7 0 1 1-1.7 1.7v-1.7h1.7zm0-.9a1.7 1.7 0 0 1 0-3.4h4.3a1.7 1.7 0 1 1 0 3.4h-4.3z'/></svg>
                                </span>
                                <span>Abrir la aplicación para computadora</span>
                            </button>
                            <button type='button' className='ws-profile-menu-item ws-workspace-menu-item-icon' role='menuitem' onClick={() => setShowWorkspaceMenu(false)}>
                                <span className='ws-workspace-menu-item-glyph' aria-hidden='true'>
                                    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><rect x='7' y='3' width='10' height='18' rx='2'/><path d='M10 6h4M11 18h2'/></svg>
                                </span>
                                <span>Obtener la aplicación móvil</span>
                            </button>
                            <div className='ws-create-menu-sep' role='separator' />
                            <button type='button' className='ws-profile-menu-item' role='menuitem' onClick={() => setShowWorkspaceMenu(false)}>Cerrar sesión</button>
                        </div>
                    )}
                </div>
                <div className='ws-home-sidebar-actions'>
                    <button
                        type='button'
                        className='ws-home-sidebar-icon-btn'
                        aria-label='Configuración del espacio de trabajo'
                        title='Configuración'
                        onClick={onShowTrialInfo}
                    >
                        <GearIcon />
                    </button>
                    <button
                        type='button'
                        className='ws-home-sidebar-icon-btn'
                        aria-label='Nuevo mensaje'
                        title='Buscar o iniciar conversación'
                        onClick={() => search_ref.current?.focus()}
                    >
                        <ComposeIcon />
                    </button>
                </div>
            </div>

            <button type='button' className='ws-home-trial-card' onClick={onShowTrialInfo}>
                <span className='ws-home-trial-icon'><HourglassIcon /></span>
                <span className='ws-home-trial-text'>Quedan 29 días de la versión de prueba</span>
                <span className='ws-home-trial-arrow' aria-hidden='true'>›</span>
            </button>

            <div className='ws-home-search-wrap'>
                <span className='ws-home-search-icon'><SearchFilterIcon /></span>
                <input
                    ref={search_ref}
                    type='search'
                    className='ws-home-search-input'
                    placeholder='Buscar una conversación...'
                    aria-label='Buscar una conversación'
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </div>

            <nav className='ws-home-sidebar-nav' aria-label='Navegación del espacio'>
                <ul className='ws-home-sidebar-group'>
                    <li>
                        <button type='button' className='ws-home-sidebar-row' onClick={onShowTrialInfo}>
                            <span className='ws-home-sidebar-row-icon'><HeadsetIcon /></span>
                            <span>Juntas</span>
                        </button>
                    </li>
                    <li>
                        <button type='button' className='ws-home-sidebar-row' onClick={onOpenActivity}>
                            <span className='ws-home-sidebar-row-icon'><DirectoryIcon /></span>
                            <span>Directorios</span>
                        </button>
                    </li>
                </ul>

                <hr className='ws-home-sidebar-divider' />

                <div className='ws-home-sidebar-section'>
                    <div className='ws-home-sidebar-label'>
                        <span className='ws-home-sidebar-row-icon'><StarOutlineIcon /></span>
                        <span>Favoritos</span>
                    </div>
                    <p className='ws-home-sidebar-hint'>
                        Arrastrar y soltar información importante aquí
                    </p>
                </div>

                <hr className='ws-home-sidebar-divider' />

                <div className='ws-home-sidebar-section'>
                    <div className='ws-home-sidebar-label'>
                        <span>Canales</span>
                    </div>
                    <ul className='ws-home-sidebar-group'>
                        {visible_channels.map((channel) => {
                            const is_active = !is_slack_app_active && effective_channel_id === channel._id
                            return (
                                <li key={channel._id ?? channel.nombre}>
                                    <button
                                        type='button'
                                        className={`ws-home-sidebar-row ${is_active ? 'ws-home-sidebar-row--active' : ''}`}
                                        onClick={() => onOpenChannel(channel._id)}
                                        title={channel.descripcion || channel.nombre}
                                    >
                                        <span className='ws-home-sidebar-hash'>#</span>
                                        <span className='ws-home-sidebar-truncate'>{channel.nombre}</span>
                                    </button>
                                </li>
                            )
                        })}
                        {channels_loading && (
                            <li className='ws-nav-hint'>Cargando canales...</li>
                        )}
                        {!channels_loading && visible_channels.length === 0 && (
                            <li className={`ws-nav-hint ${channels_error ? 'ws-nav-hint--error' : ''}`}>
                                {channels_error ?? 'Todavía no hay canales'}
                            </li>
                        )}
                        <li>
                            <button
                                type='button'
                                className='ws-home-sidebar-row ws-home-sidebar-row--add'
                                onClick={onOpenCreateChannel}
                            >
                                <span className='ws-home-sidebar-plus-badge'>+</span>
                                <span>Agregar canales</span>
                            </button>
                        </li>
                    </ul>
                </div>

                <div className='ws-home-sidebar-section'>
                    <div className='ws-home-sidebar-label'>
                        <span>Mensajes directos</span>
                    </div>
                    <ul className='ws-home-sidebar-group'>
                        <li>
                            <button
                                type='button'
                                className='ws-home-sidebar-row'
                                onClick={() => onOpenDM(current_user.id)}
                            >
                                <span className='ws-home-sidebar-dm-avatar'>
                                    <SlackDefaultAvatar size='tiny' />
                                    <span className='ws-dms-online-dot ws-dms-online-dot--tiny-purple' aria-hidden='true' />
                                </span>
                                <span className='ws-home-sidebar-truncate'>
                                    {current_user.name} <span className='ws-dms-self-tag'>tú</span>
                                </span>
                            </button>
                        </li>
                        {visible_people.map((person) => (
                            <li key={person.id ?? person.name}>
                                <button
                                    type='button'
                                    className='ws-home-sidebar-row'
                                    onClick={() => onOpenDM(person.id)}
                                >
                                    <span className='ws-home-sidebar-dm-avatar'>
                                        <SlackDefaultAvatar size='tiny' />
                                        <span className='ws-dms-online-dot ws-dms-online-dot--tiny-purple' aria-hidden='true' />
                                    </span>
                                    <span className='ws-home-sidebar-truncate'>{person.name}</span>
                                </button>
                            </li>
                        ))}
                        {conversations_error && (
                            <li className='ws-nav-hint ws-nav-hint--error'>{conversations_error}</li>
                        )}
                        <li>
                            <button
                                type='button'
                                className='ws-home-sidebar-row ws-home-sidebar-row--add'
                                onClick={onOpenInvite}
                            >
                                <span className='ws-home-sidebar-plus-badge'>+</span>
                                <span>Invitar a personas</span>
                            </button>
                        </li>
                    </ul>
                </div>

                <div className='ws-home-sidebar-section'>
                    <div className='ws-home-sidebar-label'>
                        <span>Aplicaciones</span>
                    </div>
                    <ul className='ws-home-sidebar-group'>
                        <li>
                            <button
                                type='button'
                                className={`ws-home-sidebar-row ${is_slack_app_active ? 'ws-home-sidebar-row--active' : ''}`}
                                onClick={onOpenSlackApp}
                            >
                                <span className='ws-home-sidebar-app-icon'><SlackMarkIcon /></span>
                                <span className='ws-home-sidebar-truncate'>Slack</span>
                                {slack_unread_count > 0 && !is_slack_app_active && (
                                    <span className='ws-home-sidebar-badge'>{slack_unread_count}</span>
                                )}
                            </button>
                        </li>
                        <li>
                            <button
                                type='button'
                                className='ws-home-sidebar-row ws-home-sidebar-row--add'
                                onClick={onShowTrialInfo}
                            >
                                <span className='ws-home-sidebar-plus-badge'>+</span>
                                <span>Conectar aplicaciones</span>
                            </button>
                        </li>
                    </ul>
                </div>
            </nav>
        </div>
    )
}

export default HomeSidebar
