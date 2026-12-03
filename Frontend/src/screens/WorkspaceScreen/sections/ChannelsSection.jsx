import React, { useRef, useState } from 'react'
import { useWorkspaceContext } from '../../../Contexts/WorkspaceContext'
import CreateChannelModal from '../../../Components/CreateChannelModal/CreateChannelModal'
import { buildPeople, MemberAvatar, formatTime } from './sectionUtils'
import './WorkspaceSections.css'

function StarIcon({ filled }) {
    return (
        <svg viewBox='0 0 20 20' fill={filled ? '#ECB22E' : 'none'} stroke={filled ? '#ECB22E' : 'currentColor'} strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='m10 2.5 2.3 4.7 5.2.75-3.75 3.65.9 5.15L10 14.3l-4.65 2.45.9-5.15L2.5 7.95l5.2-.75L10 2.5Z' />
        </svg>
    )
}

function PencilIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M12.8 3.2a1.4 1.4 0 0 1 2 2L6.2 13.8l-2.7.7.7-2.7 8.6-8.6Z' />
        </svg>
    )
}

function PersonCountIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <circle cx='9' cy='6.2' r='2.6' />
            <path d='M4.2 14.5c.7-2.4 2.4-3.5 4.8-3.5s4.1 1.1 4.8 3.5' />
        </svg>
    )
}

