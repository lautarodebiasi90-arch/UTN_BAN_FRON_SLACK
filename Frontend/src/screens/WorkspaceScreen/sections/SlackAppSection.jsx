import React, { useState } from 'react'
import './WorkspaceSections.css'

function SlackLogo({ size = 'large' }) {
    return (
        <svg className={`ws-slack-app-logo ws-slack-app-logo--${size}`} viewBox='0 0 36 36' aria-hidden='true'>
            <path fill='#E01E5A' d='M8.5 21.2a3.3 3.3 0 1 1-3.3-3.3h3.3v3.3zm1.7 0a3.3 3.3 0 0 1 6.6 0v8.3a3.3 3.3 0 1 1-6.6 0v-8.3z' />
            <path fill='#36C5F0' d='M14.8 8.5a3.3 3.3 0 1 1 3.3-3.3v3.3h-3.3zm0 1.7a3.3 3.3 0 0 1 0 6.6H6.5a3.3 3.3 0 1 1 0-6.6h8.3z' />
            <path fill='#2EB67D' d='M27.5 14.8a3.3 3.3 0 1 1 3.3 3.3h-3.3v-3.3zm-1.7 0a3.3 3.3 0 0 1-6.6 0V6.5a3.3 3.3 0 1 1 6.6 0v8.3z' />
            <path fill='#ECB22E' d='M21.2 27.5a3.3 3.3 0 1 1-3.3 3.3v-3.3h3.3zm0-1.7a3.3 3.3 0 0 1 0-6.6h8.3a3.3 3.3 0 1 1 0 6.6h-8.3z' />
        </svg>
    )
}

function StarIcon({ filled }) {
    return (
        <svg viewBox='0 0 20 20' fill={filled ? '#ECB22E' : 'none'} stroke={filled ? '#ECB22E' : 'currentColor'} strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='m10 2.5 2.3 4.7 5.2.75-3.75 3.65.9 5.15L10 14.3l-4.65 2.45.9-5.15L2.5 7.95l5.2-.75L10 2.5Z' />
        </svg>
    )
}

function BellIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M15 7.5a5 5 0 0 0-10 0c0 5.2-2.2 6-2.2 7.5h14.4c0-1.5-2.2-2.3-2.2-7.5Z' />
            <path d='M8.3 16.5a1.9 1.9 0 0 0 3.4 0' />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' aria-hidden='true'>
            <circle cx='8.8' cy='8.8' r='5.3' />
            <path d='m12.8 12.8 3.7 3.7' />
        </svg>
    )
}

function MoreDotsIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='currentColor' aria-hidden='true'>
            <circle cx='10' cy='4.5' r='1.3' />
            <circle cx='10' cy='10' r='1.3' />
            <circle cx='10' cy='15.5' r='1.3' />
        </svg>
    )
}

function ChatBubbleIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='currentColor' aria-hidden='true'>
            <path d='M9 2.5C5.1 2.5 2 5.1 2 8.3c0 1.8 1 3.4 2.5 4.4l-.8 2.8 3-1.4c.7.2 1.5.3 2.3.3 3.9 0 7-2.6 7-5.8S12.9 2.5 9 2.5Z' />
        </svg>
    )
}

function GreenHeartIcon() {
    return (
        <svg className='ws-slack-heart-icon' viewBox='0 0 16 16' fill='#2BAC76' aria-hidden='true'>
            <path d='M8 14s-5.5-3.4-5.5-7.4A3.3 3.3 0 0 1 8 4.4a3.3 3.3 0 0 1 5.5 2.2C13.5 10.6 8 14 8 14Z' />
        </svg>
    )
}

