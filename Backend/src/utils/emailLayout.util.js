/*
Layout compartido por los correos transaccionales.
Usa tablas y estilos inline para que Gmail, Outlook y Apple Mail lo rendericen bien.
*/

export const EMAIL_COLORS = {
    brand: '#481A54',
    ink: '#1D1C1D',
    muted: '#616061',
    border: '#E8E8E8',
    background: '#F4F4F4',
    link: '#1264A3'
}

export const SLACK_LOGO_URL = 'https://a.slack-edge.com/80588/img/slack_logo_240.png'

export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

/*
Recibe el contenido propio de cada correo (content_html) y lo envuelve
en la tarjeta blanca con logo, titulo y footer de Slack.
*/
export function renderEmailLayout({ preheader, heading, content_html, recipient_email }) {
    const { brand, ink, muted, border, background } = EMAIL_COLORS
    const safe_preheader = escapeHtml(preheader)
    const safe_heading = escapeHtml(heading)
    const safe_email = escapeHtml(recipient_email)

    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="color-scheme" content="light only">
    <title>${safe_heading}</title>
</head>
<body style="margin:0;padding:0;background-color:${background};">
    <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
        ${safe_preheader}
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${background};">
        <tr>
            <td align="center" style="padding:40px 16px;">

                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid ${border};border-radius:8px;">

                    <tr>
                        <td align="center" style="padding:40px 40px 0 40px;">
                            <img src="${SLACK_LOGO_URL}" width="104" alt="Slack" style="display:block;width:104px;max-width:104px;height:auto;border:0;outline:none;text-decoration:none;">
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:28px 40px 0 40px;font-family:'Lato','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;line-height:24px;color:${ink};">
                            <h1 style="margin:0 0 20px 0;font-size:28px;line-height:36px;font-weight:700;color:${ink};">
                                ${safe_heading}
                            </h1>
                            ${content_html}
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:32px 40px 0 40px;">
                            <div style="border-top:1px solid ${border};font-size:0;line-height:0;">&nbsp;</div>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:20px 40px 36px 40px;font-family:'Lato','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:12px;line-height:18px;color:#868686;">
                            <p style="margin:0 0 4px 0;">Este correo se envió a ${safe_email}.</p>
                            <p style="margin:0;">Slack &middot; Todos los derechos reservados.</p>
                        </td>
                    </tr>

                </table>

            </td>
        </tr>
    </table>
</body>
</html>`
}

/*
Boton principal (aubergine) reutilizable. Recibe una URL ya escapada.
*/
export function renderEmailButton(url, label) {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;">
        <tr>
            <td align="center" bgcolor="${EMAIL_COLORS.brand}" style="border-radius:4px;">
                <a href="${url}" target="_blank" rel="noopener" style="display:inline-block;padding:14px 32px;font-family:'Lato','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;font-weight:700;line-height:20px;color:#FFFFFF;text-decoration:none;border-radius:4px;">
                    ${escapeHtml(label)}
                </a>
            </td>
        </tr>
    </table>`
}
