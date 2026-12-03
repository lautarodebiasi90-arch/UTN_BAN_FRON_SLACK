import React from 'react'
import { AGENT_TABS } from './agentsData'

function AllAgentsIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <rect x='3.2' y='3.2' width='5.2' height='5.2' rx='1.2' />
            <rect x='11.6' y='3.2' width='5.2' height='5.2' rx='1.2' />
            <rect x='3.2' y='11.6' width='5.2' height='5.2' rx='1.2' />
            <path d='M14.2 11.4v5.4M11.5 14.1h5.4' />
        </svg>
    )
}

function WorkflowsIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.55' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M6 4.5 15.5 10 6 15.5V4.5Z' />
        </svg>
    )
}

function AppsGridIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='currentColor' aria-hidden='true'>
            <circle cx='5' cy='5' r='1.35' />
            <circle cx='10' cy='5' r='1.35' />
            <circle cx='15' cy='5' r='1.35' />
            <circle cx='5' cy='10' r='1.35' />
            <circle cx='10' cy='10' r='1.35' />
            <circle cx='15' cy='10' r='1.35' />
            <circle cx='5' cy='15' r='1.35' />
            <circle cx='10' cy='15' r='1.35' />
            <circle cx='15' cy='15' r='1.35' />
        </svg>
    )
}

function PlusIcon() {
    return (
        <svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' aria-hidden='true'>
            <path d='M10 4v12M4 10h12' />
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

function AgentsSidebar({
    active_tab,
    search_query = '',
    onChangeSearch,
    onSelectTab,
    onCreateAgent
}) {
    return (
        <div className='ws-agents-sidebar'>
            <div className='ws-agents-sidebar-header'>
                <h2 className='ws-agents-sidebar-title'>Agentes y herramientas</h2>
                <button
                    type='button'
                    className='ws-agents-sidebar-icon-btn'
                    aria-label='Crear agente'
                    title='Crear agente'
                    onClick={onCreateAgent}
                >
                    <PlusIcon />
                </button>
            </div>

            <div className='ws-agents-search-wrap'>
                <span className='ws-agents-search-icon'><SearchFilterIcon /></span>
                <input
                    type='search'
                    className='ws-agents-search-input'
                    placeholder='Filtrar conversaciones y flujos de traba...'
                    aria-label='Filtrar conversaciones y flujos de trabajo'
                    value={search_query}
                    onChange={(event) => onChangeSearch?.(event.target.value)}
                />
            </div>

            <nav className='ws-agents-sidebar-nav' aria-label='Navegación de agentes y herramientas'>
                <ul className='ws-agents-sidebar-list'>
                    <li>
                        <button
                            type='button'
                            className={`ws-agents-sidebar-item ${active_tab === AGENT_TABS.AGENTS ? 'ws-agents-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab?.(AGENT_TABS.AGENTS)}
                        >
                            <span className='ws-agents-sidebar-icon'><AllAgentsIcon /></span>
                            <span>Todos los agentes</span>
                        </button>
                    </li>
                    <li>
                        <button
                            type='button'
                            className={`ws-agents-sidebar-item ${active_tab === AGENT_TABS.WORKFLOWS ? 'ws-agents-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab?.(AGENT_TABS.WORKFLOWS)}
                        >
                            <span className='ws-agents-sidebar-icon'><WorkflowsIcon /></span>
                            <span>Flujos de trabajo</span>
                        </button>
                    </li>
                    <li>
                        <button
                            type='button'
                            className={`ws-agents-sidebar-item ${active_tab === AGENT_TABS.TOOLS ? 'ws-agents-sidebar-item--active' : ''}`}
                            onClick={() => onSelectTab?.(AGENT_TABS.TOOLS)}
                        >
                            <span className='ws-agents-sidebar-icon'><AppsGridIcon /></span>
                            <span>Aplicaciones</span>
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    )
}

export default AgentsSidebar
