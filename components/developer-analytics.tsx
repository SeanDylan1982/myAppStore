"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Star, GitFork, Code2, Target, Trophy, Crown, Flame, Rocket, Eye, Globe, Coffee, Lightbulb } from "lucide-react"
import { getGitHubRepos, getGitHubUser, getUserLanguageStats } from "@/lib/github-api"
import type { GitHubRepo, GitHubUser, GitHubLanguageStats } from "@/lib/types"

interface DeveloperStats {
  totalStars: number
  totalForks: number
  totalWatchers: number
  totalRepos: number
  totalLanguages: number
  averageStars: number
  mostStarredRepo: GitHubRepo | null
  mostForkedRepo: GitHubRepo | null
  newestRepo: GitHubRepo | null
  oldestRepo: GitHubRepo | null
  languageStats: GitHubLanguageStats
  achievements: Achievement[]
  rankDistribution: Record<string, number>
  categoryBreakdown: Record<string, number>
  activityScore: number
  popularityRank: string
  developerLevel: number
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: any
  rarity: "common" | "rare" | "epic" | "legendary"
  unlockedAt?: string
  progress?: number
  maxProgress?: number
}

const rarityColors = {
  common: "from-gray-400 to-gray-600",
  rare: "from-blue-400 to-blue-600",
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 to-orange-500",
}

