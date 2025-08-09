// Autodesk API Response Types
interface AutodeskTokenResponse {
    access_token: string
    refresh_token: string
    expires_in: number
    token_type: string
}

interface AutodeskUserProfile {
    userId: string
    userName: string
    emailId: string
    firstName: string
    lastName: string
    profileImages?: {
        sizeX20?: string
        sizeX40?: string
        sizeX50?: string
        sizeX58?: string
        sizeX80?: string
        sizeX120?: string
        sizeX160?: string
        sizeX176?: string
        sizeX240?: string
        sizeX360?: string
    }
}

export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig()
    const body = await readBody(event)
    const { code } = body

    if (!code) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Authorization code is required'
        })
    }

    if (!config.autodeskClientSecret) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Autodesk client secret is not configured'
        })
    }

    try {
        // Exchange authorization code for access token
        const tokenResponse = await $fetch<AutodeskTokenResponse>('https://developer.api.autodesk.com/authentication/v2/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Accept': 'application/json'
            },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                client_id: config.public.autodesk.clientId,
                client_secret: config.autodeskClientSecret,
                code: code,
                redirect_uri: config.public.autodesk.redirectUri
            }).toString()
        })

        // Get user profile information
        const userProfile = await $fetch<AutodeskUserProfile>('https://developer.api.autodesk.com/userprofile/v1/users/@me', {
            headers: {
                'Authorization': `Bearer ${tokenResponse.access_token}`
            }
        })

        return {
            access_token: tokenResponse.access_token,
            refresh_token: tokenResponse.refresh_token,
            expires_in: tokenResponse.expires_in,
            token_type: tokenResponse.token_type,
            user: {
                userId: userProfile.userId,
                userName: userProfile.userName,
                emailId: userProfile.emailId,
                firstName: userProfile.firstName,
                lastName: userProfile.lastName,
                profileImages: userProfile.profileImages
            }
        }
    } catch (error) {
        console.error('Token exchange error:', error)
        throw createError({
            statusCode: 401,
            statusMessage: 'Failed to exchange authorization code for access token'
        })
    }
})