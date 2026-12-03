import React, { useEffect, useRef, useState } from 'react'
import { useWorkspaceContext } from '../../../Contexts/WorkspaceContext'
import useRequest from '../../../hooks/useRequest'
import { getConversation, sendDirectMessage } from '../../../services/directMessageService'
import { buildPeople, formatTime, MemberAvatar } from './sectionUtils'
import { SlackDefaultAvatar } from './DirectMessagesSidebar'
import './WorkspaceSections.css'

/*
Convierte un mensaje de la API al formato que renderiza la vista.
La API puede devolver el usuario poblado (objeto) o solo el id (string).
*/
function normalizeMessage(message) {
    const sender_id = message.id_sender?._id?.toString() ?? message.id_sender?.toString()
    const sender_name = message.id_sender?.nombre ?? 'Miembro'

    return {
        id: message._id ?? `${message.createdAt}-${sender_id}`,
        author_id: sender_id,
        author: sender_name,
        content: message.content,
        time: formatTime(message.createdAt)
    }
}

function StarOutlineIcon({ filled }) {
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

function CloseIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.7' strokeLinecap='round' aria-hidden='true'>
            <path d='m5 5 10 10M15 5 5 15' />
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

function CanvasDocIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M3.5 3.5A1.5 1.5 0 0 1 5 2h8a1.5 1.5 0 0 1 1.5 1.5V12L11 15.5H5A1.5 1.5 0 0 1 3.5 14V3.5Z' />
            <path d='M11 15.5V12.5a1 1 0 0 1 1-1h2.5' />
            <path d='M6.5 6.5h5M6.5 9.2h3.5' />
        </svg>
    )
}

function SendPaperPlaneIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='currentColor' aria-hidden='true'>
            <path d='M2.5 2.8a.6.6 0 0 1 .85-.55l12.5 6a.6.6 0 0 1 0 1.08l-12.5 6a.6.6 0 0 1-.85-.66L3.9 10.2 9.5 9 3.9 7.8 2.5 2.8Z' />
        </svg>
    )
}

