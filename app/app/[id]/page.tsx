import { Suspense } from "react"
import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { AppDetail } from "@/components/app-detail"
import { LoadingSkeleton } from "@/components/loading-skeleton"

interface AppPageProps {
  params: {
    id: string
  }
}

export default function AppPage({ params }: AppPageProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <Suspense fallback={<LoadingSkeleton />}>
            <AppDetail appId={params.id} />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
