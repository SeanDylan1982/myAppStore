"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EnhancedAppCard } from "@/components/enhanced-app-card"
import { getGitHubRepos } from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import { Star, TrendingUp, Crown, Flame, Award, Rocket, Heart, Eye, GitFork, Calendar, Zap, Trophy } from "lucide-react"
import Image from "next/image"

export function FeaturedPage() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchRepos() {
      try {
        const data = await getGitHubRepos()
        setRepos(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error("Failed to fetch repositories:", error)
        setRepos([])
      } finally {
        setLoading(false)
      }
    }

    fetchRepos()
  }, [])

  // Featured selections based on different criteria
  const featuredSelections = {
    spotlight: repos.slice(0, 1), // Top repo
    trending: repos
      .filter((repo) => {
        const daysSinceUpdate = Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24))
        return daysSinceUpdate <= 30
      })
      .slice(0, 3),
    popular: repos.sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 4),
    recent: repos.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 4),
    showcase: repos
      .filter((repo) => repo.topics?.includes("showcase") || repo.topics?.includes("portfolio"))
      .slice(0, 3),
  }

  const achievements = [
    {
      title: "Rising Star",
      description: "Projects gaining momentum in the developer community",
      icon: TrendingUp,
      color: "from-blue-500 to-cyan-500",
      count: featuredSelections.trending.length,
    },
    {
      title: "Community Favorites",
      description: "Most starred and forked repositories",
      icon: Heart,
      color: "from-pink-500 to-rose-500",
      count: featuredSelections.popular.length,
    },
    {
      title: "Fresh Releases",
      description: "Latest projects and recent updates",
      icon: Rocket,
      color: "from-green-500 to-emerald-500",
      count: featuredSelections.recent.length,
    },
    {
      title: "Portfolio Highlights",
      description: "Curated showcase of best work",
      icon: Crown,
      color: "from-yellow-500 to-orange-500",
      count: featuredSelections.showcase.length,
    },
  ]

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-64 bg-muted animate-pulse rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Featured Projects</h1>
        <p className="text-lg text-muted-foreground">
          Discover the most popular, trending, and showcase-worthy projects in the portfolio
        </p>
      </div>

      {/* Spotlight Section */}
      {featuredSelections.spotlight.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <Star className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold">Project Spotlight</h2>
            <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-300">
              Featured
            </Badge>
          </div>

          <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-r from-background to-muted/50">
            <div className="grid lg:grid-cols-2 gap-8 p-8">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Spotlight</Badge>
                    <Badge variant="outline">{featuredSelections.spotlight[0].language}</Badge>
                  </div>
                  <h3 className="text-3xl font-bold">
                    {featuredSelections.spotlight[0].name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </h3>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {featuredSelections.spotlight[0].description}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <Star className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                    <div className="font-bold">{featuredSelections.spotlight[0].stargazers_count}</div>
                    <div className="text-xs text-muted-foreground">Stars</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <GitFork className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                    <div className="font-bold">{featuredSelections.spotlight[0].forks_count}</div>
                    <div className="text-xs text-muted-foreground">Forks</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <Eye className="w-5 h-5 text-green-500 mx-auto mb-1" />
                    <div className="font-bold">{featuredSelections.spotlight[0].watchers_count}</div>
                    <div className="text-xs text-muted-foreground">Watchers</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600">
                    <Rocket className="w-4 h-4 mr-2" />
                    View Project
                  </Button>
                  <Button variant="outline" size="lg">
                    <Star className="w-4 h-4 mr-2" />
                    Star on GitHub
                  </Button>
                </div>
              </div>

              <div className="relative">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-muted to-muted/50">
                  <Image
                    src={`/placeholder.svg?height=400&width=600&query=${encodeURIComponent(featuredSelections.spotlight[0].name + " project showcase")}`}
                    alt={featuredSelections.spotlight[0].name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Achievement Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {achievements.map((achievement, index) => (
          <motion.div
            key={achievement.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div
                  className={`w-16 h-16 rounded-full bg-gradient-to-r ${achievement.color} flex items-center justify-center mx-auto mb-4`}
                >
                  <achievement.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{achievement.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                <div className="text-2xl font-bold text-primary">{achievement.count}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Featured Collections */}
      <Tabs defaultValue="trending" className="space-y-8">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trending" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Trending
          </TabsTrigger>
          <TabsTrigger value="popular" className="flex items-center gap-2">
            <Star className="w-4 h-4" />
            Popular
          </TabsTrigger>
          <TabsTrigger value="recent" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Recent
          </TabsTrigger>
          <TabsTrigger value="showcase" className="flex items-center gap-2">
            <Trophy className="w-4 h-4" />
            Showcase
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trending" className="space-y-6">
          <div className="flex items-center gap-2 mb-6">
            <Flame className="w-6 h-6 text-orange-500" />
            <h2 className="text-2xl font-bold">Trending Now</h2>
            <Badge variant="secondary">{featuredSelections.trending.length} projects</Badge>
          </div>
          {featuredSelections.trending.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredSelections.trending.map((repo, index) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <EnhancedAppCard repo={repo} rank={index + 1} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <TrendingUp className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No trending projects</h3>
              <p className="text-muted-foreground">
                Projects will appear here based on recent activity and engagement.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="popular" className="space-y-6">
          <div className="flex items-center gap-2 mb-6">
            <Crown className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold">Most Popular</h2>
            <Badge variant="secondary">{featuredSelections.popular.length} projects</Badge>
          </div>
          {featuredSelections.popular.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredSelections.popular.map((repo, index) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <EnhancedAppCard repo={repo} rank={index + 1} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No popular projects yet</h3>
              <p className="text-muted-foreground">
                Projects will appear here as they gain stars and community engagement.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <div className="flex items-center gap-2 mb-6">
            <Zap className="w-6 h-6 text-green-500" />
            <h2 className="text-2xl font-bold">Recently Created</h2>
            <Badge variant="secondary">{featuredSelections.recent.length} projects</Badge>
          </div>
          {featuredSelections.recent.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredSelections.recent.map((repo, index) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <EnhancedAppCard repo={repo} rank={index + 1} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No recent projects</h3>
              <p className="text-muted-foreground">New projects will appear here as they are created.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="showcase" className="space-y-6">
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-6 h-6 text-purple-500" />
            <h2 className="text-2xl font-bold">Portfolio Showcase</h2>
            <Badge variant="secondary">{featuredSelections.showcase.length} projects</Badge>
          </div>
          {featuredSelections.showcase.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredSelections.showcase.map((repo, index) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <EnhancedAppCard repo={repo} rank={index + 1} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No showcase projects</h3>
              <p className="text-muted-foreground">
                Add "showcase" or "portfolio" topics to your repositories to feature them here.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Call to Action */}
      <Card className="mt-12 p-8 text-center bg-gradient-to-r from-primary/5 to-secondary/5">
        <h3 className="text-2xl font-bold mb-4">Want to get featured?</h3>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Create amazing projects, engage with the community, and maintain active repositories to increase your chances
          of being featured in these collections.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button>
            <Rocket className="w-4 h-4 mr-2" />
            Start Building
          </Button>
          <Button variant="outline">
            <Star className="w-4 h-4 mr-2" />
            Star Projects
          </Button>
          <Button variant="outline">
            <Heart className="w-4 h-4 mr-2" />
            Join Community
          </Button>
        </div>
      </Card>
    </div>
  )
}
