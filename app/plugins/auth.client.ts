export default defineNuxtPlugin(async () => {
    // Initialize authentication on app startup (client-side only)
    const { initAuth } = useAuth()

    try {
        await initAuth()
    } catch (error) {
        console.error('Failed to initialize authentication:', error)
    }
})