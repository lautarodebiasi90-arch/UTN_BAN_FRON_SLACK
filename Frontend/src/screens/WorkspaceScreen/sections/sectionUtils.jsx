import React from 'react'

const MEMBER_COLORS = ['#2BAC76', '#1264A3', '#E01E5A', '#ECB22E', '#611F69', '#E8912D', '#0EB07D', '#C239B3']

export function getMemberName(member) {
    return member?.fk_id_usuario?.nombre
        ?? member?.member_nombre
        ?? member?.nombre
        ?? member?.name
        ?? 'Miembro'
}

function getMemberColor(name) {
    let hash = 0
    for (let i = 0; i < name.length; i++) {
        hash = (hash + name.charCodeAt(i)) % MEMBER_COLORS.length
    }
    return MEMBER_COLORS[hash]
}

export function MemberAvatar({ name, size = 'small' }) {
    return (
        <span
            className={`ws-avatar ws-avatar--${size}`}
            style={{ backgroundColor: getMemberColor(name || 'Miembro') }}
        >
            {(name || 'M').charAt(0).toUpperCase()}
        </span>
    )
}

/*
Unifica el formato de las membresias de la API con el usuario autenticado (/api/auth/me).
Asi no asumimos que el primero de la lista es el usuario actual.
*/
export function buildPeople(members_response, current_user_response) {
    const members_from_api = members_response?.data?.members
    const members = Array.isArray(members_from_api) ? members_from_api : []

    const people = members.map((member) => ({
        id: member.fk_id_usuario?._id?.toString()
            ?? member.fk_id_usuario?.toString()
            ?? member._id?.toString()
            ?? member.member_id,
        member_id: member._id?.toString() ?? member.member_id,
        name: getMemberName(member),
        email: member.fk_id_usuario?.email ?? member.email ?? '',
        role: member.rol ?? member.member_role ?? '',
        joined_at: member.fecha_creacion ?? member.member_fecha_creacion ?? null
    }))

    const authenticated_user = current_user_response?.data?.user
    const current_user = people.find((person) => person.id === authenticated_user?.id)
        ?? {
            id: authenticated_user?.id ?? 'me',
            name: authenticated_user?.name ?? 'Tú',
            email: authenticated_user?.email ?? ''
        }

    return { people, current_user }
}

export function formatTime(value) {
    if (!value) return ''
    return new Date(value).toLocaleTimeString('es-AR', { hour: 'numeric', minute: '2-digit' })
}

export function formatDate(value) {
    if (!value) return ''
    return new Date(value).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
}
