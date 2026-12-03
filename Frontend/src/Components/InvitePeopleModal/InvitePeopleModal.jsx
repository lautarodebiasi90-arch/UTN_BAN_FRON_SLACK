import React, { useEffect, useRef, useState } from 'react'
import { inviteWorkspaceMember } from '../../services/workspaceService'
import './InvitePeopleModal.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function MailTabIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <rect x='2.5' y='4.5' width='15' height='11' rx='2' />
            <path d='m3.5 6 6.5 4.8L16.5 6' />
        </svg>
    )
}

function LinkTabIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M8.5 11.5a3.5 3.5 0 0 0 5 0l2.2-2.2a3.5 3.5 0 0 0-5-5L9.5 5.5' />
            <path d='M11.5 8.5a3.5 3.5 0 0 0-5 0L4.3 10.7a3.5 3.5 0 0 0 5 5l1.2-1.2' />
        </svg>
    )
}

function GoogleMarkIcon() {
    return (
        <svg viewBox='0 0 24 24' aria-hidden='true'>
            <path fill='#4285F4' d='M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z' />
            <path fill='#34A853' d='M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1A12 12 0 0 0 12 24Z' />
            <path fill='#FBBC05' d='M5.2 14.2A7.2 7.2 0 0 1 4.8 12c0-.8.1-1.5.4-2.2V6.7H1.2A12 12 0 0 0 0 12c0 1.9.5 3.8 1.2 5.3l4-3.1Z' />
            <path fill='#EA4335' d='M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.2 15.2 0 12 0A12 12 0 0 0 1.2 6.7l4 3.1c.9-2.9 3.6-5 6.8-5Z' />
        </svg>
    )
}

function parseEmailTokens(raw) {
    return raw
        .split(/[\s,;]+/)
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
}

