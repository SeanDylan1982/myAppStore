"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, GitFork, ExternalLink, Calendar, Code2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import type { GitHubRepo } from "@/lib/types"

interface AppCardProps {
  repo: GitHubRepo
}

const languageColors: Record<string, string> = {
  TypeScript: "bg-blue-500",
  JavaScript: "bg-yellow-500",
  Python: "bg-green-500",
  React: "bg-cyan-500",
  Vue: "bg-emerald-500",
  HTML: "bg-orange-500",
  CSS: "bg-purple-500",
  Go: "bg-cyan-600",
  Rust: "bg-orange-600",
  Java: "bg-red-500",
}

export function AppCard({ repo }: AppCardProps) {
  const languageColor = languageColors[repo.language || ""] || "bg-gray-500"
  const lastUpdated = formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })

  return (
    <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
      <Card className="h-full overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-card/50">
        <CardHeader className="p-0">
          <div className="relative aspect-video overflow-hidden">
            <Image
              src={`/placeholder.svg?height=200&width=300&query=${encodeURIComponent(repo.name + " application interface")}`}
              alt={repo.name}
              fill
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="text-xs backdrop-blur-sm bg-background/80">
                {repo.language}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 flex-1">
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold text-lg leading-tight line-clamp-1">
                {repo.name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {repo.description || "No description available"}
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span>{repo.stargazers_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <GitFork className="w-3 h-3" />
                <span>{repo.forks_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{lastUpdated}</span>
              </div>
            </div>

            {repo.topics && repo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {repo.topics.slice(0, 3).map((topic) => (
                  <Badge key={topic} variant="outline" className="text-xs px-2 py-0">
                    {topic}
                  </Badge>
                ))}
                {repo.topics.length > 3 && (
                  <Badge variant="outline" className="text-xs px-2 py-0">
                    +{repo.topics.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 flex gap-2">
          <Button asChild size="sm" className="flex-1">
            <Link href={`/app/${repo.name}`}>
              <ExternalLink className="w-3 h-3 mr-1" />
              View
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
              <Code2 className="w-3 h-3" />
            </a>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
