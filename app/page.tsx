"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"
import BlogFeed from "@/components/blog-feed"

export default function Home() {
  // ===== SEARCH & FILTER STATES =====
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"asc" | "desc">("asc")

  // ===== BLOGFEED CONTROL STATES =====
  const [feedKey, setFeedKey] = useState(0) // Forces BlogFeed to re-render when incremented
  const [shouldLoadPosts, setShouldLoadPosts] = useState(true) // Controls when BlogFeed should fetch

  // ===== UI STATES =====
  const [isSearching, setIsSearching] = useState(false) // Indicates if user is actively searching

  // ===== UI TEXT CONSTANTS =====
  const UI_TEXT = {
    MAIN_TITLE: "Blogster",
    SUB_HEADING: "Grab your coffee and take a sip of latest blogs",
    SEARCH_RESULTS_TITLE: (query: string) => `Search results for "${query}"`,
    SORT_SUBTITLE: {
      ASC: "Sorted by title A-Z",
      DESC: "Sorted by title Z-A"
    },
    SEARCH_PLACEHOLDER: "Search posts by title, content, or tags...",
    NEW_POST_BUTTON: "New Post",
    CLEAR_SEARCH_TOOLTIP: "Clear search",
    SORT_OPTIONS: {
      ASC: "Title A-Z",
      DESC: "Title Z-A"
    }
  }

  // ===== EFFECT: Initial Load (when page first loads with empty search) =====
  useEffect(() => {
    console.log("🚀 Initial load: Loading all posts")
    setShouldLoadPosts(true)
    setIsSearching(false)
  }, []) // Run once on mount

  // ===== EFFECT: Search Term Changes =====
  useEffect(() => {
    if (searchQuery.trim() === "") {
      // Empty search - load all posts
      console.log("🔍 Search cleared: Loading all posts")
      setIsSearching(false)
    } else {
      // Active search - load filtered posts
      console.log("🔍 Search active:", searchQuery)
      setIsSearching(true)
    }

    // Force BlogFeed to reload with new search
    setFeedKey(prev => prev + 1)
    setShouldLoadPosts(true)
  }, [searchQuery])

  // ===== EFFECT: Sort Changes =====
  useEffect(() => {
    console.log("📊 Sort changed:", sortBy === "asc" ? "Title A-Z" : "Title Z-A")

    // Force BlogFeed to reload with new sort
    setFeedKey(prev => prev + 1)
    setShouldLoadPosts(true)
  }, [sortBy])

  // ===== HANDLERS =====
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchQuery(value)
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as "asc" | "desc"
    setSortBy(value)
  }

  // ===== DERIVED STATES FOR DISPLAY =====
  const displayTitle = isSearching
    ? UI_TEXT.SEARCH_RESULTS_TITLE(searchQuery)
    : UI_TEXT.SUB_HEADING

  const displaySubtitle = sortBy === "asc"
    ? UI_TEXT.SORT_SUBTITLE.ASC
    : UI_TEXT.SORT_SUBTITLE.DESC

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{UI_TEXT.MAIN_TITLE}</h1>
              <p className="text-sm text-muted-foreground mt-1">{displayTitle}</p>
            </div>
            <Link href="/create">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {UI_TEXT.NEW_POST_BUTTON}
              </Button>
            </Link>
          </div>

          {/* Search and Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={UI_TEXT.SEARCH_PLACEHOLDER}
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10 pr-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground hover:text-foreground transition-colors"
                  title={UI_TEXT.CLEAR_SEARCH_TOOLTIP}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="px-4 py-2 rounded-md border border-border bg-background text-foreground hover:bg-muted transition-colors"
              title={`Currently sorting: ${displaySubtitle}`}
            >
              <option value="asc">{UI_TEXT.SORT_OPTIONS.ASC}</option>
              <option value="desc">{UI_TEXT.SORT_OPTIONS.DESC}</option>
            </select>
          </div>

          {/* Status Display */}
          {isSearching && (
            <div className="mb-4 p-3 bg-muted/50 rounded-md border border-border">
              <p className="text-sm text-foreground">
                🔍 <strong>Searching for:</strong> "{searchQuery}" • <strong>Sort:</strong> {displaySubtitle}
              </p>
            </div>
          )}
        </div>
      </header>

      {/* Blog Feed */}
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {shouldLoadPosts ? (
          <BlogFeed
            key={feedKey} // Forces re-render when search/sort changes
            searchQuery={searchQuery.trim()}
            sortBy={sortBy}
          />
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Ready to load posts...</p>
          </div>
        )}
      </div>
    </main>
  )
}
