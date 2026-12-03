import React, { useEffect, useState } from 'react'
import { AGENT_ICONS, AGENT_MODELS } from './agentsData'

const TOOL_ICONS = ['🛠️', '🔎', '📄', '💬', '⏰', '📊', '🧩', '📚']

function useCloseOnEscape(onClose) {
    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === 'Escape') {
                    onClose()
                }
            }

            document.addEventListener('keydown', handleKeyDown)
            return () => document.removeEventListener('keydown', handleKeyDown)
        },
        [onClose]
    )
}

function ModalShell({ labelled_by, onClose, children }) {
    useCloseOnEscape(onClose)

    return (
        <div
            className='ws-agent-modal-overlay'
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <div
                className='ws-agent-modal'
                role='dialog'
                aria-modal='true'
                aria-labelledby={labelled_by}
            >
                {children}
            </div>
        </div>
    )
}

function IconPicker({ icons, value, onChange, label }) {
    return (
        <div className='ws-icon-picker' role='group' aria-label={label}>
            {icons.map((icon) => (
                <button
                    key={icon}
                    type='button'
                    className={`ws-icon-choice ${value === icon ? 'ws-icon-choice--active' : ''}`}
                    aria-pressed={value === icon}
                    aria-label={`Ícono ${icon}`}
                    onClick={() => onChange(icon)}
                >
                    {icon}
                </button>
            ))}
        </div>
    )
}

