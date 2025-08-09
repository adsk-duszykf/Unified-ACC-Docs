// Autodesk Token Response Type
interface AutodeskTokenResponse {
    access_token: string
    refresh_token: string
    expires_in: number
    token_type: string
}

export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig()
    const body = await readBody(event)
    const { refresh_token } = body

    if (!refresh_token) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Refresh token is required'
        })
    }

    if (!config.autodeskClientSecret) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Autodesk client secret is not configured'
        })
    }

    try {
        // Refresh the access token
        const tokenResponse = await $fetch<AutodeskTokenResponse>('https://developer.api.autodesk.com/authentication/v2/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Accept': 'application/json'
            },
            body: new URLSearchParams({
                grant_type: 'refresh_token',
                client_id: config.public.autodesk.clientId,
                client_secret: config.autodeskClientSecret,
                refresh_token: refresh_token
            }).toString()
        })

        return {
            access_token: tokenResponse.access_token,
            refresh_token: tokenResponse.refresh_token,
            expires_in: tokenResponse.expires_in,
            token_type: tokenResponse.token_type
        }
    } catch (error) {
        console.error('Token refresh error:', error)
        throw createError({
            statusCode: 401,
            statusMessage: 'Failed to refresh access token'
        })
    }
})