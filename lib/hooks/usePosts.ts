// Custom hooks for Posts API

import { useState, useEffect, useCallback } from 'react'
import { postsApi } from '@/lib/api/posts'
import { PostsResponse, PostsQueryParams, SinglePostResponse, CreatePostRequest, CreatePostResponse } from '@/lib/api/types'

// Hook for fetching posts
export const usePosts = (params: PostsQueryParams = {}) => {
  const [data, setData] = useState<PostsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await postsApi.getPosts(params)
        setData(response)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch posts')
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [JSON.stringify(params)]) // Re-fetch when params change

  return { data, loading, error }
}

// Hook for fetching a single post by slug
export const usePostBySlug = (slug: string) => {
  const [post, setPost] = useState<SinglePostResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) {
      setLoading(false)
      return
    }

    const fetchPost = async () => {
      try {
        console.log("🔍 Fetching post by slug:", slug)
        setLoading(true)
        setError(null)
        
        const response = await postsApi.getPostBySlug(slug)
        console.log("✅ Post fetched successfully:", response.title)
        setPost(response)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch post'
        console.error("❌ Error fetching post by slug:", errorMessage)
        setError(errorMessage)
        setPost(null)
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [slug])

  return { post, loading, error }
}

// Hook for creating a new post
export const useCreatePost = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createdPost, setCreatedPost] = useState<CreatePostResponse | null>(null)

  const createPost = useCallback(async (postData: CreatePostRequest): Promise<CreatePostResponse | null> => {
    try {
      console.log("📝 Creating post via hook:", postData)
      setLoading(true)
      setError(null)
      setCreatedPost(null)
      
      const response = await postsApi.createPost(postData)
      
      console.log("✅ Post created via hook:", {
        id: response.id,
        slug: response.slug,
        title: response.title
      })
      
      setCreatedPost(response)
      return response
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create post'
      console.error("❌ Error creating post via hook:", errorMessage)
      setError(errorMessage)
      setCreatedPost(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Reset function to clear state
  const reset = useCallback(() => {
    setError(null)
    setCreatedPost(null)
    setLoading(false)
  }, [])

  return {
    createPost,
    loading,
    error,
    createdPost,
    reset,
    // Convenience flags
    isSuccess: !!createdPost && !error,
    isError: !!error,
  }
}
