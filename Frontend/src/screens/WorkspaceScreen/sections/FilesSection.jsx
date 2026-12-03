import React, { useMemo, useState } from 'react'
import { formatDate, MemberAvatar } from './sectionUtils'
import { useWorkspaceContext } from '../../../Contexts/WorkspaceContext'
import { DEMO_FILES, FILE_TYPES, FILES_TAB_LABELS, FILES_TABS, getTypeClass, TYPE_ICON } from './filesData'
import './WorkspaceSections.css'

const MOBILE_TABS = [
    { id: FILES_TABS.ALL, label: FILES_TAB_LABELS[FILES_TABS.ALL] },
    { id: FILES_TABS.CANVAS, label: FILES_TAB_LABELS[FILES_TABS.CANVAS] },
    { id: FILES_TABS.LISTS, label: FILES_TAB_LABELS[FILES_TABS.LISTS] },
    { id: FILES_TABS.DELETED, label: FILES_TAB_LABELS[FILES_TABS.DELETED] },
    { id: FILES_TABS.STARRED, label: FILES_TAB_LABELS[FILES_TABS.STARRED] }
]

function FilesSection({
    active_tab = FILES_TABS.ALL,
    onSelectTab,
    starred_ids = [],
    onChangeStarredIds,
    deleted_ids = [],
    onChangeDeletedIds,
    selected_file_id = DEMO_FILES[0].id,
    onSelectFile,
    notice = '',
    onChangeNotice
}) {
    const { workspace_response } = useWorkspaceContext()

    const [search, setSearch] = useState('')
    const [type_filter, setTypeFilter] = useState('Todos')
    const [copied, setCopied] = useState(false)

    const workspace_data =
        workspace_response?.data?.workspace_selected
        ?? workspace_response?.data?.workspace
        ?? {}

    const files = useMemo(
        () => {
            const normalized_search = search.trim().toLowerCase()
            let result = [...DEMO_FILES].sort((a, b) => new Date(b.date) - new Date(a.date))

            if (active_tab === FILES_TABS.DELETED) {
                result = result.filter((file) => deleted_ids.includes(file.id))
            } else {
                result = result.filter((file) => !deleted_ids.includes(file.id))
                if (active_tab === FILES_TABS.CANVAS) {
                    result = result.filter((file) => file.category === 'canvas')
                } else if (active_tab === FILES_TABS.LISTS) {
                    result = result.filter((file) => file.category === 'list')
                } else if (active_tab === FILES_TABS.STARRED) {
                    result = result.filter((file) => starred_ids.includes(file.id))
                }
            }

            if (type_filter !== 'Todos') {
                result = result.filter((file) => file.type === type_filter)
            }

            if (normalized_search) {
                result = result.filter((file) =>
                    file.name.toLowerCase().includes(normalized_search)
                    || file.owner.toLowerCase().includes(normalized_search)
                )
            }

            return result
        },
        [search, active_tab, type_filter, starred_ids, deleted_ids]
    )

    const selected_file = files.find((file) => file.id === selected_file_id) ?? files[0] ?? null
    const active_tab_label = FILES_TAB_LABELS[active_tab] ?? 'Todos los archivos'

    function selectFile(file_id) {
        onSelectFile?.(file_id)
        setCopied(false)
    }

    function handleRowKeyDown(event, file_id) {
        if (event.target !== event.currentTarget) {
            return
        }
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            selectFile(file_id)
        }
    }

    function toggleStar(file_id) {
        onChangeStarredIds?.((previous) => previous.includes(file_id)
            ? previous.filter((id) => id !== file_id)
            : [...previous, file_id]
        )
    }

    function toggleDelete(file_id) {
        onChangeDeletedIds?.((previous) => previous.includes(file_id)
            ? previous.filter((id) => id !== file_id)
            : [...previous, file_id]
        )
    }

    async function handleCopyName() {
        if (!selected_file) {
            return
        }
        try {
            await navigator.clipboard.writeText(selected_file.name)
            setCopied(true)
        }
        catch {
            setCopied(false)
        }
    }

    function getEmptyMessage() {
        if (active_tab === FILES_TABS.DELETED) {
            return 'No hay archivos eliminados.'
        }
        if (active_tab === FILES_TABS.STARRED) {
            return 'Haz clic en la estrella ⭐ de cualquier archivo para guardarlo aquí para más tarde.'
        }
        return 'No hay archivos con estos filtros.'
    }

    return (
        <div className='ws-section'>
            <div className='ws-section-scroll'>
                <header className='ws-section-header ws-files-header'>
                    <div>
                        <p className='ws-section-eyebrow'>{workspace_data.nombre || 'Workspace'}</p>
                        <h1 className='ws-section-title'>{active_tab_label}</h1>
                        <p className='ws-section-subtitle'>
                            Encontrá y revisá los recursos compartidos por el equipo.
                        </p>
                    </div>
                    <button
                        type='button'
                        className='ws-file-upload'
                        onClick={() => onChangeNotice?.('La subida real de archivos todavía no está disponible en esta versión.')}
                    >
                        ↑ Subir archivo
                    </button>
                </header>

                {notice && (
                    <div className='ws-file-notice' role='status'>
                        <span>{notice}</span>
                        <button
                            type='button'
                            onClick={() => onChangeNotice?.('')}
                            aria-label='Cerrar aviso'
                        >
                            ×
                        </button>
                    </div>
                )}

                <div className='ws-files-mobile-tabs' role='tablist' aria-label='Vistas de archivos'>
                    {MOBILE_TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type='button'
                            role='tab'
                            aria-selected={active_tab === tab.id}
                            className={`ws-filter-btn ${active_tab === tab.id ? 'ws-filter-btn--active' : ''}`}
                            onClick={() => onSelectTab?.(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className='ws-files-toolbar'>
                    <input
                        type='search'
                        className='ws-files-search'
                        placeholder='Buscar archivos por nombre o persona...'
                        aria-label='Buscar archivos'
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    <div className='ws-files-type-list' role='group' aria-label='Filtrar por tipo'>
                        {FILE_TYPES.map((type) => (
                            <button
                                type='button'
                                key={type}
                                className={`ws-files-type-btn ${type_filter === type ? 'ws-files-type-btn--active' : ''}`}
                                onClick={() => setTypeFilter(type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <span className='ws-files-toolbar-info'>
                        {files.length} archivo(s)
                    </span>
                </div>

                <div className='ws-files-layout'>
                    <section className='ws-files-list-panel'>
                        <div className='ws-files-table-head' aria-hidden='true'>
                            <span>Nombre</span>
                            <span>Compartido por</span>
                            <span>Fecha</span>
                            <span />
                        </div>

                        {files.length === 0 && (
                            <p className='ws-empty-note ws-files-empty'>
                                {getEmptyMessage()}
                            </p>
                        )}

                        <div className='ws-files-table'>
                            {files.map((file) => {
                                const is_starred = starred_ids.includes(file.id)
                                return (
                                    <div
                                        key={file.id}
                                        role='button'
                                        tabIndex={0}
                                        aria-label={`Ver ${file.name}`}
                                        className={`ws-file-row ${selected_file?.id === file.id ? 'ws-file-row--active' : ''}`}
                                        onClick={() => selectFile(file.id)}
                                        onKeyDown={(event) => handleRowKeyDown(event, file.id)}
                                    >
                                        <span className='ws-file-name-cell'>
                                            <span className={`ws-file-icon ws-file-icon--${getTypeClass(file.type)}`}>
                                                {TYPE_ICON[file.type]}
                                            </span>
                                            <span className='ws-file-row-main'>
                                                <strong>{file.name}</strong>
                                                <small>{file.type} · {file.size}</small>
                                            </span>
                                        </span>
                                        <span className='ws-file-owner'>
                                            <MemberAvatar name={file.owner} size='small' />
                                            <span>{file.owner}</span>
                                        </span>
                                        <span className='ws-file-date'>{formatDate(file.date)}</span>
                                        <button
                                            type='button'
                                            className={`ws-file-star ${is_starred ? 'ws-file-star--active' : ''}`}
                                            aria-label={is_starred ? `Quitar ${file.name} de destacados` : `Destacar ${file.name}`}
                                            title={is_starred ? 'Quitar de destacados' : 'Destacar'}
                                            onClick={(event) => {
                                                event.stopPropagation()
                                                toggleStar(file.id)
                                            }}
                                        >
                                            ★
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    </section>

                    <aside className='ws-file-detail'>
                        {!selected_file && (
                            <p className='ws-empty-note'>Seleccioná un archivo para ver la vista previa.</p>
                        )}
                        {selected_file && (
                            <>
                                <p className='ws-file-preview-label'>Vista previa</p>
                                <div className='ws-file-preview'>
                                    <span className={`ws-file-icon ws-file-icon--large ws-file-icon--${getTypeClass(selected_file.type)}`}>
                                        {TYPE_ICON[selected_file.type]}
                                    </span>
                                </div>
                                <div className='ws-file-detail-heading'>
                                    <h2>{selected_file.name}</h2>
                                    <button
                                        type='button'
                                        className={`ws-file-star ws-file-star--detail ${starred_ids.includes(selected_file.id) ? 'ws-file-star--active' : ''}`}
                                        onClick={() => toggleStar(selected_file.id)}
                                        aria-label={starred_ids.includes(selected_file.id) ? 'Quitar de destacados' : 'Destacar'}
                                    >
                                        ★
                                    </button>
                                </div>
                                <p className='ws-file-description'>{selected_file.description}</p>
                                <dl className='ws-file-meta'>
                                    <div><dt>Tipo</dt><dd>{selected_file.type}</dd></div>
                                    <div><dt>Tamaño</dt><dd>{selected_file.size}</dd></div>
                                    <div><dt>Compartido por</dt><dd>{selected_file.owner}</dd></div>
                                    <div><dt>Fecha</dt><dd>{formatDate(selected_file.date)}</dd></div>
                                </dl>
                                <div className='ws-file-detail-actions'>
                                    <button type='button' className='ws-file-copy' onClick={handleCopyName}>
                                        {copied ? '✓ Nombre copiado' : 'Copiar nombre'}
                                    </button>
                                    <button
                                        type='button'
                                        className='ws-file-secondary-btn'
                                        onClick={() => toggleDelete(selected_file.id)}
                                    >
                                        {deleted_ids.includes(selected_file.id) ? 'Restaurar archivo' : 'Mover a eliminados'}
                                    </button>
                                </div>
                                <p className='ws-file-note'>Los archivos son de demostración.</p>
                            </>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    )
}

export default FilesSection
