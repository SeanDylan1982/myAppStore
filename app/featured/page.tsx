import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { FeaturedPage } from "@/components/featured-page"

export default function Featured() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <FeaturedPage />
        </main>
      </div>
    </div>
  )
}
