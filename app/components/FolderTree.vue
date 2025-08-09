<template>
  <div class="space-y-2">
    <!-- Loading state -->
    <div v-if="loading" class="flex items-center text-sm text-gray-500">
      <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2" />
      Loading projects...
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="text-sm text-red-600">
      <Icon name="heroicons:exclamation-triangle" class="h-4 w-4 inline mr-1" />
      {{ error }}
    </div>

    <!-- Tree structure -->
    <div v-else class="space-y-2">
      <div v-for="hub in hubs" :key="hub.id">
        <!-- Hub Header -->
        <div 
          class="flex items-center text-sm font-medium text-gray-900 cursor-pointer hover:text-blue-600 py-1"
          @click="toggleHub(hub)"
        >
          <Icon 
            :name="expandedHubs.has(hub.id) ? 'heroicons:chevron-down' : 'heroicons:chevron-right'" 
            class="h-4 w-4 mr-1" 
          />
          <Icon name="heroicons:building-office" class="h-4 w-4 mr-2 text-blue-600" />
          {{ hub.attributes.name }}
        </div>
        
        <!-- Projects for this Hub -->
        <div v-if="expandedHubs.has(hub.id)" class="ml-4 mt-1 space-y-1">
          <div v-if="loadingProjects[hub.id]" class="flex items-center text-xs text-gray-500">
            <div class="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2" />
            Loading projects...
          </div>
          
          <div v-for="project in hubProjects[hub.id] || []" :key="project.id">
            <div 
              class="flex items-center text-sm text-gray-700 cursor-pointer hover:text-blue-600 py-0.5"
              @click="toggleProject(hub.id, project)"
            >
              <Icon 
                :name="expandedProjects.has(project.id) ? 'heroicons:chevron-down' : 'heroicons:chevron-right'" 
                class="h-4 w-4 mr-1" 
              />
              <Icon name="heroicons:folder" class="h-4 w-4 mr-2 text-yellow-500" />
              {{ project.attributes.name }}
            </div>
            
            <!-- Folders for this Project -->
            <div v-if="expandedProjects.has(project.id)" class="ml-6 mt-1 space-y-1">
              <div v-if="loadingFolders[project.id]" class="flex items-center text-xs text-gray-500">
                <div class="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2" />
                Loading folders...
              </div>
              
              <FolderTreeNode
                v-for="folder in projectFolders[project.id] || []"
                :key="folder.id"
                :folder="folder"
                :project-id="project.id"
                @folder-selected="onFolderSelected"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(['folder-selected'])

const { getHubs, getProjects, getTopFolders, getFolderContents } = useAutodeskData()

const loading = ref(true)
const error = ref('')
const hubs = ref([])
const expandedHubs = ref(new Set())
const expandedProjects = ref(new Set())
const hubProjects = ref({}) // Projects organized by hub ID
const projectFolders = ref({}) // Folders organized by project ID
const loadingProjects = ref({}) // Loading state per hub
const loadingFolders = ref({}) // Loading state per project

const loadData = async () => {
  try {
    loading.value = true
    hubs.value = await getHubs()
  } catch (err) {
    error.value = 'Failed to load hubs'
    console.error('Error loading hubs:', err)
  } finally {
    loading.value = false
  }
}

const toggleHub = async (hub) => {
  if (expandedHubs.value.has(hub.id)) {
    expandedHubs.value.delete(hub.id)
  } else {
    expandedHubs.value.add(hub.id)
    
    // Load projects for this hub if not already loaded
    if (!hubProjects.value[hub.id]) {
      try {
        loadingProjects.value[hub.id] = true
        const projects = await getProjects(hub.id)
        hubProjects.value[hub.id] = projects
      } catch (err) {
        error.value = `Failed to load projects for ${hub.attributes.name}`
        console.error('Error loading projects:', err)
      } finally {
        loadingProjects.value[hub.id] = false
      }
    }
  }
}

const toggleProject = async (hubId, project) => {
  if (expandedProjects.value.has(project.id)) {
    expandedProjects.value.delete(project.id)
  } else {
    expandedProjects.value.add(project.id)
    
    // Load folders for this project if not already loaded
    if (!projectFolders.value[project.id]) {
      try {
        loadingFolders.value[project.id] = true
        
        // Get the project's root folder contents instead of topFolders
        // First get the topFolders to find the root folder
        const topFolders = await getTopFolders(hubId, project.id)
        
        if (topFolders.length > 0) {
          // Usually the first folder is the root - get its contents
          const rootFolder = topFolders[0]
          const contents = await getFolderContents(project.id, rootFolder.id)
          projectFolders.value[project.id] = contents.folders
        } else {
          projectFolders.value[project.id] = []
        }
      } catch (err) {
        error.value = `Failed to load folders for ${project.attributes.name}`
        console.error('Error loading folders:', err)
      } finally {
        loadingFolders.value[project.id] = false
      }
    }
  }
}

const onFolderSelected = (folderData) => {
  emit('folder-selected', folderData)
}

onMounted(() => {
  loadData()
})
</script>