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

export async function getGitHubRepos(): Promise<GitHubRepo[]> {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`, {
      headers,
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.log(`GitHub repos API returned ${response.status}`)
      return getDemoProjects()
    }

    const text = await response.text()
    if (!text.trim()) {
      console.log("Empty response from GitHub repos API")
      return getDemoProjects()
    }

    const repos: GitHubRepo[] = JSON.parse(text)

    if (!Array.isArray(repos) || repos.length === 0) {
      console.log("No public repositories found, showing demo projects")
      return getDemoProjects()
    }

    // For demo purposes, if we have real repos but they're minimal, enhance them with demo data
    if (repos.every((repo) => repo.stargazers_count === 0 && repo.forks_count === 0)) {
      console.log("Found repositories but they appear to be new/empty, using demo data")
      return getDemoProjects()
    }

    // Only enhance repos with additional data if we have substantial repos
    const enhancedRepos = await Promise.all(
      repos.slice(0, 10).map(async (repo) => {
        // Limit to first 10 to avoid rate limits
        try {
          const [languages, contributors, releases] = await Promise.all([
            getRepoLanguages(repo.name),
            getRepoContributors(repo.name),
            getRepoReleases(repo.name),
          ])

          return {
            ...repo,
            languages,
            contributors_count: contributors.length,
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

    return enhancedRepos.filter((repo) => !repo.fork || repo.stargazers_count > 0)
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
    public_repos: 0,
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
    {
      id: 3,
      name: "creative-coding-experiments",
      full_name: `${GITHUB_USERNAME}/creative-coding-experiments`,
      description:
        "🎨 Exploring the intersection of art and code through creative programming experiments and visual projects",
      html_url: `https://github.com/${GITHUB_USERNAME}/creative-coding-experiments`,
      stargazers_count: 0,
      forks_count: 0,
      watchers_count: 0,
      language: "HTML",
      topics: ["creative-coding", "art", "experiments", "p5js", "canvas", "animation", "generative-art"],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      pushed_at: new Date().toISOString(),
      size: 0,
      open_issues_count: 0,
      license: { name: "Creative Commons Zero v1.0 Universal", spdx_id: "CC0-1.0" },
      default_branch: "main",
      archived: false,
      disabled: false,
      private: false,
      fork: false,
      has_issues: true,
      has_projects: false,
      has_wiki: false,
      has_pages: true,
      has_downloads: true,
      clone_url: `https://github.com/${GITHUB_USERNAME}/creative-coding-experiments.git`,
      ssh_url: `git@github.com:${GITHUB_USERNAME}/creative-coding-experiments.git`,
      homepage: `https://${GITHUB_USERNAME}.github.io/creative-coding-experiments`,
      visibility: "public",
      languages: { HTML: 4500, JavaScript: 3800, CSS: 1700 },
      contributors_count: 1,
      releases_count: 0,
      analytics: {
        complexity_score: 18,
        activity_score: 100,
        popularity_score: 0,
        maintenance_score: 30,
        community_score: 15,
        overall_rank: "C",
        badges: ["✨ Fresh", "🔥 Recently Active", "🏷️ Well Tagged", "⚖️ Licensed", "📄 Has Demo", "🌈 Multi-Language"],
        category: "Creative",
        tech_stack: ["HTML", "JavaScript", "CSS", "P5.js"],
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
      contributors_count: contributors.length,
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
