export default defineNuxtRouteMiddleware(async (to) => {
    // Skip auth check for public routes
    const publicRoutes = ['/login', '/callback']
    if (publicRoutes.includes(to.path)) {
        return
    }

    // Initialize auth and check authentication status
    const { authState, initAuth } = useAuth()

    // Only run on client side to avoid SSR issues with localStorage  
    if (typeof window !== 'undefined') {
        // Initialize auth if not already done
        if (!authState.value.isAuthenticated && authState.value.token === null) {
            await initAuth()
        }

        // Redirect to login if still not authenticated after initialization
        if (!authState.value.isAuthenticated) {
            return navigateTo('/login')
        }
    }
})