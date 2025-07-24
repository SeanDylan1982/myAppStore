export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  forks_count: number
  watchers_count: number
  language: string | null
  topics: string[]
  created_at: string
  updated_at: string
  pushed_at: string
  size: number
  open_issues_count: number
  license: {
    name: string
    spdx_id: string
  } | null
  default_branch: string
  archived: boolean
  disabled: boolean
  private: boolean
  fork: boolean
  has_issues: boolean
  has_projects: boolean
  has_wiki: boolean
  has_pages: boolean
  has_downloads: boolean
  subscribers_count?: number
  network_count?: number
  clone_url: string
  ssh_url: string
  homepage?: string | null
  visibility: string
}

export interface GitHubUser {
  login: string
  id: number
  avatar_url: string
  name: string | null
  company: string | null
  blog: string | null
  location: string | null
  email: string | null
  bio: string | null
  twitter_username: string | null
  public_repos: number
  public_gists: number
  followers: number
  following: number
  created_at: string
  updated_at: string
  hireable: boolean | null
}

export interface GitHubLanguageStats {
  [language: string]: number
}

export interface GitHubCommitActivity {
  total: number
  week: number
  days: number[]
}

export interface RepoAnalytics {
  complexity_score: number
  activity_score: number
  popularity_score: number
  maintenance_score: number
  community_score: number
  overall_rank: "S" | "A" | "B" | "C" | "D"
  badges: string[]
  category: string
  tech_stack: string[]
  project_type: "web-app" | "library" | "tool" | "game" | "mobile" | "desktop" | "api" | "other"
}

const GITHUB_USERNAME = "seandylan1982"
const GITHUB_TOKEN =
  process.env.GITHUB_TOKEN ||
  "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"

const headers: HeadersInit = {
  Accept: "application/vnd.github.v3+json",
  "User-Agent": "Portfolio-App",
}

if (GITHUB_TOKEN) {
  headers["Authorization"] = `token ${GITHUB_TOKEN}`
}

export async function getGitHubUser(): Promise<GitHubUser | null> {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.log(`GitHub user API returned ${response.status}`)
      return getMockUser()
    }

    const text = await response.text()
    if (!text.trim()) {
      console.log("Empty response from GitHub user API")
      return getMockUser()
    }

    return JSON.parse(text)
  } catch (error) {
    console.error("Error fetching GitHub user:", error)
    return getMockUser()
  }
}

