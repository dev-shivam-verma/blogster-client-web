// Blogster API Service - Posts

import { API_CONFIG, API_ENDPOINTS, PAGINATION_DEFAULTS } from './config'
import { PostsResponse, PostsQueryParams, SinglePostResponse, CreatePostRequest, CreatePostResponse } from './types'

// Generic API client for making HTTP requests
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
    console.log("📡 API Request:", { method: options.method || 'GET', url })
    
    const config: RequestInit = {
      headers: {
        ...API_CONFIG.DEFAULT_HEADERS,
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      console.log("📡 API Response:", { 
        status: response.status, 
        statusText: response.statusText, 
        ok: response.ok,
        url: response.url
      })
      
      if (!response.ok) {
        // More detailed error handling
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`
        
        if (response.status === 404) {
          errorMessage = `Post not found at ${endpoint}`
        } else if (response.status >= 500) {
          errorMessage = `Server error: ${errorMessage}`
        } else if (response.status >= 400) {
          errorMessage = `Client error: ${errorMessage}`
        }
        
        console.error("❌ API Error:", { status: response.status, message: errorMessage, url })
        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log("✅ API Data received:", { 
        type: typeof data === 'object' ? 'Object' : typeof data,
        hasContent: !!data,
        keys: typeof data === 'object' ? Object.keys(data) : []
      })
      
      return data
    } catch (error) {
      console.error("❌ API Request failed:", { endpoint, error: error instanceof Error ? error.message : error })
      if (error instanceof Error) {
        throw error
      }
      throw new Error('An unexpected error occurred')
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' })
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

// Posts API service
export const postsApi = {
  /**
   * Fetch posts with optional query parameters
   * @param params - Query parameters for filtering, pagination, and sorting
   * @returns Promise<PostsResponse> - Paginated posts response
   */
  async getPosts(params: PostsQueryParams = {}): Promise<PostsResponse> {
    const queryParams = new URLSearchParams()
    
    // Add filter parameter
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
    const endpoint = `${API_ENDPOINTS.POSTS}${queryString ? `?${queryString}` : ''}`
    
    return apiClient.get<PostsResponse>(endpoint)
  },

  /**
   * Fetch a single post by slug
   * @param slug - Post slug (e.g., "understanding-constraints")
   * @returns Promise<SinglePostResponse> - Single post data
   */
  async getPostBySlug(slug: string): Promise<SinglePostResponse> {
    const endpoint = API_ENDPOINTS.POST_BY_SLUG(slug)
    console.log("📡 Fetching post by slug:", { slug, endpoint: `${API_CONFIG.BASE_URL}${endpoint}` })
    
    const response = await apiClient.get<SinglePostResponse>(endpoint)
    console.log("✅ Post by slug response:", { 
      id: response.id, 
      title: response.title, 
      slug: response.slug,
      tagsCount: response.tags?.length || 0
    })
    
    return response
  },

  /**
   * Create a new blog post
   * @param postData - The post data to create (title, body, tags)
   * @returns Promise<CreatePostResponse> - The created post with generated id, slug, etc.
   */
  async createPost(postData: CreatePostRequest): Promise<CreatePostResponse> {
    const endpoint = API_ENDPOINTS.CREATE_POST
    console.log("📝 Creating new post:", { 
      title: postData.title,
      bodyLength: postData.body.length,
      tagsCount: postData.tags.length,
      tags: postData.tags,
      endpoint: `${API_CONFIG.BASE_URL}${endpoint}`
    })
    
    try {
      const response = await apiClient.post<CreatePostResponse>(endpoint, postData)
      
      console.log("✅ Post created successfully:", { 
        id: response.id, 
        title: response.title, 
        slug: response.slug,
        excerpt: response.excerpt?.substring(0, 50) + '...',
        tagsCount: response.tags?.length || 0,
        tagNames: response.tags?.map(tag => tag.name) || []
      })
      
      return response
    } catch (error) {
      console.error("❌ Error creating post:", error)
      throw error
    }
  },
}

export default postsApi
