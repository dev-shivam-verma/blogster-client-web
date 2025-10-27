import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight } from "lucide-react"
import { Post as PostType } from "@/lib/api/types"

interface PostCardProps {
  post: PostType
  href?: string // Optional custom href, defaults to /post/{slug} or /post/{id} if slug missing
}

export default function PostCard({ post, href }: PostCardProps) {
  const defaultHref = `/post/${post.slug}`
  const postHref = href || defaultHref
  
  console.log("🎨 PostCard rendering:", { 
    id: post.id, 
    title: post.title, 
    slug: post.slug,
    customHref: href,
    defaultHref,
    finalHref: postHref,
    tagsCount: post.tags?.length || 0
  })

  // Add warning if slug is missing
  if (!post.slug) {
    console.warn("⚠️ PostCard: Post missing slug, falling back to ID:", { 
      id: post.id, 
      title: post.title 
    })
  }

  return (
    <Link href={postHref}>
      <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2">
              {post.title}
            </h2>
            <p className="text-muted-foreground mb-4 line-clamp-2">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap gap-2">
              {post.tags?.map((tag) => (
                <Badge key={tag.id} variant="secondary">
                  {tag.name}
                </Badge>
              ))}
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
        </div>
      </Card>
    </Link>
  )
}
