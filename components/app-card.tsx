"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, GitFork, Eye, ExternalLink, Download, Calendar } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { motion } from "framer-motion"
import type { GitHubRepo } from "@/lib/types"
import { RepoModal } from "./repo-modal"

interface AppCardProps {
  app: GitHubRepo
  index?: number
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

export function AppCard({ app, index = 0 }: AppCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const languageColor = languageColors[app.language || ""] || "bg-gray-500"

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open modal if clicking on buttons or links
    if ((e.target as HTMLElement).closest("button, a")) {
      return
    }
    setIsModalOpen(true)
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
        whileHover={{ y: -4 }}
        className="group cursor-pointer"
        onClick={handleCardClick}
      >
        <Card className="h-full overflow-hidden bg-gradient-to-br from-background to-muted/20 border-2 border-transparent hover:border-primary/20 transition-all duration-300 hover:shadow-lg">
          <div className="relative">
            <div className="aspect-video relative overflow-hidden">
              <Image
                src={`/placeholder.svg?height=200&width=350&query=${encodeURIComponent(app.name + " app preview")}`}
                alt={app.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Language indicator */}
              <div className="absolute top-3 left-3">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${languageColor}`} />
                  <Badge variant="secondary" className="text-xs backdrop-blur-sm bg-background/80">
                    {app.language}
                  </Badge>
                </div>
              </div>

              {/* Stats overlay */}
              <div className="absolute bottom-3 right-3 flex gap-3 text-white">
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4" />
                  <span>{app.stargazers_count}</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <GitFork className="w-4 h-4" />
                  <span>{app.forks_count}</span>
                </div>
              </div>
            </div>
          </div>

          <CardHeader className="pb-3">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors">
                {app.name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
                {app.description || "No description available"}
              </p>
            </div>
          </CardHeader>

          <CardContent className="py-0">
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{app.watchers_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{formatDistanceToNow(new Date(app.updated_at), { addSuffix: true })}</span>
              </div>
            </div>

            {/* Topics */}
            {app.topics && app.topics.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {app.topics.slice(0, 3).map((topic) => (
                  <Badge key={topic} variant="outline" className="text-xs">
                    {topic}
                  </Badge>
                ))}
                {app.topics.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{app.topics.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </CardContent>

          <CardFooter className="pt-4 gap-2">
            <Button asChild size="sm" className="flex-1">
              <Link href={`/app/${app.name}`}>
                <ExternalLink className="w-4 h-4 mr-2" />
                View Details
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={`${app.html_url}/archive/refs/heads/${app.default_branch}.zip`}>
                <Download className="w-4 h-4" />
              </a>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>

      <RepoModal repo={app} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
