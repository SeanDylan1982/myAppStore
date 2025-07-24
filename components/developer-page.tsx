"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { DeveloperAnalytics } from "@/components/developer-analytics"
import { getGitHubRepos, getGitHubUser } from "@/lib/github-api"
import type { GitHubRepo, GitHubUser } from "@/lib/types"
import {
  Code2,
  TrendingUp,
  Users,
  Star,
  GitFork,
  Target,
  Zap,
  Brain,
  Rocket,
  Globe,
  BookOpen,
  Coffee,
  Clock,
  Activity,
  BarChart3,
} from "lucide-react"

export function DeveloperPage() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [userData, reposData] = await Promise.all([getGitHubUser(), getGitHubRepos()])
        setUser(userData)
        setRepos(Array.isArray(reposData) ? reposData : [])
      } catch (error) {
        console.error("Failed to fetch data:", error)
        setRepos([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const developerStats = {
    totalCommits: Math.floor(Math.random() * 1000) + 500,
    linesOfCode: Math.floor(Math.random() * 50000) + 10000,
    issuesResolved: Math.floor(Math.random() * 100) + 50,
    pullRequests: Math.floor(Math.random() * 200) + 100,
    codeReviews: Math.floor(Math.random() * 150) + 75,
    contributionStreak: Math.floor(Math.random() * 100) + 30,
  }

  const skillLevels = [
    { skill: "JavaScript", level: 90, color: "bg-yellow-500" },
    { skill: "TypeScript", level: 85, color: "bg-blue-500" },
    { skill: "React", level: 88, color: "bg-cyan-500" },
    { skill: "Node.js", level: 82, color: "bg-green-500" },
    { skill: "Python", level: 75, color: "bg-green-600" },
    { skill: "CSS/SCSS", level: 80, color: "bg-purple-500" },
    { skill: "Git", level: 85, color: "bg-orange-500" },
    { skill: "Docker", level: 70, color: "bg-blue-600" },
  ]

  const achievements = [
    {
      title: "Code Warrior",
      description: "Written over 10,000 lines of code",
      icon: Code2,
      rarity: "epic",
      progress: 100,
    },
    {
      title: "Open Source Contributor",
      description: "Contributed to 5+ open source projects",
      icon: Globe,
      rarity: "rare",
      progress: 80,
    },
    {
      title: "Problem Solver",
      description: "Resolved 50+ GitHub issues",
      icon: Target,
      rarity: "common",
      progress: 100,
    },
    {
      title: "Team Player",
      description: "Collaborated on 10+ repositories",
      icon: Users,
      rarity: "rare",
      progress: 60,
    },
    {
      title: "Documentation Master",
      description: "Maintained comprehensive project docs",
      icon: BookOpen,
      rarity: "epic",
      progress: 90,
    },
    {
      title: "Innovation Leader",
      description: "Created 3+ innovative solutions",
      icon: Brain,
      rarity: "legendary",
      progress: 75,
    },
  ]

  const learningGoals = [
    {
      title: "Master Advanced React Patterns",
      progress: 65,
      target: "Complete by Q2 2024",
      icon: Rocket,
    },
    {
      title: "Learn Machine Learning Fundamentals",
      progress: 30,
      target: "Complete by Q3 2024",
      icon: Brain,
    },
    {
      title: "Contribute to Major Open Source Project",
      progress: 45,
      target: "Complete by Q4 2024",
      icon: Globe,
    },
    {
      title: "Build Full-Stack Application",
      progress: 80,
      target: "Complete by Q1 2024",
      icon: Code2,
    },
  ]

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
        <h1 className="text-4xl font-bold tracking-tight mb-2">Developer Dashboard</h1>
        <p className="text-lg text-muted-foreground">Track your coding journey, skills, and development progress</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Activity className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{developerStats.totalCommits}</div>
                <div className="text-sm text-muted-foreground">Commits</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Code2 className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{developerStats.linesOfCode.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Lines of Code</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Target className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{developerStats.issuesResolved}</div>
                <div className="text-sm text-muted-foreground">Issues Resolved</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <GitFork className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{developerStats.pullRequests}</div>
                <div className="text-sm text-muted-foreground">Pull Requests</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 text-pink-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{developerStats.codeReviews}</div>
                <div className="text-sm text-muted-foreground">Code Reviews</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{developerStats.contributionStreak}</div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { action: "Pushed to", repo: "portfolio-showcase", time: "2 hours ago", icon: Code2 },
                  { action: "Starred", repo: "awesome-react", time: "5 hours ago", icon: Star },
                  { action: "Opened issue in", repo: "web-development-journey", time: "1 day ago", icon: Target },
                  { action: "Merged PR in", repo: "creative-coding-experiments", time: "2 days ago", icon: GitFork },
                  { action: "Created", repo: "new-project", time: "3 days ago", icon: Rocket },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <activity.icon className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="text-sm">
                        {activity.action} <span className="font-medium">{activity.repo}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{activity.time}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  This Week's Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Commits</span>
                    <span>12/15 goal</span>
                  </div>
                  <Progress value={80} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Code Reviews</span>
                    <span>5/8 goal</span>
                  </div>
                  <Progress value={62.5} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Issues Closed</span>
                    <span>3/5 goal</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Learning Hours</span>
                    <span>8/10 goal</span>
                  </div>
                  <Progress value={80} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Technical Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {skillLevels.map((skill) => (
                  <div key={skill.skill} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{skill.skill}</span>
                      <span className="text-muted-foreground">{skill.level}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <motion.div
                        className={`h-2 rounded-full ${skill.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.level}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Skill Development
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <div className="font-medium text-blue-700 dark:text-blue-300 mb-2">🚀 Currently Learning</div>
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    Advanced React patterns, TypeScript generics, and system design principles
                  </p>
                </div>
                <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  <div className="font-medium text-green-700 dark:text-green-300 mb-2">💪 Strengths</div>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    Frontend development, API design, and problem-solving with clean, maintainable code
                  </p>
                </div>
                <div className="p-4 bg-orange-500/10 rounded-lg border border-orange-500/20">
                  <div className="font-medium text-orange-700 dark:text-orange-300 mb-2">🎯 Next Goals</div>
                  <p className="text-sm text-orange-600 dark:text-orange-400">
                    Machine learning fundamentals, cloud architecture, and mobile development
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`h-full ${achievement.progress === 100 ? "border-green-500/50 bg-green-500/5" : ""}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          achievement.rarity === "legendary"
                            ? "bg-gradient-to-r from-yellow-400 to-orange-500"
                            : achievement.rarity === "epic"
                              ? "bg-gradient-to-r from-purple-400 to-purple-600"
                              : achievement.rarity === "rare"
                                ? "bg-gradient-to-r from-blue-400 to-blue-600"
                                : "bg-gradient-to-r from-gray-400 to-gray-600"
                        }`}
                      >
                        <achievement.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{achievement.title}</h3>
                          {achievement.progress === 100 && (
                            <Badge variant="secondary" className="text-xs">
                              Unlocked
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{achievement.progress}%</span>
                          </div>
                          <Progress value={achievement.progress} className="h-1" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {learningGoals.map((goal, index) => (
              <motion.div
                key={goal.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <goal.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">{goal.title}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{goal.target}</p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{goal.progress}%</span>
                          </div>
                          <Progress value={goal.progress} className="h-2" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coffee className="w-5 h-5" />
                Development Habits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-500">5:30 AM</div>
                  <div className="text-sm text-muted-foreground">Preferred coding time</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-green-500">4.2 hrs</div>
                  <div className="text-sm text-muted-foreground">Daily coding average</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-500">85%</div>
                  <div className="text-sm text-muted-foreground">Goal completion rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <DeveloperAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  )
}
