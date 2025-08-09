<template>
  <div>
    <!-- Empty state -->
    <div v-if="!folder" class="text-center py-12">
      <Icon name="heroicons:folder-open" class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-sm font-medium text-gray-900">No folder selected</h3>
      <p class="mt-1 text-sm text-gray-500">Choose a folder from the tree to view its contents.</p>
    </div>

    <!-- Loading state -->
    <div v-else-if="loading" class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      <span class="ml-3 text-sm text-gray-600">Loading folder contents...</span>
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="text-center py-12">
      <Icon name="heroicons:exclamation-triangle" class="mx-auto h-12 w-12 text-red-400" />
      <h3 class="mt-2 text-sm font-medium text-red-900">Error loading contents</h3>
      <p class="mt-1 text-sm text-red-600">{{ error }}</p>
      <button
        class="mt-4 bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700"
        @click="loadContents"
      >
        Try Again
      </button>
    </div>

    <!-- Content -->
    <div v-else class="space-y-4">
      <!-- Folder info -->
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div class="flex items-center">
          <Icon name="heroicons:folder" class="h-5 w-5 text-blue-600 mr-2" />
          <h3 class="text-sm font-medium text-blue-900">{{ folder.attributes.displayName || folder.attributes.name }}</h3>
        </div>
        <div class="mt-2 grid grid-cols-2 gap-4 text-xs text-blue-700">
          <div v-if="folder.attributes.objectCount !== undefined">
            <span class="font-medium">Items:</span> {{ folder.attributes.objectCount }}
          </div>
          <div>
            <span class="font-medium">Last Modified:</span> 
            {{ formatDate(folder.attributes.lastModifiedTime) }}
          </div>
        </div>
      </div>

      <!-- Subfolders -->
      <div v-if="subfolders.length > 0" class="space-y-2">
        <h4 class="text-sm font-medium text-gray-900 border-b pb-2">Folders</h4>
        <div class="grid grid-cols-1 gap-2">
          <div 
            v-for="subfolder in subfolders" 
            :key="subfolder.id"
            class="flex items-center p-3 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer border"
            @click="$emit('folder-selected', { folder: subfolder, projectId: props.projectId })"
          >
            <Icon name="heroicons:folder" class="h-5 w-5 text-yellow-500 mr-3" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">
                {{ subfolder.attributes.displayName || subfolder.attributes.name }}
              </p>
              <p v-if="subfolder.attributes.objectCount !== undefined" class="text-xs text-gray-500">
                {{ subfolder.attributes.objectCount }} items
              </p>
            </div>
            <Icon name="heroicons:chevron-right" class="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      <!-- Files -->
      <div v-if="items.length > 0" class="space-y-2">
        <h4 class="text-sm font-medium text-gray-900 border-b pb-2">Files</h4>
        <div class="grid grid-cols-1 gap-2">
          <div 
            v-for="item in items" 
            :key="item.id"
            class="flex items-center p-3 bg-white hover:bg-gray-50 rounded-lg border"
          >
            <Icon 
              :name="getFileIcon(getFileType(item))" 
              class="h-5 w-5 mr-3" 
              :class="getFileIconColor(getFileType(item))"
            />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">
                {{ item.attributes.displayName || item.attributes.name }}
              </p>
              <p class="text-xs text-gray-500">
                <span v-if="getFileType(item)">{{ getFileType(item) }} • </span>
                Modified {{ formatDate(item.attributes.lastModifiedTime) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty folder -->
      <div v-if="subfolders.length === 0 && items.length === 0" class="text-center py-8">
        <Icon name="heroicons:document" class="mx-auto h-8 w-8 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Empty folder</h3>
        <p class="mt-1 text-sm text-gray-500">This folder doesn't contain any files or subfolders.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  folder: {
    type: Object,
    default: null
  },
  projectId: {
    type: String,
    default: null
  }
})

defineEmits(['folder-selected'])

const { getFolderContents } = useAutodeskData()

const loading = ref(false)
const error = ref('')
const subfolders = ref([])
const items = ref([])

const loadContents = async () => {
  if (!props.folder || !props.projectId) return
  
  try {
    loading.value = true
    error.value = ''
    const contents = await getFolderContents(props.projectId, props.folder.id)
    subfolders.value = contents.folders
    items.value = contents.items
  } catch (err) {
    error.value = 'Failed to load folder contents'
    console.error('Error loading folder contents:', err)
  } finally {
    loading.value = false
  }
}

const getFileType = (item) => {
  // Try to extract file type from the item name or attributes
  if (item.attributes.extension?.data?.fileType) {
    return item.attributes.extension.data.fileType
  }
  
  // Fallback: extract from file name
  const name = item.attributes.displayName || item.attributes.name || ''
  const lastDotIndex = name.lastIndexOf('.')
  if (lastDotIndex > 0 && lastDotIndex < name.length - 1) {
    return name.substring(lastDotIndex + 1).toUpperCase()
  }
  
  return 'FILE'
}

const getFileIcon = (fileType) => {
  if (!fileType) return 'heroicons:document'
  
  const iconMap = {
    'pdf': 'heroicons:document-text',
    'dwg': 'heroicons:cube',
    'doc': 'heroicons:document-text',
    'docx': 'heroicons:document-text',
    'xls': 'heroicons:table-cells',
    'xlsx': 'heroicons:table-cells',
    'ppt': 'heroicons:presentation-chart-line',
    'pptx': 'heroicons:presentation-chart-line',
    'jpg': 'heroicons:photo',
    'jpeg': 'heroicons:photo',
    'png': 'heroicons:photo',
    'gif': 'heroicons:photo',
    'zip': 'heroicons:archive-box',
    'rar': 'heroicons:archive-box'
  }
  return iconMap[fileType.toLowerCase()] || 'heroicons:document'
}

const getFileIconColor = (fileType) => {
  if (!fileType) return 'text-gray-500'
  
  const colorMap = {
    'pdf': 'text-red-500',
    'dwg': 'text-blue-500',
    'doc': 'text-blue-600',
    'docx': 'text-blue-600',
    'xls': 'text-green-600',
    'xlsx': 'text-green-600',
    'ppt': 'text-orange-600',
    'pptx': 'text-orange-600',
    'jpg': 'text-purple-500',
    'jpeg': 'text-purple-500',
    'png': 'text-purple-500',
    'gif': 'text-purple-500',
    'zip': 'text-gray-600',
    'rar': 'text-gray-600'
  }
  return colorMap[fileType.toLowerCase()] || 'text-gray-500'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// Watch for folder changes
watch(() => [props.folder, props.projectId], ([newFolder, newProjectId]) => {
  if (newFolder && newProjectId) {
    loadContents()
  } else {
    subfolders.value = []
    items.value = []
  }
}, { immediate: true })
</script>