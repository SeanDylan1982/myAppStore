"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EnhancedAppCard } from "@/components/enhanced-app-card"
import { getGitHubRepos } from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import {
  Code2,
  Smartphone,
  Globe,
  Gamepad2,
  Wrench,
  Palette,
  Database,
  Brain,
  Shield,
  Search,
  Filter,
} from "lucide-react"

const categoryData = [
  {
    id: "frontend",
    name: "Frontend Development",
    description: "User interfaces, web applications, and client-side development",
    icon: Globe,
    color: "from-blue-500 to-cyan-500",
    keywords: ["react", "vue", "angular", "frontend", "ui", "css", "html", "javascript", "typescript"],
  },
  {
    id: "backend",
    name: "Backend Development",
    description: "Server-side applications, APIs, and database management",
    icon: Database,
    color: "from-green-500 to-emerald-500",
    keywords: ["api", "backend", "server", "nodejs", "express", "database", "mongodb", "postgresql"],
  },
  {
    id: "mobile",
    name: "Mobile Development",
    description: "iOS, Android, and cross-platform mobile applications",
    icon: Smartphone,
    color: "from-purple-500 to-pink-500",
    keywords: ["mobile", "ios", "android", "react-native", "flutter", "swift", "kotlin"],
  },
  {
    id: "fullstack",
    name: "Full Stack",
    description: "Complete web applications with frontend and backend",
    icon: Code2,
    color: "from-orange-500 to-red-500",
    keywords: ["fullstack", "full-stack", "web-app", "webapp", "nextjs", "nuxt"],
  },
  {
    id: "tools",
    name: "Developer Tools",
    description: "CLI tools, utilities, and development productivity apps",
    icon: Wrench,
    color: "from-gray-500 to-slate-500",
    keywords: ["cli", "tool", "utility", "automation", "devtools", "build", "webpack"],
  },
  {
    id: "games",
    name: "Games & Entertainment",
    description: "Games, interactive media, and entertainment applications",
    icon: Gamepad2,
    color: "from-indigo-500 to-purple-500",
    keywords: ["game", "gaming", "unity", "gamedev", "entertainment", "interactive"],
  },
  {
    id: "ai",
    name: "AI & Machine Learning",
    description: "Artificial intelligence, machine learning, and data science",
    icon: Brain,
    color: "from-teal-500 to-green-500",
    keywords: ["ai", "ml", "machine-learning", "neural-network", "tensorflow", "pytorch", "data-science"],
  },
  {
    id: "design",
    name: "Design & Creative",
    description: "Design systems, creative coding, and visual projects",
    icon: Palette,
    color: "from-pink-500 to-rose-500",
    keywords: ["design", "creative", "ui-ux", "figma", "sketch", "creative-coding", "art"],
  },
  {
    id: "security",
    name: "Security & Privacy",
    description: "Cybersecurity tools, encryption, and privacy applications",
    icon: Shield,
    color: "from-red-500 to-orange-500",
    keywords: ["security", "privacy", "encryption", "cybersecurity", "auth", "authentication"],
  },
]

export function CategoriesPage() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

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

  const categorizeRepos = (repos: GitHubRepo[]) => {
    return categoryData.map((category) => {
      const categoryRepos = repos.filter((repo) => {
        const topics = repo.topics || []
        const description = repo.description?.toLowerCase() || ""
        const name = repo.name.toLowerCase()

        return category.keywords.some(
          (keyword) =>
            topics.some((topic) => topic.toLowerCase().includes(keyword)) ||
            description.includes(keyword) ||
            name.includes(keyword),
        )
      })

      return {
        ...category,
        repos: categoryRepos,
        count: categoryRepos.length,
      }
    })
  }

  const categorizedData = categorizeRepos(repos)
  const filteredCategories = categorizedData.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const selectedCategoryData = selectedCategory ? categorizedData.find((cat) => cat.id === selectedCategory) : null

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {!selectedCategory ? (
        <>
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight mb-2">Categories</h1>
            <p className="text-lg text-muted-foreground">
              Explore projects organized by technology and domain expertise
            </p>
          </div>

          {/* Search */}
          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className="h-full cursor-pointer hover:shadow-lg transition-all duration-300 group"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-lg bg-gradient-to-r ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
                      >
                        <category.icon className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="text-sm">
                        {category.count} projects
                      </Badge>
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {category.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-relaxed">{category.description}</p>
                    <div className="flex flex-wrap gap-1 mt-4">
                      {category.keywords.slice(0, 4).map((keyword) => (
                        <Badge key={keyword} variant="outline" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                      {category.keywords.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{category.keywords.length - 4}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-blue-500">{repos.length}</div>
                <div className="text-sm text-muted-foreground">Total Projects</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-green-500">
                  {categorizedData.filter((cat) => cat.count > 0).length}
                </div>
                <div className="text-sm text-muted-foreground">Active Categories</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-purple-500">
                  {repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Total Stars</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-orange-500">
                  {new Set(repos.flatMap((repo) => repo.topics || [])).size}
                </div>
                <div className="text-sm text-muted-foreground">Unique Technologies</div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <>
          {/* Category Detail View */}
          <div className="mb-8">
            <Button variant="ghost" onClick={() => setSelectedCategory(null)} className="mb-4">
              ← Back to Categories
            </Button>
            <div className="flex items-center gap-4 mb-4">
              <div
                className={`w-16 h-16 rounded-xl bg-gradient-to-r ${selectedCategoryData?.color} flex items-center justify-center`}
              >
                {selectedCategoryData?.icon && <selectedCategoryData.icon className="w-8 h-8 text-white" />}
              </div>
              <div>
                <h1 className="text-4xl font-bold tracking-tight">{selectedCategoryData?.name}</h1>
                <p className="text-lg text-muted-foreground">{selectedCategoryData?.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{selectedCategoryData?.count} projects</Badge>
              <Badge variant="outline">
                {selectedCategoryData?.repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)} stars
              </Badge>
            </div>
          </div>

          {/* Projects Grid */}
          {selectedCategoryData?.repos.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {selectedCategoryData.repos.map((repo, index) => (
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
              <Filter className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No projects in this category yet</h3>
              <p className="text-muted-foreground">
                Projects will appear here as you create repositories with relevant topics and technologies.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
