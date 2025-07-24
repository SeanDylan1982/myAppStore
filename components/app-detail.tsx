"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Star,
  GitFork,
  ExternalLink,
  Github,
  Download,
  Calendar,
  Users,
  Activity,
  Heart,
  ThumbsUp,
  Smile,
} from "lucide-react"
import Image from "next/image"
import { getGitHubRepo, getGitHubReadme } from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import { formatDistanceToNow } from "date-fns"

interface AppDetailProps {
  appId: string
}

const techStackIcons: Record<string, string> = {
  react: "⚛️",
  nextjs: "▲",
  typescript: "🔷",
  javascript: "🟨",
  python: "🐍",
  nodejs: "🟢",
  vue: "💚",
  angular: "🔺",
  tailwind: "🎨",
  mongodb: "🍃",
  postgresql: "🐘",
  docker: "🐳",
  aws: "☁️",
  vercel: "▲",
}

const dummyReviews = [
  {
    id: 1,
    author: "Sarah Chen",
    avatar: "/placeholder.svg?height=40&width=40",
    rating: 5,
    comment: "Excellent project! Clean code and great documentation.",
    date: "2024-01-15",
    reactions: { heart: 12, thumbsUp: 8, smile: 3 },
  },
  {
    id: 2,
    author: "Mike Johnson",
    avatar: "/placeholder.svg?height=40&width=40",
    rating: 4,
    comment: "Really useful tool. Would love to see more features added.",
    date: "2024-01-10",
    reactions: { heart: 6, thumbsUp: 15, smile: 2 },
  },
]

export function AppDetail({ appId }: AppDetailProps) {
  const [repo, setRepo] = useState<GitHubRepo | null>(null)
  const [readme, setReadme] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    async function fetchAppData() {
      try {
        const [repoData, readmeData] = await Promise.all([getGitHubRepo(appId), getGitHubReadme(appId)])
        setRepo(repoData)
        setReadme(readmeData)
      } catch (error) {
        console.error("Failed to fetch app data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAppData()
  }, [appId])

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-64 bg-muted rounded-xl" />
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-2/3" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-32 bg-muted rounded" />
              <div className="h-32 bg-muted rounded" />
            </div>
            <div className="space-y-4">
              <div className="h-24 bg-muted rounded" />
              <div className="h-24 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!repo) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Application Not Found</h1>
          <p className="text-muted-foreground">The requested application could not be found.</p>
        </div>
      </div>
    )
  }

  const techStack = repo.topics?.filter((topic) => Object.keys(techStackIcons).includes(topic.toLowerCase())) || []

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Hero Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="relative aspect-[21/9] rounded-2xl overflow-hidden mb-6">
          <Image
            src={`/placeholder.svg?height=400&width=800&query=${encodeURIComponent(repo.name + " application screenshot")}`}
            alt={repo.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary" className="backdrop-blur-sm bg-background/80">
                {repo.language}
              </Badge>
              <Badge variant="outline" className="backdrop-blur-sm bg-background/20 text-white border-white/20">
                Featured
              </Badge>
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">
              {repo.name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
            </h1>
            <p className="text-white/90 text-lg max-w-2xl">{repo.description}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-6">
          <Button
            size="lg"
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Launch App
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
              <Github className="w-4 h-4 mr-2" />
              View Source
            </a>
          </Button>
          <Button variant="outline" size="lg">
            <Download className="w-4 h-4 mr-2" />
            Install
          </Button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{repo.stargazers_count}</span>
            <span>stars</span>
          </div>
          <div className="flex items-center gap-1">
            <GitFork className="w-4 h-4" />
            <span className="font-medium">{repo.forks_count}</span>
            <span>forks</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>Updated {formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{repo.watchers_count} watching</span>
          </div>
        </div>
      </motion.div>

      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="screenshots">Screenshots</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="tech-stack">Tech Stack</TabsTrigger>
          <TabsTrigger value="related">Related</TabsTrigger>
        </TabsList>

        <div className="mt-8">
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>About This Application</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      {readme ? (
                        <div dangerouslySetInnerHTML={{ __html: readme.slice(0, 1000) + "..." }} />
                      ) : (
                        <p>{repo.description}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="text-sm font-medium mb-1">Language</div>
                      <Badge variant="secondary">{repo.language}</Badge>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-1">License</div>
                      <span className="text-sm text-muted-foreground">{repo.license?.name || "Not specified"}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-1">Size</div>
                      <span className="text-sm text-muted-foreground">{(repo.size / 1024).toFixed(1)} MB</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-1">Created</div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(repo.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {repo.topics && repo.topics.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Tags</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {repo.topics.map((topic) => (
                          <Badge key={topic} variant="outline" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Stars</p>
                      <p className="text-2xl font-bold">{repo.stargazers_count}</p>
                    </div>
                    <Star className="w-8 h-8 text-yellow-400" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Forks</p>
                      <p className="text-2xl font-bold">{repo.forks_count}</p>
                    </div>
                    <GitFork className="w-8 h-8 text-blue-400" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Watchers</p>
                      <p className="text-2xl font-bold">{repo.watchers_count}</p>
                    </div>
                    <Users className="w-8 h-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Issues</p>
                      <p className="text-2xl font-bold">{repo.open_issues_count}</p>
                    </div>
                    <Activity className="w-8 h-8 text-red-400" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="screenshots" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="aspect-video relative">
                    <Image
                      src={`/placeholder.svg?height=300&width=500&query=${encodeURIComponent(repo.name + " screenshot " + (i + 1))}`}
                      alt={`Screenshot ${i + 1}`}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <div className="space-y-4">
              {dummyReviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Image
                        src={review.avatar || "/placeholder.svg"}
                        alt={review.author}
                        width={40}
                        height={40}
                        className="rounded-full"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{review.author}</span>
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(review.date), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm mb-3">{review.comment}</p>
                        <div className="flex items-center gap-4">
                          <Button variant="ghost" size="sm" className="h-8 px-2">
                            <Heart className="w-4 h-4 mr-1" />
                            {review.reactions.heart}
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 px-2">
                            <ThumbsUp className="w-4 h-4 mr-1" />
                            {review.reactions.thumbsUp}
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 px-2">
                            <Smile className="w-4 h-4 mr-1" />
                            {review.reactions.smile}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tech-stack" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {techStack.map((tech) => (
                <Card key={tech}>
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-3">{techStackIcons[tech.toLowerCase()] || "🔧"}</div>
                    <h3 className="font-medium capitalize">{tech}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="related" className="space-y-6">
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Related applications will be shown here based on similar technologies and topics.
              </p>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
