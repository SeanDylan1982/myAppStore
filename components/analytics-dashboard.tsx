"use client"

import { DeveloperAnalytics } from "@/components/developer-analytics"
import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"

export default function AnalyticsDashboard() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-6 py-8">
            <div className="mb-8">
              <h1 className="text-4xl font-bold tracking-tight mb-2">Developer Analytics</h1>
              <p className="text-lg text-muted-foreground">
                Comprehensive insights into your development journey and project performance
              </p>
            </div>
            <DeveloperAnalytics />
          </div>
        </main>
      </div>
    </div>
  )
}
