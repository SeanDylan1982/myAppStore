import { Suspense } from "react"
import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { AppGrid } from "@/components/app-grid"
import { LoadingSkeleton } from "@/components/loading-skeleton"

export default function HomePage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-6 py-8">
            <Suspense fallback={<LoadingSkeleton />}>
              <HeroSection />
            </Suspense>
            <Suspense fallback={<LoadingSkeleton />}>
              <AppGrid />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}
