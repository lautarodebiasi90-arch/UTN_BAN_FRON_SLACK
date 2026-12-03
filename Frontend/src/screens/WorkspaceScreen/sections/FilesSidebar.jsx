import React from 'react'
import { DEMO_FILES, FILES_TABS } from './filesData'

function AllFilesIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M6.5 4.5V3.5A1.5 1.5 0 0 1 8 2h5.5L17 5.5V14a1.5 1.5 0 0 1-1.5 1.5h-1' />
            <path d='M3.5 6.5A1.5 1.5 0 0 1 5 5h5.2l3.3 3.3V16.5A1.5 1.5 0 0 1 12 18H5a1.5 1.5 0 0 1-1.5-1.5v-10Z' />
            <path d='M10 5v3.5h3.5' />
        </svg>
    )
}

function CanvasIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M4 3.5A1.5 1.5 0 0 1 5.5 2h9A1.5 1.5 0 0 1 16 3.5V13l-4 4.5H5.5A1.5 1.5 0 0 1 4 16V3.5Z' />
            <path d='M12 17.5V14a1 1 0 0 1 1-1h3' />
            <path d='M7 6.5h6M7 9.5h4.5' />
        </svg>
    )
}

function ListsIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <rect x='3' y='3' width='14' height='14' rx='2.5' />
            <path d='m6 7.5 1.2 1.2 2-2' />
            <path d='M10.8 7.8H14' />
            <path d='m6 12.2 1.2 1.2 2-2' />
            <path d='M10.8 12.5H14' />
        </svg>
    )
}

function TrashIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M3.5 5.5h13' />
            <path d='M7.5 5.5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.5' />
            <path d='M5 5.5l.9 10.2A1.5 1.5 0 0 0 7.4 17h5.2a1.5 1.5 0 0 0 1.5-1.3L15 5.5' />
            <path d='M8.5 8.8v4.8M11.5 8.8v4.8' />
        </svg>
    )
}

function StarIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='m10 2.5 2.3 4.7 5.2.75-3.75 3.65.9 5.15L10 14.3l-4.65 2.45.9-5.15L2.5 7.95l5.2-.75L10 2.5Z' />
        </svg>
    )
}

function SettingsGearIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <circle cx='10' cy='10' r='2.6' />
            <path d='M16.2 12.2a1.3 1.3 0 0 0 .26 1.43l.05.05a1.58 1.58 0 1 1-2.23 2.23l-.05-.05a1.3 1.3 0 0 0-1.43-.26 1.3 1.3 0 0 0-.79 1.19v.14a1.58 1.58 0 1 1-3.16 0v-.07a1.3 1.3 0 0 0-.85-1.19 1.3 1.3 0 0 0-1.43.26l-.05.05a1.58 1.58 0 1 1-2.23-2.23l.05-.05a1.3 1.3 0 0 0 .26-1.43 1.3 1.3 0 0 0-1.19-.79h-.14a1.58 1.58 0 1 1 0-3.16h.07a1.3 1.3 0 0 0 1.19-.85 1.3 1.3 0 0 0-.26-1.43l-.05-.05a1.58 1.58 0 1 1 2.23-2.23l.05.05a1.3 1.3 0 0 0 1.43.26h.06a1.3 1.3 0 0 0 .79-1.19v-.14a1.58 1.58 0 1 1 3.16 0v.07a1.3 1.3 0 0 0 .79 1.19 1.3 1.3 0 0 0 1.43-.26l.05-.05a1.58 1.58 0 1 1 2.23 2.23l-.05.05a1.3 1.3 0 0 0-.26 1.43v.06a1.3 1.3 0 0 0 1.19.79h.14a1.58 1.58 0 1 1 0 3.16h-.07a1.3 1.3 0 0 0-1.19.79Z' />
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

