<template>
  <div class="min-h-screen bg-gray-100">
    <!-- Header -->
    <header class="bg-black shadow-lg">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center space-x-3">
            <!-- Official Autodesk Logo -->
            <div class="flex items-center" style="gap: 0.75rem;">
              <!-- Autodesk Official Logo -->
              <img 
                src="https://brand.autodesk.com/wp-content/uploads/2025/02/logo-04-variations-symbol-421x237@2x.png" 
                alt="Autodesk" 
                class="h-8 w-auto"
              />
              <span class="text-white text-xl font-medium">File Explorer</span>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-sm text-gray-300">{{ authState.userInfo?.firstName }} {{ authState.userInfo?.lastName }}</span>
            <button 
              @click="logout"
              class="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
              style="background-color: #FFFF00; color: #000000;"
              @mouseenter="$event.target.style.backgroundColor = '#FFFF33'"
              @mouseleave="$event.target.style.backgroundColor = '#FFFF00'"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <div class="flex h-[calc(100vh-4rem)]">
      <!-- Left Panel - Folder Tree -->
      <div class="w-1/3 bg-white border-r border-gray-200 overflow-y-auto">
        <div class="p-4">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Project Structure</h2>
          <FolderTree @folder-selected="onFolderSelected" />
        </div>
      </div>

      <!-- Right Panel - File List -->
      <div class="flex-1 bg-white overflow-y-auto">
        <div class="p-4">
          <h2 class="text-lg font-medium text-gray-900 mb-4">
            Files{{ selectedFolder ? ` in ${selectedFolder.attributes.displayName}` : '' }}
          </h2>
          <FileList :folder="selectedFolder" :project-id="selectedProjectId" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const { authState, logout } = useAuth()

// Selected folder state
const selectedFolder = ref(null)
const selectedProjectId = ref(null)

const onFolderSelected = (folderData) => {
  selectedFolder.value = folderData.folder
  selectedProjectId.value = folderData.projectId
}
</script>