function InvitePeopleModal({ workspace_id, workspace_name, channels = [], onClose, onInvited }) {
    const [active_tab, setActiveTab] = useState('email')
    const [emails, setEmails] = useState([])
    const [email_input, setEmailInput] = useState('')
    const [show_role_options, setShowRoleOptions] = useState(false)
    const [role, setRole] = useState('user')
    const [channel_search, setChannelSearch] = useState('')
    const [channel_dropdown_open, setChannelDropdownOpen] = useState(false)
    const [selected_channel_ids, setSelectedChannelIds] = useState([])
    const [submitting, setSubmitting] = useState(false)
    const [error_msg, setErrorMsg] = useState('')
    const [success_msg, setSuccessMsg] = useState('')
    const [info_msg, setInfoMsg] = useState('')
    const [copied_link, setCopiedLink] = useState(false)

    const email_input_ref = useRef(null)
    const channel_wrap_ref = useRef(null)

    const invite_link = typeof window !== 'undefined'
        ? `${window.location.origin}/workspace/${workspace_id}?invite=1`
        : `/workspace/${workspace_id}?invite=1`

    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === 'Escape') {
                    onClose()
                }
            }

            function handleClickOutside(event) {
                if (channel_wrap_ref.current && !channel_wrap_ref.current.contains(event.target)) {
                    setChannelDropdownOpen(false)
                }
            }

            window.addEventListener('keydown', handleKeyDown)
            document.addEventListener('mousedown', handleClickOutside)
            return () => {
                window.removeEventListener('keydown', handleKeyDown)
                document.removeEventListener('mousedown', handleClickOutside)
            }
        },
        [onClose]
    )

    function commitTokens(raw) {
        const tokens = parseEmailTokens(raw)
        if (tokens.length === 0) {
            return { added: [], invalid: [] }
        }

        const valid = []
        const invalid = []
        tokens.forEach((token) => {
            if (EMAIL_PATTERN.test(token)) {
                valid.push(token)
            } else {
                invalid.push(token)
            }
        })

        if (valid.length > 0) {
            setEmails((previous) => Array.from(new Set([...previous, ...valid])))
        }
        return { added: valid, invalid }
    }

    function handleEmailChange(event) {
        const value = event.target.value
        setErrorMsg('')
        setSuccessMsg('')

        if (/[,\s;]/.test(value)) {
            const ends_with_sep = /[,\s;]$/.test(value)
            const parts = value.split(/[,\s;]+/)
            const trailing = ends_with_sep ? '' : (parts.pop() ?? '')
            const { invalid } = commitTokens(parts.join(' '))
            if (invalid.length > 0) {
                setErrorMsg(`Correo inválido: ${invalid.join(', ')}`)
                setEmailInput(trailing || invalid.join(', '))
            } else {
                setEmailInput(trailing)
            }
            return
        }

        setEmailInput(value)
    }

    function handleEmailKeyDown(event) {
        if (event.key === 'Enter' || event.key === 'Tab') {
            if (!email_input.trim()) return
            if (event.key === 'Enter') event.preventDefault()

            const { invalid } = commitTokens(email_input)
            if (invalid.length > 0) {
                setErrorMsg(`Correo inválido: ${invalid.join(', ')}`)
            } else {
                setEmailInput('')
            }
        } else if (event.key === 'Backspace' && !email_input && emails.length > 0) {
            setEmails((previous) => previous.slice(0, -1))
        }
    }

    function removeEmail(target_email) {
        setEmails((previous) => previous.filter((item) => item !== target_email))
    }

    function toggleChannel(channel_id) {
        setSelectedChannelIds((previous) => previous.includes(channel_id)
            ? previous.filter((id) => id !== channel_id)
            : [...previous, channel_id]
        )
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setErrorMsg('')
        setSuccessMsg('')
        setInfoMsg('')

        let target_emails = [...emails]
        if (email_input.trim()) {
            const { added, invalid } = commitTokens(email_input)
            if (invalid.length > 0) {
                setErrorMsg(`Revisá los correos inválidos: ${invalid.join(', ')}`)
                return
            }
            target_emails = Array.from(new Set([...target_emails, ...added]))
            setEmailInput('')
        }

        if (target_emails.length === 0) {
            setErrorMsg('Ingresá al menos una dirección de correo electrónico válida.')
            return
        }

        setSubmitting(true)
        const succeeded = []
        const failed = []

        for (const email of target_emails) {
            try {
                await inviteWorkspaceMember(workspace_id, email, role)
                succeeded.push(email)
            }
            catch (err) {
                failed.push(`${email}: ${err.message || 'error al invitar'}`)
            }
        }

        setSubmitting(false)

        if (succeeded.length > 0) {
            const channel_names = channels
                .filter((channel) => selected_channel_ids.includes(channel._id))
                .map((channel) => `#${channel.nombre}`)
            const channel_suffix = channel_names.length > 0
                ? ` (canales sugeridos: ${channel_names.join(', ')})`
                : ''
            setSuccessMsg(`Se envió la invitación por correo a ${succeeded.join(', ')}${channel_suffix}.`)
            setEmails((previous) => previous.filter((item) => !succeeded.includes(item)))
            onInvited?.()
        }

        if (failed.length > 0) {
            setErrorMsg(failed.join(' · '))
        }
    }

    async function handleCopyLink() {
        try {
            await navigator.clipboard.writeText(invite_link)
            setCopiedLink(true)
        }
        catch {
            setCopiedLink(false)
        }
    }

    const normalized_channel_query = channel_search.trim().toLowerCase()
    const filtered_channels = channels.filter((channel) =>
        (channel.nombre || '').toLowerCase().includes(normalized_channel_query)
    )
    const selected_channels = channels.filter((channel) => selected_channel_ids.includes(channel._id))
    const has_any_email = emails.length > 0 || email_input.trim().length > 0

    return (
        <div
            className='invite-modal-overlay'
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div
                className='invite-modal'
                role='dialog'
                aria-modal='true'
                aria-labelledby='invite-modal-title'
            >
                <div className='invite-modal-header'>
                    <h2 className='invite-modal-title' id='invite-modal-title'>
                        Invitar a personas a {workspace_name}
                    </h2>
                    <button
                        type='button'
                        className='invite-modal-close'
                        onClick={onClose}
                        aria-label='Cerrar'
                    >
                        ×
                    </button>
                </div>

                <div className='invite-modal-tabs' role='tablist' aria-label='Método de invitación'>
                    <button
                        type='button'
                        role='tab'
                        aria-selected={active_tab === 'email'}
                        className={`invite-modal-tab ${active_tab === 'email' ? 'invite-modal-tab--active' : ''}`}
                        onClick={() => setActiveTab('email')}
                    >
                        <MailTabIcon />
                        <span>Correo electrónico</span>
                    </button>
                    <button
                        type='button'
                        role='tab'
                        aria-selected={active_tab === 'link'}
                        className={`invite-modal-tab ${active_tab === 'link' ? 'invite-modal-tab--active' : ''}`}
                        onClick={() => setActiveTab('link')}
                    >
                        <LinkTabIcon />
                        <span>Enlace de invitación</span>
                    </button>
                </div>

                {active_tab === 'email' ? (
                    <form className='invite-modal-body' onSubmit={handleSubmit}>
                        <div className='invite-label-row'>
                            <label className='invite-field-label' htmlFor='invite-email-input'>
                                Direcciones de correo electrónico
                            </label>
                            <button
                                type='button'
                                className='invite-google-btn'
                                onClick={() => setInfoMsg('La importación automática desde Google Workspace no está conectada; podés escribir o pegar varios correos separados por coma.')}
                            >
                                <GoogleMarkIcon />
                                <span>Agregar desde Google Workspace</span>
                            </button>
                        </div>

                        <div
                            className={`invite-emails-box ${error_msg ? 'invite-emails-box--error' : ''}`}
                            onClick={() => email_input_ref.current?.focus()}
                        >
                            {emails.map((email) => (
                                <span key={email} className='invite-email-chip'>
                                    <span>{email}</span>
                                    <button
                                        type='button'
                                        aria-label={`Quitar ${email}`}
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            removeEmail(email)
                                        }}
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                            <input
                                ref={email_input_ref}
                                id='invite-email-input'
                                type='text'
                                className='invite-emails-input'
                                placeholder={emails.length === 0 ? 'Ejemplo ellis@gmail.com, maria@gmail.com' : 'Agregar otro correo...'}
                                value={email_input}
                                onChange={handleEmailChange}
                                onKeyDown={handleEmailKeyDown}
                                autoFocus
                            />
                        </div>

                        <div className='invite-subaction-row'>
                            <button
                                type='button'
                                className='invite-link-btn'
                                onClick={() => setShowRoleOptions((previous) => !previous)}
                            >
                                Invitar como invitados o socios externos
                            </button>
                        </div>

                        {show_role_options && (
                            <div className='invite-role-panel'>
                                <label>Rol dentro del espacio de trabajo</label>
                                <div className='invite-role-options'>
                                    <button
                                        type='button'
                                        className={`invite-role-pill ${role === 'user' ? 'invite-role-pill--active' : ''}`}
                                        onClick={() => setRole('user')}
                                    >
                                        Miembro estándar (user)
                                    </button>
                                    <button
                                        type='button'
                                        className={`invite-role-pill ${role === 'admin' ? 'invite-role-pill--active' : ''}`}
                                        onClick={() => setRole('admin')}
                                    >
                                        Administrador (admin)
                                    </button>
                                </div>
                                <p className='invite-role-hint'>
                                    Los usuarios invitados deben estar registrados en la plataforma para recibir el correo de confirmación.
                                </p>
                            </div>
                        )}

                        <div className='invite-channels-field' ref={channel_wrap_ref}>
                            <label className='invite-field-label' htmlFor='invite-channel-search'>
                                Agregar a canales <span className='invite-field-optional'>(opcional)</span>
                            </label>

                            {selected_channels.length > 0 && (
                                <div className='invite-selected-channels'>
                                    {selected_channels.map((channel) => (
                                        <span key={channel._id} className='invite-email-chip'>
                                            <span># {channel.nombre}</span>
                                            <button
                                                type='button'
                                                aria-label={`Quitar canal ${channel.nombre}`}
                                                onClick={() => toggleChannel(channel._id)}
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}

                            <input
                                id='invite-channel-search'
                                type='text'
                                className='invite-channel-input'
                                placeholder='Buscar canales'
                                value={channel_search}
                                onFocus={() => setChannelDropdownOpen(true)}
                                onChange={(event) => {
                                    setChannelSearch(event.target.value)
                                    setChannelDropdownOpen(true)
                                }}
                            />

                            {channel_dropdown_open && (
                                <div className='invite-channel-dropdown' role='listbox' aria-label='Canales disponibles'>
                                    {filtered_channels.length === 0 ? (
                                        <p className='invite-channel-empty'>No se encontraron canales.</p>
                                    ) : (
                                        filtered_channels.map((channel) => {
                                            const is_selected = selected_channel_ids.includes(channel._id)
                                            return (
                                                <button
                                                    key={channel._id}
                                                    type='button'
                                                    className={`invite-channel-option ${is_selected ? 'invite-channel-option--selected' : ''}`}
                                                    onClick={() => toggleChannel(channel._id)}
                                                >
                                                    <span># {channel.nombre}</span>
                                                    <span>{is_selected ? '✓' : ''}</span>
                                                </button>
                                            )
                                        })
                                    )}
                                </div>
                            )}
                        </div>

                        {info_msg && <p className='invite-feedback invite-feedback--info'>{info_msg}</p>}
                        {error_msg && <p className='invite-feedback invite-feedback--error'>{error_msg}</p>}
                        {success_msg && <p className='invite-feedback invite-feedback--success'>{success_msg}</p>}

                        <div className='invite-modal-footer'>
                            <button
                                type='submit'
                                className='invite-send-btn'
                                disabled={submitting || !has_any_email}
                            >
                                {submitting ? 'Enviando...' : 'Enviar'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className='invite-modal-body'>
                        <div className='invite-link-card'>
                            <p>
                                Compartí este enlace con compañeros de equipo para que accedan a <strong>{workspace_name}</strong> una vez invitados por correo.
                            </p>
                            <div className='invite-link-box'>
                                <input
                                    type='text'
                                    readOnly
                                    value={invite_link}
                                    aria-label='Enlace de invitación'
                                    onFocus={(event) => event.target.select()}
                                />
                                <button
                                    type='button'
                                    className='invite-copy-btn'
                                    onClick={handleCopyLink}
                                >
                                    {copied_link ? '✓ Copiado' : 'Copiar enlace'}
                                </button>
                            </div>
                        </div>
                        <div className='invite-modal-footer'>
                            <button
                                type='button'
                                className='invite-send-btn'
                                onClick={onClose}
                            >
                                Listo
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default InvitePeopleModal
