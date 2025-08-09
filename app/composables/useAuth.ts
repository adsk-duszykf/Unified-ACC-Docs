import axios from 'axios'

interface AuthState {
    token: string | null
    refreshToken: string | null
    isAuthenticated: boolean
    expiresAt: number | null
    userInfo: {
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
    } | null
}

// API Response Types
interface TokenResponse {
    access_token: string
    refresh_token: string
    expires_in: number
    token_type: string
    user: {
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
}

interface RefreshTokenResponse {
    access_token: string
    refresh_token: string
    expires_in: number
    token_type: string
}

export const useAuth = () => {
    const config = useRuntimeConfig()

    const authState = useState<AuthState>('auth', () => ({
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        expiresAt: null,
        userInfo: null
    }))

    const login = () => {
        const clientId = config.public.autodesk.clientId
        const redirectUri = config.public.autodesk.redirectUri
        const scope = 'data:read data:write'

        if (!clientId) {
            throw new Error('Autodesk Client ID is not configured')
        }

        const authUrl = `https://developer.api.autodesk.com/authentication/v2/authorize` +
            `?response_type=code` +
            `&client_id=${clientId}` +
            `&redirect_uri=${encodeURIComponent(redirectUri)}` +
            `&scope=${encodeURIComponent(scope)}`

        window.location.href = authUrl
    }

    const handleCallback = async (code: string) => {
        try {
            // Exchange authorization code for access token via our server API
            const response = await $fetch<TokenResponse>('/api/auth/token', {
                method: 'POST',
                body: { code }
            })

            // Store tokens and user info
            authState.value.token = response.access_token
            authState.value.refreshToken = response.refresh_token
            authState.value.isAuthenticated = true
            authState.value.expiresAt = Date.now() + (response.expires_in * 1000)
            authState.value.userInfo = response.user

            // Store in localStorage for persistence
            if (process.client) {
                const authData = {
                    token: authState.value.token,
                    refreshToken: authState.value.refreshToken,
                    expiresAt: authState.value.expiresAt,
                    userInfo: authState.value.userInfo
                }
                localStorage.setItem('autodesk_auth', JSON.stringify(authData))
            }

            return true
        } catch (error) {
            console.error('Authentication error:', error)
            return false
        }
    }

    const logout = () => {
        authState.value.token = null
        authState.value.refreshToken = null
        authState.value.isAuthenticated = false
        authState.value.expiresAt = null
        authState.value.userInfo = null

        if (process.client) {
            localStorage.removeItem('autodesk_auth')
        }
    }

    const initAuth = async () => {
        if (process.client) {
            const authData = localStorage.getItem('autodesk_auth')

            if (authData) {
                try {
                    const parsed = JSON.parse(authData)

                    // Check if token is expired
                    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
                        // Try to refresh the token
                        if (parsed.refreshToken) {
                            const refreshed = await refreshToken(parsed.refreshToken)
                            if (!refreshed) {
                                logout()
                                return
                            }
                        } else {
                            logout()
                            return
                        }
                    } else {
                        // Token is still valid
                        authState.value.token = parsed.token
                        authState.value.refreshToken = parsed.refreshToken
                        authState.value.isAuthenticated = true
                        authState.value.expiresAt = parsed.expiresAt
                        authState.value.userInfo = parsed.userInfo
                    }
                } catch (error) {
                    console.error('Error parsing auth data:', error)
                    logout()
                }
            }
        }
    }

    const refreshToken = async (refreshTokenValue: string) => {
        try {
            const response = await $fetch<RefreshTokenResponse>('/api/auth/refresh', {
                method: 'POST',
                body: { refresh_token: refreshTokenValue }
            })

            // Update auth state with new tokens
            authState.value.token = response.access_token
            authState.value.refreshToken = response.refresh_token
            authState.value.expiresAt = Date.now() + (response.expires_in * 1000)

            // Update localStorage
            if (process.client) {
                const authData = {
                    token: authState.value.token,
                    refreshToken: authState.value.refreshToken,
                    expiresAt: authState.value.expiresAt,
                    userInfo: authState.value.userInfo
                }
                localStorage.setItem('autodesk_auth', JSON.stringify(authData))
            }

            return true
        } catch (error) {
            console.error('Token refresh error:', error)
            return false
        }
    }

    const apiCall = async (endpoint: string, options: any = {}) => {
        if (!authState.value.token) {
            throw new Error('Not authenticated')
        }

        // Check if token needs refresh
        if (authState.value.expiresAt && Date.now() > authState.value.expiresAt - 300000) { // 5 minutes before expiry
            if (authState.value.refreshToken) {
                const refreshed = await refreshToken(authState.value.refreshToken)
                if (!refreshed) {
                    throw new Error('Failed to refresh token')
                }
            }
        }

        try {
            const response = await axios({
                url: `${config.public.autodesk.baseUrl}${endpoint}`,
                headers: {
                    'Authorization': `Bearer ${authState.value.token}`,
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            })

            return response.data
        } catch (error: any) {
            // Handle 401 errors by attempting token refresh
            if (error.response?.status === 401 && authState.value.refreshToken) {
                const refreshed = await refreshToken(authState.value.refreshToken)
                if (refreshed) {
                    // Retry the original request with new token
                    const retryResponse = await axios({
                        url: `${config.public.autodesk.baseUrl}${endpoint}`,
                        headers: {
                            'Authorization': `Bearer ${authState.value.token}`,
                            'Content-Type': 'application/json',
                            ...options.headers
                        },
                        ...options
                    })
                    return retryResponse.data
                }
            }
            throw error
        }
    }

    return {
        authState: readonly(authState),
        login,
        logout,
        handleCallback,
        initAuth,
        refreshToken,
        apiCall
    }
}