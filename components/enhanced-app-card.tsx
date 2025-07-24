"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { RepoModal } from "@/components/repo-modal"
import type { GitHubRepo } from "@/lib/types"
import { Star, GitFork, Eye, Users, ExternalLink, Clock, FileText, Activity } from "lucide-react"

interface EnhancedAppCardProps {
  repo: GitHubRepo
  rank: number
}

export function EnhancedAppCard({ repo, rank }: EnhancedAppCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [imageError, setImageError] = useState(false)

  // Safe property access with fallbacks
  const analytics = (repo as any).analytics || {}
  const contributors = (repo as any).contributors || []
  const languages = (repo as any).languages || {}
  const readme = (repo as any).readme || ""

  // Calculate metrics safely
  const totalStars = repo.stargazers_count || 0
  const totalForks = repo.forks_count || 0
  const totalWatchers = repo.watchers_count || 0
  const repoSize = repo.size || 0
  const openIssues = repo.open_issues_count || 0

  // Calculate days since last update
  const daysSinceUpdate = repo.updated_at
    ? Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24))
    : 0

  // Calculate repository age in days
  const repoAge = repo.created_at
    ? Math.floor((Date.now() - new Date(repo.created_at).getTime()) / (1000 * 60 * 60 * 24))
    : 0

  // Calculate popularity score
  const popularityScore =
    analytics.popularity_score || Math.min(100, (totalStars * 2 + totalForks * 3 + totalWatchers) / 10)

  // Calculate complexity score based on size and language
  const complexityScore =
    analytics.complexity_score || Math.min(100, repoSize / 1000 + Object.keys(languages).length * 10)

  // Determine status badges
  const getStatusBadges = () => {
    const badges = []

    if (totalStars > 50) badges.push({ label: "Popular ⭐", variant: "default" as const })
    if (totalStars > 100) badges.push({ label: "Hot 🔥", variant: "destructive" as const })
    if (daysSinceUpdate < 7) badges.push({ label: "Active ✨", variant: "secondary" as const })
    if (rank <= 3) badges.push({ label: `#${rank} Top`, variant: "outline" as const })
    if (totalForks > 20) badges.push({ label: "Forked", variant: "outline" as const })

    return badges.slice(0, 2) // Limit to 2 badges
  }

  const statusBadges = getStatusBadges()

  // Get primary language with fallback
  const primaryLanguage = repo.language || Object.keys(languages)[0] || "Unknown"

  // Calculate language percentage
  const totalBytes = Object.values(languages).reduce((sum: number, bytes: any) => sum + (bytes || 0), 0)
  const languagePercentage =
    totalBytes > 0 && languages[primaryLanguage] ? Math.round((languages[primaryLanguage] / totalBytes) * 100) : 0

  // Get language color (simplified mapping)
  const getLanguageColor = (language: string) => {
    const colors: { [key: string]: string } = {
      JavaScript: "#f1e05a",
      TypeScript: "#2b7489",
      Python: "#3572A5",
      Java: "#b07219",
      "C++": "#f34b7d",
      C: "#555555",
      "C#": "#239120",
      PHP: "#4F5D95",
      Ruby: "#701516",
      Go: "#00ADD8",
      Rust: "#dea584",
      Swift: "#ffac45",
      Kotlin: "#F18E33",
      Dart: "#00B4AB",
      HTML: "#e34c26",
      CSS: "#1572B6",
      Vue: "#4FC08D",
      React: "#61DAFB",
    }
    return colors[language] || "#8b5cf6"
  }

  // Format file size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 KB"
    const k = 1024
    const sizes = ["KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
  }

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "Unknown"
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  // Generate image URL - will use README images when available
  const getImageUrl = () => {
    if (imageError) {
      return `/placeholder.svg?height=200&width=400&text=${encodeURIComponent(repo.name)}`
    }

    // Try to extract image from README or use placeholder
    const readmeImages = readme.match(/!\[.*?\]$$(.*?)$$/g)
    if (readmeImages && readmeImages.length > 0) {
      const imageUrl = readmeImages[0].match(/$$(.*?)$$/)?.[1]
      if (imageUrl && !imageUrl.startsWith("http")) {
        return `https://raw.githubusercontent.com/${repo.full_name}/main/${imageUrl}`
      }
      return imageUrl
    }

    return `/placeholder.svg?height=200&width=400&text=${encodeURIComponent(repo.name)}`
  }

  return (
    <>
      <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ duration: 0.2 }} className="h-full">
        <Card className="h-full overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20">
          <div className="relative">
            {/* Repository Image */}
            <div className="aspect-video relative overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
              <img
                src={getImageUrl() || "/placeholder.svg"}
                alt={`${repo.name} preview`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                onError={() => setImageError(true)}
              />

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="text-center text-white space-y-2">
                  <div className="flex items-center justify-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {totalStars}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork className="w-4 h-4" />
                      {totalForks}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {totalWatchers}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation()
                      setIsModalOpen(true)
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </div>

              {/* Status badges */}
              <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                {statusBadges.map((badge, index) => (
                  <Badge key={index} variant={badge.variant} className="text-xs">
                    {badge.label}
                  </Badge>
                ))}
              </div>

              {/* Rank badge */}
              {rank <= 10 && (
                <div className="absolute top-2 right-2">
                  <Badge variant="outline" className="bg-background/90 text-xs">
                    #{rank}
                  </Badge>
                </div>
              )}
            </div>
          </div>

          <CardContent className="p-4 space-y-3" onClick={() => setIsModalOpen(true)}>
            {/* Repository name and description */}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                  {repo.name}
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto"
                  onClick={(e) => {
                    e.stopPropagation()
                    window.open(repo.html_url, "_blank")
                  }}
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>

              {repo.description && (
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{repo.description}</p>
              )}
            </div>

            {/* Language and progress */}
            {primaryLanguage && primaryLanguage !== "Unknown" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getLanguageColor(primaryLanguage) }}
                    />
                    <span className="font-medium">{primaryLanguage}</span>
                  </div>
                  {languagePercentage > 0 && <span className="text-muted-foreground">{languagePercentage}%</span>}
                </div>
                {languagePercentage > 0 && (
                  <Progress
                    value={languagePercentage}
                    className="h-1.5"
                    style={
                      {
                        "--progress-background": getLanguageColor(primaryLanguage),
                      } as React.CSSProperties
                    }
                  />
                )}
              </div>
            )}

            {/* Repository stats */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Star className="w-4 h-4" />
                <span>{totalStars.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <GitFork className="w-4 h-4" />
                <span>{totalForks.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{daysSinceUpdate}d ago</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span>{formatSize(repoSize * 1024)}</span>
              </div>
            </div>

            {/* Contributors */}
            {contributors.length > 0 && (
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <div className="flex -space-x-2">
                  {contributors.slice(0, 3).map((contributor: any, index: number) => (
                    <Avatar key={index} className="w-6 h-6 border-2 border-background">
                      <AvatarImage src={contributor.avatar_url || "/placeholder.svg"} alt={contributor.login} />
                      <AvatarFallback className="text-xs">{contributor.login?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  ))}
                  {contributors.length > 3 && (
                    <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">+{contributors.length - 3}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Topics/Tags */}
            {repo.topics && repo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {repo.topics.slice(0, 3).map((topic) => (
                  <Badge key={topic} variant="secondary" className="text-xs px-2 py-0.5">
                    {topic}
                  </Badge>
                ))}
                {repo.topics.length > 3 && (
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    +{repo.topics.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Complexity and popularity indicators */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Complexity</span>
                  <span className="font-medium">{Math.round(complexityScore)}%</span>
                </div>
                <Progress value={complexityScore} className="h-1" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Popularity</span>
                  <span className="font-medium">{Math.round(popularityScore)}%</span>
                </div>
                <Progress value={popularityScore} className="h-1" />
              </div>
            </div>

            {/* Last updated */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3" />
                <span>Updated {formatDate(repo.updated_at)}</span>
              </div>
              {openIssues > 0 && <span>{openIssues} open issues</span>}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <RepoModal repo={repo} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