function SlackAppSection({ onOpenInvite }) {
    const [starred, setStarred] = useState(false)
    const [show_search, setShowSearch] = useState(false)
    const [search_query, setSearchQuery] = useState('')
    const [notice, setNotice] = useState('')

    const trial_message = 'Tu espacio de Slack se encuentra en una prueba gratuita hasta 29 de diciembre 🎉. Es el momento perfecto para invitar a todos los miembros del equipo.'
    const matches_search = !search_query.trim() || trial_message.toLowerCase().includes(search_query.trim().toLowerCase())

    return (
        <div className='ws-slack-app-view'>
            <header className='ws-dm-topbar'>
                <div className='ws-dm-topbar-left'>
                    <button
                        type='button'
                        className='ws-dm-star-btn'
                        aria-label={starred ? 'Quitar Slack de favoritos' : 'Agregar Slack a favoritos'}
                        onClick={() => setStarred((previous) => !previous)}
                    >
                        <StarIcon filled={starred} />
                    </button>
                    <span className='ws-slack-topbar-badge'>
                        <SlackLogo size='tiny' />
                    </span>
                    <h2 className='ws-dm-topbar-name'>Slack</h2>
                </div>

                <div className='ws-dm-topbar-actions'>
                    <button
                        type='button'
                        className='ws-dm-icon-action'
                        aria-label='Notificaciones'
                        title='Notificaciones de Slack'
                        onClick={() => setNotice('Las notificaciones del sistema están activadas.')}
                    >
                        <BellIcon />
                    </button>
                    <button
                        type='button'
                        className={`ws-dm-icon-action ${show_search ? 'ws-dm-icon-action--active' : ''}`}
                        aria-label='Buscar en notificaciones de Slack'
                        onClick={() => {
                            setShowSearch((previous) => !previous)
                            if (show_search) setSearchQuery('')
                        }}
                    >
                        <SearchIcon />
                    </button>
                    <button
                        type='button'
                        className='ws-dm-icon-action'
                        aria-label='Más acciones'
                        onClick={() => setNotice('')}
                    >
                        <MoreDotsIcon />
                    </button>
                </div>
            </header>

            <div className='ws-dm-tabs'>
                <button type='button' className='ws-dm-tab ws-dm-tab--active'>
                    <span className='ws-dm-tab-icon'><ChatBubbleIcon /></span>
                    <span>Mensajes</span>
                </button>
            </div>

            {show_search && (
                <div className='ws-dm-inline-search'>
                    <input
                        type='search'
                        placeholder='Buscar en notificaciones de Slack...'
                        value={search_query}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        autoFocus
                    />
                </div>
            )}

            {notice && (
                <div className='ws-file-notice ws-dm-notice' role='status'>
                    <span>{notice}</span>
                    <button type='button' onClick={() => setNotice('')} aria-label='Cerrar aviso'>×</button>
                </div>
            )}

            <div className='ws-slack-app-scroll'>
                <div className='ws-slack-app-intro'>
                    <div className='ws-slack-app-hero'>
                        <SlackLogo size='large' />
                        <div className='ws-slack-app-hero-title'>
                            <strong>Slack</strong>
                            <GreenHeartIcon />
                        </div>
                    </div>
                    <p className='ws-slack-app-desc'>
                        Las notificaciones de Slack envían mensajes acerca de la administración, membresías y más aspectos de los canales, es decir, todo lo secundario que pasa durante tu día laboral pero que es bueno saber.
                    </p>
                </div>

                {matches_search ? (
                    <>
                        <div className='ws-slack-day-divider'>
                            <span>Ayer <span aria-hidden='true'>⌄</span></span>
                        </div>

                        <article className='ws-slack-notification'>
                            <span className='ws-slack-notification-avatar'>
                                <SlackLogo size='small' />
                            </span>
                            <div className='ws-slack-notification-body'>
                                <div className='ws-slack-notification-head'>
                                    <strong>Slack</strong>
                                    <time>13:21</time>
                                </div>
                                <p>{trial_message}</p>
                                <div className='ws-slack-attachment'>
                                    <button
                                        type='button'
                                        className='ws-slack-invite-cta'
                                        onClick={onOpenInvite}
                                    >
                                        Invitar a nuevos miembros
                                    </button>
                                </div>
                            </div>
                        </article>
                    </>
                ) : (
                    <p className='ws-empty-note'>No hay notificaciones que coincidan con “{search_query}”.</p>
                )}
            </div>

            <div className='ws-slack-readonly-banner'>
                Esta conversación es solo para las notificaciones.
            </div>
        </div>
    )
}

export default SlackAppSection