function DirectMessagesSection({ initial_peer_id, onSelectPeer }) {
    const {
        workspace_id,
        members_response,
        current_user_response,
        reloadConversations
    } = useWorkspaceContext()

    const { people, current_user } = buildPeople(members_response, current_user_response)
    const contacts = people.filter((person) => person.id !== current_user.id)

    const [selected_peer_id, setSelectedPeerId] = useState(initial_peer_id ?? current_user.id)
    const [active_tab, setActiveTab] = useState('messages')
    const [draft_message, setDraftMessage] = useState('')
    const [self_notes, setSelfNotes] = useState([])
    const [starred_peers, setStarredPeers] = useState([])
    const [show_suggestions, setShowSuggestions] = useState(true)
    const [profile_notice, setProfileNotice] = useState('')
    const [show_in_chat_search, setShowInChatSearch] = useState(false)
    const [in_chat_search, setInChatSearch] = useState('')

    const textarea_ref = useRef(null)

    const {
        loading: messages_loading,
        response: messages_response,
        error: messages_error,
        sendRequest: sendMessagesRequest
    } = useRequest()

    const {
        loading: sending,
        error: sending_error,
        sendRequest: sendMessageRequest
    } = useRequest()

    const effective_peer_id = initial_peer_id ?? selected_peer_id ?? current_user.id
    const is_self = effective_peer_id === current_user.id
    const selected_peer = is_self
        ? { id: current_user.id, name: current_user.name || 'Tú', email: current_user.email || '' }
        : (contacts.find((contact) => contact.id === effective_peer_id) ?? {
            id: current_user.id,
            name: current_user.name || 'Tú',
            email: current_user.email || ''
        })
    const viewing_self = selected_peer.id === current_user.id

    useEffect(
        () => {
            if (initial_peer_id) {
                setSelectedPeerId(initial_peer_id)
            }
        },
        [initial_peer_id]
    )

    useEffect(
        () => {
            if (viewing_self || !selected_peer?.id) {
                return
            }
            sendMessagesRequest(
                () => getConversation(workspace_id, selected_peer.id)
            )
        },
        [workspace_id, selected_peer?.id, viewing_self]
    )

    const raw_messages = viewing_self
        ? self_notes
        : (messages_response?.data?.messages ?? []).map(normalizeMessage)

    const visible_messages = in_chat_search.trim()
        ? raw_messages.filter((msg) => msg.content.toLowerCase().includes(in_chat_search.trim().toLowerCase()))
        : raw_messages

    const is_starred = starred_peers.includes(selected_peer.id)

    function toggleStarPeer() {
        setStarredPeers((previous) => previous.includes(selected_peer.id)
            ? previous.filter((id) => id !== selected_peer.id)
            : [...previous, selected_peer.id]
        )
    }

    function insertPrefix(text) {
        setDraftMessage(text)
        textarea_ref.current?.focus()
    }

    function applyFormat(wrapper) {
        setDraftMessage((previous) => previous ? `${previous} ${wrapper}texto${wrapper}` : `${wrapper}texto${wrapper}`)
        textarea_ref.current?.focus()
    }

    async function handleSendMessage(event) {
        event.preventDefault()

        const content = draft_message.trim()
        if (!content || !selected_peer) {
            return
        }

        if (viewing_self) {
            setSelfNotes((previous) => [
                ...previous,
                {
                    id: `self-${Date.now()}`,
                    author_id: current_user.id,
                    author: current_user.name || 'Tú',
                    content,
                    time: formatTime(new Date())
                }
            ])
            setDraftMessage('')
            return
        }

        const result = await sendMessageRequest(
            () => sendDirectMessage(workspace_id, selected_peer.id, content)
        )

        if (result) {
            setDraftMessage('')
            await reloadConversations()
            sendMessagesRequest(
                () => getConversation(workspace_id, selected_peer.id)
            )
        }
    }

    function handleKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            handleSendMessage(event)
        }
    }

    return (
        <div className='ws-dm-layout'>
            <section className='ws-dm-chat'>
                <div className='ws-dm-mobile-picker'>
                    <label htmlFor='ws-dm-mobile-select'>Conversación:</label>
                    <select
                        id='ws-dm-mobile-select'
                        value={selected_peer.id}
                        onChange={(event) => {
                            setSelectedPeerId(event.target.value)
                            onSelectPeer?.(event.target.value)
                        }}
                    >
                        <option value={current_user.id}>{current_user.name} (tú)</option>
                        {contacts.map((contact) => (
                            <option key={contact.id} value={contact.id}>{contact.name}</option>
                        ))}
                    </select>
                </div>

                <header className='ws-dm-topbar'>
                    <div className='ws-dm-topbar-left'>
                        <button
                            type='button'
                            className='ws-dm-star-btn'
                            aria-label={is_starred ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                            onClick={toggleStarPeer}
                        >
                            <StarOutlineIcon filled={is_starred} />
                        </button>
                        <span className='ws-dm-topbar-avatar-wrap'>
                            <SlackDefaultAvatar size='tiny' />
                            <span className='ws-dms-online-dot ws-dms-online-dot--tiny' aria-hidden='true' />
                        </span>
                        <h2 className='ws-dm-topbar-name'>{selected_peer.name}</h2>
                    </div>

                    <div className='ws-dm-topbar-actions'>
                        <button
                            type='button'
                            className='ws-dm-icon-action'
                            aria-label='Notificaciones'
                            title='Preferencias de notificación'
                            onClick={() => setProfileNotice('Las notificaciones para esta conversación están activadas.')}
                        >
                            <BellIcon />
                        </button>
                        <button
                            type='button'
                            className={`ws-dm-icon-action ${show_in_chat_search ? 'ws-dm-icon-action--active' : ''}`}
                            aria-label='Buscar en esta conversación'
                            title='Buscar en esta conversación'
                            onClick={() => {
                                setShowInChatSearch((previous) => !previous)
                                if (show_in_chat_search) setInChatSearch('')
                            }}
                        >
                            <SearchIcon />
                        </button>
                        <button
                            type='button'
                            className='ws-dm-icon-action'
                            aria-label='Más acciones'
                            title='Más acciones'
                            onClick={() => setProfileNotice('')}
                        >
                            <MoreDotsIcon />
                        </button>
                        <button
                            type='button'
                            className='ws-dm-icon-action'
                            aria-label='Volver a tu espacio'
                            title='Volver a tu espacio'
                            onClick={() => {
                                setSelectedPeerId(current_user.id)
                                onSelectPeer?.(current_user.id)
                            }}
                        >
                            <CloseIcon />
                        </button>
                    </div>
                </header>

                <div className='ws-dm-tabs'>
                    <button
                        type='button'
                        className={`ws-dm-tab ${active_tab === 'messages' ? 'ws-dm-tab--active' : ''}`}
                        onClick={() => setActiveTab('messages')}
                    >
                        <span className='ws-dm-tab-icon'><ChatBubbleIcon /></span>
                        <span>Mensajes</span>
                    </button>
                    <button
                        type='button'
                        className={`ws-dm-tab ${active_tab === 'canvas' ? 'ws-dm-tab--active' : ''}`}
                        onClick={() => setActiveTab('canvas')}
                    >
                        <span className='ws-dm-tab-icon'><CanvasDocIcon /></span>
                        <span>Agregar canvas</span>
                    </button>
                    <button
                        type='button'
                        className='ws-dm-tab-add'
                        aria-label='Agregar pestaña'
                        onClick={() => setActiveTab('canvas')}
                    >
                        +
                    </button>
                </div>

                {show_in_chat_search && (
                    <div className='ws-dm-inline-search'>
                        <input
                            type='search'
                            placeholder={`Buscar mensajes en ${selected_peer.name}...`}
                            value={in_chat_search}
                            onChange={(event) => setInChatSearch(event.target.value)}
                            autoFocus
                        />
                    </div>
                )}

                {profile_notice && (
                    <div className='ws-file-notice ws-dm-notice' role='status'>
                        <span>{profile_notice}</span>
                        <button type='button' onClick={() => setProfileNotice('')} aria-label='Cerrar aviso'>×</button>
                    </div>
                )}

                {active_tab === 'canvas' ? (
                    <div className='ws-dm-canvas-empty'>
                        <span className='ws-dm-canvas-badge'><CanvasDocIcon /></span>
                        <h3>Creá un canvas para {viewing_self ? 'tu espacio' : selected_peer.name}</h3>
                        <p>Guardá notas, enlaces o acuerdos importantes en un documento compartido junto a esta conversación.</p>
                        <button
                            type='button'
                            className='ws-dm-outline-btn'
                            onClick={() => setProfileNotice('Los canvas colaborativos estarán disponibles próximamente.')}
                        >
                            Crear canvas
                        </button>
                    </div>
                ) : (
                    <>
                        <div className='ws-dm-messages'>
                            <div className='ws-dm-intro'>
                                <div className='ws-dm-intro-header'>
                                    <SlackDefaultAvatar size='large' />
                                    <div className='ws-dm-intro-title-row'>
                                        <h3>
                                            {selected_peer.name} {viewing_self && '(tú)'}
                                        </h3>
                                        <span className='ws-dms-online-dot ws-dms-online-dot--inline' aria-hidden='true' />
                                    </div>
                                </div>

                                {viewing_self ? (
                                    <>
                                        <p className='ws-dm-intro-copy'>
                                            <strong>Este es tu espacio.</strong> Redacta borradores de mensajes, listas de tareas o mantén enlaces y archivos a mano. También puedes hablar contigo mismo, pero por favor ten en cuenta que tendrás que encargarte de las dos partes de la conversación.
                                        </p>
                                        <div className='ws-dm-intro-buttons'>
                                            <button
                                                type='button'
                                                className='ws-dm-outline-btn'
                                                onClick={() => setProfileNotice('La edición de perfil se encuentra en desarrollo.')}
                                            >
                                                Editar perfil
                                            </button>
                                            <button
                                                type='button'
                                                className='ws-dm-outline-btn'
                                                onClick={() => setProfileNotice('La carga de foto de perfil se encuentra en desarrollo.')}
                                            >
                                                Carga una foto de perfil
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <p className='ws-dm-intro-copy'>
                                        Esta conversación es solo entre <strong>@{selected_peer.name}</strong> y tú. {selected_peer.email ? `(${selected_peer.email})` : ''}
                                    </p>
                                )}
                            </div>

                            {!viewing_self && messages_loading && <p className='ws-status'>Cargando mensajes...</p>}
                            {!viewing_self && messages_error && <p className='ws-status ws-status--error'>{messages_error}</p>}

                            {visible_messages.length > 0 && (
                                <div className='ws-dm-thread'>
                                    {visible_messages.map((message) => {
                                        const is_own = message.author_id === current_user.id
                                        return (
                                            <article key={message.id} className='ws-dm-slack-msg'>
                                                <MemberAvatar name={message.author} size='large' />
                                                <div className='ws-dm-slack-msg-body'>
                                                    <div className='ws-dm-slack-msg-head'>
                                                        <strong>{is_own ? current_user.name : message.author}</strong>
                                                        <time>{message.time}</time>
                                                    </div>
                                                    <p>{message.content}</p>
                                                </div>
                                            </article>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        {viewing_self && show_suggestions && (
                            <div className='ws-dm-suggestions'>
                                <button
                                    type='button'
                                    className='ws-dm-suggestion-chip'
                                    onClick={() => insertPrefix('Nota para mí mismo: ')}
                                >
                                    <span aria-hidden='true'>✍️</span> Nota para mí mismo...
                                </button>
                                <button
                                    type='button'
                                    className='ws-dm-suggestion-chip'
                                    onClick={() => insertPrefix('Mañana debería ')}
                                >
                                    Mañana debería...
                                </button>
                                <button
                                    type='button'
                                    className='ws-dm-suggestion-close'
                                    aria-label='Ocultar sugerencias'
                                    onClick={() => setShowSuggestions(false)}
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        <form className='ws-dm-rich-composer' onSubmit={handleSendMessage}>
                            <div className='ws-dm-rich-box'>
                                <div className='ws-dm-rich-toolbar' aria-hidden='true'>
                                    <button type='button' onClick={() => applyFormat('*')} title='Negrita'><strong>B</strong></button>
                                    <button type='button' onClick={() => applyFormat('_')} title='Cursiva'><em>I</em></button>
                                    <button type='button' onClick={() => applyFormat('~')} title='Subrayado'><span style={{ textDecoration: 'underline' }}>U</span></button>
                                    <button type='button' onClick={() => applyFormat('~')} title='Tachado'><span style={{ textDecoration: 'line-through' }}>S</span></button>
                                    <span className='ws-dm-rich-sep' />
                                    <button type='button' title='Párrafo'>¶ ⌄</button>
                                    <span className='ws-dm-rich-sep' />
                                    <button type='button' onClick={() => insertPrefix('https://')} title='Enlace'>🔗</button>
                                    <button type='button' onClick={() => insertPrefix('1. ')} title='Lista numerada'>1≡</button>
                                    <button type='button' onClick={() => insertPrefix('• ')} title='Lista'>•≡</button>
                                    <span className='ws-dm-rich-sep' />
                                    <button type='button' onClick={() => insertPrefix('> ')} title='Cita'>|≡</button>
                                    <button type='button' onClick={() => applyFormat('`')} title='Código'>&lt;/&gt;</button>
                                    <button type='button' onClick={() => applyFormat('```')} title='Bloque de código'>[ ]</button>
                                </div>

                                <textarea
                                    ref={textarea_ref}
                                    rows='1'
                                    placeholder={viewing_self ? 'Tomar notas' : `Mensaje a ${selected_peer.name}`}
                                    aria-label={viewing_self ? 'Tomar notas' : `Mensaje a ${selected_peer.name}`}
                                    value={draft_message}
                                    onChange={(event) => setDraftMessage(event.target.value)}
                                    onKeyDown={handleKeyDown}
                                />

                                <div className='ws-dm-rich-footer'>
                                    <div className='ws-dm-rich-footer-left' aria-hidden='true'>
                                        <button type='button' title='Adjuntar'>+</button>
                                        <button type='button' title='Formato' className='ws-dm-rich-aa'>Aa</button>
                                        <button type='button' onClick={() => setDraftMessage((prev) => `${prev} 😊`)} title='Emoji'>☺</button>
                                        <button type='button' onClick={() => setDraftMessage((prev) => `${prev}@`)} title='Mencionar'>@</button>
                                        <span className='ws-dm-rich-sep' />
                                        <button type='button' title='Clip de video'>📹</button>
                                        <button type='button' title='Clip de audio'>🎙</button>
                                        <span className='ws-dm-rich-sep' />
                                        <button type='button' title='Atajo de teclado'>/</button>
                                    </div>
                                    <div className='ws-dm-rich-send-group'>
                                        <button
                                            type='submit'
                                            className='ws-dm-rich-send-btn'
                                            aria-label='Enviar mensaje'
                                            title='Enviar mensaje'
                                            disabled={sending || !draft_message.trim()}
                                        >
                                            <SendPaperPlaneIcon />
                                        </button>
                                        <span className='ws-dm-rich-send-caret' aria-hidden='true'>⌄</span>
                                    </div>
                                </div>
                            </div>
                            {sending_error && !sending && (
                                <p className='ws-status ws-status--error'>{sending_error}</p>
                            )}
                        </form>
                    </>
                )}
            </section>
        </div>
    )
}

export default DirectMessagesSection
