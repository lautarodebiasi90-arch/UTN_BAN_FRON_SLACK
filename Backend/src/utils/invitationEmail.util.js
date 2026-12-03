import {
    EMAIL_COLORS,
    escapeHtml,
    renderEmailButton,
    renderEmailLayout
} from './emailLayout.util.js'

/*
Plantillas del correo de invitacion a un espacio de trabajo,
con la misma estetica que el mail real de Slack.
*/

function resolveWorkspaceName(workspace_name) {
    return workspace_name?.trim() || 'tu espacio de trabajo'
}

function buildInviterSentence(inviter_name, workspace_name) {
    if (inviter_name?.trim()) {
        return `<strong>${escapeHtml(inviter_name)}</strong> te invitó a unirte al espacio de trabajo <strong>${escapeHtml(workspace_name)}</strong> en Slack.`
    }

    return `Te invitaron a unirte al espacio de trabajo <strong>${escapeHtml(workspace_name)}</strong> en Slack.`
}

function resolveRoleLabel(role) {
    if (role === 'admin') return 'administrador'
    if (role === 'user') return 'miembro'
    return role || 'miembro'
}

export function buildInvitationEmailSubject({ inviter_name, workspace_name }) {
    const resolved_workspace = resolveWorkspaceName(workspace_name)

    if (inviter_name?.trim()) {
        return `${inviter_name} te invitó a unirte a ${resolved_workspace} en Slack`
    }

    return `Te invitaron a unirte a ${resolved_workspace} en Slack`
}

export function buildInvitationEmailHtml({ workspace_name, inviter_name, role, invitation_url, recipient_email }) {
    const resolved_workspace = resolveWorkspaceName(workspace_name)
    const safe_workspace = escapeHtml(resolved_workspace)
    const role_label = resolveRoleLabel(role)
    const safe_url = escapeHtml(invitation_url)
    const workspace_initial = escapeHtml(resolved_workspace.charAt(0).toUpperCase() || '#')
    const { ink, muted, border, link } = EMAIL_COLORS

    const content_html = `
        <p style="margin:0 0 16px 0;">Hola:</p>
        <p style="margin:0 0 24px 0;">
            ${buildInviterSentence(inviter_name, resolved_workspace)}
        </p>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;background-color:#FAFAFA;border:1px solid ${border};border-radius:8px;">
            <tr>
                <td width="48" valign="middle" style="padding:16px 0 16px 16px;">
                    <div style="width:44px;height:44px;border-radius:8px;background-color:${EMAIL_COLORS.brand};color:#FFFFFF;font-family:'Lato','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:20px;font-weight:700;line-height:44px;text-align:center;">
                        ${workspace_initial}
                    </div>
                </td>
                <td valign="middle" style="padding:16px;font-family:'Lato','Helvetica Neue',Helvetica,Arial,sans-serif;">
                    <div style="font-size:16px;font-weight:700;line-height:22px;color:${ink};">${safe_workspace}</div>
                    <div style="font-size:13px;line-height:20px;color:${muted};">Espacio de trabajo de Slack &middot; Rol: ${escapeHtml(role_label)}</div>
                </td>
            </tr>
        </table>

        ${renderEmailButton(safe_url, 'Aceptar invitación')}

        <p style="margin:0 0 8px 0;font-size:14px;line-height:22px;color:${muted};">
            Si el botón no funciona, copiá y pegá este enlace en tu navegador:
        </p>
        <p style="margin:0 0 24px 0;font-size:13px;line-height:20px;word-break:break-all;">
            <a href="${safe_url}" target="_blank" rel="noopener" style="color:${link};text-decoration:underline;word-break:break-all;">${safe_url}</a>
        </p>
        <p style="margin:0 0 8px 0;font-size:14px;line-height:22px;color:${muted};">
            Esta invitación vence en 7 días.
        </p>
        <p style="margin:0;font-size:14px;line-height:22px;color:${muted};">
            Si no esperabas esta invitación, podés ignorar este correo y no pasará nada.
        </p>
    `

    return renderEmailLayout({
        preheader: `Te invitaron a unirte a ${resolved_workspace} en Slack.`,
        heading: `Te invitaron a unirte a ${resolved_workspace}`,
        content_html,
        recipient_email
    })
}

export function buildInvitationEmailText({ workspace_name, inviter_name, role, invitation_url }) {
    const resolved_workspace = resolveWorkspaceName(workspace_name)
    const intro = inviter_name?.trim()
        ? `${inviter_name} te invitó a unirte al espacio de trabajo ${resolved_workspace} en Slack.`
        : `Te invitaron a unirte al espacio de trabajo ${resolved_workspace} en Slack.`

    return `${intro}

Vas a ingresar con el rol de ${resolveRoleLabel(role)}.

Aceptá la invitación desde este enlace:
${invitation_url}

Esta invitación vence en 7 días.

Si no esperabas esta invitación, podés ignorar este correo y no pasará nada.`
}
