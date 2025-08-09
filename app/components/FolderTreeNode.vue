<template>
  <div class="space-y-1">
    <div 
      @click="toggleFolder"
      class="flex items-center text-sm text-gray-700 cursor-pointer hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
      :class="{ 'bg-blue-100 text-blue-700': isSelected }"
    >
      <Icon 
        :name="isExpanded ? 'heroicons:chevron-down' : 'heroicons:chevron-right'" 
        class="h-4 w-4 mr-1 flex-shrink-0" 
      />
      <Icon name="heroicons:folder" class="h-4 w-4 mr-2 text-yellow-500 flex-shrink-0" />
      <span class="truncate">{{ folder.attributes.displayName || folder.attributes.name }}</span>
      <span v-if="folder.attributes.objectCount !== undefined" class="ml-auto text-xs text-gray-500 flex-shrink-0">
        ({{ folder.attributes.objectCount }})
      </span>
    </div>
    
    <div v-if="isExpanded" class="ml-4 space-y-1">
      <div v-if="loading" class="flex items-center text-xs text-gray-500">
        <div class="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
        Loading...
      </div>
      
      <FolderTreeNode
        v-for="subfolder in subfolders"
        :key="subfolder.id"
        :folder="subfolder"
        :project-id="projectId"
        @folder-selected="onFolderSelected"
      />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  folder: {
    type: Object,
    required: true
  },
  projectId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['folder-selected'])

const { getFolderContents } = useAutodeskData()

const isExpanded = ref(false)
const isSelected = ref(false)
const loading = ref(false)
const subfolders = ref([])

const toggleFolder = async () => {
  // Select this folder
  isSelected.value = true
  emit('folder-selected', { folder: props.folder, projectId: props.projectId })
  
  // Toggle expansion
  if (isExpanded.value) {
    isExpanded.value = false
  } else {
    isExpanded.value = true
    
    if (subfolders.value.length === 0) {
      try {
        loading.value = true
        const contents = await getFolderContents(props.projectId, props.folder.id)
        subfolders.value = contents.folders
      } catch (err) {
        console.error('Error loading folder contents:', err)
      } finally {
        loading.value = false
      }
    }
  }
}

const onFolderSelected = (folderData) => {
  // Deselect this folder when a child is selected
  isSelected.value = false
  emit('folder-selected', folderData)
}
</script>