export function AgentFormModal({ agent, tools, onClose, onSubmit }) {
    const is_editing = Boolean(agent)
    const [form, setForm] = useState({
        name: agent?.name ?? '',
        description: agent?.description ?? '',
        icon: agent?.icon ?? '🤖',
        model: agent?.model ?? 'balanced',
        channel: agent?.channel ?? '#general',
        instructions: agent?.instructions ?? '',
        tool_ids: agent?.tool_ids ?? []
    })
    const [error, set_error] = useState('')

    function setField(field, value) {
        setForm((previous) => ({ ...previous, [field]: value }))
        set_error('')
    }

    function toggleTool(tool_id) {
        setForm((previous) => ({
            ...previous,
            tool_ids: previous.tool_ids.includes(tool_id)
                ? previous.tool_ids.filter((id) => id !== tool_id)
                : [...previous.tool_ids, tool_id]
        }))
    }

    function handleSubmit(event) {
        event.preventDefault()

        if (form.name.trim().length < 2) {
            set_error('Poné un nombre de al menos 2 caracteres.')
            return
        }
        if (!form.description.trim()) {
            set_error('Contá brevemente qué hace el agente.')
            return
        }

        onSubmit({
            ...form,
            name: form.name.trim(),
            description: form.description.trim(),
            channel: form.channel.trim() || '#general'
        })
    }

    return (
        <ModalShell labelled_by='ws-agent-modal-title' onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <header className='ws-agent-modal-header'>
                    <div>
                        <h2 id='ws-agent-modal-title'>{is_editing ? 'Editar agente' : 'Crear agente'}</h2>
                        <p>Definí qué hace, cómo responde y qué herramientas puede usar.</p>
                    </div>
                    <button
                        type='button'
                        className='ws-agent-modal-close'
                        aria-label='Cerrar'
                        onClick={onClose}
                    >
                        ×
                    </button>
                </header>

                <div className='ws-agent-modal-body'>
                    {error && (
                        <p className='ws-agent-modal-error' role='alert'>{error}</p>
                    )}

                    <div className='ws-form-field'>
                        <span className='ws-field-label'>Ícono</span>
                        <IconPicker
                            icons={AGENT_ICONS}
                            value={form.icon}
                            onChange={(icon) => setField('icon', icon)}
                            label='Elegir ícono del agente'
                        />
                    </div>

                    <label className='ws-form-field'>
                        <span className='ws-field-label'>Nombre</span>
                        <input
                            className='ws-modal-input'
                            type='text'
                            value={form.name}
                            maxLength={60}
                            placeholder='Ej: Resumen de canales'
                            onChange={(event) => setField('name', event.target.value)}
                        />
                    </label>

                    <label className='ws-form-field'>
                        <span className='ws-field-label'>Descripción</span>
                        <input
                            className='ws-modal-input'
                            type='text'
                            value={form.description}
                            maxLength={140}
                            placeholder='Qué hace el agente y para quién'
                            onChange={(event) => setField('description', event.target.value)}
                        />
                    </label>

                    <div className='ws-form-row'>
                        <label className='ws-form-field'>
                            <span className='ws-field-label'>Modelo</span>
                            <select
                                className='ws-modal-input'
                                value={form.model}
                                onChange={(event) => setField('model', event.target.value)}
                            >
                                {AGENT_MODELS.map((model) => (
                                    <option key={model.id} value={model.id}>
                                        {model.label} · {model.hint}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className='ws-form-field'>
                            <span className='ws-field-label'>Canal</span>
                            <input
                                className='ws-modal-input'
                                type='text'
                                value={form.channel}
                                placeholder='#general'
                                onChange={(event) => setField('channel', event.target.value)}
                            />
                        </label>
                    </div>

                    <label className='ws-form-field'>
                        <span className='ws-field-label'>Instrucciones</span>
                        <textarea
                            className='ws-modal-input ws-modal-textarea'
                            value={form.instructions}
                            rows={3}
                            placeholder='Cómo tiene que responder, tono, límites...'
                            onChange={(event) => setField('instructions', event.target.value)}
                        />
                    </label>

                    <div className='ws-form-field'>
                        <span className='ws-field-label'>Herramientas ({form.tool_ids.length})</span>
                        <div className='ws-tool-check-list'>
                            {tools.map((tool) => (
                                <label
                                    key={tool.id}
                                    className={`ws-tool-check ${!tool.enabled ? 'ws-tool-check--disabled' : ''}`}
                                >
                                    <input
                                        type='checkbox'
                                        checked={form.tool_ids.includes(tool.id)}
                                        onChange={() => toggleTool(tool.id)}
                                    />
                                    <span className='ws-tool-check-icon' aria-hidden='true'>{tool.icon}</span>
                                    <span className='ws-tool-check-body'>
                                        <strong>{tool.name}</strong>
                                        <small>
                                            {tool.description}
                                            {!tool.enabled && ' · Herramienta inactiva'}
                                        </small>
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <footer className='ws-agent-modal-footer'>
                    <button type='button' className='ws-modal-secondary' onClick={onClose}>
                        Cancelar
                    </button>
                    <button type='submit' className='ws-modal-primary'>
                        {is_editing ? 'Guardar cambios' : 'Crear agente'}
                    </button>
                </footer>
            </form>
        </ModalShell>
    )
}

export function ToolFormModal({ onClose, onSubmit }) {
    const [form, setForm] = useState({
        name: '',
        description: '',
        icon: '🛠️',
        category: 'Personalizada'
    })
    const [error, set_error] = useState('')

    function setField(field, value) {
        setForm((previous) => ({ ...previous, [field]: value }))
        set_error('')
    }

    function handleSubmit(event) {
        event.preventDefault()

        if (form.name.trim().length < 2) {
            set_error('Poné un nombre de al menos 2 caracteres.')
            return
        }
        if (!form.description.trim()) {
            set_error('Contá qué permite hacer esta herramienta.')
            return
        }

        onSubmit({
            ...form,
            name: form.name.trim(),
            description: form.description.trim(),
            category: form.category.trim() || 'Personalizada'
        })
    }

    return (
        <ModalShell labelled_by='ws-tool-modal-title' onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <header className='ws-agent-modal-header'>
                    <div>
                        <h2 id='ws-tool-modal-title'>Crear herramienta</h2>
                        <p>Las herramientas son las acciones que tus agentes pueden ejecutar.</p>
                    </div>
                    <button type='button' className='ws-agent-modal-close' aria-label='Cerrar' onClick={onClose}>
                        ×
                    </button>
                </header>

                <div className='ws-agent-modal-body'>
                    {error && <p className='ws-agent-modal-error' role='alert'>{error}</p>}

                    <div className='ws-form-field'>
                        <span className='ws-field-label'>Ícono</span>
                        <IconPicker
                            icons={TOOL_ICONS}
                            value={form.icon}
                            onChange={(icon) => setField('icon', icon)}
                            label='Elegir ícono de la herramienta'
                        />
                    </div>

                    <label className='ws-form-field'>
                        <span className='ws-field-label'>Nombre</span>
                        <input
                            className='ws-modal-input'
                            type='text'
                            value={form.name}
                            maxLength={60}
                            placeholder='Ej: Consultar el calendario'
                            onChange={(event) => setField('name', event.target.value)}
                        />
                    </label>

                    <label className='ws-form-field'>
                        <span className='ws-field-label'>Categoría</span>
                        <input
                            className='ws-modal-input'
                            type='text'
                            value={form.category}
                            maxLength={40}
                            placeholder='Productividad'
                            onChange={(event) => setField('category', event.target.value)}
                        />
                    </label>

                    <label className='ws-form-field'>
                        <span className='ws-field-label'>Descripción</span>
                        <textarea
                            className='ws-modal-input ws-modal-textarea'
                            value={form.description}
                            rows={3}
                            placeholder='Qué datos consulta o qué acción ejecuta'
                            onChange={(event) => setField('description', event.target.value)}
                        />
                    </label>
                </div>

                <footer className='ws-agent-modal-footer'>
                    <button type='button' className='ws-modal-secondary' onClick={onClose}>
                        Cancelar
                    </button>
                    <button type='submit' className='ws-modal-primary'>
                        Crear herramienta
                    </button>
                </footer>
            </form>
        </ModalShell>
    )
}

export function ConfirmDialog({ title, message, confirm_label = 'Eliminar', onCancel, onConfirm }) {
    return (
        <ModalShell labelled_by='ws-confirm-title' onClose={onCancel}>
            <div className='ws-confirm-dialog'>
                <header className='ws-agent-modal-header'>
                    <div>
                        <h2 id='ws-confirm-title'>{title}</h2>
                        <p>{message}</p>
                    </div>
                    <button type='button' className='ws-agent-modal-close' aria-label='Cerrar' onClick={onCancel}>
                        ×
                    </button>
                </header>

                <footer className='ws-agent-modal-footer'>
                    <button type='button' className='ws-modal-secondary' onClick={onCancel}>
                        Cancelar
                    </button>
                    <button type='button' className='ws-modal-danger' onClick={onConfirm}>
                        {confirm_label}
                    </button>
                </footer>
            </div>
        </ModalShell>
    )
}
