"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EnhancedAppCard } from "@/components/enhanced-app-card"
import { getGitHubRepos } from "@/lib/github-api"
import type { GitHubRepo } from "@/lib/types"
import {
  Bookmark,
  Star,
  Search,
  Trash2,
  Download,
  Share2,
  FolderPlus,
  Tag,
  Calendar,
  Grid3X3,
  List,
  BookmarkPlus,
} from "lucide-react"

interface BookmarkFolder {
  id: string
  name: string
  description: string
  color: string
  count: number
  createdAt: string
}

interface BookmarkedRepo extends GitHubRepo {
  bookmarkedAt: string
  folderId?: string
  notes?: string
  tags: string[]
}

export function BookmarksPage() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [bookmarkedRepos, setBookmarkedRepos] = useState<BookmarkedRepo[]>([])
  const [folders, setFolders] = useState<BookmarkFolder[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedFolder, setSelectedFolder] = useState<string>("all")
  const [sortBy, setSortBy] = useState("bookmarked")
  const [viewMode, setViewMode] = useState("grid")

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getGitHubRepos()
        setRepos(Array.isArray(data) ? data : [])

        // Load bookmarks from localStorage
        const savedBookmarks = localStorage.getItem("bookmarkedRepos")
        const savedFolders = localStorage.getItem("bookmarkFolders")

        if (savedBookmarks) {
          setBookmarkedRepos(JSON.parse(savedBookmarks))
        } else {
          // Create some demo bookmarks
          const demoBookmarks = data.slice(0, 2).map((repo, index) => ({
            ...repo,
            bookmarkedAt: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString(),
            tags: index === 0 ? ["favorite", "learning"] : ["inspiration"],
            notes: index === 0 ? "Great example of modern web development" : undefined,
          }))
          setBookmarkedRepos(demoBookmarks)
          localStorage.setItem("bookmarkedRepos", JSON.stringify(demoBookmarks))
        }

        if (savedFolders) {
          setFolders(JSON.parse(savedFolders))
        } else {
          // Create demo folders
          const demoFolders: BookmarkFolder[] = [
            {
              id: "favorites",
              name: "Favorites",
              description: "My most loved projects",
              color: "from-red-500 to-pink-500",
              count: 1,
              createdAt: new Date().toISOString(),
            },
            {
              id: "learning",
              name: "Learning Resources",
              description: "Projects to study and learn from",
              color: "from-blue-500 to-cyan-500",
              count: 1,
              createdAt: new Date().toISOString(),
            },
            {
              id: "inspiration",
              name: "Inspiration",
              description: "Creative and inspiring projects",
              color: "from-purple-500 to-indigo-500",
              count: 0,
              createdAt: new Date().toISOString(),
            },
          ]
          setFolders(demoFolders)
          localStorage.setItem("bookmarkFolders", JSON.stringify(demoFolders))
        }
      } catch (error) {
        console.error("Failed to fetch data:", error)
        setRepos([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredBookmarks = bookmarkedRepos
    .filter((repo) => {
      const matchesSearch =
        repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesFolder = selectedFolder === "all" || repo.folderId === selectedFolder

      return matchesSearch && matchesFolder
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "bookmarked":
          return new Date(b.bookmarkedAt).getTime() - new Date(a.bookmarkedAt).getTime()
        case "name":
          return a.name.localeCompare(b.name)
        case "stars":
          return b.stargazers_count - a.stargazers_count
        case "updated":
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        default:
          return 0
      }
    })

  const removeBookmark = (repoId: number) => {
    const updated = bookmarkedRepos.filter((repo) => repo.id !== repoId)
    setBookmarkedRepos(updated)
    localStorage.setItem("bookmarkedRepos", JSON.stringify(updated))
  }

  const exportBookmarks = () => {
    const data = {
      bookmarks: bookmarkedRepos,
      folders: folders,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "bookmarks.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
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
        <h1 className="text-4xl font-bold tracking-tight mb-2">Bookmarks</h1>
        <p className="text-lg text-muted-foreground">Save and organize your favorite projects for quick access</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <Bookmark className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{bookmarkedRepos.length}</div>
            <div className="text-sm text-muted-foreground">Bookmarks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Tag className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{folders.length}</div>
            <div className="text-sm text-muted-foreground">Folders</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">
              {bookmarkedRepos.reduce((sum, repo) => sum + repo.stargazers_count, 0)}
            </div>
            <div className="text-sm text-muted-foreground">Total Stars</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">
              {bookmarkedRepos.length > 0
                ? Math.ceil(
                    (Date.now() - new Date(bookmarkedRepos[bookmarkedRepos.length - 1].bookmarkedAt).getTime()) /
                      (1000 * 60 * 60 * 24),
                  )
                : 0}
            </div>
            <div className="text-sm text-muted-foreground">Days Active</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="bookmarks" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="bookmarks">All Bookmarks</TabsTrigger>
          <TabsTrigger value="folders">Folders</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
        </TabsList>

        <TabsContent value="bookmarks" className="space-y-6">
          {/* Controls */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search bookmarks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All folders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All folders</SelectItem>
                  {folders.map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bookmarked">Recently Bookmarked</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="stars">Most Stars</SelectItem>
                  <SelectItem value="updated">Recently Updated</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-none first:rounded-l-lg"
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-none last:rounded-r-lg"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
              <Button variant="outline" onClick={exportBookmarks}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Bookmarks Grid */}
          {filteredBookmarks.length > 0 ? (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-4"
              }
            >
              {filteredBookmarks.map((repo, index) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative group"
                >
                  <EnhancedAppCard repo={repo} />
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeBookmark(repo.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  {repo.notes && (
                    <div className="absolute bottom-2 left-2 right-2 bg-background/90 backdrop-blur-sm rounded p-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      {repo.notes}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Bookmark className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No bookmarks found</h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery ? "Try adjusting your search terms" : "Start bookmarking projects to see them here"}
              </p>
              <Button>
                <BookmarkPlus className="w-4 h-4 mr-2" />
                Browse Projects
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="folders" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Bookmark Folders</h2>
            <Button>
              <FolderPlus className="w-4 h-4 mr-2" />
              New Folder
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {folders.map((folder, index) => (
              <motion.div
                key={folder.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="cursor-pointer hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-lg bg-gradient-to-r ${folder.color} flex items-center justify-center`}
                      >
                        <Tag className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="secondary">{folder.count} items</Badge>
                    </div>
                    <CardTitle className="text-xl">{folder.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm">{folder.description}</p>
                    <div className="flex justify-between items-center mt-4 text-xs text-muted-foreground">
                      <span>Created {new Date(folder.createdAt).toLocaleDateString()}</span>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Share2 className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tags" className="space-y-6">
          <h2 className="text-2xl font-bold">Popular Tags</h2>

          <div className="flex flex-wrap gap-2">
            {Array.from(new Set(bookmarkedRepos.flatMap((repo) => repo.tags))).map((tag) => {
              const count = bookmarkedRepos.filter((repo) => repo.tags.includes(tag)).length
              return (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="cursor-pointer hover:bg-secondary/80 text-sm px-3 py-1"
                  onClick={() => setSearchQuery(tag)}
                >
                  {tag} ({count})
                </Badge>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
