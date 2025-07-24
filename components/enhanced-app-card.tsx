"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Star,
  GitFork,
  ExternalLink,
  Calendar,
  Code2,
  Users,
  Activity,
  Shield,
  Bookmark,
  Eye,
  Download,
  Clock,
  FileText,
  Settings,
  Globe,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import type { GitHubRepo } from "@/lib/types"

interface EnhancedAppCardProps {
  repo: GitHubRepo & {
    languages?: Record<string, number>
    contributors_count?: number
    releases_count?: number
    analytics?: any
  }
  rank?: number
}

const rankColors = {
  S: "from-yellow-400 to-orange-500",
  A: "from-green-400 to-blue-500",
  B: "from-blue-400 to-purple-500",
  C: "from-purple-400 to-pink-500",
  D: "from-gray-400 to-gray-600",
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

export function EnhancedAppCard({ repo, rank }: EnhancedAppCardProps) {
  const analytics = repo.analytics
  const languages = repo.languages || {}
  const totalBytes = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0)
  const topLanguages = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  const lastUpdated = formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })
  const createdDate = formatDistanceToNow(new Date(repo.created_at), { addSuffix: true })

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="group"
    >
      <Card className="h-full overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-card to-card/50 relative">
        {/* Rank Badge */}
        {analytics?.overall_rank && (
          <div className="absolute top-3 left-3 z-10">
            <div
              className={`w-8 h-8 rounded-full bg-gradient-to-r ${rankColors[analytics.overall_rank]} flex items-center justify-center text-white font-bold text-sm shadow-lg`}
            >
              {analytics.overall_rank}
            </div>
          </div>
        )}

        {/* Position Badge */}
        {rank && (
          <div className="absolute top-3 right-3 z-10">
            <Badge variant="secondary" className="text-xs backdrop-blur-sm bg-background/80">
              #{rank}
            </Badge>
          </div>
        )}

        <CardHeader className="p-0">
          <div className="relative aspect-video overflow-hidden">
            <Image
              src={`/placeholder.svg?height=200&width=300&query=${encodeURIComponent(repo.name + " application interface")}`}
              alt={repo.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* Language indicator */}
            {repo.language && (
              <div className="absolute bottom-3 left-3">
                <Badge variant="secondary" className="text-xs backdrop-blur-sm bg-background/80">
                  <div className={`w-2 h-2 rounded-full ${languageColors[repo.language] || "bg-gray-500"} mr-1`} />
                  {repo.language}
                </Badge>
              </div>
            )}

            {/* Project type badge */}
            {analytics?.project_type && (
              <div className="absolute bottom-3 right-3">
                <Badge
                  variant="outline"
                  className="text-xs backdrop-blur-sm bg-background/20 text-white border-white/20"
                >
                  {analytics.project_type.replace("-", " ")}
                </Badge>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-4 flex-1">
          <div className="space-y-4">
            {/* Title and Description */}
            <div>
              <h3 className="font-semibold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                {repo.name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {repo.description || "No description available"}
              </p>
            </div>

            {/* Analytics Scores */}
            {analytics && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Popularity</span>
                    <span className="font-medium">{analytics.popularity_score}%</span>
                  </div>
                  <Progress value={analytics.popularity_score} className="h-1" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Activity</span>
                    <span className="font-medium">{analytics.activity_score}%</span>
                  </div>
                  <Progress value={analytics.activity_score} className="h-1" />
                </div>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-3 text-xs">
              <div className="flex flex-col items-center p-2 bg-muted/50 rounded-lg">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 mb-1" />
                <span className="font-medium">{repo.stargazers_count}</span>
                <span className="text-muted-foreground text-[10px]">Stars</span>
              </div>
              <div className="flex flex-col items-center p-2 bg-muted/50 rounded-lg">
                <GitFork className="w-3 h-3 text-blue-500 mb-1" />
                <span className="font-medium">{repo.forks_count}</span>
                <span className="text-muted-foreground text-[10px]">Forks</span>
              </div>
              <div className="flex flex-col items-center p-2 bg-muted/50 rounded-lg">
                <Eye className="w-3 h-3 text-green-500 mb-1" />
                <span className="font-medium">{repo.watchers_count}</span>
                <span className="text-muted-foreground text-[10px]">Watch</span>
              </div>
              <div className="flex flex-col items-center p-2 bg-muted/50 rounded-lg">
                <Activity className="w-3 h-3 text-purple-500 mb-1" />
                <span className="font-medium">{repo.open_issues_count}</span>
                <span className="text-muted-foreground text-[10px]">Issues</span>
              </div>
            </div>

            {/* Language Breakdown */}
            {topLanguages.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">Languages</div>
                <div className="flex gap-1">
                  {topLanguages.map(([lang, bytes]) => {
                    const percentage = (bytes / totalBytes) * 100
                    return (
                      <div
                        key={lang}
                        className={`h-2 rounded-full ${languageColors[lang] || "bg-gray-500"}`}
                        style={{ width: `${percentage}%` }}
                        title={`${lang}: ${percentage.toFixed(1)}%`}
                      />
                    )
                  })}
                </div>
                <div className="flex flex-wrap gap-1">
                  {topLanguages.map(([lang, bytes]) => (
                    <Badge key={lang} variant="outline" className="text-[10px] px-1 py-0">
                      {lang} {((bytes / totalBytes) * 100).toFixed(0)}%
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Badges */}
            {analytics?.badges && analytics.badges.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {analytics.badges.slice(0, 3).map((badge: string) => (
                  <Badge key={badge} variant="secondary" className="text-[10px] px-1 py-0">
                    {badge}
                  </Badge>
                ))}
                {analytics.badges.length > 3 && (
                  <Badge variant="outline" className="text-[10px] px-1 py-0">
                    +{analytics.badges.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Additional Metadata */}
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>Updated {lastUpdated}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Created {createdDate}</span>
              </div>
              {repo.contributors_count && (
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  <span>{repo.contributors_count} contributors</span>
                </div>
              )}
              {repo.releases_count && (
                <div className="flex items-center gap-1">
                  <Download className="w-3 h-3" />
                  <span>{repo.releases_count} releases</span>
                </div>
              )}
              {repo.license && (
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  <span>{repo.license.spdx_id}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                <span>{(repo.size / 1024).toFixed(1)} MB</span>
              </div>
            </div>

            {/* Repository Features */}
            <div className="flex flex-wrap gap-1">
              {repo.has_pages && (
                <Badge variant="outline" className="text-[10px] px-1 py-0">
                  <Globe className="w-2 h-2 mr-1" />
                  Pages
                </Badge>
              )}
              {repo.has_wiki && (
                <Badge variant="outline" className="text-[10px] px-1 py-0">
                  <FileText className="w-2 h-2 mr-1" />
                  Wiki
                </Badge>
              )}
              {repo.has_projects && (
                <Badge variant="outline" className="text-[10px] px-1 py-0">
                  <Settings className="w-2 h-2 mr-1" />
                  Projects
                </Badge>
              )}
            </div>

            {/* Topics */}
            {repo.topics && repo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {repo.topics.slice(0, 4).map((topic) => (
                  <Badge key={topic} variant="outline" className="text-[10px] px-1 py-0">
                    #{topic}
                  </Badge>
                ))}
                {repo.topics.length > 4 && (
                  <Badge variant="outline" className="text-[10px] px-1 py-0">
                    +{repo.topics.length - 4} more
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
          <Button variant="outline" size="sm">
            <Bookmark className="w-3 h-3" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
