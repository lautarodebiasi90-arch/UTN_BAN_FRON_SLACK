import express from 'express'
import { login, register, verifyEmail, resendVerificationEmail } from '../controllers/auth.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const auth_router = express.Router()

/* 
Validacion del email del usuario
*/
auth_router.post('/register', register)

/* 
Cuando un usuario inicia sesion debemos crear de alguna forma la sesion
*/
auth_router.post('/login', login)

auth_router.get('/verify-email/:verify_email_token',  verifyEmail)

/* Reenvio del correo de verificacion a la casilla indicada */
auth_router.post('/resend-verification', resendVerificationEmail)

/* Datos del usuario autenticado, obtenidos del JWT validado por authMiddleware */
auth_router.get('/me', authMiddleware, (request, response) => {
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Usuario autenticado correctamente",
        data: {
            user: request.user
        }
    })
})

export default auth_router

