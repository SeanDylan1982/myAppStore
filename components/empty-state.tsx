"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Github, Rocket, BookOpen, Lightbulb, ExternalLink } from "lucide-react"

export function EmptyState() {
  const suggestions = [
    {
      icon: Rocket,
      title: "Create Your First Repository",
      description: "Start your coding journey by creating your first public repository",
      action: "Get Started",
      link: "https://github.com/new",
      color: "from-blue-500 to-purple-600",
    },
    {
      icon: BookOpen,
      title: "Fork Interesting Projects",
      description: "Explore and fork projects that inspire you to learn and contribute",
      action: "Explore",
      link: "https://github.com/explore",
      color: "from-green-500 to-teal-600",
    },
    {
      icon: Lightbulb,
      title: "Join Open Source",
      description: "Contribute to open source projects and build your developer profile",
      action: "Discover",
      link: "https://github.com/topics/good-first-issue",
      color: "from-orange-500 to-red-600",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome Message */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
        <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Github className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Welcome to Your Developer Journey! 🚀</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          Your GitHub profile is ready to showcase amazing projects. While you're building your first repositories, here
          are some demo projects to inspire your portfolio.
        </p>
        <Badge variant="secondary" className="text-sm">
          Portfolio Status: Building
        </Badge>
      </motion.div>

      {/* Suggestions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {suggestions.map((suggestion, index) => (
          <motion.div
            key={suggestion.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-card to-card/50">
              <CardContent className="p-6 text-center">
                <div
                  className={`w-16 h-16 bg-gradient-to-br ${suggestion.color} rounded-full flex items-center justify-center mx-auto mb-4`}
                >
                  <suggestion.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-3">{suggestion.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{suggestion.description}</p>
                <Button asChild size="sm" className="w-full">
                  <a href={suggestion.link} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    {suggestion.action}
                  </a>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Demo Projects Notice */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="border-dashed border-2 border-muted-foreground/20">
          <CardContent className="p-8 text-center">
            <Lightbulb className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-3">Demo Projects Shown Below</h3>
            <p className="text-muted-foreground mb-4">
              Since you're just starting your GitHub journey, we're showing some demo projects to give you inspiration
              for your portfolio. These represent the types of projects you might create!
            </p>
            <Badge variant="outline" className="text-sm">
              🎯 Replace with your real projects as you build them
            </Badge>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
