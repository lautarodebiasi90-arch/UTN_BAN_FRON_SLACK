import { useState } from "react";


/* 
Este hook nos va a permitir manejar mediante estados la respuesta del servidor
*/


function useRequest (){
    const [loading, setLoading] = useState(false)
    const [response, setResponse] = useState(null)
    const [error, setError] = useState(null)


    async function sendRequest (requestFn) {
        try{
            setLoading(true)
            const request_result = await requestFn()
            setResponse(request_result)
            setError(null)
            return request_result
        }
        catch(error){
            setResponse(null)
            setError(error.message)
            return null
        }
        finally{
            setLoading(false)
        }
    }

    return {
        loading,
        response,
        error,
        sendRequest
    }
}

export default useRequest