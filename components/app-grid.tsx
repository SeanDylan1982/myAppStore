"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { EnhancedAppCard } from "@/components/enhanced-app-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getGitHubRepos } from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import { EmptyState } from "@/components/empty-state"
import { TrendingUp, Star, GitFork, Calendar, Code2, Filter, SortAsc, Grid3X3, List, BarChart3 } from "lucide-react"

const categories = [
  { id: "all", label: "All Projects", count: 0, icon: Grid3X3 },
  { id: "frontend", label: "Frontend", count: 0, icon: Code2 },
  { id: "backend", label: "Backend", count: 0, icon: Code2 },
  { id: "fullstack", label: "Full Stack", count: 0, icon: Code2 },
  { id: "mobile", label: "Mobile", count: 0, icon: Code2 },
  { id: "tools", label: "Tools & CLI", count: 0, icon: Code2 },
  { id: "library", label: "Libraries", count: 0, icon: Code2 },
  { id: "game", label: "Games", count: 0, icon: Code2 },
  { id: "ai", label: "AI/ML", icon: Code2 },
  { id: "blockchain", label: "Blockchain", icon: Code2 },
]

const sortOptions = [
  { id: "stars", label: "Most Stars", icon: Star },
  { id: "forks", label: "Most Forks", icon: GitFork },
  { id: "updated", label: "Recently Updated", icon: Calendar },
  { id: "created", label: "Newest", icon: Calendar },
  { id: "name", label: "Name A-Z", icon: SortAsc },
  { id: "size", label: "Largest", icon: BarChart3 },
  { id: "popularity", label: "Popularity Score", icon: TrendingUp },
]

const viewModes = [
  { id: "grid", label: "Grid", icon: Grid3X3 },
  { id: "list", label: "List", icon: List },
]

