"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Home, Grid3X3, Search, User, Settings, Code2, Star, Bookmark, ChevronRight } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const sidebarItems = [
  { icon: Home, label: "Home", href: "/", id: "home" },
  { icon: Grid3X3, label: "Categories", href: "/categories", id: "categories" },
  { icon: Search, label: "Search", href: "/search", id: "search" },
  { icon: Star, label: "Featured", href: "/featured", id: "featured" },
  { icon: Bookmark, label: "Bookmarks", href: "/bookmarks", id: "bookmarks" },
  { icon: Code2, label: "Developer", href: "/developer", id: "developer" },
  { icon: User, label: "Profile", href: "/profile", id: "profile" },
  { icon: Settings, label: "Settings", href: "/settings", id: "settings" },
]

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false)
  const pathname = usePathname()

  return (
    <motion.div
      className={cn(
        "relative h-screen bg-card border-r border-border flex flex-col",
        "transition-all duration-300 ease-in-out",
      )}
      initial={{ width: 72 }}
      animate={{ width: isExpanded ? 240 : 72 }}
      onHoverStart={() => setIsExpanded(true)}
      onHoverEnd={() => setIsExpanded(false)}
    >
      {/* Logo */}
      <div className="p-4 border-b border-border">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: isExpanded ? 1 : 0 }}
          transition={{ delay: isExpanded ? 0.1 : 0 }}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Code2 className="w-4 h-4 text-white" />
          </div>
          {isExpanded && <span className="font-semibold text-sm">Dev Portfolio</span>}
        </motion.div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-2">
        <ul className="space-y-1">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.id}>
                <Link href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start h-12 px-3",
                      !isExpanded && "px-3 justify-center",
                      isActive && "bg-accent text-accent-foreground",
                    )}
                  >
                    <item.icon className="w-5 h-5 shrink-0" />
                    {isExpanded && (
                      <motion.span
                        className="ml-3 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        {item.label}
                      </motion.span>
                    )}
                    {isExpanded && isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                  </Button>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Expand/Collapse Indicator */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-center">
          <div className="w-2 h-2 bg-muted-foreground/30 rounded-full" />
        </div>
      </div>
    </motion.div>
  )
}
