"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Star,
  GitFork,
  Eye,
  ExternalLink,
  Download,
  Users,
  Tag,
  TrendingUp,
  Copy,
  Check,
  BarChart3,
  Activity,
  Globe,
  BookOpen,
  AlertCircle,
  FileText,
} from "lucide-react"
import type { GitHubRepo } from "@/lib/types"
import { getGitHubReadme } from "@/lib/github-api"

interface RepoModalProps {
  repo: GitHubRepo
  isOpen: boolean
  onClose: () => void
}

export function RepoModal({ repo, isOpen, onClose }: RepoModalProps) {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null)
  const [readme, setReadme] = useState<string>("")
  const [loadingReadme, setLoadingReadme] = useState(false)

  const analytics = (repo as any).analytics
  const languages = (repo as any).languages || {}
  const contributorsCount = (repo as any).contributors_count || 1
  const releasesCount = (repo as any).releases_count || 0

  // Calculate real metrics
  const daysSinceUpdate = Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24))
  const daysSinceCreation = Math.floor((Date.now() - new Date(repo.created_at).getTime()) / (1000 * 60 * 60 * 24))

  // Status calculations based on real data
  const isActive = daysSinceUpdate <= 30
  const isPopular = repo.stargazers_count >= 5
  const isHot = repo.stargazers_count >= 20 || repo.forks_count >= 10

  // Language distribution
  const totalBytes = Object.values(languages).reduce((sum: number, bytes: any) => sum + bytes, 0)
  const languagePercentages = Object.entries(languages)
    .map(([lang, bytes]: [string, any]) => ({
      language: lang,
      percentage: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
      bytes,
    }))
    .sort((a, b) => b.percentage - a.percentage)

  useEffect(() => {
    if (isOpen && repo) {
      setLoadingReadme(true)
      getGitHubReadme(repo.name)
        .then(setReadme)
        .catch(() => setReadme(""))
        .finally(() => setLoadingReadme(false))
    }
  }, [isOpen, repo])

  const copyToClipboard = async (text: string, command: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedCommand(command)
      setTimeout(() => setCopiedCommand(null), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  if (!repo) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
        <div className="flex flex-col h-full">
          {/* Hero Section */}
          <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-background p-6 border-b">
            <div className="absolute inset-0 bg-[url('/placeholder.svg?height=200&width=800')] opacity-5 bg-cover bg-center" />
            <div className="relative">
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                      {repo.name}
                      <div className="flex gap-1">
                        {isHot && (
                          <Badge variant="destructive" className="text-xs">
                            🔥 Hot
                          </Badge>
                        )}
                        {isActive && (
                          <Badge variant="default" className="text-xs">
                            ⚡ Active
                          </Badge>
                        )}
                        {isPopular && (
                          <Badge variant="secondary" className="text-xs">
                            ⭐ Popular
                          </Badge>
                        )}
                      </div>
                    </DialogTitle>
                    <p className="text-muted-foreground max-w-2xl">{repo.description || "No description available"}</p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-4 gap-4 mt-6">
                  <div className="text-center p-3 bg-background/50 rounded-lg border">
                    <Star className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                    <div className="font-bold">{repo.stargazers_count}</div>
                    <div className="text-xs text-muted-foreground">Stars</div>
                  </div>
                  <div className="text-center p-3 bg-background/50 rounded-lg border">
                    <GitFork className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                    <div className="font-bold">{repo.forks_count}</div>
                    <div className="text-xs text-muted-foreground">Forks</div>
                  </div>
                  <div className="text-center p-3 bg-background/50 rounded-lg border">
                    <Eye className="w-5 h-5 text-green-500 mx-auto mb-1" />
                    <div className="font-bold">{repo.watchers_count}</div>
                    <div className="text-xs text-muted-foreground">Watchers</div>
                  </div>
                  <div className="text-center p-3 bg-background/50 rounded-lg border">
                    <AlertCircle className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                    <div className="font-bold">{repo.open_issues_count}</div>
                    <div className="text-xs text-muted-foreground">Issues</div>
                  </div>
                </div>
              </DialogHeader>
            </div>
          </div>

          {/* Content Tabs */}
          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="overview" className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-4 rounded-none border-b">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="code">Code</TabsTrigger>
                <TabsTrigger value="community">Community</TabsTrigger>
              </TabsList>

              <div className="flex-1 overflow-y-auto">
                <TabsContent value="overview" className="p-6 space-y-6 m-0">
                  {/* Repository Health */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">Activity Score</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">{Math.max(0, 100 - daysSinceUpdate * 2)}%</div>
                      <Progress value={Math.max(0, 100 - daysSinceUpdate * 2)} className="mt-2" />
                    </div>

                    <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="font-medium">Popularity</span>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        {Math.min(100, repo.stargazers_count * 10 + repo.forks_count * 5)}%
                      </div>
                      <Progress
                        value={Math.min(100, repo.stargazers_count * 10 + repo.forks_count * 5)}
                        className="mt-2"
                      />
                    </div>

                    <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-purple-600" />
                        <span className="font-medium">Community</span>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">
                        {Math.min(100, contributorsCount * 20 + (repo.open_issues_count > 0 ? 20 : 0))}%
                      </div>
                      <Progress
                        value={Math.min(100, contributorsCount * 20 + (repo.open_issues_count > 0 ? 20 : 0))}
                        className="mt-2"
                      />
                    </div>
                  </div>

                  {/* Clone Commands */}
                  <div className="space-y-3">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      Clone Repository
                    </h3>
                    <div className="grid gap-2">
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <code className="flex-1 text-sm font-mono">{repo.clone_url}</code>
                        <Button size="sm" variant="ghost" onClick={() => copyToClipboard(repo.clone_url, "https")}>
                          {copiedCommand === "https" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <code className="flex-1 text-sm font-mono">{repo.ssh_url}</code>
                        <Button size="sm" variant="ghost" onClick={() => copyToClipboard(repo.ssh_url, "ssh")}>
                          {copiedCommand === "ssh" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Repository Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="font-semibold">Repository Information</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Created:</span>
                          <span>{new Date(repo.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Last Updated:</span>
                          <span>{new Date(repo.updated_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Size:</span>
                          <span>{(repo.size / 1024).toFixed(1)} MB</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Default Branch:</span>
                          <span>{repo.default_branch}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">License:</span>
                          <span>{repo.license?.name || "None"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-semibold">Features</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${repo.has_issues ? "bg-green-500" : "bg-gray-300"}`} />
                          <span>Issues</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${repo.has_projects ? "bg-green-500" : "bg-gray-300"}`}
                          />
                          <span>Projects</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${repo.has_wiki ? "bg-green-500" : "bg-gray-300"}`} />
                          <span>Wiki</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${repo.has_pages ? "bg-green-500" : "bg-gray-300"}`} />
                          <span>Pages</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="analytics" className="p-6 space-y-6 m-0">
                  {/* Language Distribution */}
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Language Distribution
                    </h3>
                    {languagePercentages.length > 0 ? (
                      <div className="space-y-3">
                        {languagePercentages.slice(0, 5).map(({ language, percentage }) => (
                          <div key={language} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{language}</span>
                              <span>{percentage.toFixed(1)}%</span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No language data available</p>
                    )}
                  </div>

                  <Separator />

                  {/* Activity Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="font-semibold">Activity Metrics</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Days Since Update:</span>
                          <span>{daysSinceUpdate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Repository Age:</span>
                          <span>{daysSinceCreation} days</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Contributors:</span>
                          <span>{contributorsCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Releases:</span>
                          <span>{releasesCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-semibold">Engagement</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Stars per Day:</span>
                          <span>
                            {daysSinceCreation > 0 ? (repo.stargazers_count / daysSinceCreation).toFixed(3) : "0"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fork Ratio:</span>
                          <span>
                            {repo.stargazers_count > 0 ? (repo.forks_count / repo.stargazers_count).toFixed(2) : "0"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Watch Ratio:</span>
                          <span>
                            {repo.stargazers_count > 0 ? (repo.watchers_count / repo.stargazers_count).toFixed(2) : "0"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="code" className="p-6 space-y-6 m-0">
                  {/* Topics */}
                  {repo.topics && repo.topics.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        Topics
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {repo.topics.map((topic) => (
                          <Badge key={topic} variant="secondary">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* README Preview */}
                  <div className="space-y-3">
                    <h3 className="font-semibold flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      README Preview
                    </h3>
                    <div className="border rounded-lg p-4 bg-muted/50 max-h-96 overflow-y-auto">
                      {loadingReadme ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                      ) : readme ? (
                        <div
                          className="prose prose-sm dark:prose-invert max-w-none"
                          dangerouslySetInnerHTML={{ __html: readme }}
                        />
                      ) : (
                        <p className="text-muted-foreground">No README found</p>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="community" className="p-6 space-y-6 m-0">
                  {/* Community Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="font-semibold">Community</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Contributors:</span>
                          <span>{contributorsCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Open Issues:</span>
                          <span>{repo.open_issues_count}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Subscribers:</span>
                          <span>{repo.subscribers_count || "N/A"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Network Count:</span>
                          <span>{repo.network_count || "N/A"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-semibold">Repository Settings</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Visibility:</span>
                          <Badge variant={repo.private ? "destructive" : "default"}>
                            {repo.private ? "Private" : "Public"}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fork:</span>
                          <Badge variant={repo.fork ? "secondary" : "outline"}>{repo.fork ? "Yes" : "No"}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Archived:</span>
                          <Badge variant={repo.archived ? "destructive" : "outline"}>
                            {repo.archived ? "Yes" : "No"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>

          {/* Action Buttons */}
          <div className="border-t p-4 bg-muted/50">
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <Button onClick={() => window.open(`/app/${repo.name}`, "_blank")}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  View Full Details
                </Button>
                <Button variant="outline" onClick={() => window.open(repo.html_url, "_blank")}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  GitHub
                </Button>
                {repo.homepage && (
                  <Button variant="outline" onClick={() => window.open(repo.homepage!, "_blank")}>
                    <Globe className="w-4 h-4 mr-2" />
                    Live Site
                  </Button>
                )}
              </div>
              <Button
                variant="outline"
                onClick={() => window.open(`${repo.html_url}/archive/refs/heads/${repo.default_branch}.zip`, "_blank")}
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
