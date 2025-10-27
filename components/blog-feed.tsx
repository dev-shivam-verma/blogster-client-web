"use client"

import { useMemo, useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { postsApi } from "@/lib/api/posts"
import { Post as PostType, PostsResponse } from "@/lib/api/types"
import PostCard from "@/components/post-card"

interface BlogFeedProps {
  searchQuery: string
  sortBy: "asc" | "desc"
}

export default function BlogFeed({ searchQuery, sortBy }: BlogFeedProps) {
  const [allPosts, setAllPosts] = useState<PostType[]>([])
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasNextPage, setHasNextPage] = useState(true)
  const [totalElements, setTotalElements] = useState(0)

  // Reset pagination when search or sort changes
  useEffect(() => {
    console.log("🔄 BlogFeed: Resetting state due to search/sort change", { searchQuery, sortBy })
    setAllPosts([])
    setCurrentPage(0)
    setHasNextPage(true)
    setError(null)
  }, [searchQuery, sortBy])

  // Fetch posts function
  const fetchPosts = useCallback(async (page: number, isLoadMore = false) => {
    console.log("🔄 BlogFeed: Starting fetch", { 
      page, 
      isLoadMore, 
      searchQuery: searchQuery || "ALL_POSTS", 
      sortBy 
    })
    
    try {
      if (!isLoadMore) {
        setLoading(true)
        console.log("⏳ BlogFeed: Setting loading to true")
      } else {
        setLoadingMore(true)
        console.log("⏳ BlogFeed: Setting loadingMore to true")
      }
      setError(null)

      const requestParams = {
        filter: searchQuery || undefined,
        sort: sortBy === "asc" ? "title" : "title,desc",
        page,
        size: 10,
      }
      
      console.log("📡 BlogFeed: Making API call with params:", requestParams)
      
      // Test direct fetch to debug connectivity
      const testUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/posts?page=0&size=10`
      console.log("🧪 Testing direct fetch to:", testUrl)
      
      try {
        const testResponse = await fetch(testUrl)
        console.log("🧪 Direct fetch status:", testResponse.status, testResponse.statusText)
        if (!testResponse.ok) {
          console.error("🧪 Direct fetch failed:", await testResponse.text())
        }
      } catch (testError) {
        console.error("🧪 Direct fetch error:", testError)
      }
      
      const response: PostsResponse = await postsApi.getPosts(requestParams)
      
      console.log("✅ BlogFeed: API Response received:", {
        totalElements: response.totalElements,
        totalPages: response.totalPages,
        currentPage: response.number,
        pageSize: response.size,
        contentLength: response.content?.length || 0,
        isLast: response.last,
        isEmpty: response.empty
      })
      
      if (!response.content) {
        console.warn("⚠️ BlogFeed: Response has no content array")
        setError("No content received from server")
        return
      }

      if (isLoadMore) {
        console.log("➕ BlogFeed: Appending posts to existing list")
        setAllPosts(prevPosts => {
          // Create a Map to deduplicate posts by ID
          const existingPostIds = new Set(prevPosts.map(p => p.id))
          const newUniquePosts = response.content.filter(p => !existingPostIds.has(p.id))
          
          const combinedPosts = [...prevPosts, ...newUniquePosts]
          console.log("📊 BlogFeed: Posts after deduplication:", {
            previousCount: prevPosts.length,
            newPostsReceived: response.content.length,
            newUniquePostsAdded: newUniquePosts.length,
            totalAfterAppend: combinedPosts.length
          })
          return combinedPosts
        })
      } else {
        console.log("🔄 BlogFeed: Replacing posts with new data")
        // Deduplicate even initial posts in case backend sends duplicates
        const uniquePosts = response.content.filter((post, index, array) => 
          array.findIndex(p => p.id === post.id) === index
        )
        setAllPosts(uniquePosts)
        console.log("📊 BlogFeed: New posts count after deduplication:", {
          receivedCount: response.content.length,
          uniqueCount: uniquePosts.length,
          duplicatesRemoved: response.content.length - uniquePosts.length
        })
      }

      setHasNextPage(!response.last)
      setTotalElements(response.totalElements)
      setCurrentPage(page)
      
      console.log("✅ BlogFeed: State updated successfully")

    } catch (err) {
      let errorMessage = 'Failed to fetch posts'
      
      if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please check:\n1. Backend server is running on localhost:8080\n2. CORS is configured\n3. No ad blocker is blocking requests'
      } else if (err instanceof Error) {
        errorMessage = err.message
      }
      
      console.error("❌ BlogFeed: Error fetching posts:", {
        error: err,
        message: errorMessage,
        page,
        isLoadMore,
        searchQuery,
        sortBy,
        apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'
      })
      
      setError(errorMessage)
      if (!isLoadMore) {
        setAllPosts([])
      }
    } finally {
      setLoading(false)
      setLoadingMore(false)
      console.log("🏁 BlogFeed: Fetch completed, loading states reset")
    }
  }, [searchQuery, sortBy])

  // Initial load and when search/sort changes
  useEffect(() => {
    console.log("🚀 BlogFeed: Triggering initial fetch")
    fetchPosts(0, false)
  }, [fetchPosts])

  // Scroll detection for infinite loading
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop 
        >= document.documentElement.offsetHeight - 1000 && // Trigger 1000px before bottom
        !loading && 
        !loadingMore && 
        hasNextPage
      ) {
        fetchPosts(currentPage + 1, true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loading, loadingMore, hasNextPage, currentPage, fetchPosts])

  const displayPosts = useMemo(() => {
    // Final deduplication safeguard before rendering
    const uniquePosts = allPosts.filter((post, index, array) => 
      array.findIndex(p => p.id === post.id) === index
    )
    
    console.log("🎨 BlogFeed: Computing displayPosts", { 
      allPostsLength: allPosts.length, 
      uniquePostsLength: uniquePosts.length,
      duplicatesFound: allPosts.length - uniquePosts.length,
      firstPost: uniquePosts[0]?.title || "None",
      loading,
      error: !!error 
    })
    
    if (allPosts.length !== uniquePosts.length) {
      console.warn("⚠️ BlogFeed: Duplicates detected and removed in displayPosts", {
        originalLength: allPosts.length,
        uniqueLength: uniquePosts.length,
        duplicateIds: allPosts.map(p => p.id).filter((id, index, arr) => arr.indexOf(id) !== index)
      })
    }
    
    return uniquePosts
  }, [allPosts, loading, error])

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, index) => (
          <Card key={index} className="p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-muted rounded mb-2"></div>
              <div className="h-4 bg-muted rounded mb-4 w-3/4"></div>
              <div className="flex gap-2 mb-4">
                <div className="h-6 bg-muted rounded w-16"></div>
                <div className="h-6 bg-muted rounded w-20"></div>
              </div>
              <div className="h-4 bg-muted rounded w-1/4"></div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    console.error("🚨 BlogFeed: Displaying error state:", error)
    return (
      <Card className="p-8 text-center border-destructive">
        <div className="text-destructive mb-4">
          <h3 className="text-lg font-semibold mb-2">Error Loading Posts</h3>
          <p className="text-sm">{error}</p>
        </div>
        <div className="text-muted-foreground text-xs space-y-1">
          <p>Search Query: {searchQuery || "None"}</p>
          <p>Sort: {sortBy}</p>
          <p>Current Page: {currentPage}</p>
        </div>
        <Button 
          className="mt-4"
          onClick={() => {
            console.log("🔄 BlogFeed: Manual retry requested")
            setError(null)
            fetchPosts(0, false)
          }}
        >
          Try Again
        </Button>
      </Card>
    )
  }

  console.log("🎬 BlogFeed: Rendering component", {
    loading,
    error: !!error,
    displayPostsLength: displayPosts.length,
    totalElements,
    hasNextPage,
    loadingMore
  })

  return (
    <div className="space-y-4">
      {/* Stats */}
      {totalElements > 0 && !loading && (
        <div className="text-sm text-muted-foreground">
          Showing {allPosts.length} of {totalElements} posts
        </div>
      )}

      {/* Posts */}
      {displayPosts.length === 0 && !loading ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No posts found. Try adjusting your search.</p>
        </Card>
      ) : (
        <div>
          {displayPosts.map((post: PostType, index) => (
            <div key={post.id}>
              <PostCard post={post} />
              {index < displayPosts.length - 1 && (
                <div className="h-6" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Loading More Indicator */}
      {loadingMore && (
        <Card className="p-6">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm text-muted-foreground">Loading more posts...</span>
          </div>
        </Card>
      )}

      {/* End of Results */}
      {!hasNextPage && allPosts.length > 0 && !loading && (
        <Card className="p-4 text-center">
          <p className="text-sm text-muted-foreground">You've reached the end of the posts.</p>
        </Card>
      )}
    </div>
  )
}
