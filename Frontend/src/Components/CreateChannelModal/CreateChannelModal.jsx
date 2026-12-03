import React, { useEffect } from 'react'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { createChannel } from '../../services/channelService'
import TextField from '../Form/TextField'
import TextArea from '../Form/TextArea'
import FormButton from '../Form/FormButton'
import Alert from '../Alert/Alert'
import './CreateChannelModal.css'

const NAME_MAX_LENGTH = 80
const DESCRIPTION_MAX_LENGTH = 1000

/*
Modal para crear un canal dentro del workspace actual.
Al crear correctamente devuelve el canal al padre con onCreated(channel).
*/
function CreateChannelModal({ workspace_id, onClose, onCreated }) {
    const { formState, handleChangeInput, setFieldValue } = useForm({ name: '', description: '' })
    const { loading, error, sendRequest } = useRequest()

    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === 'Escape') {
                    onClose()
                }
            }

            window.addEventListener('keydown', handleKeyDown)
            return () => window.removeEventListener('keydown', handleKeyDown)
        },
        [onClose]
    )

    async function handleSubmit(event) {
        event.preventDefault()

        const created_response = await sendRequest(
            () => createChannel(workspace_id, formState.name, formState.description)
        )

        if (created_response) {
            setFieldValue('name', '')
            setFieldValue('description', '')
            onCreated(created_response.data.channel_created)
        }
    }

    function handleOverlayClick(event) {
        if (event.target === event.currentTarget) {
            onClose()
        }
    }

    return (
        <div className='channel-modal-overlay' onMouseDown={handleOverlayClick}>
            <div
                className='channel-modal'
                role='dialog'
                aria-modal='true'
                aria-labelledby='channel-modal-title'
            >
                <div className='channel-modal-header'>
                    <h2 className='channel-modal-title' id='channel-modal-title'>Crear un canal</h2>
                    <button
                        type='button'
                        className='channel-modal-close'
                        onClick={onClose}
                        aria-label='Cerrar'
                    >
                        ×
                    </button>
                </div>

                <form className='channel-modal-form' onSubmit={handleSubmit}>
                    <p className='channel-modal-description'>
                        Los canales son espacios para organizar las conversaciones por tema.
                    </p>

                    <TextField
                        name='name'
                        label='Nombre del canal'
                        type='text'
                        placeholder='ej: proyectos-tf'
                        value={formState.name}
                        onChange={handleChangeInput}
                        maxLength={NAME_MAX_LENGTH}
                        autoComplete='off'
                        autoFocus
                        required
                    />

                    <TextArea
                        name='description'
                        label='Descripción (opcional)'
                        placeholder='¿De qué se trata este canal?'
                        value={formState.description}
                        onChange={handleChangeInput}
                        maxLength={DESCRIPTION_MAX_LENGTH}
                        rows={3}
                    />

                    {error && !loading && <Alert type='error'>{error}</Alert>}

                    <div className='channel-modal-actions'>
                        <button
                            type='button'
                            className='channel-modal-cancel'
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <FormButton loading={loading} loadingText='Creando…'>Crear canal</FormButton>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CreateChannelModal
