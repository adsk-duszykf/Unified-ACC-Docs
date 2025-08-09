// Autodesk API Response Types based on official documentation
interface AutodeskApiResponse<T> {
    jsonapi: {
        version: string
    }
    links: {
        self: {
            href: string
        }
    }
    data: T[]
}

interface AutodeskHub {
    type: 'hubs'
    id: string
    attributes: {
        name: string
        extension: {
            type: string
            version: string
            data?: Record<string, unknown>
        }
    }
    links: {
        self: {
            href: string
        }
    }
    relationships: {
        projects: {
            links: {
                related: {
                    href: string
                }
            }
        }
    }
}

interface AutodeskProject {
    type: 'projects'
    id: string
    attributes: {
        name: string
        scopes?: string[]
        extension: {
            type: string
            version: string
            data?: Record<string, unknown>
        }
    }
    links: {
        self: {
            href: string
        }
    }
    relationships: {
        hub: {
            data: {
                type: 'hubs'
                id: string
            }
        }
        rootFolder: {
            data: {
                type: 'folders'
                id: string
            }
        }
        topFolders: {
            links: {
                related: {
                    href: string
                }
            }
        }
    }
}

interface AutodeskFolder {
    type: 'folders'
    id: string
    attributes: {
        name: string
        displayName?: string
        createTime: string
        createUserId: string
        createUserName?: string
        lastModifiedTime: string
        lastModifiedUserId: string
        lastModifiedUserName?: string
        objectCount?: number
        extension: {
            type: string
            version: string
            data?: Record<string, unknown>
        }
    }
    links: {
        self: {
            href: string
        }
    }
    relationships: {
        contents: {
            links: {
                related: {
                    href: string
                }
            }
        }
        parent?: {
            data: {
                type: 'folders'
                id: string
            }
        }
    }
}

interface AutodeskItem {
    type: 'items'
    id: string
    attributes: {
        name: string
        displayName?: string
        createTime: string
        createUserId: string
        createUserName?: string
        lastModifiedTime: string
        lastModifiedUserId: string
        lastModifiedUserName?: string
        extension: {
            type: string
            version: string
            data?: Record<string, unknown>
        }
    }
    links: {
        self: {
            href: string
        }
    }
    relationships: {
        tip?: {
            data: {
                type: 'versions'
                id: string
            }
        }
        versions?: {
            links: {
                related: {
                    href: string
                }
            }
        }
        parent?: {
            data: {
                type: 'folders'
                id: string
            }
        }
    }
}

interface AutodeskVersion {
    type: 'versions'
    id: string
    attributes: {
        name: string
        displayName?: string
        createTime: string
        createUserId: string
        createUserName?: string
        lastModifiedTime: string
        lastModifiedUserId: string
        lastModifiedUserName?: string
        versionNumber: number
        mimeType?: string
        fileType?: string
        storageSize?: number
        extension: {
            type: string
            version: string
            data?: Record<string, unknown>
        }
    }
    links: {
        self: {
            href: string
        }
    }
    relationships: {
        item: {
            data: {
                type: 'items'
                id: string
            }
        }
        storage?: {
            data: {
                type: 'objects'
                id: string
            }
        }
    }
}

export const useAutodeskData = () => {
    const { apiCall } = useAuth()

    const getHubs = async (): Promise<AutodeskHub[]> => {
        try {
            const response: AutodeskApiResponse<AutodeskHub> = await apiCall('/project/v1/hubs')
            return response.data
        } catch (error) {
            console.error('Error fetching hubs:', error)
            throw error
        }
    }

    const getProjects = async (hubId: string): Promise<AutodeskProject[]> => {
        try {
            const response: AutodeskApiResponse<AutodeskProject> = await apiCall(`/project/v1/hubs/${hubId}/projects`)
            return response.data
        } catch (error) {
            console.error('Error fetching projects:', error)
            throw error
        }
    }

    const getTopFolders = async (hubId: string, projectId: string): Promise<AutodeskFolder[]> => {
        try {
            const response: AutodeskApiResponse<AutodeskFolder> = await apiCall(`/project/v1/hubs/${hubId}/projects/${projectId}/topFolders`)
            return response.data
        } catch (error) {
            console.error('Error fetching top folders:', error)
            throw error
        }
    }

    const getFolderContents = async (projectId: string, folderId: string): Promise<{ folders: AutodeskFolder[], items: AutodeskItem[] }> => {
        try {
            const response: AutodeskApiResponse<AutodeskFolder | AutodeskItem> = await apiCall(`/data/v1/projects/${projectId}/folders/${folderId}/contents`)

            // Separate folders and items from the response
            const folders = response.data.filter(item => item.type === 'folders') as AutodeskFolder[]
            const items = response.data.filter(item => item.type === 'items') as AutodeskItem[]

            return { folders, items }
        } catch (error) {
            console.error('Error fetching folder contents:', error)
            throw error
        }
    }

    const getItemVersions = async (projectId: string, itemId: string): Promise<AutodeskVersion[]> => {
        try {
            const response: AutodeskApiResponse<AutodeskVersion> = await apiCall(`/data/v1/projects/${projectId}/items/${itemId}/versions`)
            return response.data
        } catch (error) {
            console.error('Error fetching item versions:', error)
            throw error
        }
    }

    return {
        getHubs,
        getProjects,
        getTopFolders,
        getFolderContents,
        getItemVersions
    }
}