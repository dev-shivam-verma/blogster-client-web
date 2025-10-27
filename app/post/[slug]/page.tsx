"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Loader2 } from "lucide-react"
import { usePostBySlug } from "@/lib/hooks/usePosts"
import { use } from "react"

export default function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  // Unwrap the params Promise using React.use()
  const resolvedParams = use(params)
  const slug = resolvedParams.slug
  
  console.log("🔍 PostPage params:", { slug })
  const { post, loading, error } = usePostBySlug(slug)
  
  console.log("📄 PostPage state:", { 
    slug, 
    hasPost: !!post, 
    postTitle: post?.title, 
    loading, 
    error 
  })

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading post...</p>
        </Card>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center border-destructive">
          <h2 className="text-lg font-semibold text-destructive mb-2">Error Loading Post</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="space-y-2">
            <Button asChild>
              <Link href="/">Back to Blog</Link>
            </Button>
          </div>
        </Card>
      </main>
    )
  }

  if (!post) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-lg font-semibold mb-2">Post Not Found</h2>
          <p className="text-muted-foreground mb-4">The post "{slug}" could not be found.</p>
          <Button asChild>
            <Link href="/">Back to Blog</Link>
          </Button>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>
        </div>
      </header>

      {/* Post Content */}
      <article className="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-foreground mb-4">{post.title}</h1>

        {post.excerpt && (
          <p className="text-xl text-muted-foreground mb-6 leading-relaxed">
            {post.excerpt}
          </p>
        )}

        <div className="flex flex-wrap gap-2 mb-8">
          {post.tags?.map((tag) => (
            <Badge key={tag.id} variant="secondary">
              {tag.name}
            </Badge>
          ))}
        </div>

        <div className="prose prose-lg max-w-none">
          {post.body.split("\n\n").map((paragraph: string, index: number) => (
            <p key={index} className="text-foreground leading-relaxed mb-6 whitespace-pre-wrap">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </main>
  )
}
