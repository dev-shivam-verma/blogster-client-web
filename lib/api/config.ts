// Blogster API Configuration

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  TIMEOUT: 10000, // 10 seconds
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
} as const

// API Endpoints
export const API_ENDPOINTS = {
  // Posts endpoints
  POSTS: '/posts',
  POST_BY_SLUG: (slug: string) => `/post/slug/${slug}`,
  CREATE_POST: '/post',
  
  // Tags endpoints
  TAGS: '/tags',
  
  // Future endpoints can be added here
  // USERS: '/users',
} as const

// Default pagination settings
export const PAGINATION_DEFAULTS = {
  PAGE: 0, // Spring Boot uses 0-based pagination
  SIZE: 20, // Default page size as mentioned
  MAX_SIZE: 100,
} as const
