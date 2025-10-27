// Custom React hooks for Tags API

import { useState, useEffect, useCallback, useMemo } from 'react'
import { TagsResponse, TagsQueryParams, Tag } from '@/lib/api/types'
import { tagsApi } from '@/lib/api/tags'

/**
 * Hook for fetching tags with pagination and filtering
 * @param initialParams - Initial query parameters
 * @returns Object with tags data, loading state, error, and control functions
 */
export function useTags(initialParams: TagsQueryParams = {}) {
  const [tags, setTags] = useState<TagsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<TagsQueryParams>(initialParams)

  // Fetch tags function
  const fetchTags = useCallback(async (queryParams: TagsQueryParams = {}) => {
    try {
      console.log("🏷️ Fetching tags with params:", queryParams)
      setLoading(true)
      setError(null)
      
      const response = await tagsApi.getTags(queryParams)
      console.log("✅ Tags fetched successfully:", {
        totalElements: response.totalElements,
        currentPage: response.number,
        tagsCount: response.content.length
      })
      
      setTags(response)
      setParams(queryParams)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tags'
      console.error("❌ Error fetching tags:", errorMessage)
      setError(errorMessage)
      setTags(null)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial fetch
  useEffect(() => {
    fetchTags(initialParams)
  }, [fetchTags, initialParams])

  // Refetch function with current params
  const refetch = useCallback(() => {
    fetchTags(params)
  }, [fetchTags, params])

  // Update search filter
  const updateFilter = useCallback((filter: string) => {
    const newParams = { ...params, filter: filter || undefined, page: 0 }
    fetchTags(newParams)
  }, [fetchTags, params])

  // Load next page
  const loadNextPage = useCallback(() => {
    if (tags && !tags.last) {
      const newParams = { ...params, page: (params.page || 0) + 1 }
      fetchTags(newParams)
    }
  }, [fetchTags, params, tags])

  // Reset to first page
  const resetToFirstPage = useCallback(() => {
    const newParams = { ...params, page: 0 }
    fetchTags(newParams)
  }, [fetchTags, params])

  // Memoized computed values
  const hasNextPage = useMemo(() => tags ? !tags.last : false, [tags])
  const hasPreviousPage = useMemo(() => tags ? !tags.first : false, [tags])
  const currentPage = useMemo(() => tags ? tags.number : 0, [tags])
  const totalPages = useMemo(() => tags ? tags.totalPages : 0, [tags])
  const totalElements = useMemo(() => tags ? tags.totalElements : 0, [tags])

  return {
    // Data
    tags,
    tagsList: tags?.content || [],
    
    // State
    loading,
    error,
    params,
    
    // Pagination info
    hasNextPage,
    hasPreviousPage,
    currentPage,
    totalPages,
    totalElements,
    
    // Actions
    fetchTags,
    refetch,
    updateFilter,
    loadNextPage,
    resetToFirstPage,
  }
}

/**
 * Hook for searching tags (simplified version of useTags)
 * @param searchQuery - Search term for tag names
 * @param limit - Maximum number of results (default 20)
 * @returns Object with filtered tags and loading state
 */
export function useTagSearch(searchQuery: string = '', limit: number = 20) {
  const [filteredTags, setFilteredTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const searchTags = useCallback(async (query: string) => {
    if (!query.trim()) {
      setFilteredTags([])
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await tagsApi.searchTags(query, { 
        page: 0, 
        size: limit,
        sort: 'name'
      })
      
      console.log("🔍 Tag search results:", {
        query,
        resultsCount: response.content.length,
        tagNames: response.content.map(tag => tag.name)
      })
      
      setFilteredTags(response.content)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search tags'
      console.error("❌ Error searching tags:", errorMessage)
      setError(errorMessage)
      setFilteredTags([])
    } finally {
      setLoading(false)
    }
  }, [limit])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchTags(searchQuery)
    }, 300) // 300ms debounce

    return () => clearTimeout(timeoutId)
  }, [searchQuery, searchTags])

  return {
    tags: filteredTags,
    loading,
    error,
    searchTags,
  }
}

/**
 * Hook for getting all tags (useful for dropdowns/autocomplete)
 * @param limit - Maximum number of tags to fetch (default 100)
 * @returns Object with all tags and loading state
 */
export function useAllTags(limit: number = 100) {
  const [allTags, setAllTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAllTags = async () => {
      try {
        console.log("🏷️ Fetching all tags...")
        setLoading(true)
        setError(null)
        
        const response = await tagsApi.getAllTags(limit)
        console.log("✅ All tags fetched:", {
          count: response.content.length,
          tagNames: response.content.map(tag => tag.name)
        })
        
        setAllTags(response.content)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch all tags'
        console.error("❌ Error fetching all tags:", errorMessage)
        setError(errorMessage)
        setAllTags([])
      } finally {
        setLoading(false)
      }
    }

    fetchAllTags()
  }, [limit])

  return {
    tags: allTags,
    loading,
    error,
  }
}
