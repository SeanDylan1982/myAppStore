"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Star,
  GitFork,
  ExternalLink,
  Github,
  Download,
  Calendar,
  Users,
  Activity,
  Eye,
  GitBranch,
  Tag,
  FileText,
  Globe,
  BookOpen,
  Code2,
  TrendingUp,
  BarChart3,
  Shield,
  AlertCircle,
  Copy,
  Check,
  Zap,
  Award,
  Package,
  GitCommit,
  PieChart,
  LineChart,
  Camera,
  FileCode,
  Settings,
  Server,
  Smartphone,
  Monitor,
  Gamepad2,
  Wrench,
} from "lucide-react"
import Image from "next/image"
import {
  getGitHubRepo,
  getGitHubReadme,
  getRepoLanguages,
  getRepoContributors,
  getRepoReleases,
} from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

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
  html: "🌐",
  css: "🎨",
  java: "☕",
  go: "🐹",
  rust: "🦀",
  php: "🐘",
  ruby: "💎",
  swift: "🍎",
  kotlin: "🎯",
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
  PHP: "bg-indigo-500",
  Ruby: "bg-red-600",
  Swift: "bg-orange-400",
  Kotlin: "bg-purple-600",
  C: "bg-gray-600",
  "C++": "bg-blue-600",
  "C#": "bg-green-600",
}

const projectTypeIcons: Record<string, any> = {
  "web-app": Globe,
  library: Package,
  tool: Wrench,
  game: Gamepad2,
  mobile: Smartphone,
  desktop: Monitor,
  api: Server,
  other: Code2,
}

