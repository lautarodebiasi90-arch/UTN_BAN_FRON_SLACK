import useWorkspaceList from '../../hooks/useWorkspaceList'
import { Link } from 'react-router'
import './WorkspaceList.css'

const WORKSPACE_AVATAR_URL = 'https://a.slack-edge.com/80588/img/avatars-teams/ava_0018-88.png'

/*
Colores para los recuadros de iniciales de los miembros.
El color se elige de forma deterministica a partir del nombre,
asi que cada miembro siempre tiene el mismo color.
*/
const MEMBER_COLORS = ['#2BAC76', '#1264A3', '#E01E5A', '#ECB22E', '#611F69', '#E8912D', '#0EB07D', '#C239B3']

const ROLE_LABELS = {
    owner: 'Owner',
    admin: 'Admin',
    user: 'Miembro'
}

function getMemberColor(member_name) {
    let hash = 0
    for (let i = 0; i < member_name.length; i++) {
        hash = (hash + member_name.charCodeAt(i)) % MEMBER_COLORS.length
    }
    return MEMBER_COLORS[hash]
}

function getRoleLabel(role) {
    return ROLE_LABELS[role] ?? ROLE_LABELS.user
}

/* El corazon violeta viene en los datos (nombre del workspace o de un miembro);
   se quita antes de mostrarlo en la lista. */
function removePurpleHeart(text) {
    return String(text ?? '').replace(/\u{1F49C}\uFE0F?/gu, '').trim()
}

export default function WorkspaceList() {

    const {
        workspaces_error,
        workspaces_loading,
        workspaces_response,
        reloadWorkspaces
    } = useWorkspaceList()

    const workspaces = workspaces_response?.data?.workspaces ?? []

    return (
        <section className='workspace-list-card'>
            <div className='workspace-list-header'>
                <h2>Espacios de trabajo</h2>
            </div>

            <div className='workspace-list-body'>
                {workspaces_loading && <span className='workspace-list-message'>Cargando...</span>}

                {!workspaces_loading && workspaces_error && (
                    <div className='workspace-list-message'>
                        <span className='error-text'>Error: {workspaces_error}</span>
                        <button onClick={reloadWorkspaces}> Recargar </button>
                    </div>
                )}

                {!workspaces_loading && !workspaces_error && !workspaces_response && (
                    <div className='workspace-list-message'>
                        <span className='error-text'>Error: Ocurrio un problema al obtener la lista de espacios de trabajo</span>
                        <button onClick={reloadWorkspaces}> Recargar </button>
                    </div>
                )}

                {!workspaces_loading && !workspaces_error && workspaces_response && (
                    <>
                        <h3 className='workspace-list-section-title'>Listo para iniciar</h3>

                        {workspaces.length === 0 && (
                            <p className='workspace-list-empty'>
                                Aún no perteneces a ningún espacio de trabajo.
                            </p>
                        )}

                        {workspaces.length > 0 && (
                            <ul className='workspace-list-items'>
                                {workspaces.map((workspace) => {
                                    const workspace_name = removePurpleHeart(workspace.workspace_name ?? workspace.workspace_nombre) || 'Espacio sin nombre'
                                    const members = Array.isArray(workspace.members) ? workspace.members : []

                                    return (
                                        <li key={workspace.workspace_id ?? workspace_name}>
                                            <Link
                                                className='workspace-item'
                                                to={`/workspace/${workspace.workspace_id}`}
                                            >
                                                <img
                                                    className='workspace-item-avatar'
                                                    src={WORKSPACE_AVATAR_URL}
                                                    alt={`Avatar de ${workspace_name}`}
                                                />

                                                <div className='workspace-item-info'>
                                                    <div className='workspace-item-title-row'>
                                                        <span className='workspace-item-name'>{workspace_name}</span>
                                                        <span className={`workspace-item-role role-${workspace.member_role ?? 'user'}`}>
                                                            {getRoleLabel(workspace.member_role)}
                                                        </span>
                                                    </div>

                                                    <div className='workspace-item-meta'>
                                                        {members.length > 0 ? (
                                                            <span className='workspace-item-members'>
                                                                {members.map((member) => {
                                                                    const member_name = removePurpleHeart(member.member_nombre) || 'Miembro'

                                                                    return (
                                                                        <span
                                                                            key={member.member_id}
                                                                            className='workspace-member-initial'
                                                                            style={{ backgroundColor: getMemberColor(member_name) }}
                                                                            title={member_name}
                                                                        >
                                                                            {member_name.charAt(0).toUpperCase()}
                                                                        </span>
                                                                    )
                                                                })}
                                                                <span className='workspace-item-members-count'>
                                                                    {members.length === 1
                                                                        ? '1 miembro'
                                                                        : `${members.length} miembros`}
                                                                </span>
                                                            </span>
                                                        ) : (
                                                            <span className='workspace-item-members-count'>
                                                                Tu espacio de trabajo
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <span className='workspace-item-arrow' aria-hidden='true'>
                                                    <svg
                                                        width='20'
                                                        height='20'
                                                        viewBox='0 0 24 24'
                                                        fill='none'
                                                        stroke='currentColor'
                                                        strokeWidth='2'
                                                        strokeLinecap='round'
                                                        strokeLinejoin='round'
                                                    >
                                                        <line x1='5' y1='12' x2='19' y2='12' />
                                                        <polyline points='12 5 19 12 12 19' />
                                                    </svg>
                                                </span>
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}
                    </>
                )}
            </div>

            <div className='workspace-list-footer'>
                <Link className='workspace-list-create-link' to='/workspaces/new'>
                    Crea tu primer espacio de trabajo
                </Link>
                <span className='workspace-list-footer-help'>
                    ¿No puedes ver tu espacio de trabajo? <Link to='/login'>Prueba con otro correo electrónico</Link>
                </span>
            </div>
        </section>
    )
}
