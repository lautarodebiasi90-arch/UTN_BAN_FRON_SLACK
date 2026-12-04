/*
URL base del backend.

VITE_APP_URL_BACKEND puede venir escrita de distintas formas segun el entorno:
- http://localhost:8080
- https://mi-backend.vercel.app
- mi-backend.vercel.app   (sin protocolo, como estaba en .env)

Si falta el protocolo, fetch() interpreta el valor como una ruta relativa
del frontend (ej: https://mi-frontend/utnbanfronslack.vercel.app/api/...)
y todas las consultas fallan. Aca normalizamos el valor una sola vez.
*/
function normalizeApiUrl(raw_url) {
    const url = String(raw_url ?? '').trim().replace(/\/+$/, '')

    // Sin variable configurada asumimos el backend local
    if (!url) {
        return 'http://localhost:8080'
    }

    // Ya tiene protocolo: se usa tal cual
    if (/^https?:\/\//i.test(url)) {
        return url
    }

    // Hosts locales sin protocolo usan http; el resto (deploy) usa https
    if (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(url)) {
        return `http://${url}`
    }

    return `https://${url}`
}

const API_URL = normalizeApiUrl(import.meta.env.VITE_APP_URL_BACKEND)

export default API_URL