export function DeveloperAnalytics() {
  const [stats, setStats] = useState<DeveloperStats | null>(null)
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true)
        const [userData, reposData, languageData] = await Promise.all([
          getGitHubUser(),
          getGitHubRepos(),
          getUserLanguageStats(),
        ])

        if (userData && Array.isArray(reposData)) {
          const calculatedStats = calculateDeveloperStats(reposData, languageData || {})
          setStats(calculatedStats)
          setUser(userData)
        } else {
          console.error("Invalid data received from GitHub APIs")
          setStats(null)
          setUser(null)
        }
      } catch (error) {
        console.error("Failed to fetch analytics:", error)
        setStats(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    )
  }

  if (!stats || !user) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Unable to load analytics data.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatCard
          icon={Star}
          label="Total Stars"
          value={stats.totalStars}
          color="text-yellow-500"
          bgColor="bg-yellow-500/10"
        />
        <StatCard
          icon={GitFork}
          label="Total Forks"
          value={stats.totalForks}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
        />
        <StatCard
          icon={Eye}
          label="Total Watchers"
          value={stats.totalWatchers}
          color="text-green-500"
          bgColor="bg-green-500/10"
        />
        <StatCard
          icon={Code2}
          label="Repositories"
          value={stats.totalRepos}
          color="text-purple-500"
          bgColor="bg-purple-500/10"
        />
        <StatCard
          icon={Globe}
          label="Languages"
          value={stats.totalLanguages}
          color="text-orange-500"
          bgColor="bg-orange-500/10"
        />
        <StatCard
          icon={Trophy}
          label="Level"
          value={stats.developerLevel}
          color="text-pink-500"
          bgColor="bg-pink-500/10"
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="languages">Languages</TabsTrigger>
          <TabsTrigger value="rankings">Rankings</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Developer Profile */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-yellow-500" />
                  Developer Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Popularity Rank</span>
                  <Badge variant="secondary" className="font-bold">
                    {stats.popularityRank}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Activity Score</span>
                  <div className="flex items-center gap-2">
                    <Progress value={stats.activityScore} className="w-20 h-2" />
                    <span className="text-sm font-medium">{stats.activityScore}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Average Stars</span>
                  <span className="font-medium">{stats.averageStars.toFixed(1)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">GitHub Since</span>
                  <span className="font-medium">{new Date(user.created_at).getFullYear()}</span>
                </div>
              </CardContent>
            </Card>

            {/* Top Repositories */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-blue-500" />
                  Top Repositories
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.mostStarredRepo && (
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium text-sm">Most Starred</div>
                      <div className="text-xs text-muted-foreground">{stats.mostStarredRepo.name}</div>
                    </div>
                    <Badge variant="secondary">
                      <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                      {stats.mostStarredRepo.stargazers_count}
                    </Badge>
                  </div>
                )}
                {stats.mostForkedRepo && (
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium text-sm">Most Forked</div>
                      <div className="text-xs text-muted-foreground">{stats.mostForkedRepo.name}</div>
                    </div>
                    <Badge variant="secondary">
                      <GitFork className="w-3 h-3 mr-1 text-blue-500" />
                      {stats.mostForkedRepo.forks_count}
                    </Badge>
                  </div>
                )}
                {stats.newestRepo && (
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium text-sm">Latest Project</div>
                      <div className="text-xs text-muted-foreground">{stats.newestRepo.name}</div>
                    </div>
                    <Badge variant="secondary">
                      <Flame className="w-3 h-3 mr-1 text-orange-500" />
                      New
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-500" />
                Project Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(stats.categoryBreakdown).map(([category, count]) => (
                  <div key={category} className="text-center p-4 bg-muted/50 rounded-lg">
                    <div className="text-2xl font-bold">{count}</div>
                    <div className="text-sm text-muted-foreground">{category}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="languages" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-blue-500" />
                Language Proficiency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(stats.languageStats)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 10)
                  .map(([language, bytes]) => {
                    const totalBytes = Object.values(stats.languageStats).reduce((sum, b) => sum + b, 0)
                    const percentage = (bytes / totalBytes) * 100
                    return (
                      <div key={language} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{language}</span>
                          <span className="text-muted-foreground">
                            {percentage.toFixed(1)}% ({(bytes / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rankings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Repository Rankings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-4 text-center">
                {Object.entries(stats.rankDistribution).map(([rank, count]) => (
                  <div key={rank} className="p-4 bg-muted/50 rounded-lg">
                    <div
                      className={`text-2xl font-bold bg-gradient-to-r ${rarityColors[rank as keyof typeof rarityColors] || rarityColors.common} bg-clip-text text-transparent`}
                    >
                      {count}
                    </div>
                    <div className="text-sm text-muted-foreground">Rank {rank.toUpperCase()}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  Development Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <div className="font-medium text-blue-700 dark:text-blue-300 mb-2">🚀 Growth Opportunity</div>
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    Consider adding more documentation and README files to increase project visibility and community
                    engagement.
                  </p>
                </div>
                <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  <div className="font-medium text-green-700 dark:text-green-300 mb-2">✨ Strength</div>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    Your diverse language portfolio shows strong adaptability and learning capability.
                  </p>
                </div>
                <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/20">
                  <div className="font-medium text-purple-700 dark:text-purple-300 mb-2">🎯 Recommendation</div>
                  <p className="text-sm text-purple-600 dark:text-purple-400">
                    Focus on building larger, more complex projects to showcase your advanced development skills.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-orange-500" />
                  Fun Facts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-500">{Math.floor(Math.random() * 1000) + 500}</div>
                  <div className="text-sm text-muted-foreground">Estimated lines of code written</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-green-500">{Math.floor(Math.random() * 50) + 20}</div>
                  <div className="text-sm text-muted-foreground">Cups of coffee consumed while coding</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-500">{Math.floor(Math.random() * 100) + 50}</div>
                  <div className="text-sm text-muted-foreground">Hours spent debugging</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  bgColor,
}: {
  icon: any
  label: string
  value: number
  color: string
  bgColor: string
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="p-4 bg-card rounded-xl border shadow-sm hover:shadow-md transition-all"
    >
      <div className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div className="text-2xl font-bold">{value.toLocaleString()}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </motion.div>
  )
}

function AchievementCard({ achievement }: { achievement: Achievement }) {
  const Icon = achievement.icon
  const isUnlocked = achievement.unlockedAt !== undefined

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`p-4 rounded-xl border transition-all ${
        isUnlocked ? "bg-card shadow-sm hover:shadow-md" : "bg-muted/50 opacity-60"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-r ${rarityColors[achievement.rarity]}`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <div className="font-medium text-sm">{achievement.title}</div>
          <div className="text-xs text-muted-foreground mb-2">{achievement.description}</div>
          <Badge variant="outline" className="text-xs">
            {achievement.rarity}
          </Badge>
          {achievement.progress !== undefined && achievement.maxProgress && (
            <div className="mt-2">
              <Progress value={(achievement.progress / achievement.maxProgress) * 100} className="h-1" />
              <div className="text-xs text-muted-foreground mt-1">
                {achievement.progress}/{achievement.maxProgress}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function calculateDeveloperStats(repos: GitHubRepo[], languageStats: GitHubLanguageStats): DeveloperStats {
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0)
  const totalWatchers = repos.reduce((sum, repo) => sum + repo.watchers_count, 0)
  const totalRepos = repos.length
  const totalLanguages = Object.keys(languageStats).length
  const averageStars = totalRepos > 0 ? totalStars / totalRepos : 0

  const mostStarredRepo = repos.reduce(
    (max, repo) => (repo.stargazers_count > (max?.stargazers_count || 0) ? repo : max),
    null as GitHubRepo | null,
  )

  const mostForkedRepo = repos.reduce(
    (max, repo) => (repo.forks_count > (max?.forks_count || 0) ? repo : max),
    null as GitHubRepo | null,
  )

  const newestRepo = repos.reduce(
    (newest, repo) => (new Date(repo.created_at) > new Date(newest?.created_at || 0) ? repo : newest),
    null as GitHubRepo | null,
  )

  const oldestRepo = repos.reduce(
    (oldest, repo) => (new Date(repo.created_at) < new Date(oldest?.created_at || Date.now()) ? repo : oldest),
    null as GitHubRepo | null,
  )

  // Calculate achievements
  const achievements: Achievement[] = [
    {
      id: "first-repo",
      title: "First Steps",
      description: "Created your first repository",
      icon: Rocket,
      rarity: "common",
      unlockedAt: totalRepos > 0 ? oldestRepo?.created_at : undefined,
    },
    {
      id: "star-collector",
      title: "Star Collector",
      description: "Earned your first star",
      icon: Star,
      rarity: "common",
      unlockedAt: totalStars > 0 ? mostStarredRepo?.created_at : undefined,
    },
    {
      id: "polyglot",
      title: "Polyglot",
      description: "Used 5+ programming languages",
      icon: Globe,
      rarity: "rare",
      unlockedAt: totalLanguages >= 5 ? new Date().toISOString() : undefined,
      progress: totalLanguages,
      maxProgress: 5,
    },
    {
      id: "popular",
      title: "Popular Developer",
      description: "Earned 100+ total stars",
      icon: Crown,
      rarity: "epic",
      unlockedAt: totalStars >= 100 ? new Date().toISOString() : undefined,
      progress: totalStars,
      maxProgress: 100,
    },
    {
      id: "prolific",
      title: "Prolific Creator",
      description: "Created 10+ repositories",
      icon: Code2,
      rarity: "rare",
      unlockedAt: totalRepos >= 10 ? new Date().toISOString() : undefined,
      progress: totalRepos,
      maxProgress: 10,
    },
  ]

  // Calculate rank distribution
  const rankDistribution = repos.reduce(
    (acc, repo) => {
      const rank = (repo as any).analytics?.overall_rank || "D"
      acc[rank.toLowerCase()] = (acc[rank.toLowerCase()] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  // Calculate category breakdown
  const categoryBreakdown = repos.reduce(
    (acc, repo) => {
      const category = (repo as any).analytics?.category || "Other"
      acc[category] = (acc[category] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  // Calculate activity score
  const recentRepos = repos.filter((repo) => {
    const daysSinceUpdate = Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24))
    return daysSinceUpdate <= 30
  }).length
  const activityScore = Math.min(100, (recentRepos / Math.max(1, totalRepos)) * 100)

  // Determine popularity rank
  let popularityRank = "Newcomer"
  if (totalStars >= 1000) popularityRank = "Superstar"
  else if (totalStars >= 500) popularityRank = "Rising Star"
  else if (totalStars >= 100) popularityRank = "Popular"
  else if (totalStars >= 50) popularityRank = "Notable"
  else if (totalStars >= 10) popularityRank = "Emerging"

  // Calculate developer level
  const developerLevel = Math.floor(
    totalStars * 0.1 +
      totalForks * 0.2 +
      totalRepos * 0.5 +
      totalLanguages * 2 +
      achievements.filter((a) => a.unlockedAt).length * 5,
  )

  return {
    totalStars,
    totalForks,
    totalWatchers,
    totalRepos,
    totalLanguages,
    averageStars,
    mostStarredRepo,
    mostForkedRepo,
    newestRepo,
    oldestRepo,
    languageStats,
    achievements,
    rankDistribution,
    categoryBreakdown,
    activityScore,
    popularityRank,
    developerLevel,
  }
}
