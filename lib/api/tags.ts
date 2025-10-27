// Blogster Tags API Service

import { API_CONFIG, API_ENDPOINTS, PAGINATION_DEFAULTS } from './config'
import { TagsResponse, TagsQueryParams } from './types'

// Generic API Client (reused from posts.ts)
class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    console.log("📡 Tags API Request:", { method: options.method || 'GET', url })
    
    const config: RequestInit = {
      headers: {
        ...API_CONFIG.DEFAULT_HEADERS,
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      console.log("📡 Tags API Response:", { 
        status: response.status, 
        statusText: response.statusText, 
        ok: response.ok,
        url: response.url
      })
      
      if (!response.ok) {
        // More detailed error handling
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`
        
        if (response.status === 404) {
          errorMessage = `Tags not found at ${endpoint}`
        } else if (response.status >= 500) {
          errorMessage = `Server error: ${errorMessage}`
        } else if (response.status >= 400) {
          errorMessage = `Client error: ${errorMessage}`
        }
        
        console.error("❌ Tags API Error:", { status: response.status, message: errorMessage, url })
        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log("✅ Tags API Data received:", { 
        type: typeof data === 'object' ? 'Object' : typeof data,
        hasContent: !!data,
        contentLength: Array.isArray(data.content) ? data.content.length : 'N/A',
        keys: typeof data === 'object' ? Object.keys(data) : []
      })
      
      return data
    } catch (error) {
      console.error("❌ Tags API Request failed:", { endpoint, error: error instanceof Error ? error.message : error })
      if (error instanceof Error) {
        throw error
      }
      throw new Error('An unexpected error occurred')
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint)
  }

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

// Create API client instance
const apiClient = new ApiClient(API_CONFIG.BASE_URL)

// Tags API service
export const tagsApi = {
  /**
   * Fetch tags with optional query parameters
   * @param params - Query parameters for filtering, pagination, and sorting
   * @returns Promise<TagsResponse> - Paginated tags response
   */
  async getTags(params: TagsQueryParams = {}): Promise<TagsResponse> {
    const queryParams = new URLSearchParams()
    
    // Add filter parameter for tag name search
    if (params.filter) {
      queryParams.append('filter', params.filter)
    }
    
    // Add pagination parameters
    queryParams.append('page', (params.page ?? PAGINATION_DEFAULTS.PAGE).toString())
    queryParams.append('size', (params.size ?? PAGINATION_DEFAULTS.SIZE).toString())
    
    // Add sort parameter
    if (params.sort) {
      queryParams.append('sort', params.sort)
    }

    const queryString = queryParams.toString()
    const endpoint = `${API_ENDPOINTS.TAGS}${queryString ? `?${queryString}` : ''}`
    
    console.log("🏷️ Fetching tags:", { 
      filter: params.filter || 'none',
      page: params.page ?? PAGINATION_DEFAULTS.PAGE,
      size: params.size ?? PAGINATION_DEFAULTS.SIZE,
      sort: params.sort || 'default',
      endpoint: `${API_CONFIG.BASE_URL}${endpoint}`
    })
    
    const response = await apiClient.get<TagsResponse>(endpoint)
    
    console.log("✅ Tags fetched successfully:", { 
      totalElements: response.totalElements,
      totalPages: response.totalPages,
      currentPage: response.number,
      tagsCount: response.content.length,
      tagNames: response.content.map(tag => tag.name)
    })
    
    return response
  },

  /**
   * Search tags by name filter
   * @param filter - Search term for tag names
   * @param params - Additional query parameters
   * @returns Promise<TagsResponse> - Filtered tags response
   */
  async searchTags(filter: string, params: Omit<TagsQueryParams, 'filter'> = {}): Promise<TagsResponse> {
    return this.getTags({ ...params, filter })
  },

  /**
   * Get all tags (without pagination for dropdown/autocomplete usage)
   * @param limit - Optional limit for results (default 100)
   * @returns Promise<TagsResponse> - All tags response
   */
  async getAllTags(limit: number = 100): Promise<TagsResponse> {
    return this.getTags({ 
      page: 0, 
      size: limit,
      sort: 'name' // Sort alphabetically by name
    })
  },
}

export default tagsApi