function HeadsetIcon() {
    return (
        <svg viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.45' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M3.5 10V9a5.5 5.5 0 0 1 11 0v1' />
            <rect x='2.5' y='10' width='2.8' height='4.5' rx='1.2' />
            <rect x='12.7' y='10' width='2.8' height='4.5' rx='1.2' />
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

function TemplateCardArtwork() {
    return (
        <svg viewBox='0 0 220 150' className='ws-home-card-art' aria-hidden='true'>
            <rect x='20' y='16' width='180' height='134' rx='10' fill='#F3CB7F' />
            <rect x='34' y='30' width='64' height='66' rx='6' fill='#FFFFFF' />
            <circle cx='50' cy='46' r='9' fill='#007A5A' />
            <path d='m46 46 2.8 2.8 5.2-5.4' fill='none' stroke='#FFFFFF' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' />
            <rect x='43' y='63' width='46' height='5' rx='2.5' fill='#E2E2E2' />
            <rect x='43' y='73' width='34' height='5' rx='2.5' fill='#ECECEC' />
            <rect x='110' y='30' width='68' height='74' rx='6' fill='#FFFFFF' />
            <circle cx='126' cy='46' r='8' fill='#F7D691' />
            <rect x='139' y='43' width='28' height='5' rx='2.5' fill='#E2E2E2' />
            <rect x='119' y='62' width='48' height='5' rx='2.5' fill='#E5E5E5' />
            <rect x='119' y='72' width='40' height='5' rx='2.5' fill='#EFEFEF' />
            <rect x='119' y='82' width='44' height='5' rx='2.5' fill='#EFEFEF' />
            <rect x='34' y='106' width='64' height='44' rx='6' fill='#FFFFFF' />
            <circle cx='49' cy='121' r='7' fill='#F7D691' />
            <rect x='42' y='134' width='46' height='5' rx='2.5' fill='#E5E5E5' />
        </svg>
    )
}

function AppsCardArtwork() {
    return (
        <svg viewBox='0 0 220 150' className='ws-home-card-art' aria-hidden='true'>
            <polygon points='18,98 140,26 210,66 88,138' fill='#2888BD' />
            <polygon points='18,98 88,138 88,148 18,108' fill='#1B6996' />
            <polygon points='88,138 210,66 210,76 88,148' fill='#15547A' />
            <polygon points='48,92 140,38 182,62 90,116' fill='#FFFFFF' />
            <circle cx='138' cy='58' r='9' fill='#2BAC76' />
            <circle cx='118' cy='70' r='9' fill='#1264A3' />
            <circle cx='98' cy='82' r='9' fill='#E01E5A' />
            <polygon points='46,110 62,100 76,108 60,118' fill='#FFFFFF' />
            <polygon points='66,122 82,112 96,120 80,130' fill='#FFFFFF' />
            <polygon points='86,134 102,124 116,132 100,142' fill='#FFFFFF' />
        </svg>
    )
}

function InviteCardArtwork() {
    return (
        <svg viewBox='0 0 220 150' className='ws-home-card-art' aria-hidden='true'>
            <rect x='22' y='44' width='62' height='62' rx='8' fill='#B7E1CD' />
            <circle cx='53' cy='68' r='11' fill='#9E6B52' />
            <path d='M36 96c2-11 9-16 17-16s15 5 17 16H36Z' fill='#2C7A5B' />
            <path d='M42 66c1-8 6-12 11-12s10 4 11 12c-3-4-19-4-22 0Z' fill='#4B2E22' />

            <rect x='118' y='20' width='72' height='72' rx='8' fill='#CBE6F8' />
            <circle cx='154' cy='46' r='12' fill='#7A4B3A' />
            <path d='M134 80c3-12 11-18 20-18s17 6 20 18h-40Z' fill='#C94B4B' />
            <path d='M143 42c2-7 6-10 11-10s9 3 11 10h-22Z' fill='#2B2320' />
            <rect x='144' y='44' width='8' height='5' rx='1' fill='none' stroke='#1D1C1D' strokeWidth='1.4' />
            <rect x='156' y='44' width='8' height='5' rx='1' fill='none' stroke='#1D1C1D' strokeWidth='1.4' />

            <rect x='66' y='88' width='68' height='62' rx='8' fill='#FAD9B8' />
            <circle cx='100' cy='112' r='11' fill='#E5A888' />
            <path d='M81 144c3-11 10-16 19-16s16 5 19 16H81Z' fill='#C7609A' />
            <path d='M86 114c0-11 6-17 14-17s14 6 14 17c-2-5-26-5-28 0Z' fill='#F2B441' />
        </svg>
    )
}

/*
Vista principal de Inicio / Canales al estilo Slack:
muestra el encabezado del canal, pestañas, bienvenida con tarjetas de inicio rápido,
mensajes del canal y el editor enriquecido.
*/
function ChannelsSection({
    active_channel_id,
    show_create_channel,
    onOpenCreateChannel,
    onCloseCreateChannel,
    onChannelCreated,
    onOpenInvite,
    onNavigate
}) {
    const {
        workspace_id,
        workspace_loading,
        workspace_error,
        members_response,
        current_user_response,
        channels_response,
        reloadChannels
    } = useWorkspaceContext()

    const [draft_message, setDraftMessage] = useState('')
    const [active_tab, setActiveTab] = useState('messages')
    const [starred_channel_ids, setStarredChannelIds] = useState([])
    const [messages_by_channel, setMessagesByChannel] = useState({})
    const [channel_notice, setChannelNotice] = useState('')
    const textarea_ref = useRef(null)

    const { people, current_user } = buildPeople(members_response, current_user_response)
    const channels_from_api = channels_response?.data?.channels
    const channels = Array.isArray(channels_from_api) ? channels_from_api : []

    const active_channel =
        channels.find((channel) => channel._id === active_channel_id)
        ?? channels[0]
        ?? null

    const channel_name = active_channel?.nombre ?? 'nuevo-canal'
    const messages = active_channel ? (messages_by_channel[active_channel._id] ?? []) : []
    const is_starred = active_channel && starred_channel_ids.includes(active_channel._id)

    function handleChannelCreated(channel_created) {
        setMessagesByChannel((previous) => ({ ...previous, [channel_created._id]: [] }))
        onCloseCreateChannel()
        onChannelCreated?.(channel_created)
        reloadChannels()
    }

    function toggleStarChannel() {
        if (!active_channel?._id) return
        setStarredChannelIds((previous) => previous.includes(active_channel._id)
            ? previous.filter((id) => id !== active_channel._id)
            : [...previous, active_channel._id]
        )
    }

    function applyFormat(wrapper) {
        setDraftMessage((previous) => previous ? `${previous} ${wrapper}texto${wrapper}` : `${wrapper}texto${wrapper}`)
        textarea_ref.current?.focus()
    }

    function insertPrefix(text) {
        setDraftMessage(text)
        textarea_ref.current?.focus()
    }

    function handleSendMessage(event) {
        event.preventDefault()

        const content = draft_message.trim()
        if (!content || !active_channel) {
            return
        }

        const new_message = {
            id: `${active_channel._id}-${Date.now()}`,
            author: current_user.name,
            time: formatTime(new Date()),
            content
        }

        setMessagesByChannel((previous) => ({
            ...previous,
            [active_channel._id]: [
                ...(previous[active_channel._id] ?? []),
                new_message
            ]
        }))
        setDraftMessage('')
    }

    function handleKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            handleSendMessage(event)
        }
    }

    return (
        <div className='ws-channel-view'>
            <header className='ws-dm-topbar'>
                <div className='ws-dm-topbar-left'>
                    <button
                        type='button'
                        className='ws-dm-star-btn'
                        aria-label={is_starred ? 'Quitar canal de favoritos' : 'Destacar canal'}
                        onClick={toggleStarChannel}
                    >
                        <StarIcon filled={is_starred} />
                    </button>
                    <h2 className='ws-dm-topbar-name'>
                        <span className='ws-channel-hash'>#</span> {channel_name}
                    </h2>
                    <button
                        type='button'
                        className='ws-channel-edit-btn'
                        aria-label='Editar tema del canal'
                        title={active_channel?.descripcion || 'Editar canal'}
                        onClick={() => setChannelNotice(active_channel?.descripcion || `Canal #${channel_name}`)}
                    >
                        <PencilIcon />
                    </button>
                </div>

                <div className='ws-channel-topbar-right'>
                    <button
                        type='button'
                        className='ws-channel-pill-btn'
                        aria-label='Miembros del canal'
                        onClick={() => onNavigate?.('dms')}
                    >
                        <PersonCountIcon />
                        <span>{people.length || 1}</span>
                    </button>
                    <button
                        type='button'
                        className='ws-channel-pill-btn'
                        aria-label='Iniciar junta'
                        onClick={() => setChannelNotice('Las juntas de audio se habilitarán próximamente.')}
                    >
                        <HeadsetIcon />
                        <span className='ws-channel-pill-caret'>⌄</span>
                    </button>
                    <button
                        type='button'
                        className='ws-dm-icon-action'
                        aria-label='Notificaciones'
                        onClick={() => setChannelNotice('Notificaciones del canal activadas.')}
                    >
                        <BellIcon />
                    </button>
                    <button
                        type='button'
                        className='ws-dm-icon-action'
                        aria-label='Buscar en el canal'
                        onClick={() => onNavigate?.('files')}
                    >
                        <SearchIcon />
                    </button>
                    <button
                        type='button'
                        className='ws-dm-icon-action'
                        aria-label='Más opciones'
                        onClick={onOpenCreateChannel}
                    >
                        <MoreDotsIcon />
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

            {channel_notice && (
                <div className='ws-file-notice ws-dm-notice' role='status'>
                    <span>{channel_notice}</span>
                    <button type='button' onClick={() => setChannelNotice('')} aria-label='Cerrar aviso'>×</button>
                </div>
            )}

            {active_tab === 'canvas' ? (
                <div className='ws-dm-canvas-empty'>
                    <span className='ws-dm-canvas-badge'><CanvasDocIcon /></span>
                    <h3>Creá un canvas para #{channel_name}</h3>
                    <p>Documentá objetivos, decisiones y enlaces útiles para todo el equipo en este canal.</p>
                    <button
                        type='button'
                        className='ws-dm-outline-btn'
                        onClick={() => setChannelNotice('Los canvas colaborativos estarán disponibles próximamente.')}
                    >
                        Crear canvas
                    </button>
                </div>
            ) : (
                <>
                    <div className='ws-channel-scroll'>
                        <section className='ws-channel-welcome'>
                            <h1 className='ws-channel-welcome-title'>
                                <span aria-hidden='true'>👋</span> ¡Te damos la bienvenida a tu primer canal, {current_user.name}!
                            </h1>
                            <p className='ws-channel-welcome-subtitle'>
                                Los canales en Slack mantienen el trabajo centrado en un tema específico. Puedes conservar en el canal todos los proyectos relacionados con la información para que cualquiera pueda acceder a ellos.
                            </p>

                            <div className='ws-home-cards'>
                                <button
                                    type='button'
                                    className='ws-home-card ws-home-card--yellow'
                                    onClick={onOpenCreateChannel}
                                >
                                    <div className='ws-home-card-copy'>
                                        <strong>Comienza con una plantilla</strong>
                                        <span>Explora las plantillas de canal</span>
                                    </div>
                                    <TemplateCardArtwork />
                                </button>

                                <button
                                    type='button'
                                    className='ws-home-card ws-home-card--blue'
                                    onClick={() => onNavigate?.('files')}
                                >
                                    <div className='ws-home-card-copy'>
                                        <strong>Conecta tus aplicaciones</strong>
                                        <span>Trae tu trabajo a Slack</span>
                                    </div>
                                    <AppsCardArtwork />
                                </button>

                                <button
                                    type='button'
                                    className='ws-home-card ws-home-card--purple'
                                    onClick={onOpenInvite}
                                >
                                    <div className='ws-home-card-copy'>
                                        <strong>Invitar a compañeros de equipo</strong>
                                        <span>Agrega a todo tu equipo</span>
                                    </div>
                                    <InviteCardArtwork />
                                </button>
                            </div>
                        </section>

                        {messages.length > 0 && (
                            <div className='ws-channel-messages-list'>
                                {messages.map((message) => (
                                    <article className='ws-dm-slack-msg' key={message.id}>
                                        <MemberAvatar name={message.author} size='large' />
                                        <div className='ws-dm-slack-msg-body'>
                                            <div className='ws-dm-slack-msg-head'>
                                                <strong>{message.author}</strong>
                                                <time>{message.time}</time>
                                            </div>
                                            <p>{message.content}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {workspace_loading && <p className='ws-status'>Cargando espacio de trabajo...</p>}
                        {workspace_error && <p className='ws-status ws-status--error'>{workspace_error}</p>}
                    </div>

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
                                placeholder={`Enviar un mensaje a #${channel_name}`}
                                aria-label={`Enviar un mensaje a #${channel_name}`}
                                value={draft_message}
                                onChange={(event) => setDraftMessage(event.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={!active_channel}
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
                                    <button type='button' title='Atajo'>/</button>
                                </div>
                                <div className='ws-dm-rich-send-group'>
                                    <button
                                        type='submit'
                                        className='ws-dm-rich-send-btn'
                                        aria-label='Enviar mensaje'
                                        title='Enviar mensaje'
                                        disabled={!draft_message.trim() || !active_channel}
                                    >
                                        <SendPaperPlaneIcon />
                                    </button>
                                    <span className='ws-dm-rich-send-caret' aria-hidden='true'>⌄</span>
                                </div>
                            </div>
                        </div>
                    </form>
                </>
            )}

            {show_create_channel && (
                <CreateChannelModal
                    workspace_id={workspace_id}
                    onClose={onCloseCreateChannel}
                    onCreated={handleChannelCreated}
                />
            )}
        </div>
    )
}

export default ChannelsSection
