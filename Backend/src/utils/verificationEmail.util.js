import jwt from 'jsonwebtoken'
import ENVIRONMENT from '../config/environment.config.js'
import mailer_transporter from '../config/mailer.config.js'
import {
    EMAIL_COLORS,
    escapeHtml,
    renderEmailButton,
    renderEmailLayout
} from './emailLayout.util.js'

/*
Genera el link que recibe el usuario por email.

Si existe URL_FRONTEND, el link abre la pantalla de verificacion del frontend
(que luego llama a la API). Si no, cae al endpoint directo del backend.
*/
function buildVerificationUrl(verify_email_token) {
    if (ENVIRONMENT.URL_FRONTEND) {
        const frontend_url = ENVIRONMENT.URL_FRONTEND.replace(/\/+$/, '')
        return `${frontend_url}/verify-email?verification_token=${encodeURIComponent(verify_email_token)}`
    }

    return `${ENVIRONMENT.URL_BACKEND}/api/auth/verify-email/${verify_email_token}`
}

export function generateVerificationToken(email) {
    return jwt.sign(
        {
            email: email
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: '7d' // -> expira en 7 dias
        }
    )
}

/*
Plantilla HTML del correo, inspirada en el mail de verificacion de Slack.
*/
export function buildVerificationEmailHtml(verification_url, email) {
    const safe_url = escapeHtml(verification_url)
    const { muted, link } = EMAIL_COLORS

    const content_html = `
        <p style="margin:0 0 16px 0;">Hola:</p>
        <p style="margin:0 0 28px 0;">
            Gracias por registrarte en Slack. Antes de empezar, necesitamos confirmar que esta dirección de correo es tuya.
        </p>

        ${renderEmailButton(safe_url, 'Confirmar correo electrónico')}

        <p style="margin:0 0 8px 0;font-size:14px;line-height:22px;color:${muted};">
            Si el botón no funciona, copiá y pegá este enlace en tu navegador:
        </p>
        <p style="margin:0 0 24px 0;font-size:13px;line-height:20px;word-break:break-all;">
            <a href="${safe_url}" target="_blank" rel="noopener" style="color:${link};text-decoration:underline;word-break:break-all;">${safe_url}</a>
        </p>
        <p style="margin:0 0 8px 0;font-size:14px;line-height:22px;color:${muted};">
            Este enlace vence en 7 días.
        </p>
        <p style="margin:0;font-size:14px;line-height:22px;color:${muted};">
            Si no creaste una cuenta en Slack, podés ignorar este correo y no pasará nada.
        </p>
    `

    return renderEmailLayout({
        preheader: 'Confirmá tu dirección de correo para empezar a usar Slack.',
        heading: 'Confirma tu correo electrónico',
        content_html,
        recipient_email: email
    })
}

export function buildVerificationEmailText(verification_url) {
    return `Confirma tu correo electrónico

Hola:

Gracias por registrarte en Slack. Antes de empezar, necesitamos confirmar que esta dirección de correo es tuya.

Confirmá tu correo desde este enlace:
${verification_url}

Este enlace vence en 7 días.

Si no creaste una cuenta en Slack, podés ignorar este correo y no pasará nada.`
}

/*
Envia el correo de verificacion directamente a la casilla indicada.
Se usa tanto en el registro como en el reenvio de verificacion.
*/
export async function sendVerificationEmail(email) {
    const verify_email_token = generateVerificationToken(email)
    const verification_url = buildVerificationUrl(verify_email_token)

    await mailer_transporter.sendMail(
        {
            to: email,
            from: ENVIRONMENT.GMAIL_USER,
            subject: 'Confirma tu correo electrónico',
            text: buildVerificationEmailText(verification_url),
            html: buildVerificationEmailHtml(verification_url, email)
        }
    )
}
