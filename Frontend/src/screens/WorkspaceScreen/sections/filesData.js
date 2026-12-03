export const FILES_TABS = {
    ALL: 'all',
    CANVAS: 'canvas',
    LISTS: 'lists',
    DELETED: 'deleted',
    STARRED: 'starred'
}

export const FILES_TAB_LABELS = {
    [FILES_TABS.ALL]: 'Todos los archivos',
    [FILES_TABS.CANVAS]: 'Canvas',
    [FILES_TABS.LISTS]: 'Listas',
    [FILES_TABS.DELETED]: 'Eliminados',
    [FILES_TABS.STARRED]: 'Starred'
}

/*
Demo: todavía no existe subida de archivos en el backend, así que el explorador
trabaja con datos de ejemplo pero la búsqueda, los filtros, destacados y eliminados son reales.
*/
export const DEMO_FILES = [
    { id: 'f1', name: 'roadmap-q4.pdf', category: 'file', type: 'PDF', size: '2.4 MB', owner: 'Sofia', date: '2026-11-28T10:30:00Z', description: 'Plan de entregas del último trimestre.' },
    { id: 'f2', name: 'presupuesto-2026.xlsx', category: 'file', type: 'Hoja de cálculo', size: '860 KB', owner: 'Lucas', date: '2026-11-25T16:10:00Z', description: 'Presupuesto anual por área.' },
    { id: 'f3', name: 'levantamiento-reunion.png', category: 'file', type: 'Imagen', size: '1.1 MB', owner: 'Martina', date: '2026-11-22T09:05:00Z', description: 'Foto del pizarrón de la reunión semanal.' },
    { id: 'f4', name: 'manual-de-equipo.pdf', category: 'file', type: 'PDF', size: '3.7 MB', owner: 'Sofia', date: '2026-11-18T11:45:00Z', description: 'Procesos y convenciones del equipo.' },
    { id: 'f5', name: 'contactos.xlsx', category: 'file', type: 'Hoja de cálculo', size: '210 KB', owner: 'Lucas', date: '2026-11-12T14:20:00Z', description: 'Listado de contactos principales.' },
    { id: 'f6', name: 'logo-equipo.png', category: 'file', type: 'Imagen', size: '540 KB', owner: 'Martina', date: '2026-11-05T08:00:00Z', description: 'Versión actual del logo del equipo.' },
    { id: 'c1', name: 'Notas de arquitectura del proyecto', category: 'canvas', type: 'Canvas', size: '14 KB', owner: 'Sofia', date: '2026-11-27T15:00:00Z', description: 'Canvas colaborativo con decisiones técnicas y enlaces clave.' },
    { id: 'c2', name: 'Guía de onboarding', category: 'canvas', type: 'Canvas', size: '9 KB', owner: 'Martina', date: '2026-11-19T13:20:00Z', description: 'Pasos iniciales para nuevos integrantes del espacio de trabajo.' },
    { id: 'l1', name: 'Pendientes del sprint actual', category: 'list', type: 'Lista', size: '18 ítems', owner: 'Lucas', date: '2026-11-26T11:10:00Z', description: 'Seguimiento de tareas, responsables y fechas límite.' },
    { id: 'l2', name: 'Checklist de lanzamiento', category: 'list', type: 'Lista', size: '12 ítems', owner: 'Sofia', date: '2026-11-20T17:40:00Z', description: 'Verificaciones previas al despliegue en producción.' }
]

export const FILE_TYPES = ['Todos', 'PDF', 'Imagen', 'Hoja de cálculo', 'Canvas', 'Lista']

export const TYPE_ICON = {
    'PDF': '▤',
    'Imagen': '▧',
    'Hoja de cálculo': '▦',
    'Canvas': '❏',
    'Lista': '☑'
}

export function getTypeClass(type) {
    if (type === 'PDF') return 'pdf'
    if (type === 'Imagen') return 'image'
    if (type === 'Canvas') return 'canvas'
    if (type === 'Lista') return 'list'
    return 'sheet'
}
