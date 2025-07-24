"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, GitFork, ExternalLink, Github } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const featuredApps = [
  {
    id: "portfolio-showcase",
    name: "Portfolio Showcase",
    description: "🚀 Coming Soon: My first showcase project featuring modern web technologies and creative solutions.",
    image: "/placeholder.svg?height=400&width=600",
    stars: 0,
    forks: 0,
    language: "TypeScript",
    tags: ["Portfolio", "Showcase", "Coming Soon", "TypeScript"],
    gradient: "from-blue-500 to-purple-600",
  },
  {
    id: "web-development-journey",
    name: "Web Development Journey",
    description: "📚 Documenting my learning path in web development with projects, experiments, and discoveries.",
    image: "/placeholder.svg?height=400&width=600",
    stars: 0,
    forks: 0,
    language: "JavaScript",
    tags: ["Learning", "Web Dev", "Journey", "Projects"],
    gradient: "from-green-500 to-teal-600",
  },
  {
    id: "creative-coding-experiments",
    name: "Creative Coding Lab",
    description: "🎨 Exploring the intersection of art and code through creative programming experiments.",
    image: "/placeholder.svg?height=400&width=600",
    stars: 0,
    forks: 0,
    language: "HTML",
    tags: ["Creative", "Art", "Experiments", "Code"],
    gradient: "from-orange-500 to-red-600",
  },
]

export function HeroSection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlay, setIsAutoPlay] = useState(true)

  useEffect(() => {
    if (!isAutoPlay) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredApps.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlay])

  const currentApp = featuredApps[currentIndex]

  return (
    <section className="mb-12">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-background to-muted/50 border border-border">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-grid-16" />

        <div className="relative grid lg:grid-cols-2 gap-8 p-8 lg:p-12">
          {/* Content */}
          <div className="flex flex-col justify-center space-y-6">
            <motion.div
              key={currentApp.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="secondary" className="text-xs">
                  Featured
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {currentApp.language}
                </Badge>
              </div>

              <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4">{currentApp.name}</h1>

              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">{currentApp.description}</p>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{currentApp.stars}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <GitFork className="w-4 h-4" />
                  <span>{currentApp.forks}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {currentApp.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="flex gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                >
                  <Link href={`/app/${currentApp.id}`}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Details
                  </Link>
                </Button>
                <Button variant="outline" size="lg">
                  <Github className="w-4 h-4 mr-2" />
                  Source Code
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Image */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentApp.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
                className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-muted to-muted/50"
                onHoverStart={() => setIsAutoPlay(false)}
                onHoverEnd={() => setIsAutoPlay(true)}
              >
                <Image
                  src={currentApp.image || "/placeholder.svg"}
                  alt={currentApp.name}
                  fill
                  className="object-cover"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${currentApp.gradient} opacity-20`} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation Dots */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {featuredApps.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index)
                setIsAutoPlay(false)
              }}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? "bg-primary w-6" : "bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
