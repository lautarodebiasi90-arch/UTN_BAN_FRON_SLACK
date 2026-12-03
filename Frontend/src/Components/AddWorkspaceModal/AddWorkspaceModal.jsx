import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { createWorkspace, getAllWorkspaces } from '../../services/workspaceService'
import './AddWorkspaceModal.css'

function UserPlusIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <circle cx='8.5' cy='6.5' r='3' />
            <path d='M3 16c.6-2.7 2.6-4 5.5-4 1.6 0 2.9.4 3.9 1.2' />
            <path d='M15.5 11v5M13 13.5h5' />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' aria-hidden='true'>
            <circle cx='8.8' cy='8.8' r='5.2' />
            <path d='m12.6 12.6 3.9 3.9' />
        </svg>
    )
}

function PlusIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.7' strokeLinecap='round' aria-hidden='true'>
            <path d='M10 4v12M4 10h12' />
        </svg>
    )
}

function BackArrowIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.7' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M12.5 5 7.5 10l5 5' />
        </svg>
    )
}

function AddWorkspaceModal({ current_workspace_id, onClose }) {
    const navigate = useNavigate()

    const [view, setView] = useState('menu')
    const [workspaces, setWorkspaces] = useState([])
    const [loading_list, setLoadingList] = useState(false)
    const [list_error, setListError] = useState('')
    const [search, setSearch] = useState('')

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [creating, setCreating] = useState(false)
    const [create_error, setCreateError] = useState('')

    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === 'Escape') {
                    onClose()
                }
            }

            window.addEventListener('keydown', handleKeyDown)
            return () => window.removeEventListener('keydown', handleKeyDown)
        },
        [onClose]
    )

    async function openFindWorkspaces() {
        setView('find')
        setLoadingList(true)
        setListError('')
        try {
            const response = await getAllWorkspaces()
            setWorkspaces(Array.isArray(response?.data?.workspaces) ? response.data.workspaces : [])
        }
        catch (err) {
            setListError(err.message || 'No se pudieron cargar los espacios de trabajo')
        }
        finally {
            setLoadingList(false)
        }
    }

    async function handleCreateSubmit(event) {
        event.preventDefault()
        const trimmed_name = name.trim()
        if (!trimmed_name) {
            setCreateError('Ingresá un nombre para el espacio de trabajo.')
            return
        }

        setCreating(true)
        setCreateError('')
        try {
            const response = await createWorkspace(trimmed_name, description.trim())
            const created_id = response?.data?.workspace_created?._id
            onClose()
            if (created_id) {
                navigate(`/workspace/${created_id}`)
            } else {
                navigate('/home')
            }
        }
        catch (err) {
            setCreateError(err.message || 'No se pudo crear el espacio de trabajo')
        }
        finally {
            setCreating(false)
        }
    }

    const normalized_search = search.trim().toLowerCase()
    const filtered_workspaces = workspaces.filter((ws) => {
        const ws_name = (ws.workspace_name ?? ws.workspace_nombre ?? '').toLowerCase()
        return ws_name.includes(normalized_search)
    })

    const modal_title = view === 'find'
        ? 'Encontrar espacios de trabajo'
        : view === 'create'
            ? 'Crear un nuevo espacio de trabajo'
            : 'Agregar un espacio de trabajo'

    return (
        <div
            className='add-ws-overlay'
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div
                className='add-ws-modal'
                role='dialog'
                aria-modal='true'
                aria-labelledby='add-ws-title'
            >
                <div className='add-ws-header'>
                    <div className='add-ws-title-group'>
                        {view !== 'menu' && (
                            <button
                                type='button'
                                className='add-ws-back-btn'
                                aria-label='Volver'
                                onClick={() => setView('menu')}
                            >
                                <BackArrowIcon />
                            </button>
                        )}
                        <h2 className='add-ws-title' id='add-ws-title'>{modal_title}</h2>
                    </div>
                    <button
                        type='button'
                        className='add-ws-close'
                        onClick={onClose}
                        aria-label='Cerrar'
                    >
                        ×
                    </button>
                </div>

                {view === 'menu' && (
                    <ul className='add-ws-options'>
                        <li>
                            <button
                                type='button'
                                className='add-ws-option'
                                onClick={() => {
                                    onClose()
                                    navigate('/login')
                                }}
                            >
                                <span className='add-ws-option-icon'><UserPlusIcon /></span>
                                <span>Iniciar sesión en otro espacio</span>
                            </button>
                        </li>
                        <li>
                            <button
                                type='button'
                                className='add-ws-option'
                                onClick={openFindWorkspaces}
                            >
                                <span className='add-ws-option-icon'><SearchIcon /></span>
                                <span>Encontrar espacios de trabajo</span>
                            </button>
                        </li>
                        <li>
                            <button
                                type='button'
                                className='add-ws-option'
                                onClick={() => {
                                    setCreateError('')
                                    setView('create')
                                }}
                            >
                                <span className='add-ws-option-icon'><PlusIcon /></span>
                                <span>Crear un nuevo espacio de trabajo</span>
                            </button>
                        </li>
                    </ul>
                )}

                {view === 'find' && (
                    <div className='add-ws-subview'>
                        <input
                            type='search'
                            className='add-ws-search-input'
                            placeholder='Buscar entre tus espacios de trabajo...'
                            aria-label='Buscar espacio de trabajo'
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            autoFocus
                        />

                        {loading_list && <p className='add-ws-status'>Cargando espacios de trabajo...</p>}
                        {list_error && <p className='add-ws-error'>{list_error}</p>}

                        {!loading_list && !list_error && (
                            <ul className='add-ws-list'>
                                {filtered_workspaces.length === 0 && (
                                    <li className='add-ws-status'>No se encontraron espacios de trabajo.</li>
                                )}
                                {filtered_workspaces.map((ws) => {
                                    const ws_name = ws.workspace_name ?? ws.workspace_nombre ?? 'Espacio de trabajo'
                                    const is_current = ws.workspace_id === current_workspace_id
                                    return (
                                        <li key={ws.workspace_id ?? ws_name}>
                                            <button
                                                type='button'
                                                className={`add-ws-list-item ${is_current ? 'add-ws-list-item--current' : ''}`}
                                                onClick={() => {
                                                    onClose()
                                                    navigate(`/workspace/${ws.workspace_id}`)
                                                }}
                                            >
                                                <span className='add-ws-list-item-info'>
                                                    <strong>{ws_name}</strong>
                                                    <small>{is_current ? 'Espacio actual' : `Rol: ${ws.member_role ?? 'user'}`}</small>
                                                </span>
                                                <span className='add-ws-list-arrow' aria-hidden='true'>→</span>
                                            </button>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}

                        <div className='add-ws-footer'>
                            <button
                                type='button'
                                className='add-ws-secondary-btn'
                                onClick={() => {
                                    onClose()
                                    navigate('/home')
                                }}
                            >
                                Ir al inicio de espacios
                            </button>
                        </div>
                    </div>
                )}

                {view === 'create' && (
                    <form className='add-ws-subview' onSubmit={handleCreateSubmit}>
                        <div className='add-ws-field'>
                            <label htmlFor='add-ws-name'>Nombre del espacio de trabajo</label>
                            <input
                                id='add-ws-name'
                                type='text'
                                className='add-ws-input'
                                placeholder='Ej: Equipo de Diseño'
                                value={name}
                                onChange={(event) => {
                                    setName(event.target.value)
                                    setCreateError('')
                                }}
                                autoFocus
                                required
                            />
                        </div>

                        <div className='add-ws-field'>
                            <label htmlFor='add-ws-description'>Descripción (opcional)</label>
                            <textarea
                                id='add-ws-description'
                                className='add-ws-textarea'
                                rows={3}
                                placeholder='¿Sobre qué trabaja este equipo?'
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                            />
                        </div>

                        {create_error && <p className='add-ws-error'>{create_error}</p>}

                        <div className='add-ws-footer'>
                            <button
                                type='button'
                                className='add-ws-secondary-btn'
                                onClick={() => setView('menu')}
                                disabled={creating}
                            >
                                Cancelar
                            </button>
                            <button
                                type='submit'
                                className='add-ws-primary-btn'
                                disabled={creating || !name.trim()}
                            >
                                {creating ? 'Creando...' : 'Crear espacio de trabajo'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}

export default AddWorkspaceModal
