/*
URL base del backend.

VITE_APP_URL_BACKEND puede venir escrita de distintas formas segun el entorno:
- http://localhost:8080
- https://mi-backend.vercel.app
- mi-backend.vercel.app   (sin protocolo)
- http://localhost:8080   (mal configurada en Vercel)

Si el frontend esta deployado en HTTPS y la URL apunta a localhost, el navegador
bloquea la peticion por mixed content y el error que se ve es "Failed to fetch".
Aca normalizamos el valor una sola vez para evitar esos casos.
*/

const LOCAL_API_URL = 'http://localhost:8080'
const PRODUCTION_API_URL = 'https://utnbanfronslack.vercel.app'

function isLocalUrl(url) {
    return /^(https?:\/\/)?(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(url)
}

function addProtocol(url) {
    if (/^https?:\/\//i.test(url)) {
        return url
    }

    // Hosts locales sin protocolo usan http; el resto (deploy) usa https
    if (isLocalUrl(url)) {
        return `http://${url}`
    }

    return `https://${url}`
}

function normalizeApiUrl(raw_url) {
    const url = String(raw_url ?? '').trim().replace(/\/+$/, '')

    // Sin variable configurada: local en desarrollo, backend deployado en produccion
    if (!url) {
        return import.meta.env.PROD ? PRODUCTION_API_URL : LOCAL_API_URL
    }

    const url_with_protocol = addProtocol(url)

    // En produccion (HTTPS) no se puede llamar a localhost: se reemplaza por el backend real
    if (import.meta.env.PROD && isLocalUrl(url_with_protocol)) {
        return PRODUCTION_API_URL
    }

    return url_with_protocol
}

const API_URL = normalizeApiUrl(import.meta.env.VITE_APP_URL_BACKEND)

export default API_URL
