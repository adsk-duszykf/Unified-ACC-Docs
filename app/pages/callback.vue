<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"/>
      <h2 class="mt-4 text-lg font-medium text-gray-900">Processing authentication...</h2>
      <p class="mt-2 text-sm text-gray-600">Please wait while we complete your login.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { handleCallback } = useAuth()
const route = useRoute()

onMounted(async () => {
  const code = route.query.code as string;
  
  if (code) {
    try {
      const success = await handleCallback(code)
      if (success) {
        navigateTo('/')
      } else {
        navigateTo('/login?error=auth_failed')
      }
    } catch (error) {
      console.error('Authentication callback error:', error)
      navigateTo('/login?error=auth_failed')
    }
  } else {
    navigateTo('/login?error=no_code')
  }
})
</script>