function FilesSidebar({
    active_tab,
    onSelectTab,
    starred_ids = [],
    deleted_ids = [],
    onSelectStarredFile,
    onOpenUpload,
    onOpenSettings
}) {
    const starred_files = DEMO_FILES.filter(
        (file) => starred_ids.includes(file.id) && !deleted_ids.includes(file.id)
    )

    return (
        <div className='ws-files-sidebar'>
            <div className='ws-files-sidebar-header'>
                <h2 className='ws-files-sidebar-title'>Archivos</h2>
                <div className='ws-files-sidebar-actions'>
                    <button
                        type='button'
                        className='ws-files-sidebar-icon-btn'
                        aria-label='Configuración de archivos'
                        title='Configuración de archivos'
                        onClick={onOpenSettings}
                    >
                        <SettingsGearIcon />
                    </button>
                    <button
                        type='button'
                        className='ws-files-sidebar-icon-btn'
                        aria-label='Nuevo archivo'
                        title='Subir o crear archivo'
                        onClick={onOpenUpload}
                    >
                        <PlusIcon />
                    </button>
                </div>
            </div>

            <nav className='ws-files-sidebar-nav' aria-label='Navegación de archivos'>
                <ul className='ws-files-sidebar-list'>
                    <li>
                        <button
                            type='button'
                            className={`ws-files-sidebar-item ${active_tab === FILES_TABS.ALL ? 'ws-files-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab(FILES_TABS.ALL)}
                        >
                            <span className='ws-files-sidebar-icon'><AllFilesIcon /></span>
                            <span>Todos los archivos</span>
                        </button>
                    </li>
                    <li>
                        <button
                            type='button'
                            className={`ws-files-sidebar-item ${active_tab === FILES_TABS.CANVAS ? 'ws-files-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab(FILES_TABS.CANVAS)}
                        >
                            <span className='ws-files-sidebar-icon'><CanvasIcon /></span>
                            <span>Canvas</span>
                        </button>
                    </li>
                    <li>
                        <button
                            type='button'
                            className={`ws-files-sidebar-item ${active_tab === FILES_TABS.LISTS ? 'ws-files-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab(FILES_TABS.LISTS)}
                        >
                            <span className='ws-files-sidebar-icon'><ListsIcon /></span>
                            <span>Listas</span>
                        </button>
                    </li>
                </ul>

                <hr className='ws-files-sidebar-divider' />

                <ul className='ws-files-sidebar-list'>
                    <li>
                        <button
                            type='button'
                            className={`ws-files-sidebar-item ${active_tab === FILES_TABS.DELETED ? 'ws-files-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab(FILES_TABS.DELETED)}
                        >
                            <span className='ws-files-sidebar-icon'><TrashIcon /></span>
                            <span>Eliminados</span>
                        </button>
                    </li>
                </ul>

                <hr className='ws-files-sidebar-divider' />

                <ul className='ws-files-sidebar-list'>
                    <li>
                        <button
                            type='button'
                            className={`ws-files-sidebar-item ${active_tab === FILES_TABS.STARRED ? 'ws-files-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab(FILES_TABS.STARRED)}
                        >
                            <span className='ws-files-sidebar-icon'><StarIcon /></span>
                            <span>Starred</span>
                        </button>
                    </li>
                </ul>

                {starred_files.length === 0 ? (
                    <p className='ws-files-sidebar-hint'>
                        Haz clic en la estrella <span className='ws-files-sidebar-star' aria-hidden='true'>⭐</span> de cualquier archivo para guardarlo aquí para más tarde.
                    </p>
                ) : (
                    <ul className='ws-files-sidebar-starred-list'>
                        {starred_files.map((file) => (
                            <li key={file.id}>
                                <button
                                    type='button'
                                    className='ws-files-sidebar-starred-item'
                                    onClick={() => onSelectStarredFile?.(file.id)}
                                >
                                    <span className='ws-files-sidebar-star' aria-hidden='true'>⭐</span>
                                    <span>{file.name}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </nav>
        </div>
    )
}

export default FilesSidebar