export function AppDetail({ appId }: AppDetailProps) {
  const [repo, setRepo] = useState<GitHubRepo | null>(null)
  const [readme, setReadme] = useState<string>("")
  const [languages, setLanguages] = useState<Record<string, number>>({})
  const [contributors, setContributors] = useState<any[]>([])
  const [releases, setReleases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAppData() {
      try {
        setLoading(true)
        console.log("Fetching detailed data for:", appId)

        // Fetch all data in parallel
        const [repoData, readmeData, languagesData, contributorsData, releasesData] = await Promise.all([
          getGitHubRepo(appId),
          getGitHubReadme(appId),
          getRepoLanguages(appId),
          getRepoContributors(appId),
          getRepoReleases(appId),
        ])

        console.log("Fetched data:", {
          repo: !!repoData,
          readme: readme.length,
          languages: Object.keys(languagesData).length,
          contributors: contributorsData.length,
          releases: releasesData.length,
        })

        setRepo(repoData)
        setReadme(readmeData)
        setLanguages(languagesData)
        setContributors(contributorsData)
        setReleases(releasesData)
      } catch (error) {
        console.error("Failed to fetch app data:", error)
        toast.error("Failed to load repository data")
      } finally {
        setLoading(false)
      }
    }

    if (appId) {
      fetchAppData()
    }
  }, [appId])

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedCommand(type)
      toast.success(`${type.toUpperCase()} URL copied to clipboard!`)
      setTimeout(() => setCopiedCommand(null), 2000)
    } catch (err) {
      toast.error("Failed to copy to clipboard")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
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
      </div>
    )
  }

  if (!repo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto" />
          <h1 className="text-2xl font-bold">Repository Not Found</h1>
          <p className="text-muted-foreground">The requested repository could not be found or is private.</p>
          <Button asChild>
            <a href="/">Return Home</a>
          </Button>
        </div>
      </div>
    )
  }

  // Calculate metrics
  const totalLanguageBytes = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0)
  const topLanguages = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  const daysSinceCreation = Math.floor((Date.now() - new Date(repo.created_at).getTime()) / (1000 * 60 * 60 * 24))
  const daysSinceUpdate = Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24))

  // Calculate scores
  const activityScore = Math.max(0, 100 - daysSinceUpdate * 2)
  const popularityScore = Math.min(100, repo.stargazers_count * 10 + repo.forks_count * 15 + repo.watchers_count * 5)
  const complexityScore = Math.min(100, (repo.size / 1000) * 10 + Object.keys(languages).length * 5)
  const communityScore = Math.min(100, contributors.length * 20 + (repo.open_issues_count > 0 ? 20 : 0))
  const maintenanceScore = Math.min(100, releases.length * 20 + (repo.has_wiki ? 10 : 0) + (repo.has_issues ? 10 : 0))

  // Status badges
  const isActive = daysSinceUpdate <= 30
  const isPopular = repo.stargazers_count >= 5
  const isHot = repo.stargazers_count >= 20 || repo.forks_count >= 10
  const isWellMaintained = releases.length >= 3 || repo.has_wiki

  // Project type detection
  const topics = repo.topics || []
  let projectType: keyof typeof projectTypeIcons = "other"
  if (topics.some((t) => ["react", "vue", "angular", "web", "frontend"].includes(t.toLowerCase()))) {
    projectType = "web-app"
  } else if (topics.some((t) => ["api", "backend", "server"].includes(t.toLowerCase()))) {
    projectType = "api"
  } else if (topics.some((t) => ["library", "package", "npm"].includes(t.toLowerCase()))) {
    projectType = "library"
  } else if (topics.some((t) => ["cli", "tool", "utility"].includes(t.toLowerCase()))) {
    projectType = "tool"
  } else if (topics.some((t) => ["game", "gaming"].includes(t.toLowerCase()))) {
    projectType = "game"
  } else if (topics.some((t) => ["mobile", "ios", "android"].includes(t.toLowerCase()))) {
    projectType = "mobile"
  }

  const ProjectTypeIcon = projectTypeIcons[projectType]

  return (
    <div className="min-h-screen bg-background">
      <ScrollArea className="h-screen">
        <div className="container mx-auto px-6 py-8 space-y-8">
          {/* Hero Section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Hero Image */}
            <div className="relative aspect-[21/9] rounded-2xl overflow-hidden">
              <Image
                src={`/placeholder.svg?height=400&width=800&query=${encodeURIComponent(
                  repo.name + " repository showcase banner",
                )}`}
                alt={repo.name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

              {/* Status Badges */}
              <div className="absolute top-6 right-6 flex gap-2">
                {isHot && (
                  <Badge className="bg-red-500/20 text-red-100 border-red-500/30 backdrop-blur-sm">
                    <Zap className="w-3 h-3 mr-1" />
                    Hot
                  </Badge>
                )}
                {isActive && (
                  <Badge className="bg-green-500/20 text-green-100 border-green-500/30 backdrop-blur-sm">
                    <Activity className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                )}
                {isPopular && (
                  <Badge className="bg-yellow-500/20 text-yellow-100 border-yellow-500/30 backdrop-blur-sm">
                    <Award className="w-3 h-3 mr-1" />
                    Popular
                  </Badge>
                )}
                {isWellMaintained && (
                  <Badge className="bg-blue-500/20 text-blue-100 border-blue-500/30 backdrop-blur-sm">
                    <Shield className="w-3 h-3 mr-1" />
                    Maintained
                  </Badge>
                )}
              </div>

              {/* Repository Info */}
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <div className="flex items-center gap-3 mb-3">
                  <ProjectTypeIcon className="w-6 h-6" />
                  <Badge variant="secondary" className="backdrop-blur-sm bg-background/80 text-foreground">
                    {repo.language || "Mixed"}
                  </Badge>
                  <Badge variant="outline" className="backdrop-blur-sm bg-background/20 text-white border-white/20">
                    {projectType.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </Badge>
                </div>
                <h1 className="text-4xl font-bold mb-2">
                  {repo.name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </h1>
                <p className="text-white/90 text-lg max-w-3xl">{repo.description || "No description available"}</p>

                {/* Quick Stats */}
                <div className="flex items-center gap-6 mt-4 text-sm">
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
                    <Eye className="w-4 h-4" />
                    <span className="font-medium">{repo.watchers_count}</span>
                    <span>watching</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span className="font-medium">{contributors.length}</span>
                    <span>contributors</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Updated {formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                asChild
              >
                <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                  <Github className="w-4 h-4 mr-2" />
                  View on GitHub
                </a>
              </Button>
              {repo.homepage && (
                <Button variant="outline" size="lg" asChild>
                  <a href={repo.homepage} target="_blank" rel="noopener noreferrer">
                    <Globe className="w-4 h-4 mr-2" />
                    Live Demo
                  </a>
                </Button>
              )}
              <Button variant="outline" size="lg" asChild>
                <a href={`${repo.html_url}/archive/refs/heads/${repo.default_branch}.zip`}>
                  <Download className="w-4 h-4 mr-2" />
                  Download ZIP
                </a>
              </Button>
              {repo.has_wiki && (
                <Button variant="outline" size="lg" asChild>
                  <a href={`${repo.html_url}/wiki`} target="_blank" rel="noopener noreferrer">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Documentation
                  </a>
                </Button>
              )}
              {releases.length > 0 && (
                <Button variant="outline" size="lg" asChild>
                  <a href={`${repo.html_url}/releases`} target="_blank" rel="noopener noreferrer">
                    <Package className="w-4 h-4 mr-2" />
                    Releases ({releases.length})
                  </a>
                </Button>
              )}
            </div>
          </motion.div>

          {/* Repository Health Dashboard */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Repository Health Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Activity</span>
                      <span className="text-sm text-muted-foreground">{activityScore}%</span>
                    </div>
                    <Progress value={activityScore} className="h-2" />
                    <p className="text-xs text-muted-foreground">Last updated {daysSinceUpdate} days ago</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Popularity</span>
                      <span className="text-sm text-muted-foreground">{popularityScore}%</span>
                    </div>
                    <Progress value={popularityScore} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {repo.stargazers_count + repo.forks_count} total engagement
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Complexity</span>
                      <span className="text-sm text-muted-foreground">{complexityScore}%</span>
                    </div>
                    <Progress value={complexityScore} className="h-2" />
                    <p className="text-xs text-muted-foreground">{Object.keys(languages).length} languages</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Community</span>
                      <span className="text-sm text-muted-foreground">{communityScore}%</span>
                    </div>
                    <Progress value={communityScore} className="h-2" />
                    <p className="text-xs text-muted-foreground">{contributors.length} contributors</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Maintenance</span>
                      <span className="text-sm text-muted-foreground">{maintenanceScore}%</span>
                    </div>
                    <Progress value={maintenanceScore} className="h-2" />
                    <p className="text-xs text-muted-foreground">{releases.length} releases</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Content Tabs */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="readme">README</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="code">Code</TabsTrigger>
                <TabsTrigger value="community">Community</TabsTrigger>
                <TabsTrigger value="releases">Releases</TabsTrigger>
                <TabsTrigger value="clone">Clone</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Main Content */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Key Metrics */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BarChart3 className="w-5 h-5" />
                          Key Metrics
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg">
                            <Star className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-blue-600">{repo.stargazers_count}</div>
                            <div className="text-sm text-muted-foreground">Stars</div>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg">
                            <GitFork className="w-8 h-8 text-green-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-green-600">{repo.forks_count}</div>
                            <div className="text-sm text-muted-foreground">Forks</div>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg">
                            <Eye className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-purple-600">{repo.watchers_count}</div>
                            <div className="text-sm text-muted-foreground">Watchers</div>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 rounded-lg">
                            <AlertCircle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-orange-600">{repo.open_issues_count}</div>
                            <div className="text-sm text-muted-foreground">Issues</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Language Distribution */}
                    {topLanguages.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <PieChart className="w-5 h-5" />
                            Language Distribution
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {topLanguages.map(([language, bytes]) => {
                            const percentage = (bytes / totalLanguageBytes) * 100
                            return (
                              <div key={language} className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div
                                      className={`w-3 h-3 rounded-full ${languageColors[language] || "bg-gray-500"}`}
                                    />
                                    <span className="font-medium">{language}</span>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-medium">{percentage.toFixed(1)}%</div>
                                    <div className="text-xs text-muted-foreground">{(bytes / 1024).toFixed(1)} KB</div>
                                  </div>
                                </div>
                                <Progress value={percentage} className="h-2" />
                              </div>
                            )
                          })}
                        </CardContent>
                      </Card>
                    )}

                    {/* Screenshots Section */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Camera className="w-5 h-5" />
                          Project Screenshots
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="aspect-video relative rounded-lg overflow-hidden border">
                              <Image
                                src={`/placeholder.svg?height=300&width=500&query=${encodeURIComponent(
                                  repo.name + " screenshot " + (i + 1),
                                )}`}
                                alt={`${repo.name} screenshot ${i + 1}`}
                                fill
                                className="object-cover hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-6">
                    {/* Quick Info */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Repository Information</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Created:</span>
                            <span>{new Date(repo.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Updated:</span>
                            <span>{formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Size:</span>
                            <span>{(repo.size / 1024).toFixed(1)} MB</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Default Branch:</span>
                            <Badge variant="outline">{repo.default_branch}</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">License:</span>
                            <span>{repo.license?.name || "None"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Visibility:</span>
                            <Badge variant={repo.private ? "destructive" : "default"}>
                              {repo.private ? "Private" : "Public"}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Topics */}
                    {repo.topics && repo.topics.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Tag className="w-4 h-4" />
                            Topics
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-2">
                            {repo.topics.map((topic) => (
                              <Badge key={topic} variant="secondary" className="text-xs">
                                #{topic}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Tech Stack */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Tech Stack</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                          {Object.keys(languages)
                            .slice(0, 6)
                            .map((tech) => (
                              <div key={tech} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                                <span className="text-lg">{techStackIcons[tech.toLowerCase()] || "🔧"}</span>
                                <span className="text-sm font-medium">{tech}</span>
                              </div>
                            ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Repository Features */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Features</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {[
                            { label: "Issues", enabled: repo.has_issues, icon: AlertCircle },
                            { label: "Projects", enabled: repo.has_projects, icon: Settings },
                            { label: "Wiki", enabled: repo.has_wiki, icon: BookOpen },
                            { label: "Pages", enabled: repo.has_pages, icon: Globe },
                            { label: "Downloads", enabled: repo.has_downloads, icon: Download },
                          ].map(({ label, enabled, icon: Icon }) => (
                            <div key={label} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Icon className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm">{label}</span>
                              </div>
                              <div className={`w-2 h-2 rounded-full ${enabled ? "bg-green-500" : "bg-gray-300"}`} />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="readme" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      README.md
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[600px] w-full">
                      {readme ? (
                        <div
                          className="prose prose-sm dark:prose-invert max-w-none"
                          dangerouslySetInnerHTML={{ __html: readme }}
                        />
                      ) : (
                        <div className="text-center py-12">
                          <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No README Found</h3>
                          <p className="text-muted-foreground">
                            This repository doesn't have a README.md file, or it couldn't be loaded.
                          </p>
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Activity Metrics */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <LineChart className="w-5 h-5" />
                        Activity Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Repository Age:</span>
                          <span className="font-medium">{daysSinceCreation} days</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Days Since Update:</span>
                          <span className="font-medium">{daysSinceUpdate} days</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Stars per Day:</span>
                          <span className="font-medium">
                            {daysSinceCreation > 0 ? (repo.stargazers_count / daysSinceCreation).toFixed(3) : "0"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Fork Ratio:</span>
                          <span className="font-medium">
                            {repo.stargazers_count > 0 ? (repo.forks_count / repo.stargazers_count).toFixed(2) : "0"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Engagement Stats */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Engagement Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Total Engagement:</span>
                          <span className="font-medium">
                            {repo.stargazers_count + repo.forks_count + repo.watchers_count}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Contributors:</span>
                          <span className="font-medium">{contributors.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Releases:</span>
                          <span className="font-medium">{releases.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Open Issues:</span>
                          <span className="font-medium">{repo.open_issues_count}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Language Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Detailed Language Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(languages)
                        .sort(([, a], [, b]) => b - a)
                        .map(([language, bytes]) => {
                          const percentage = (bytes / totalLanguageBytes) * 100
                          return (
                            <div key={language} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className={`w-4 h-4 rounded-full ${languageColors[language] || "bg-gray-500"}`} />
                                <span className="font-medium">{language}</span>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">{percentage.toFixed(1)}%</div>
                                <div className="text-xs text-muted-foreground">{(bytes / 1024).toFixed(1)} KB</div>
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="code" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* File Structure */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileCode className="w-5 h-5" />
                        Quick Links
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                        <a href={`${repo.html_url}/tree/${repo.default_branch}`} target="_blank" rel="noreferrer">
                          <Code2 className="w-4 h-4 mr-2" />
                          Browse Source Code
                        </a>
                      </Button>
                      <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                        <a href={`${repo.html_url}/commits/${repo.default_branch}`} target="_blank" rel="noreferrer">
                          <GitCommit className="w-4 h-4 mr-2" />
                          View Commit History
                        </a>
                      </Button>
                      <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                        <a href={`${repo.html_url}/branches`} target="_blank" rel="noreferrer">
                          <GitBranch className="w-4 h-4 mr-2" />
                          View Branches
                        </a>
                      </Button>
                      {repo.has_issues && (
                        <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                          <a href={`${repo.html_url}/issues`} target="_blank" rel="noreferrer">
                            <AlertCircle className="w-4 h-4 mr-2" />
                            Issues ({repo.open_issues_count})
                          </a>
                        </Button>
                      )}
                      {repo.has_wiki && (
                        <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                          <a href={`${repo.html_url}/wiki`} target="_blank" rel="noreferrer">
                            <BookOpen className="w-4 h-4 mr-2" />
                            Documentation Wiki
                          </a>
                        </Button>
                      )}
                    </CardContent>
                  </Card>

                  {/* Development Info */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Development Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Primary Language:</span>
                          <Badge variant="secondary">{repo.language || "Mixed"}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Languages:</span>
                          <span className="font-medium">{Object.keys(languages).length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Repository Size:</span>
                          <span className="font-medium">{(repo.size / 1024).toFixed(1)} MB</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Default Branch:</span>
                          <span className="font-medium">{repo.default_branch}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">License:</span>
                          <span className="font-medium">{repo.license?.name || "None"}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="community" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Contributors */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Contributors ({contributors.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-64">
                        <div className="space-y-3">
                          {contributors.slice(0, 10).map((contributor, index) => (
                            <div
                              key={contributor.id || index}
                              className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted"
                            >
                              <Image
                                src={contributor.avatar_url || "/placeholder.svg?height=32&width=32"}
                                alt={contributor.login || "Contributor"}
                                width={32}
                                height={32}
                                className="rounded-full"
                              />
                              <div className="flex-1">
                                <div className="font-medium">{contributor.login || "Unknown"}</div>
                                <div className="text-xs text-muted-foreground">
                                  {contributor.contributions || 0} contributions
                                </div>
                              </div>
                              <Button size="sm" variant="ghost" asChild>
                                <a href={contributor.html_url || "#"} target="_blank" rel="noreferrer">
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </Button>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  {/* Community Stats */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="w-5 h-5" />
                        Community Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold">{repo.stargazers_count}</div>
                          <div className="text-sm text-muted-foreground">Stars</div>
                        </div>
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold">{repo.forks_count}</div>
                          <div className="text-sm text-muted-foreground">Forks</div>
                        </div>
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold">{repo.watchers_count}</div>
                          <div className="text-sm text-muted-foreground">Watchers</div>
                        </div>
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold">{contributors.length}</div>
                          <div className="text-sm text-muted-foreground">Contributors</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="releases" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Releases ({releases.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {releases.length > 0 ? (
                      <ScrollArea className="h-96">
                        <div className="space-y-4">
                          {releases.slice(0, 10).map((release, index) => (
                            <div key={release.id || index} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h3 className="font-semibold">{release.name || release.tag_name}</h3>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Badge variant="outline">{release.tag_name}</Badge>
                                    <span>•</span>
                                    <span>{new Date(release.published_at).toLocaleDateString()}</span>
                                  </div>
                                </div>
                                <Button size="sm" variant="outline" asChild>
                                  <a href={release.html_url} target="_blank" rel="noreferrer">
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </Button>
                              </div>
                              {release.body && (
                                <p className="text-sm text-muted-foreground line-clamp-3">{release.body}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    ) : (
                      <div className="text-center py-12">
                        <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Releases</h3>
                        <p className="text-muted-foreground">This repository doesn't have any releases yet.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="clone" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Download className="w-5 h-5" />
                      Clone Repository
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Clone Commands */}
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">HTTPS</label>
                        <div className="flex gap-2">
                          <code className="flex-1 p-3 bg-muted rounded-lg text-sm font-mono">
                            git clone {repo.clone_url}
                          </code>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(`git clone ${repo.clone_url}`, "https")}
                          >
                            {copiedCommand === "https" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">SSH</label>
                        <div className="flex gap-2">
                          <code className="flex-1 p-3 bg-muted rounded-lg text-sm font-mono">
                            git clone {repo.ssh_url}
                          </code>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(`git clone ${repo.ssh_url}`, "ssh")}
                          >
                            {copiedCommand === "ssh" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">GitHub CLI</label>
                        <div className="flex gap-2">
                          <code className="flex-1 p-3 bg-muted rounded-lg text-sm font-mono">
                            gh repo clone {repo.full_name}
                          </code>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(`gh repo clone ${repo.full_name}`, "gh")}
                          >
                            {copiedCommand === "gh" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Download Options */}
                    <div className="space-y-3">
                      <h3 className="font-semibold">Download Options</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Button variant="outline" className="justify-start bg-transparent" asChild>
                          <a href={`${repo.html_url}/archive/refs/heads/${repo.default_branch}.zip`}>
                            <Download className="w-4 h-4 mr-2" />
                            Download ZIP
                          </a>
                        </Button>
                        <Button variant="outline" className="justify-start bg-transparent" asChild>
                          <a href={`${repo.html_url}/archive/refs/heads/${repo.default_branch}.tar.gz`}>
                            <Download className="w-4 h-4 mr-2" />
                            Download TAR.GZ
                          </a>
                        </Button>
                      </div>
                    </div>

                    {/* Quick Setup */}
                    <div className="space-y-3">
                      <h3 className="font-semibold">Quick Setup</h3>
                      <div className="p-4 bg-muted rounded-lg">
                        <pre className="text-sm">
                          <code>{`git clone ${repo.clone_url}
cd ${repo.name}
# Install dependencies (if applicable)
npm install
# or
yarn install
# or
pip install -r requirements.txt`}</code>
                        </pre>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </ScrollArea>
    </div>
  )
}
