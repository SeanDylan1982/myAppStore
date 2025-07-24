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
  size: number
  open_issues_count: number
  license: {
    name: string
  } | null
}

export interface AppCategory {
  id: string
  label: string
  count: number
  icon?: string
}

export interface UserProfile {
  name: string
  email: string
  bio: string
  location: string
  avatar: string
  github: string
  linkedin?: string
  twitter?: string
  website?: string
  skills: string[]
  experience: Experience[]
  education: Education[]
  certifications: string[]
}

export interface Experience {
  title: string
  company: string
  period: string
  description: string
  achievements: string[]
}

export interface Education {
  degree: string
  school: string
  period: string
  description: string
}

export interface Review {
  id: number
  author: string
  avatar: string
  rating: number
  comment: string
  date: string
  reactions: {
    heart: number
    thumbsUp: number
    smile: number
  }
}
