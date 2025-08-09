<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-16 w-auto flex items-center justify-center">
          <!-- Official Autodesk Logo -->
          <img 
            src="https://brand.autodesk.com/wp-content/uploads/2025/02/logo-04-variations-symbol-421x237@2x.png" 
            alt="Autodesk" 
            class="h-12 w-auto brightness-0 invert"
            style="filter: brightness(0) invert(1);"
          />
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          File Explorer
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Connect to your Autodesk account to browse your files
        </p>
      </div>
      
      <div class="mt-8 space-y-6">
        <div v-if="error" class="bg-red-50 border border-red-200 rounded-md p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <Icon name="heroicons:exclamation-triangle" class="h-5 w-5 text-red-400" />
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-red-800">Authentication Error</h3>
              <div class="mt-2 text-sm text-red-700">
                <p>{{ error }}</p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="!config.public.autodesk.clientId" class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <Icon name="heroicons:exclamation-triangle" class="h-5 w-5 text-yellow-400" />
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-yellow-800">Configuration Required</h3>
              <div class="mt-2 text-sm text-yellow-700">
                <p>Please set up your Autodesk Client ID in the environment variables.</p>
                <p class="mt-1">Add <code class="bg-yellow-100 px-1 rounded">AUTODESK_CLIENT_ID</code> to your .env file.</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <button
            @click="handleLogin"
            :disabled="!config.public.autodesk.clientId || loading"
            class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            style="background-color: #FFFF00; color: #000000;"
            @mouseenter="!$event.target.disabled && ($event.target.style.backgroundColor = '#FFFF33')"
            @mouseleave="!$event.target.disabled && ($event.target.style.backgroundColor = '#FFFF00')"
          >
            <span class="absolute left-0 inset-y-0 flex items-center pl-3">
              <Icon name="heroicons:lock-closed" class="h-5 w-5 text-black" />
            </span>
            {{ loading ? 'Connecting...' : 'Connect to Autodesk' }}
          </button>
        </div>

        <div class="text-center">
          <p class="text-xs text-gray-500">
            By connecting, you agree to allow this application to access your Autodesk files.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const { login, authState } = useAuth()
const config = useRuntimeConfig()

const loading = ref(false)
const error = ref('')

// Watch for authentication changes and redirect when authenticated
watch(() => authState.value.isAuthenticated, (isAuthenticated) => {
  if (isAuthenticated) {
    navigateTo('/')
  }
}, { immediate: true })

const handleLogin = async () => {
  try {
    loading.value = true
    error.value = ''
    await login()
  } catch (err) {
    error.value = err.message || 'Failed to authenticate with Autodesk'
    loading.value = false
  }
}
</script>