// Enhanced function to fetch ALL repositories with pagination
export async function getGitHubRepos(): Promise<GitHubRepo[]> {
  try {
    console.log("Fetching all repositories for", GITHUB_USERNAME)

    // First, get user info to know total repo count
    const user = await getGitHubUser()
    const totalRepos = user?.public_repos || 0
    console.log(`User has ${totalRepos} public repositories`)

    const allRepos: GitHubRepo[] = []
    let page = 1
    const perPage = 100 // GitHub's maximum per page

    // Calculate total pages needed
    const totalPages = Math.ceil(totalRepos / perPage)
    console.log(`Fetching ${totalPages} pages of repositories`)

    // Fetch all pages
    while (page <= totalPages) {
      console.log(`Fetching page ${page}/${totalPages}`)

      const response = await fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${perPage}&page=${page}`,
        {
          headers,
          next: { revalidate: 1800 }, // Cache for 30 minutes
        },
      )

      if (!response.ok) {
        console.log(`GitHub repos API returned ${response.status} for page ${page}`)
        if (page === 1) {
          // If first page fails, return demo projects
          return getDemoProjects()
        }
        // If later pages fail, break and use what we have
        break
      }

      const text = await response.text()
      if (!text.trim()) {
        console.log(`Empty response for page ${page}`)
        break
      }

      const pageRepos: GitHubRepo[] = JSON.parse(text)

      if (!Array.isArray(pageRepos) || pageRepos.length === 0) {
        console.log(`No more repositories found on page ${page}`)
        break
      }

      allRepos.push(...pageRepos)
      console.log(`Fetched ${pageRepos.length} repos from page ${page}, total: ${allRepos.length}`)

      // If we got fewer repos than requested, we've reached the end
      if (pageRepos.length < perPage) {
        break
      }

      page++
    }

    console.log(`Successfully fetched ${allRepos.length} total repositories`)

    // If we have no repos, return demo projects
    if (allRepos.length === 0) {
      console.log("No repositories found, showing demo projects")
      return getDemoProjects()
    }

    // Filter out forks unless they have significant activity
    const filteredRepos = allRepos.filter((repo) => !repo.fork || repo.stargazers_count > 0 || repo.forks_count > 0)

    console.log(`After filtering forks: ${filteredRepos.length} repositories`)

    // Sort by various criteria to show most interesting repos first
    const sortedRepos = filteredRepos.sort((a, b) => {
      // Prioritize repos with stars
      if (a.stargazers_count !== b.stargazers_count) {
        return b.stargazers_count - a.stargazers_count
      }
      // Then by forks
      if (a.forks_count !== b.forks_count) {
        return b.forks_count - a.forks_count
      }
      // Then by recent activity
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })

    // Enhance the first 50 repos with detailed data to avoid rate limits
    const enhancedRepos = await Promise.all(
      sortedRepos.slice(0, 50).map(async (repo, index) => {
        try {
          // Add a small delay to avoid rate limiting
          if (index > 0 && index % 10 === 0) {
            await new Promise((resolve) => setTimeout(resolve, 1000))
          }

          const [languages, contributors, releases] = await Promise.all([
            getRepoLanguages(repo.name),
            getRepoContributors(repo.name),
            getRepoReleases(repo.name),
          ])

          return {
            ...repo,
            languages,
            contributors_count: contributors.length || 1,
            releases_count: releases.length,
            analytics: calculateRepoAnalytics(repo, languages, contributors, releases),
          }
        } catch (error) {
          console.error(`Error enhancing repo ${repo.name}:`, error)
          // Return repo with basic analytics if enhancement fails
          return {
            ...repo,
            languages: {},
            contributors_count: 1,
            releases_count: 0,
            analytics: calculateRepoAnalytics(repo, {}, [], []),
          }
        }
      }),
    )

    // Add basic analytics to remaining repos
    const remainingRepos = sortedRepos.slice(50).map((repo) => ({
      ...repo,
      languages: {},
      contributors_count: 1,
      releases_count: 0,
      analytics: calculateRepoAnalytics(repo, {}, [], []),
    }))

    const finalRepos = [...enhancedRepos, ...remainingRepos]
    console.log(`Final repository count: ${finalRepos.length}`)

    return finalRepos
  } catch (error) {
    console.error("Error fetching GitHub repos:", error)
    return getDemoProjects()
  }
}

export async function getRepoLanguages(repoName: string): Promise<GitHubLanguageStats> {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}/languages`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.log(`Languages API returned ${response.status} for ${repoName}`)
      return {}
    }

    const text = await response.text()
    if (!text.trim()) {
      console.log(`Empty response for languages in ${repoName}`)
      return {}
    }

    return JSON.parse(text)
  } catch (error) {
    console.error(`Error fetching repo languages for ${repoName}:`, error)
    return {}
  }
}

export async function getRepoContributors(repoName: string): Promise<any[]> {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}/contributors`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.log(`Contributors API returned ${response.status} for ${repoName}`)
      return []
    }

    const text = await response.text()
    if (!text.trim()) {
      console.log(`Empty response for contributors in ${repoName}`)
      return []
    }

    const data = JSON.parse(text)
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error(`Error fetching repo contributors for ${repoName}:`, error)
    return []
  }
}

export async function getRepoReleases(repoName: string): Promise<any[]> {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}/releases`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.log(`Releases API returned ${response.status} for ${repoName}`)
      return []
    }

    const text = await response.text()
    if (!text.trim()) {
      console.log(`Empty response for releases in ${repoName}`)
      return []
    }

    const data = JSON.parse(text)
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error(`Error fetching repo releases for ${repoName}:`, error)
    return []
  }
}

