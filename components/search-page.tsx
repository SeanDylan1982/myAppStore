"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EnhancedAppCard } from "@/components/enhanced-app-card"
import { getGitHubRepos } from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import { Search, X, Clock, TrendingUp, Star, Code2, Tag, Calendar, Hash, Zap } from "lucide-react"

const searchFilters = [
  { id: "all", label: "All", icon: Search },
  { id: "repositories", label: "Repositories", icon: Code2 },
  { id: "topics", label: "Topics", icon: Tag },
  { id: "languages", label: "Languages", icon: Hash },
]

const sortOptions = [
  { id: "relevance", label: "Best Match", icon: Zap },
  { id: "stars", label: "Most Stars", icon: Star },
  { id: "updated", label: "Recently Updated", icon: Calendar },
  { id: "created", label: "Newest", icon: Calendar },
  { id: "name", label: "Name", icon: Code2 },
]

export function SearchPage() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortBy, setSortBy] = useState("relevance")
  const [recentSearches, setRecentSearches] = useState<string[]>([])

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

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem("recentSearches")
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  const handleSearch = (query: string) => {
    if (query.trim() && !recentSearches.includes(query.trim())) {
      const updated = [query.trim(), ...recentSearches.slice(0, 4)]
      setRecentSearches(updated)
      localStorage.setItem("recentSearches", JSON.stringify(updated))
    }
  }

  const clearRecentSearches = () => {
    setRecentSearches([])
    localStorage.removeItem("recentSearches")
  }

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return []

    const query = searchQuery.toLowerCase()
    let results: any[] = []

    if (activeFilter === "all" || activeFilter === "repositories") {
      const repoResults = repos
        .filter((repo) => {
          return (
            repo.name.toLowerCase().includes(query) ||
            repo.description?.toLowerCase().includes(query) ||
            repo.topics?.some((topic) => topic.toLowerCase().includes(query)) ||
            repo.language?.toLowerCase().includes(query)
          )
        })
        .map((repo) => ({ ...repo, type: "repository" }))

      results = [...results, ...repoResults]
    }

    if (activeFilter === "all" || activeFilter === "topics") {
      const allTopics = new Set(repos.flatMap((repo) => repo.topics || []))
      const topicResults = Array.from(allTopics)
        .filter((topic) => topic.toLowerCase().includes(query))
        .map((topic) => ({
          id: `topic-${topic}`,
          name: topic,
          type: "topic",
          count: repos.filter((repo) => repo.topics?.includes(topic)).length,
        }))

      results = [...results, ...topicResults]
    }

    if (activeFilter === "all" || activeFilter === "languages") {
      const allLanguages = new Set(repos.map((repo) => repo.language).filter(Boolean))
      const languageResults = Array.from(allLanguages)
        .filter((lang) => lang && lang.toLowerCase().includes(query))
        .map((language) => ({
          id: `lang-${language}`,
          name: language,
          type: "language",
          count: repos.filter((repo) => repo.language === language).length,
        }))

      results = [...results, ...languageResults]
    }

    // Sort results
    return results.sort((a, b) => {
      if (sortBy === "relevance") {
        // Simple relevance scoring
        const aScore = a.name.toLowerCase().indexOf(query) === 0 ? 2 : 1
        const bScore = b.name.toLowerCase().indexOf(query) === 0 ? 2 : 1
        return bScore - aScore
      }
      if (sortBy === "stars" && a.type === "repository" && b.type === "repository") {
        return b.stargazers_count - a.stargazers_count
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name)
      }
      return 0
    })
  }, [searchQuery, repos, activeFilter, sortBy])

  const popularTopics = useMemo(() => {
    const topicCounts = repos.reduce(
      (acc, repo) => {
        repo.topics?.forEach((topic) => {
          acc[topic] = (acc[topic] || 0) + 1
        })
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([topic, count]) => ({ topic, count }))
  }, [repos])

  const popularLanguages = useMemo(() => {
    const langCounts = repos.reduce(
      (acc, repo) => {
        if (repo.language) {
          acc[repo.language] = (acc[repo.language] || 0) + 1
        }
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(langCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([language, count]) => ({ language, count }))
  }, [repos])

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-12 bg-muted animate-pulse rounded" />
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
        <h1 className="text-4xl font-bold tracking-tight mb-2">Search</h1>
        <p className="text-lg text-muted-foreground">Find projects, topics, and technologies across the portfolio</p>
      </div>

      {/* Search Input */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search repositories, topics, languages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch(searchQuery)}
            className="pl-12 h-14 text-lg"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 transform -translate-y-1/2"
              onClick={() => setSearchQuery("")}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {searchQuery ? (
        <>
          {/* Search Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <Tabs value={activeFilter} onValueChange={setActiveFilter} className="flex-1">
              <TabsList className="grid w-full grid-cols-4">
                {searchFilters.map((filter) => (
                  <TabsTrigger key={filter.id} value={filter.id} className="flex items-center gap-2">
                    <filter.icon className="w-4 h-4" />
                    {filter.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue />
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
          </div>

          {/* Search Results */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl font-semibold">Search Results</h2>
              <Badge variant="secondary">{searchResults.length} results</Badge>
            </div>

            {searchResults.length > 0 ? (
              <div className="space-y-4">
                {searchResults.map((result, index) => (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    {result.type === "repository" ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        <EnhancedAppCard repo={result} />
                      </div>
                    ) : (
                      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {result.type === "topic" ? (
                              <Tag className="w-5 h-5 text-blue-500" />
                            ) : (
                              <Hash className="w-5 h-5 text-green-500" />
                            )}
                            <div>
                              <div className="font-medium">{result.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {result.count} {result.count === 1 ? "project" : "projects"}
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline">{result.type}</Badge>
                        </div>
                      </Card>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground">Try adjusting your search terms or browse popular topics below.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Searches
                </h2>
                <Button variant="ghost" size="sm" onClick={clearRecentSearches}>
                  Clear all
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((search) => (
                  <Badge
                    key={search}
                    variant="secondary"
                    className="cursor-pointer hover:bg-secondary/80"
                    onClick={() => setSearchQuery(search)}
                  >
                    {search}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Popular Topics */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Popular Topics
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {popularTopics.map(({ topic, count }) => (
                <Card
                  key={topic}
                  className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSearchQuery(topic)}
                >
                  <div className="text-center">
                    <div className="font-medium text-sm">{topic}</div>
                    <div className="text-xs text-muted-foreground">{count} projects</div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Popular Languages */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Code2 className="w-5 h-5" />
              Popular Languages
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {popularLanguages.map(({ language, count }) => (
                <Card
                  key={language}
                  className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSearchQuery(language)}
                >
                  <div className="text-center">
                    <div className="font-medium text-sm">{language}</div>
                    <div className="text-xs text-muted-foreground">{count} projects</div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Search Tips */}
          <Card className="p-6">
            <h3 className="font-semibold mb-3">Search Tips</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
              <div>
                <div className="font-medium text-foreground mb-1">Repository names</div>
                <div>Search by project name or description</div>
              </div>
              <div>
                <div className="font-medium text-foreground mb-1">Topics & tags</div>
                <div>Find projects by technology or category</div>
              </div>
              <div>
                <div className="font-medium text-foreground mb-1">Programming languages</div>
                <div>Filter by primary language used</div>
              </div>
              <div>
                <div className="font-medium text-foreground mb-1">Partial matches</div>
                <div>Search works with partial words and phrases</div>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