export function AppGrid() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("stars")
  const [viewMode, setViewMode] = useState("grid")
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    async function fetchRepos() {
      try {
        setLoading(true)
        const data = await getGitHubRepos()

        if (!Array.isArray(data)) {
          console.error("Invalid data format received from GitHub API")
          setRepos([])
          setIsDemo(true)
          return
        }

        setRepos(data)
        // Check if these are demo projects (they'll have size: 0 and recent dates)
        setIsDemo(data.length === 0 || data.every((repo) => repo.size === 0))
      } catch (error) {
        console.error("Failed to fetch repositories:", error)
        setRepos([])
        setIsDemo(true)
      } finally {
        setLoading(false)
      }
    }

    fetchRepos()
  }, [])

  const filteredAndSortedRepos = repos
    .filter((repo) => {
      if (selectedCategory === "all") return true

      const analytics = (repo as any).analytics
      if (!analytics) return false

      return (
        analytics.category.toLowerCase() === selectedCategory ||
        repo.topics?.some((topic) => {
          const topicLower = topic.toLowerCase()
          switch (selectedCategory) {
            case "frontend":
              return ["react", "vue", "angular", "frontend", "ui", "css", "html"].includes(topicLower)
            case "backend":
              return ["api", "backend", "server", "nodejs", "express", "database"].includes(topicLower)
            case "fullstack":
              return ["fullstack", "full-stack", "web-app", "webapp"].includes(topicLower)
            case "mobile":
              return ["mobile", "ios", "android", "react-native", "flutter"].includes(topicLower)
            case "tools":
              return ["cli", "tool", "utility", "automation", "devtools"].includes(topicLower)
            case "library":
              return ["library", "package", "npm", "gem", "framework"].includes(topicLower)
            case "game":
              return ["game", "gaming", "unity", "gamedev"].includes(topicLower)
            case "ai":
              return ["ai", "ml", "machine-learning", "neural-network", "tensorflow"].includes(topicLower)
            case "blockchain":
              return ["blockchain", "crypto", "web3", "ethereum", "bitcoin"].includes(topicLower)
            default:
              return false
          }
        })
      )
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "stars":
          return b.stargazers_count - a.stargazers_count
        case "forks":
          return b.forks_count - a.forks_count
        case "updated":
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        case "created":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        case "name":
          return a.name.localeCompare(b.name)
        case "size":
          return b.size - a.size
        case "popularity":
          const aScore = (a as any).analytics?.popularity_score || 0
          const bScore = (b as any).analytics?.popularity_score || 0
          return bScore - aScore
        default:
          return 0
      }
    })

  // Update category counts
  const updatedCategories = categories.map((category) => ({
    ...category,
    count:
      category.id === "all"
        ? repos.length
        : repos.filter((repo) => {
            const analytics = (repo as any).analytics
            return (
              analytics?.category.toLowerCase() === category.id ||
              repo.topics?.some((topic) => {
                const topicLower = topic.toLowerCase()
                switch (category.id) {
                  case "frontend":
                    return ["react", "vue", "angular", "frontend", "ui", "css", "html"].includes(topicLower)
                  case "backend":
                    return ["api", "backend", "server", "nodejs", "express", "database"].includes(topicLower)
                  case "fullstack":
                    return ["fullstack", "full-stack", "web-app", "webapp"].includes(topicLower)
                  case "mobile":
                    return ["mobile", "ios", "android", "react-native", "flutter"].includes(topicLower)
                  case "tools":
                    return ["cli", "tool", "utility", "automation", "devtools"].includes(topicLower)
                  case "library":
                    return ["library", "package", "npm", "gem", "framework"].includes(topicLower)
                  case "game":
                    return ["game", "gaming", "unity", "gamedev"].includes(topicLower)
                  case "ai":
                    return ["ai", "ml", "machine-learning", "neural-network", "tensorflow"].includes(topicLower)
                  case "blockchain":
                    return ["blockchain", "crypto", "web3", "ethereum", "bitcoin"].includes(topicLower)
                  default:
                    return false
                }
              })
            )
          }).length,
  }))

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-muted animate-pulse rounded" />
            <div className="h-4 w-64 bg-muted animate-pulse rounded" />
          </div>
          <div className="h-6 w-16 bg-muted animate-pulse rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-96 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <section className="space-y-8">
      {/* Show empty state for new developers */}
      {isDemo && <EmptyState />}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            {isDemo ? "Demo Projects" : "My Applications"}
            <Badge variant="secondary" className="text-sm">
              {filteredAndSortedRepos.length} {isDemo ? "demo " : ""}apps
            </Badge>
          </h2>
          <p className="text-muted-foreground mt-2">
            {isDemo
              ? "Inspiration for your future projects and portfolio showcase"
              : "Discover my latest projects and open-source contributions"}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  <div className="flex items-center gap-2">
                    <option.icon className="w-4 h-4" />
                    {option.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex border rounded-lg">
            {viewModes.map((mode) => (
              <Button
                key={mode.id}
                variant={viewMode === mode.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode(mode.id)}
                className="rounded-none first:rounded-l-lg last:rounded-r-lg"
              >
                <mode.icon className="w-4 h-4" />
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <TabsList className="grid w-full grid-cols-5 lg:grid-cols-10 h-auto p-1">
          {updatedCategories.slice(0, 10).map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className="text-xs flex flex-col gap-1 h-12 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <category.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{category.label}</span>
              <Badge variant="secondary" className="text-[10px] px-1 py-0">
                {category.count}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Repository Grid/List */}
      <motion.div
        className={
          viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"
        }
        layout
      >
        {filteredAndSortedRepos.map((repo, index) => (
          <motion.div
            key={repo.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            layout
          >
            <EnhancedAppCard repo={repo} rank={index + 1} />
          </motion.div>
        ))}
      </motion.div>

      {filteredAndSortedRepos.length === 0 && !loading && (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No projects found</h3>
          <p className="text-muted-foreground">Try adjusting your filters or explore a different category.</p>
          <Button
            variant="outline"
            onClick={() => {
              setSelectedCategory("all")
              setSortBy("stars")
            }}
            className="mt-4"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </section>
  )
}