export async function getCommitActivity(repoName: string): Promise<GitHubCommitActivity[]> {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}/stats/commit_activity`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) return []
    return await response.json()
  } catch (error) {
    console.error("Error fetching commit activity:", error)
    return []
  }
}

export async function getUserLanguageStats(): Promise<GitHubLanguageStats> {
  try {
    const repos = await getGitHubRepos()
    const languageStats: GitHubLanguageStats = {}

    for (const repo of repos) {
      if (repo.languages) {
        Object.entries(repo.languages).forEach(([lang, bytes]) => {
          languageStats[lang] = (languageStats[lang] || 0) + bytes
        })
      }
    }

    return languageStats
  } catch (error) {
    console.error("Error calculating language stats:", error)
    return {}
  }
}

function calculateRepoAnalytics(
  repo: GitHubRepo,
  languages: GitHubLanguageStats,
  contributors: any[],
  releases: any[],
): RepoAnalytics {
  const languageCount = Object.keys(languages).length
  const totalBytes = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0)
  const daysSinceCreation = Math.floor((Date.now() - new Date(repo.created_at).getTime()) / (1000 * 60 * 60 * 24))
  const daysSinceUpdate = Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24))

  // Calculate scores (0-100)
  const complexity_score = Math.min(100, (repo.size / 1000) * 10 + languageCount * 5 + totalBytes / 10000)
  const activity_score = Math.max(0, 100 - daysSinceUpdate * 2)
  const popularity_score = Math.min(100, repo.stargazers_count * 10 + repo.forks_count * 15 + repo.watchers_count * 5)
  const maintenance_score = releases.length * 20 + (repo.has_wiki ? 10 : 0) + (repo.has_issues ? 10 : 0)
  const community_score = contributors.length * 15 + (repo.open_issues_count > 0 ? 10 : 0)

  const overall_score = (complexity_score + activity_score + popularity_score + maintenance_score + community_score) / 5

  // Determine rank
  let overall_rank: "S" | "A" | "B" | "C" | "D"
  if (overall_score >= 80) overall_rank = "S"
  else if (overall_score >= 60) overall_rank = "A"
  else if (overall_score >= 40) overall_rank = "B"
  else if (overall_score >= 20) overall_rank = "C"
  else overall_rank = "D"

  // Generate badges
  const badges: string[] = []
  if (repo.stargazers_count >= 100) badges.push("⭐ Popular")
  if (repo.stargazers_count >= 1000) badges.push("🌟 Viral")
  if (repo.forks_count >= 50) badges.push("🍴 Forked")
  if (contributors.length >= 5) badges.push("👥 Collaborative")
  if (releases.length >= 5) badges.push("🚀 Well Maintained")
  if (repo.has_pages) badges.push("📄 Has Demo")
  if (repo.topics && repo.topics.length >= 5) badges.push("🏷️ Well Tagged")
  if (daysSinceUpdate <= 7) badges.push("🔥 Recently Active")
  if (daysSinceCreation <= 30) badges.push("✨ Fresh")
  if (repo.size >= 10000) badges.push("📦 Large Project")
  if (languageCount >= 3) badges.push("🌈 Multi-Language")
  if (repo.license) badges.push("⚖️ Licensed")

  // Determine category and project type
  const topics = repo.topics || []
  let category = "General"
  let project_type: RepoAnalytics["project_type"] = "other"

  if (topics.some((t) => ["react", "vue", "angular", "web", "frontend"].includes(t.toLowerCase()))) {
    category = "Frontend"
    project_type = "web-app"
  } else if (topics.some((t) => ["api", "backend", "server", "nodejs"].includes(t.toLowerCase()))) {
    category = "Backend"
    project_type = "api"
  } else if (topics.some((t) => ["library", "package", "npm", "gem"].includes(t.toLowerCase()))) {
    category = "Library"
    project_type = "library"
  } else if (topics.some((t) => ["cli", "tool", "utility"].includes(t.toLowerCase()))) {
    category = "Tools"
    project_type = "tool"
  } else if (topics.some((t) => ["game", "gaming"].includes(t.toLowerCase()))) {
    category = "Games"
    project_type = "game"
  } else if (topics.some((t) => ["mobile", "ios", "android", "react-native"].includes(t.toLowerCase()))) {
    category = "Mobile"
    project_type = "mobile"
  }

  // Extract tech stack
  const tech_stack = [
    repo.language,
    ...Object.keys(languages),
    ...topics.filter((t) =>
      ["react", "vue", "angular", "nodejs", "python", "java", "typescript"].includes(t.toLowerCase()),
    ),
  ]
    .filter(Boolean)
    .filter((item, index, arr) => arr.indexOf(item) === index)

  return {
    complexity_score: Math.round(complexity_score),
    activity_score: Math.round(activity_score),
    popularity_score: Math.round(popularity_score),
    maintenance_score: Math.round(maintenance_score),
    community_score: Math.round(community_score),
    overall_rank,
    badges,
    category,
    tech_stack,
    project_type,
  }
}

function getMockUser(): GitHubUser {
  return {
    login: GITHUB_USERNAME,
    id: 123456789,
    avatar_url: "/placeholder.svg?height=120&width=120",
    name: "Sea",
    company: null,
    blog: null,
    location: "San Francisco, CA",
    email: null,
    bio: "Aspiring developer passionate about creating innovative solutions",
    twitter_username: null,
    public_repos: 220, // Updated to reflect your actual repo count
    public_gists: 0,
    followers: 6,
    following: 0,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: new Date().toISOString(),
    hireable: true,
  }
}

function getDemoProjects(): GitHubRepo[] {
  return [
    {
      id: 1,
      name: "portfolio-showcase",
      full_name: `${GITHUB_USERNAME}/portfolio-showcase`,
      description: "🚀 Coming Soon: My first showcase project - A modern web application with cutting-edge features",
      html_url: `https://github.com/${GITHUB_USERNAME}/portfolio-showcase`,
      stargazers_count: 0,
      forks_count: 0,
      watchers_count: 0,
      language: "TypeScript",
      topics: ["portfolio", "showcase", "react", "nextjs", "tailwindcss", "coming-soon"],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      pushed_at: new Date().toISOString(),
      size: 0,
      open_issues_count: 0,
      license: null,
      default_branch: "main",
      archived: false,
      disabled: false,
      private: false,
      fork: false,
      has_issues: true,
      has_projects: true,
      has_wiki: false,
      has_pages: false,
      has_downloads: true,
      clone_url: `https://github.com/${GITHUB_USERNAME}/portfolio-showcase.git`,
      ssh_url: `git@github.com:${GITHUB_USERNAME}/portfolio-showcase.git`,
      homepage: null,
      visibility: "public",
      languages: { TypeScript: 8500, CSS: 1200, HTML: 800 },
      contributors_count: 1,
      releases_count: 0,
      analytics: {
        complexity_score: 25,
        activity_score: 100,
        popularity_score: 0,
        maintenance_score: 30,
        community_score: 15,
        overall_rank: "C",
        badges: ["✨ Fresh", "🔥 Recently Active", "🏷️ Well Tagged"],
        category: "Frontend",
        tech_stack: ["TypeScript", "React", "Next.js", "Tailwind CSS"],
        project_type: "web-app",
      },
    },
    {
      id: 2,
      name: "web-development-journey",
      full_name: `${GITHUB_USERNAME}/web-development-journey`,
      description: "📚 My comprehensive learning journey in web development - Projects, experiments, and discoveries",
      html_url: `https://github.com/${GITHUB_USERNAME}/web-development-journey`,
      stargazers_count: 0,
      forks_count: 0,
      watchers_count: 0,
      language: "JavaScript",
      topics: ["learning", "web-development", "projects", "javascript", "html", "css", "beginner-friendly"],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      pushed_at: new Date().toISOString(),
      size: 0,
      open_issues_count: 0,
      license: { name: "MIT License", spdx_id: "MIT" },
      default_branch: "main",
      archived: false,
      disabled: false,
      private: false,
      fork: false,
      has_issues: true,
      has_projects: false,
      has_wiki: true,
      has_pages: false,
      has_downloads: true,
      clone_url: `https://github.com/${GITHUB_USERNAME}/web-development-journey.git`,
      ssh_url: `git@github.com:${GITHUB_USERNAME}/web-development-journey.git`,
      homepage: null,
      visibility: "public",
      languages: { JavaScript: 6200, HTML: 3400, CSS: 2100 },
      contributors_count: 1,
      releases_count: 0,
      analytics: {
        complexity_score: 20,
        activity_score: 100,
        popularity_score: 0,
        maintenance_score: 40,
        community_score: 15,
        overall_rank: "C",
        badges: ["✨ Fresh", "🔥 Recently Active", "🏷️ Well Tagged", "⚖️ Licensed", "🌈 Multi-Language"],
        category: "Learning",
        tech_stack: ["JavaScript", "HTML", "CSS"],
        project_type: "other",
      },
    },
  ]
}

export async function getGitHubRepo(repoName: string): Promise<GitHubRepo | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`)
    }

    const repo = await response.json()

    // Enhance with additional data
    const [languages, contributors, releases] = await Promise.all([
      getRepoLanguages(repoName),
      getRepoContributors(repoName),
      getRepoReleases(repoName),
    ])

    return {
      ...repo,
      languages,
      contributors_count: contributors.length || 1,
      releases_count: releases.length,
      analytics: calculateRepoAnalytics(repo, languages, contributors, releases),
    }
  } catch (error) {
    console.error("Error fetching GitHub repo:", error)
    return null
  }
}

export async function getGitHubReadme(repoName: string): Promise<string> {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}/readme`, {
      headers: {
        ...headers,
        Accept: "application/vnd.github.v3.html",
      },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`)
    }

    return await response.text()
  } catch (error) {
    console.error("Error fetching README:", error)
    return ""
  }
}
