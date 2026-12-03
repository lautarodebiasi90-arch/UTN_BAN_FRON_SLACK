/*
Devuelve la URL de la bandeja de entrada del proveedor de correo segun el
dominio del email. Sirve para que, despues de reenviar la verificacion,
podamos llevar al usuario directamente a su casilla.

Si el proveedor no es conocido devuelve null y el usuario se queda en la
pantalla con el mensaje de confirmacion.
*/

const INBOX_BY_DOMAIN = {
    'gmail.com': 'https://mail.google.com/mail/u/0/#inbox',
    'googlemail.com': 'https://mail.google.com/mail/u/0/#inbox',
    'outlook.com': 'https://outlook.live.com/mail/0/',
    'hotmail.com': 'https://outlook.live.com/mail/0/',
    'hotmail.es': 'https://outlook.live.com/mail/0/',
    'outlook.es': 'https://outlook.live.com/mail/0/',
    'live.com': 'https://outlook.live.com/mail/0/',
    'live.es': 'https://outlook.live.com/mail/0/',
    'msn.com': 'https://outlook.live.com/mail/0/',
    'yahoo.com': 'https://mail.yahoo.com/',
    'ymail.com': 'https://mail.yahoo.com/',
    'rocketmail.com': 'https://mail.yahoo.com/',
    'icloud.com': 'https://www.icloud.com/mail',
    'me.com': 'https://www.icloud.com/mail',
    'mac.com': 'https://www.icloud.com/mail',
    'protonmail.com': 'https://mail.proton.me/',
    'proton.me': 'https://mail.proton.me/',
    'zoho.com': 'https://mail.zoho.com/',
    'aol.com': 'https://mail.aol.com/',
    'gmx.com': 'https://www.gmx.com/',
    'gmx.es': 'https://www.gmx.es/'
}

export function getEmailInboxUrl(email) {
    if (typeof email !== 'string') {
        return null
    }

    const domain = email.trim().toLowerCase().split('@')[1]

    if (!domain) {
        return null
    }

    // Yahoo tiene muchos dominios regionales (yahoo.com.ar, yahoo.co.uk, etc.)
    if (domain.startsWith('yahoo.')) {
        return 'https://mail.yahoo.com/'
    }

    return INBOX_BY_DOMAIN[domain] || null
}
