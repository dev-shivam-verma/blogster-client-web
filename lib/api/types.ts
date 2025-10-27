// Blogster API Types and Interfaces

// Tag interface
export interface Tag {
  id: number
  name: string
  slug: string
}

// Post interface
export interface Post {
  id: number
  title: string
  slug: string
  excerpt: string
  body: string
  tags: Tag[]
}

// Sort information
export interface Sort {
  sorted: boolean
  empty: boolean
  unsorted: boolean
}

// Pageable information
export interface Pageable {
  pageNumber: number
  pageSize: number
  sort: Sort
  offset: number
  paged: boolean
  unpaged: boolean
}

// Paginated Posts Response
export interface PostsResponse {
  content: Post[]
  pageable: Pageable
  last: boolean
  totalPages: number
  totalElements: number
  first: boolean
  size: number
  number: number
  numberOfElements: number
  sort: Sort
  empty: boolean
}

// Single Post Response (for post by slug)
export interface SinglePostResponse extends Post {}

// Query parameters for fetching posts
export interface PostsQueryParams {
  filter?: string  // Search filter
  page?: number    // Page number (0-based)
  size?: number    // Page size
  sort?: string    // Sort field (e.g., 'title', 'id')
}

// Paginated Tags Response
export interface TagsResponse {
  content: Tag[]
  pageable: Pageable
  last: boolean
  totalPages: number
  totalElements: number
  first: boolean
  size: number
  number: number
  numberOfElements: number
  sort: Sort
  empty: boolean
}

// Query parameters for fetching tags
export interface TagsQueryParams {
  filter?: string  // Search filter for tag names
  page?: number    // Page number (0-based)
  size?: number    // Page size
  sort?: string    // Sort field (e.g., 'name', 'id')
}

// Create Post Request (sent to server)
export interface CreatePostRequest {
  title: string
  body: string
  tags: string[]  // Array of tag names (server will create/link tags)
}

// Create Post Response (received from server)
export interface CreatePostResponse {
  id: number
  title: string
  slug: string
  excerpt: string
  body: string
  tags: Tag[]  // Full tag objects with id, name, slug
}

