"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ArrowLeft, X, Loader2 } from "lucide-react"
import { useTagSearch } from "@/lib/hooks/useTags"
import { useCreatePost } from "@/lib/hooks/usePosts"
import { Tag } from "@/lib/api/types"

export default function CreatePost() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  
  // Use the API-based tag search hook
  const { tags: suggestedTags, loading: tagsLoading } = useTagSearch(tagInput, 10)
  
  // Use the create post hook
  const { createPost, loading: createLoading, error: createError, isSuccess, reset } = useCreatePost()

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()])
      setTagInput("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setTagInput(value)
    setSelectedSuggestionIndex(-1) // Reset selection when typing
    // The useTagSearch hook will automatically search when tagInput changes
  }

  const handleAddTagFromSuggestion = (tagName: string) => {
    if (!tags.includes(tagName)) {
      setTags([...tags, tagName])
      setTagInput("")
      setSelectedSuggestionIndex(-1)
    }
  }

  // Filter out already selected tags from suggestions
  const availableSuggestions = suggestedTags.filter(tag => !tags.includes(tag.name))

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (availableSuggestions.length > 0) {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedSuggestionIndex(prevIndex => 
            prevIndex < availableSuggestions.length - 1 ? prevIndex + 1 : 0
          )
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedSuggestionIndex(prevIndex => 
            prevIndex > 0 ? prevIndex - 1 : availableSuggestions.length - 1
          )
          break
        case "Enter":
          e.preventDefault()
          if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < availableSuggestions.length) {
            // Select the highlighted suggestion
            handleAddTagFromSuggestion(availableSuggestions[selectedSuggestionIndex].name)
          } else {
            // No suggestion selected, add as new tag
            handleAddTag()
          }
          break
        case "Escape":
          e.preventDefault()
          setSelectedSuggestionIndex(-1)
          break
      }
    } else if (e.key === "Enter") {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isFormValid) {
      return
    }

    setIsSubmitting(true)
    
    try {
      const postData = {
        title: title.trim(),
        body: body.trim(),
        tags: tags
      }

      console.log("📝 Submitting post:", postData)
      
      const createdPost = await createPost(postData)
      
      if (createdPost) {
        console.log("✅ Post created successfully, redirecting to:", `/post/${createdPost.slug}`)
        // Redirect to the newly created post
        router.push(`/post/${createdPost.slug}`)
      } else {
        console.error("❌ Post creation failed")
        // Stay on the form if creation failed
      }
    } catch (error) {
      console.error("❌ Error during post submission:", error)
      // Error is handled by the hook, stay on form
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormValid = title.trim() && body.trim() && tags.length > 0
  const isSubmittingOrCreating = isSubmitting || createLoading

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Create New Post</h1>
        </div>
      </header>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Card className="p-8">
          {/* Error Display */}
          {createError && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <h3 className="text-sm font-medium text-destructive mb-1">Failed to create post</h3>
              <p className="text-sm text-destructive/80">{createError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-foreground mb-2">
                Title
              </label>
              <Input
                id="title"
                placeholder="Enter post title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg"
              />
            </div>

            {/* Body */}
            <div>
              <label htmlFor="body" className="block text-sm font-medium text-foreground mb-2">
                Content
              </label>
              <textarea
                id="body"
                placeholder="Write your post content here..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={12}
                className="w-full px-4 py-3 rounded-md border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>

            {/* Tags */}
            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-foreground mb-2">
                Tags
              </label>
              <div className="relative">
                <div className="flex gap-2 mb-3">
                  <Input
                    id="tags"
                    placeholder="Type to search tags... Use ↑↓ to navigate, Enter to select"
                    value={tagInput}
                    onChange={handleTagInputChange}
                    onKeyDown={handleKeyDown}
                  />
                  <Button type="button" onClick={handleAddTag} variant="outline">
                    Add
                  </Button>
                </div>

                {(availableSuggestions.length > 0 || (tagsLoading && tagInput.trim())) && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg z-10">
                    <ul className="max-h-48 overflow-y-auto">
                      {availableSuggestions.map((tag, index) => (
                        <li key={tag.id}>
                          <button
                            type="button"
                            onClick={() => handleAddTagFromSuggestion(tag.name)}
                            onMouseEnter={() => setSelectedSuggestionIndex(index)}
                            className={`w-full text-left px-4 py-2 transition-colors text-foreground text-sm flex items-center justify-between ${
                              selectedSuggestionIndex === index 
                                ? 'bg-primary/10 border-l-2 border-l-primary' 
                                : 'hover:bg-muted'
                            }`}
                          >
                            <span>{tag.name}</span>
                            {selectedSuggestionIndex === index && (
                              <span className="text-xs text-primary">↵ Enter</span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {tagsLoading && (
                      <div className="px-4 py-2 text-sm text-muted-foreground">
                        🔍 Searching tags...
                      </div>
                    )}
                    {!tagsLoading && tagInput.trim() && availableSuggestions.length === 0 && (
                      <div className="px-4 py-2 text-sm text-muted-foreground">
                        No existing tags found. Press Enter to create "{tagInput.trim()}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Tag Display */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <div
                      key={tag}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:opacity-70 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={!isFormValid || isSubmittingOrCreating} className="flex-1">
                {isSubmittingOrCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  "Publish Post"
                )}
              </Button>
              <Link href="/">
                <Button type="button" variant="outline" className="w-full bg-transparent">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </main>
  )
}
